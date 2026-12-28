// node construir.mjs : escribe las páginas a partir de js/datos.js y fuente/. Las .html no se editan a mano.
import fs from 'node:fs';
import { NEGOCIO as N, SERVICIOS, EQUIPO, HORARIO, PAGOS, CORTE, MM, servicio, precio, minutos, enlaceBooksy } from './js/datos.js';
import { DIAS } from './js/horario.js';
import { rotulo, poste, cabeza, plano } from './fuente/dibujos.mjs';

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const may = (t) => t[0].toUpperCase() + t.slice(1);
const CARPETA = '/jean-barbershop/';
const CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'none'; upgrade-insecure-requests";

const MENU = [['./', 'Inicio', 'inicio'], ['servicios.html', 'Servicios', 'servicios'], ['corte.html', 'Tu corte', 'corte'], ['local.html', 'El local', 'local'], ['cita.html', 'Cita', 'cita']];
const fuera = (href, t, cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="${esc(href)}" target="_blank" rel="noopener noreferrer">${t}</a>`;
// cabecera de las pantallas interiores: el rótulo colgado en la pared de listones
const tablero = (k, texto) => `<div class="tablero listones">${rotulo(k, texto)}</div>`;

function pagina({ id, archivo, titulo, desc, cuerpo, chat = true, js = [], base = false }) {
  const barra = !chat ? '' : `<div class="ayuda"><button type="button" class="abrir-chat" id="abrirChat" aria-controls="chat" aria-expanded="false" hidden>¿Dudas?</button><a class="solo-movil" href="tel:${N.tel}">Llamar</a>${id === 'cita' ? '<button type="submit" form="cita" class="solo-movil reservar-movil" id="reservarMovil">Reservar</button>' : fuera(N.mapa, 'Cómo llegar', 'solo-movil')}</div>`;
  const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
${base ? `<base href="${CARPETA}">\n` : ''}<meta http-equiv="Content-Security-Policy" content="${CSP}">
<script src="js/marco.js"></script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#1b1a1c">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_ES">
<meta property="og:image" content="https://solrak06.github.io${CARPETA}img/compartir.png">
<link rel="icon" href="img/icono.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="img/icono-180.png">
<link rel="preload" href="fuentes/overpass.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fuentes/big-shoulders-800.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/sitio.css">
</head>
<body class="pag-${id}${chat ? ' con-ayuda' : ''}">
<a class="salto" href="${base ? `${CARPETA}${archivo}` : ''}#contenido">Saltar al contenido</a>
<p class="aviso">Propuesta de <a href="privacidad.html">ImpactWere</a>. No es la web oficial.</p>
<header class="cabecera">
<div class="barra">
<a class="marca" href="./" aria-label="Jean Barbershop, inicio"><svg viewBox="0 0 64 40" aria-hidden="true"><path class="az" d="M0 0H55L64 8V40Q32 30 0 40Z"/><path class="bl" d="M17 8h9v14q0 8-9 8-8 0-9-7l5-1q1 3 3.500 3 3 0 3-4V12h-2.500zM32 8h8q8 0 8 6 0 3-3 4 4 1 4 5 0 6-8 6h-9zm5 4v4h3q3 0 3-2t-3-2zm0 8v5h3q4 0 4-2.500t-4-2.500z"/></svg></a>
<p class="estado" data-estado>Lunes a sábado</p>
<nav aria-label="Pantallas"><ul>${MENU.map(([h, t, k]) => `<li${k === 'inicio' ? ' class="no-movil"' : ''}><a href="${h}"${k === id ? ' aria-current="page"' : ''}${k === 'cita' ? ' class="boton"' : ''}>${t}</a></li>`).join('')}</ul></nav>
${barra}
</div>
</header>
<main id="contenido">
${cuerpo}
</main>
<footer class="pie">
<div class="cinta" aria-hidden="true"></div>
<div class="pie-dentro">
<p><strong>${N.nombre}</strong><br>${N.direccion}<br>${N.cp} ${N.ciudad}</p>
<p>Lunes a viernes, de 9:30 a 21:00<br>Sábados, de 9:30 a 18:00</p>
<p><a href="tel:${N.tel}">${N.telefono}</a><br>${fuera(N.booksy, 'Ficha en Booksy')}</p>
<p><a href="privacidad.html">Aviso legal y privacidad</a><br><a href="privacidad.html#creditos">Créditos</a></p>
</div>
</footer>
${chat ? `<section class="chat" id="chat" role="dialog" aria-labelledby="chatTitulo" hidden>
<div class="chat-cab"><h2 id="chatTitulo">Asistente automático</h2><button type="button" id="chatNuevo">Empezar de nuevo</button><button type="button" id="chatCerrar" aria-label="Cerrar el asistente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>
<div class="chat-msgs" id="chatMsgs" role="log" aria-live="polite" tabindex="0" aria-label="Conversación"></div>
<div class="chat-op" id="chatOp"></div>
<form id="chatForm"><label class="oculto" for="chatTexto">Escribe tu pregunta</label><input type="text" id="chatTexto" maxlength="600" autocomplete="off" enterkeyhint="send" placeholder="¿Cuánto cuesta…?"><button type="submit" class="boton">Enviar</button></form>
<p class="chat-nota">Lo que escribes no sale de tu navegador. <a href="privacidad.html#asistente">Privacidad</a></p>
</section>
<script type="module" src="js/chat.js"></script>` : ''}
${['hoy.js', ...js].map((j) => `<script type="module" src="js/${j}"></script>`).join('\n')}
</body>
</html>
`;
  fs.writeFileSync(archivo, html);
}

/* ---------- Inicio ---------- */
const fila = (s) => `<li><a href="cita.html#servicio=${s.id}"><span class="nom">${s.nombre}</span><span class="min">${minutos(s.min)}</span><span class="pre">${s.desde ? '<small>desde</small> ' : ''}${s.precio}\u00a0€</span></a></li>`;
const de = (...ids) => ids.map((i) => fila(servicio(i))).join('\n');
const vinilo = `<p class="vinilo"><span>Lunes a viernes</span> 9:30 a 21:00</p><p class="vinilo"><span>Sábados</span> 9:30 a 18:00</p>`;
const mapa = `<a class="mapa" href="${esc(N.mapa)}" target="_blank" rel="noopener noreferrer"><span class="oculto">Abrir ${N.direccion} en Google Maps</span>${plano()}</a>`;
pagina({
  id: 'inicio', archivo: 'index.html', titulo: 'Jean Barbershop, barbería en Guadalajara (propuesta)',
  desc: 'Barbería en Guadalajara desde 2004. Corte caballero 14 €, corte y barba 20 €. Precios, horario y cita. Propuesta de ImpactWere.',
  cuerpo: `<div class="escena">
<div class="pared">
${rotulo('inicio', 'Jean Barbershop, barbería en Guadalajara')}
<div class="portada-pie"><p class="lema">Barbería en Guadalajara. Corte,&nbsp;14&nbsp;€. Con&nbsp;barba,&nbsp;20&nbsp;€.</p>
<a class="boton grande" href="cita.html">Pedir cita</a></div>
</div>
<div class="listones columna">${poste()}</div>
<div class="cinta" aria-hidden="true"></div>
</div>
<section class="banda" aria-labelledby="t-pide">
<h2 id="t-pide">Lo que más se pide</h2>
<ul class="carta carta-grande">
${de('corte', 'corte_barba', 'recorte_barba')}
</ul>
<p><a href="servicios.html">Los ${SERVICIOS.length} servicios con su precio</a></p>
</section>
<section class="tira" aria-labelledby="t-corte">
<div class="espejo listones">${cabeza()}</div>
<div class="tira-texto"><h2 id="t-corte">Dile al barbero justo lo que quieres</h2>
<p>Elige largo, lados, degradado y barba. Lo ves dibujado y se queda apuntado en tu cita.</p>
<a class="boton azul grande" href="corte.html">Montar tu corte</a></div>
</section>
<section class="banda visita" aria-labelledby="t-hor">
<div><h2 id="t-hor">Horario</h2>${vinilo}
<p class="sitio">${N.direccion}, ${N.ciudad}<br><a href="local.html">El local y el equipo</a></p></div>
${mapa}
</section>`,
});

/* ---------- Servicios ---------- */
const grupo = (g) => `<section class="grupo" aria-labelledby="g-${g}"><h2 id="g-${g}">${g}</h2><ul class="carta">\n${SERVICIOS.filter((s) => s.grupo === g).map(fila).join('\n')}\n</ul></section>`;
pagina({
  id: 'servicios', archivo: 'servicios.html', titulo: 'Servicios y precios · Jean Barbershop, Guadalajara',
  desc: 'Precios y duración de los 14 servicios de Jean Barbershop en Guadalajara: corte, barba, tinte, mechas y cejas.',
  cuerpo: `${tablero('servicios', 'Servicios y precios')}
<p class="entrada">Toca un servicio para reservarlo.</p>
<div class="grupos">
<div>${grupo('Pelo')}
${grupo('Color')}</div>
<div>${grupo('Barba')}
${grupo('Cejas')}</div>
</div>
<p class="letra">Precios y duración de su ficha en Booksy, consultada el ${N.consultado}. En color, el precio final puede depender del largo y de la cantidad de pelo.</p>`,
});

/* ---------- Tu corte ---------- */
const radios = (k, leyenda, extra = {}) => `<fieldset><legend>${leyenda}</legend><div class="opciones op-${k}">${Object.entries(CORTE[k]).map(([v, t]) => `<label class="ficha"><input type="radio" name="${k}" value="${v}"><span>${t}${extra[v] ? `<small>${extra[v]}</small>` : ''}</span></label>`).join('')}</div></fieldset>`;
pagina({
  id: 'corte', archivo: 'corte.html', titulo: 'Tu corte · Jean Barbershop, Guadalajara',
  desc: 'Elige el largo, el número de la máquina en los lados, el degradado y la barba, mira cómo queda dibujado y añádelo a tu cita.',
  js: ['corte.js'],
  cuerpo: `${tablero('corte', 'Tu corte')}
<div class="estudio">
<div class="espejo listones">${cabeza()}</div>
<form id="probador" class="mandos" aria-label="Elige tu corte">
${radios('arriba', 'Arriba')}
${radios('lados', 'Lados', MM)}
${radios('fade', 'Degradado')}
${radios('barba', 'Barba')}
<div class="resultado"><p id="corteTexto" class="frase" role="status">Medio arriba, lados al 1</p>
<p class="linea-precio"><span id="corteServicio">Corte + barba, 40 min</span> <b id="cortePrecio">20&nbsp;€</b></p>
<a class="boton grande" id="corteCita" href="cita.html">Reservar con este corte</a>
<noscript><p>Para cambiar el dibujo hace falta JavaScript.</p></noscript></div>
</form>
</div>
<p class="letra">Es un dibujo para entenderos. Cómo queda en tu pelo te lo dice el barbero.</p>`,
});

/* ---------- El local ---------- */
const semana = [1, 2, 3, 4, 5, 6, 0];
const corta = (d) => HORARIO[d].length ? HORARIO[d].map(([a, b]) => `${a} a ${b}`).join(' y ') : 'Cerrado';
const DUDAS = [
  ['¿Cómo se paga?', `En el mostrador anuncian ${PAGOS}.`],
  ['¿Puedo cambiar la cita?', 'Sí. En la pantalla Cita salen las tuyas, con un botón para cambiarlas y otro para anularlas.'],
  ['¿Cuánto se tarda?', `Un corte, ${minutos(servicio('corte').min)}. Corte y barba, ${minutos(servicio('corte_barba').min)}. Unas mechas, ${minutos(servicio('mechas').min)}.`],
  ['¿Abrís en festivos?', `Llama antes al <a href="tel:${N.tel}">${N.telefono}</a>. Los domingos está cerrado.`],
];
pagina({
  id: 'local', archivo: 'local.html', titulo: 'Horario, dirección y equipo · Jean Barbershop, Guadalajara',
  desc: 'Horario de lunes a sábado, equipo, formas de pago, dirección y teléfono de Jean Barbershop, en la calle Felipe Solano Antelo 8A de Guadalajara.',
  cuerpo: `${tablero('local', 'El local: horario, dirección y equipo')}
<div class="dos">
<section aria-labelledby="t-hor"><h2 id="t-hor">Horario</h2>
<dl class="lista-horas">${semana.map((d) => `<div data-dia="${d}"><dt>${may(DIAS[d])}</dt><dd>${corta(d)}</dd></div>`).join('')}</dl></section>
<section aria-labelledby="t-donde"><h2 id="t-donde">${N.direccion}</h2>
${mapa}
<p class="bajo-mapa">${fuera(N.mapa, 'Abrir en Google Maps')} <a href="tel:${N.tel}">Llamar al ${N.telefono}</a></p></section>
</div>
<section class="banda" aria-labelledby="t-equipo"><h2 id="t-equipo">Quién te corta</h2>
<ul class="carta carta-grande equipo">${EQUIPO.map((b) => `<li><a href="cita.html#barbero=${b.id}"><span class="nom">${b.nombre}</span><span class="pre-texto">Pedir cita</span></a></li>`).join('')}</ul></section>
<section class="banda" aria-labelledby="t-dudas"><h2 id="t-dudas">Antes de venir</h2>
<dl class="dudas">${DUDAS.map(([p, r]) => `<div><dt>${p}</dt><dd>${r}</dd></div>`).join('')}</dl></section>
<p class="letra">Horario y pagos, los que se leen en su local. Equipo, de su ficha en Booksy, donde también están ${fuera(N.booksy, 'las reseñas')}. Del ${N.consultado}. Plano: © ${fuera('https://www.openstreetmap.org/copyright', 'colaboradores de OpenStreetMap')}.</p>`,
});

/* ---------- Cita ---------- */
const casilla = (s) => `<label class="ficha"><input type="checkbox" name="servicio" value="${s.id}"><span>${s.nombre} <b>${precio(s)}</b></span></label>`;
pagina({
  id: 'cita', archivo: 'cita.html', titulo: 'Pedir cita · Jean Barbershop, Guadalajara',
  desc: 'Elige servicio, barbero, día y hora en Jean Barbershop, y cambia o anula tu cita cuando quieras.',
  js: ['cita.js'],
  cuerpo: `${tablero('cita', 'Pedir cita').replace('<h1 ', '<h1 id="t-cita" tabindex="-1" ')}
<noscript><p class="entrada">Para reservar aquí hace falta JavaScript. Puedes <a href="${N.booksy}">reservar en Booksy</a> o llamar al <a href="tel:${N.tel}">${N.telefono}</a>.</p></noscript>
<section class="hecha" id="hecha" aria-labelledby="hechaTitulo" hidden>
<div class="hecha-cuerpo"><h2 id="hechaTitulo" tabindex="-1">Reservada</h2>
<p class="cuando"><span id="hechaDia"></span> <b id="hechaHora"></b></p>
<p class="sitio">${N.direccion}, ${N.ciudad}</p>
<div class="hecha-acc"><button type="button" class="boton azul" id="calendario">Añadir al calendario</button><button type="button" class="enlace" id="hechaCambiar">Cambiarla</button><button type="button" class="enlace" id="otra">Pedir otra</button></div></div>
<div class="hecha-lado"><dl id="hechaResumen"></dl>
<p><strong>Es una demostración.</strong> Esta reserva solo está en tu navegador y la barbería no la ha recibido. Para ir de verdad, ${fuera(enlaceBooksy(), 'resérvala en Booksy').replace('<a ', '<a id="booksy" ')} o llama al <a href="tel:${N.tel}">${N.telefono}</a>.</p></div>
</section>
<section class="mias" id="mias" aria-labelledby="t-mias" hidden><h2 id="t-mias">Tus citas</h2><ul id="listaMias"></ul></section>
<div class="mesa" id="mesa">
<form id="cita" class="pasos" novalidate autocomplete="on">
<fieldset><legend>¿Qué te haces?</legend>${['Pelo', 'Barba', 'Color', 'Cejas'].map((g) => `<div class="fichas" role="group" aria-label="${g}">${SERVICIOS.filter((s) => s.grupo === g).map(casilla).join('')}</div>`).join('')}
<p class="consejo" id="consejo" role="status"></p></fieldset>
<fieldset><legend>¿Con quién?</legend><div class="opciones"><label class="ficha"><input type="radio" name="barbero" value="" checked><span>El que esté libre</span></label>${EQUIPO.map((b) => `<label class="ficha"><input type="radio" name="barbero" value="${b.id}"><span>${b.nombre}</span></label>`).join('')}</div></fieldset>
<fieldset><legend id="t-dia">¿Qué día?</legend><div class="semana" aria-hidden="true">${'LMXJVSD'.split('').map((d) => `<span>${d}</span>`).join('')}</div><div class="calendario" id="dias"></div></fieldset>
<fieldset><legend>¿A qué hora?</legend><div id="horas"></div></fieldset>
<fieldset><legend><label for="nombre">¿A nombre de quién?</label></legend><input type="text" class="campo" id="nombre" name="nombre" maxlength="40" autocomplete="given-name" enterkeyhint="done" aria-describedby="n-nombre"><p class="nota" id="n-nombre">Tu nombre se queda en tu navegador. <a href="privacidad.html">Privacidad</a></p></fieldset>
</form>
<aside class="ticket" aria-labelledby="t-ticket">
<h2 id="t-ticket">Tu cita</h2>
<dl id="resumen"><div><dt>Servicio</dt><dd>Sin elegir</dd></div></dl>
<button type="button" class="enlace" id="quitarCorte" hidden>Quitar el corte elegido</button>
<p class="total">Total <b id="total">0&nbsp;€</b></p>
<p class="error" id="aviso" role="alert"></p>
<button type="submit" form="cita" class="boton grande" id="reservar">Reservar</button>
<button type="button" class="enlace" id="dejarCambio" hidden>Dejarla como estaba</button>
<p>Demostración: no llega a la barbería.</p>
</aside>
</div>`,
});

/* ---------- 404 ---------- */
pagina({
  id: 'error', archivo: '404.html', base: true, chat: false, titulo: 'Página no encontrada · Jean Barbershop', desc: 'Esta página no existe. Vuelve al inicio de Jean Barbershop o mira los precios.',
  cuerpo: `${tablero('error', 'Esta página no existe')}
<p class="entrada">La dirección está mal escrita o ha cambiado.</p>
<p><a class="boton grande" href="./">Ir al inicio</a></p>`,
});

/* ---------- Privacidad ---------- */
const IW = 'https://impactwere.com/legal.html';
pagina({
  id: 'legal', archivo: 'privacidad.html', chat: false, titulo: 'Aviso legal y privacidad · Jean Barbershop (propuesta)', desc: 'Quién publica esta propuesta, qué datos trata (ninguno), qué guarda tu navegador y los créditos de letras y rótulos.',
  cuerpo: `<div class="legal">
<h1>Aviso legal y privacidad</h1>
<p>Actualizada el 28 de diciembre de 2026.</p>
<h2 id="aviso">Quién publica esta página</h2>
<p>Es una demostración que ImpactWere ha preparado para enseñar a Jean Barbershop cómo podría ser su web. No es su web oficial, no habla en su nombre y no recibe citas, pagos ni mensajes: <strong>las reservas que se hacen aquí son de demostración y no llegan a la barbería</strong>.</p>
<ul><li>Titular: ImpactWere · NIF 03249196D</li><li>Domicilio: Travesía Medina, 2, Guadalajara</li><li>Contacto: <a href="mailto:impactwere@gmail.com">impactwere@gmail.com</a></li></ul>
<p>Aviso legal completo: <a href="${IW}#aviso">impactwere.com/legal.html</a>.</p>
<p>Los precios, la dirección y los nombres del equipo salen de la ficha pública de Jean Barbershop en Booksy; el teléfono, de su ficha pública en Fresha. El horario y las formas de pago son los que se leen en su local. Todo, del ${N.consultado}. Son orientativos hasta que el negocio los confirme.</p>
<h2 id="privacidad">Qué datos tratamos</h2>
<p>Ninguno llega a ImpactWere ni a la barbería. No hay cuentas ni formularios que se envíen: el nombre y la cita que pones en «Pedir cita» se quedan en tu navegador. Si pulsas un enlace a Booksy se abre su web, y desde ahí se aplican su <a href="https://booksy.com/es-es/p/privacy" target="_blank" rel="noopener noreferrer">política de privacidad</a> y sus condiciones. Si llamas, la llamada es entre tú y la barbería.</p>
<p>La web se aloja en GitHub Pages (GitHub, Inc., EE. UU.; Marco de Privacidad de Datos UE-EE. UU.), que registra datos técnicos de la conexión, como la IP, para servir la página.</p>
<h2 id="derechos">Tus derechos</h2>
<p>Puedes pedir acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a <a href="mailto:impactwere@gmail.com">impactwere@gmail.com</a>; respondemos en un mes como máximo. Si no estás conforme, puedes reclamar ante la <a href="https://www.aepd.es" rel="noopener">Agencia Española de Protección de Datos</a>.</p>
<h2 id="almacenamiento">Cookies y lo que se guarda en tu navegador</h2>
<div class="tabla" tabindex="0" role="region" aria-label="Tabla de almacenamiento"><table><thead><tr><th scope="col">Nombre</th><th scope="col">Tipo</th><th scope="col">Para qué</th><th scope="col">Cuánto dura</th></tr></thead><tbody>
<tr><td><code>jean-cita</code></td><td>sessionStorage</td><td>Recordar la cita que estás preparando: servicio, corte, barbero, día, hora y nombre</td><td>Hasta cerrar la pestaña</td></tr>
<tr><td><code>jean-chat</code></td><td>sessionStorage</td><td>Mantener la conversación con el asistente al cambiar de pantalla</td><td>Hasta cerrar la pestaña o pulsar «Empezar de nuevo»</td></tr>
<tr><td><code>jean-corte</code></td><td>sessionStorage</td><td>Recordar lo elegido en «Tu corte»</td><td>Hasta cerrar la pestaña</td></tr>
<tr><td><code>jean-reservas</code></td><td>localStorage</td><td>Enseñarte tus reservas de demostración y poder cambiarlas</td><td>Hasta que pasa el día de la cita, la anulas o borras los datos del navegador</td></tr>
</tbody></table></div>
<p>No usamos cookies, analítica ni publicidad, y al abrir la web no se carga nada de otras empresas.</p>
<h2 id="asistente">El asistente</h2>
<p>Es automático: no es una persona ni usa inteligencia artificial. Contesta con reglas fijas dentro de tu navegador, con los datos de esta web, y no envía lo que escribes a ningún sitio. No escribas datos de salud ni de otras personas.</p>
<h2 id="creditos">Rótulo, letras y créditos</h2>
<ul>
<li>No hay fotos ni imágenes hechas con IA: el poste, la pared, la cabeza del probador y el rótulo son dibujos de ImpactWere a partir de su local. El nombre y la identidad de Jean Barbershop son de su titular. El rótulo se cambiaría por su archivo original.</li>
<li>Plano: datos de <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">colaboradores de OpenStreetMap</a>, licencia ODbL.</li>
<li>Letras Big Shoulders (<a href="fuentes/OFL-big-shoulders.txt">licencia</a>) y Overpass (<a href="fuentes/OFL-overpass.txt">licencia</a>): SIL Open Font License 1.1, servidas desde esta web.</li>
<li>Trazados de «JEAN» con Graduate (SIL Open Font License 1.1) y de «Shop» con Yellowtail (Apache License 2.0).</li>
</ul>
</div>`,
});

/* ---------- Derivados ---------- */
fs.writeFileSync('ficha.json', JSON.stringify({ telefono: N.telefono, direccion: N.direccion, precios: Object.fromEntries(SERVICIOS.map((s) => [s.nombre, s.precio])) }, null, 1));
fs.writeFileSync('img/icono.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path fill="#1d5fae" d="M0 0H52L64 11V64Q32 50 0 64Z"/><path fill="#fff" d="M29 12h12v22q0 15-14 15-12 0-14-12l8-2q1 7 6 7t5-8V19h-3z"/></svg>`);
fs.writeFileSync('robots.txt', 'User-agent: *\nDisallow: /\n');
fs.writeFileSync('verificar.json', JSON.stringify({ demo: true, imagenes_ia: false, tienda: false, restaurante: false, aceptados: { 'RE-04': 'marco.js va antes que nada a propósito: impide meter la web dentro de otra página' }, asistente: { abrir: '#abrirChat', entrada: '#chatTexto' } }, null, 1));
fs.writeFileSync('_config.yml', '# GitHub Pages: lo interno no se publica\nexclude:\n  - README.md\n  - DESIGN.md\n  - CLAUDE.md\n  - construir.mjs\n  - package.json\n  - verificar.json\n  - ficha.json\n  - fuente/\n  - pruebas/\n');
console.log('Páginas escritas');
