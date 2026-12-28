// node construir.mjs : escribe las páginas a partir de js/datos.js y fuente/rotulos.json. Las .html no se editan a mano.
import fs from 'node:fs';
import { NEGOCIO as N, SERVICIOS, EQUIPO, HORARIO, precio, minutos, enlaceBooksy } from './js/datos.js';
import { DIAS, aMin, textoTramos } from './js/horario.js';

const R = JSON.parse(fs.readFileSync('fuente/rotulos.json', 'utf8'));
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const may = (t) => t[0].toUpperCase() + t.slice(1);
const CARPETA = '/jean-barbershop/';

/* ---------- Rótulos ---------- */
function franjas(cx, cy, rx, ry, id) {
  const p = rx / 2.2, alto = ry * 2.4; let t = '';
  for (let i = -8; i < 9; i++) { const x = cx + i * p; t += `<path class="${i % 2 ? 'az' : 'ro'}" d="M${x.toFixed(1)} ${cy + ry * 1.2}l${(alto * .62).toFixed(1)} -${alto.toFixed(1)}h${(p * .5).toFixed(1)}l-${(alto * .62).toFixed(1)} ${alto.toFixed(1)}z"/>`; }
  return `<clipPath id="${id}"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath><ellipse class="bl" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/><g clip-path="url(#${id})"><g class="giro giro-${id}">${t}</g></g><ellipse class="aro" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" stroke-width="${(rx / 22).toFixed(1)}"/>`;
}
function svgRotulo(r, clase, id) {
  const H = r.H || r.lado;
  let s = `<svg class="${clase}" viewBox="0 0 ${r.W} ${H}" aria-hidden="true" focusable="false">`;
  r.jeanAncho = r.W > 1000 ? 7 : 3;
  if (r.poste) s += franjas(...r.poste, id);
  s += `<path class="az" d="${r.chapa}"/><path class="bl" d="${r.palabra}"/>`;
  if (r.sello) { const [x, y, q] = r.sello; s += `<circle class="ro" cx="${x}" cy="${y}" r="${q}" stroke="#fff" stroke-width="${(q / 11).toFixed(1)}"/><text class="sello" x="${x}" y="${y - q * .16}" font-size="${q * .36}">desde</text><text class="sello" x="${x}" y="${y + q * .42}" font-size="${q * .56}">${N.desde}</text>`; }
  if (r.jean) s += `<path class="jean-borde" d="${r.jean}" stroke-width="${(r.jeanAncho * 3.4).toFixed(1)}"/><path class="jean" d="${r.jean}" stroke-width="${r.jeanAncho}"/>`;
  if (r.shop) s += `<path class="shop" d="${r.shop}" stroke-width="${(r.W / 90).toFixed(1)}"/>`;
  return s + '</svg>';
}
const rotulo = (clave, texto) => `<h1 class="rotulo rotulo-${clave}"><span class="oculto">${texto}</span>${svgRotulo(R[clave].ancho, 'ancho', 'pa')}${svgRotulo(R[clave].movil, 'estrecho', 'pm')}</h1>`;

/* ---------- Marco común ---------- */
const CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'none'; upgrade-insecure-requests";
const MENU = [['./', 'Inicio', 'inicio'], ['servicios.html', 'Servicios', 'servicios'], ['local.html', 'El local', 'local'], ['cita.html', 'Cita', 'cita']];
const mapa = `<a href="${N.mapa}" target="_blank" rel="noopener noreferrer">`;

function pagina({ id, archivo, titulo, desc, cuerpo, chat = true, js = [], base = false }) {
  const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
${base ? `<base href="${CARPETA}">\n` : ''}<meta http-equiv="Content-Security-Policy" content="${CSP}">
<script src="js/marco.js"></script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#1d409b">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_ES">
<link rel="icon" href="img/icono.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="img/icono-180.png">
<link rel="preload" href="fuentes/overpass.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/sitio.css">
</head>
<body class="pag-${id}${chat ? ' con-ayuda' : ''}">
<a class="salto" href="${base ? `${CARPETA}${archivo}` : ''}#contenido">Saltar al contenido</a>
<header class="cabecera">
<p class="aviso">Propuesta de <a href="privacidad.html">ImpactWere</a>. No es la web oficial.</p>
<div class="barra">
<a class="marca" href="./" aria-label="Jean Barbershop, inicio"><svg viewBox="0 0 64 40" aria-hidden="true"><path class="az" d="M0 0H55L64 8V40Q32 30 0 40Z"/><path class="bl" d="M17 8h9v14q0 8-9 8-8 0-9-7l5-1q1 3 3.500 3 3 0 3-4V12h-2.500zM32 8h8q8 0 8 6 0 3-3 4 4 1 4 5 0 6-8 6h-9zm5 4v4h3q3 0 3-2t-3-2zm0 8v5h3q4 0 4-2.500t-4-2.500z"/></svg></a>
<nav aria-label="Pantallas"><ul>${MENU.map(([h, t, k]) => `<li><a href="${h}"${k === id ? ' aria-current="page"' : ''}${k === 'cita' ? ' class="boton"' : ''}>${t}</a></li>`).join('')}</ul></nav>
${chat ? `<div class="ayuda"><button type="button" class="abrir-chat" id="abrirChat" aria-controls="chat" aria-expanded="false" hidden>¿Dudas?</button><a class="llamar" href="tel:${N.tel}">Llamar</a></div>` : ''}
</div>
</header>
<main id="contenido">
${cuerpo}
</main>
<footer class="pie">
<p><strong>${N.nombre}</strong><br>${N.direccion}, ${N.cp} ${N.ciudad}</p>
<p><a href="tel:${N.tel}">${N.telefono}</a><br><a href="${N.booksy}" target="_blank" rel="noopener noreferrer">Ficha en Booksy</a></p>
<p><a href="privacidad.html">Aviso legal y privacidad</a><br><a href="privacidad.html#creditos">Créditos</a></p>
</footer>
${chat ? `<section class="chat" id="chat" role="dialog" aria-labelledby="chatTitulo" hidden>
<div class="chat-cab"><h2 id="chatTitulo">Asistente automático</h2><button type="button" id="chatNuevo">Empezar de nuevo</button><button type="button" id="chatCerrar" aria-label="Cerrar el asistente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>
<div class="chat-msgs" id="chatMsgs" role="log" aria-live="polite" tabindex="0" aria-label="Conversación"></div>
<div class="chat-op" id="chatOp"></div>
<form id="chatForm"><label class="oculto" for="chatTexto">Escribe tu pregunta</label><input type="text" id="chatTexto" maxlength="600" autocomplete="off" enterkeyhint="send" placeholder="¿Cuánto cuesta…?"><button type="submit" class="boton">Enviar</button></form>
<p class="chat-nota">Lo que escribes no sale de tu navegador. <a href="privacidad.html#asistente">Privacidad</a></p>
</section>
<script type="module" src="js/chat.js"></script>` : ''}${js.map((j) => `\n<script type="module" src="js/${j}"></script>`).join('')}
</body>
</html>
`;
  fs.writeFileSync(archivo, html);
}

/* ---------- Inicio ---------- */
const fila = (s) => `<li><a href="cita.html#servicio=${s.id}"><span class="nom">${s.nombre}</span><span class="min">${minutos(s.min)}</span><span class="pre">${s.desde ? '<small>desde</small> ' : ''}${s.precio}\u00a0€</span></a></li>`;
const de = (...ids) => ids.map((i) => fila(SERVICIOS.find((s) => s.id === i))).join('\n');
pagina({
  id: 'inicio', archivo: 'index.html', titulo: 'Jean Barbershop, barbería en Guadalajara (propuesta)',
  desc: 'Barbería en Guadalajara desde 2004. Corte caballero 14 €, corte y barba 20 €. Precios, horario y cita. Propuesta de ImpactWere.',
  js: ['hoy.js'],
  cuerpo: `<div class="portada">
${rotulo('inicio', 'Jean Barbershop, barbería en Guadalajara')}
<p class="lema">Barbería en Guadalajara. Corte, 14&nbsp;€. Con barba, 20&nbsp;€.</p>
<p class="accion"><a class="boton grande" href="cita.html">Pedir cita</a></p>
</div>
<section class="banda" aria-labelledby="t-pide">
<h2 id="t-pide">Lo que más se pide</h2>
<ul class="carta carta-grande">
${de('corte', 'corte_barba', 'recorte_barba')}
</ul>
<p><a href="servicios.html">Los ${SERVICIOS.length} servicios con su precio</a></p>
</section>
<section class="banda hoy" aria-labelledby="t-hoy">
<h2 id="t-hoy">Hoy</h2>
<p class="dato" id="hoyTexto">De lunes a sábado</p>
<p>${N.direccion}, ${N.ciudad}. <a href="local.html">Horario de toda la semana</a></p>
</section>`,
});

/* ---------- Servicios ---------- */
const grupo = (g) => `<section class="grupo" aria-labelledby="g-${g}"><h2 id="g-${g}">${g}</h2><ul class="carta">\n${SERVICIOS.filter((s) => s.grupo === g).map(fila).join('\n')}\n</ul></section>`;
pagina({
  id: 'servicios', archivo: 'servicios.html', titulo: 'Servicios y precios · Jean Barbershop, Guadalajara',
  desc: 'Precios y duración de los 14 servicios de Jean Barbershop en Guadalajara: corte, barba, tinte, mechas y cejas.',
  cuerpo: `${rotulo('servicios', 'Servicios y precios')}
<p class="entrada">Toca un servicio para empezar tu cita con él.</p>
<div class="grupos">
<div>${grupo('Pelo')}
${grupo('Color')}</div>
<div>${grupo('Barba')}
${grupo('Cejas')}</div>
</div>
<p class="letra">Precios y duración de su ficha en Booksy, consultada el ${N.consultado}. En color, el precio final puede depender del largo y de la cantidad de pelo.</p>`,
});

/* ---------- El local ---------- */
const INI = 600, FIN = 1260;
const clases = new Set();
const poste = (d) => HORARIO[d].map(([a, b]) => { const k = `${aMin(a)}-${aMin(b)}`; clases.add(k); return `<i class="tramo t${k}"></i>`; }).join('');
const semana = [1, 2, 3, 4, 5, 6, 0];
const corta = (d) => HORARIO[d].length ? HORARIO[d].map(([a, b]) => `<span>${a}–${b}</span>`).join(' ') : 'Cerrado';
pagina({
  id: 'local', archivo: 'local.html', titulo: 'Horario y dirección · Jean Barbershop, Guadalajara',
  desc: 'Horario de lunes a sábado, dirección y teléfono de Jean Barbershop, en la calle Felipe Solano Antelo 8A de Guadalajara.',
  js: ['hoy.js'],
  cuerpo: `${rotulo('local', 'El local: horario y dirección')}
<section class="horario" aria-labelledby="t-hor">
<h2 id="t-hor">Cuándo abre</h2>
<div class="postes" aria-hidden="true">
<div class="eje">${[10, 12, 14, 16, 18, 20].map((h) => `<span class="h${h}">${h}</span>`).join('')}</div>
${semana.map((d) => `<div class="dia" data-dia="${d}"><div class="hueco">${poste(d)}</div><b>${DIAS[d][0] === 'm' && d === 3 ? 'X' : DIAS[d][0].toUpperCase()}</b></div>`).join('\n')}
</div>
<dl class="lista-horas">${semana.map((d) => `<div data-dia="${d}"><dt>${may(DIAS[d])}</dt><dd>${corta(d)}</dd></div>`).join('')}</dl>
</section>
<div class="dos">
<section aria-labelledby="t-donde"><h2 id="t-donde">Dónde está</h2>
<p class="dato">${N.direccion}</p><p>${N.cp} ${N.ciudad}</p>
<p>${mapa}Abrir en Google Maps</a></p></section>
<section aria-labelledby="t-llama"><h2 id="t-llama">Por teléfono</h2>
<p class="dato"><a href="tel:${N.tel}">${N.telefono}</a></p>
<p>Cortan ${EQUIPO.map((b) => b.nombre).join(', ').replace(/, ([^,]*)$/, ' y $1')}.</p>
<p><a href="${N.booksy}" target="_blank" rel="noopener noreferrer">Leer las reseñas en Booksy</a></p></section>
</div>
<p class="letra">Horario de su ficha en Booksy, consultada el ${N.consultado}. En festivos, llama antes.</p>`,
});

/* ---------- Tu cita ---------- */
const casilla = (s) => `<label class="ficha"><input type="checkbox" name="servicio" value="${s.id}"><span>${s.nombre} <b>${precio(s)}</b></span></label>`;
pagina({
  id: 'cita', archivo: 'cita.html', titulo: 'Pedir cita · Jean Barbershop, Guadalajara',
  desc: 'Elige servicio, barbero, día y hora en Jean Barbershop y confirma la cita en Booksy, donde se ven los huecos libres.',
  js: ['cita.js'],
  cuerpo: `${rotulo('cita', 'Pedir cita')}
<noscript><p class="entrada">Para preparar la cita aquí hace falta JavaScript. Puedes <a href="${N.booksy}">reservar en Booksy</a> o llamar al <a href="tel:${N.tel}">${N.telefono}</a>.</p></noscript>
<div class="mesa">
<form id="cita" class="pasos">
<fieldset><legend>¿Qué te haces?</legend>${['Pelo', 'Barba', 'Color', 'Cejas'].map((g) => `<div class="fichas" role="group" aria-label="${g}">${SERVICIOS.filter((s) => s.grupo === g).map(casilla).join('')}</div>`).join('')}
<p class="consejo" id="consejo" role="status"></p></fieldset>
<fieldset><legend>¿Con quién?</legend><div class="fichas"><label class="ficha"><input type="radio" name="barbero" value="" checked><span>El que esté libre</span></label>${EQUIPO.map((b) => `<label class="ficha"><input type="radio" name="barbero" value="${b.id}"><span>${b.nombre}</span></label>`).join('')}</div></fieldset>
<fieldset><legend>¿Qué día?</legend><div class="fichas" id="dias"></div></fieldset>
<fieldset><legend>¿A qué hora?</legend><div class="fichas" id="horas"></div></fieldset>
</form>
<aside class="ticket" aria-labelledby="t-ticket">
<h2 id="t-ticket">Resumen</h2>
<dl id="resumen"><div><dt>Servicio</dt><dd>Sin elegir</dd></div></dl>
<p class="total">Total <b id="total">0&nbsp;€</b></p>
<a class="boton grande" id="confirmar" href="${enlaceBooksy()}" target="_blank" rel="noopener noreferrer">Confirmar en Booksy</a>
<p id="notaBooksy">La cita existe cuando la confirmas en Booksy: allí se ven las horas libres.</p>
<p>¿Mejor por teléfono? <a href="tel:${N.tel}">${N.telefono}</a></p>
</aside>
</div>`,
});

/* ---------- 404 ---------- */
pagina({
  id: 'error', archivo: '404.html', base: true, chat: false, titulo: 'Página no encontrada · Jean Barbershop', desc: 'Esta página no existe. Vuelve al inicio de Jean Barbershop o mira los precios.',
  cuerpo: `${rotulo('error', 'Esta página no existe')}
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
<p>Es una demostración que ImpactWere ha preparado para enseñar a Jean Barbershop cómo podría ser su web. No es su web oficial, no habla en su nombre y no recibe citas, pagos ni mensajes.</p>
<ul><li>Titular: ImpactWere · NIF 03249196D</li><li>Domicilio: Travesía Medina, 2, Guadalajara</li><li>Contacto: <a href="mailto:impactwere@gmail.com">impactwere@gmail.com</a></li></ul>
<p>Aviso legal completo: <a href="${IW}#aviso">impactwere.com/legal.html</a>.</p>
<p>Los precios, el horario, la dirección y los nombres del equipo salen de la ficha pública de Jean Barbershop en Booksy; el teléfono, de su ficha pública en Fresha. Consultadas el ${N.consultado}. Son orientativos hasta que el negocio los confirme.</p>
<h2 id="privacidad">Qué datos tratamos</h2>
<p>Ninguno. No hay cuentas ni formularios que se envíen. Lo que eliges en «Pedir cita» se queda en tu navegador. Al pulsar «Confirmar en Booksy» se abre la web de Booksy con el servicio elegido, y desde ahí se aplican su <a href="https://booksy.com/es-es/p/privacy" target="_blank" rel="noopener noreferrer">política de privacidad</a> y sus condiciones. Si llamas, la llamada es entre tú y la barbería.</p>
<p>La web se aloja en GitHub Pages (GitHub, Inc., EE. UU.; Marco de Privacidad de Datos UE-EE. UU.), que registra datos técnicos de la conexión, como la IP, para servir la página.</p>
<h2 id="derechos">Tus derechos</h2>
<p>Puedes pedir acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a <a href="mailto:impactwere@gmail.com">impactwere@gmail.com</a>; respondemos en un mes como máximo. Si no estás conforme, puedes reclamar ante la <a href="https://www.aepd.es" rel="noopener">Agencia Española de Protección de Datos</a>.</p>
<h2 id="almacenamiento">Cookies y lo que se guarda en tu navegador</h2>
<div class="tabla" tabindex="0" role="region" aria-label="Tabla de almacenamiento"><table><thead><tr><th scope="col">Nombre</th><th scope="col">Tipo</th><th scope="col">Para qué</th><th scope="col">Cuánto dura</th></tr></thead><tbody>
<tr><td><code>jean-cita</code></td><td>sessionStorage</td><td>Recordar el servicio, el barbero, el día y la hora que eliges</td><td>Hasta cerrar la pestaña</td></tr>
<tr><td><code>jean-chat</code></td><td>sessionStorage</td><td>Mantener la conversación con el asistente al cambiar de pantalla</td><td>Hasta cerrar la pestaña o pulsar «Empezar de nuevo»</td></tr>
</tbody></table></div>
<p>No usamos cookies, analítica ni publicidad, y al abrir la web no se carga nada de otras empresas.</p>
<h2 id="asistente">El asistente</h2>
<p>Es automático: no es una persona ni usa inteligencia artificial. Contesta con reglas fijas dentro de tu navegador, con los datos de esta web, y no envía lo que escribes a ningún sitio. No escribas datos de salud ni de otras personas.</p>
<h2 id="creditos">Rótulo, letras y créditos</h2>
<ul>
<li>No hay fotos. El nombre y la identidad de Jean Barbershop son de su titular. Los rótulos de esta propuesta son un dibujo de ImpactWere inspirado en el de la barbería y se cambiarían por su archivo original.</li>
<li>Letras Big Shoulders (<a href="fuentes/OFL-big-shoulders.txt">licencia</a>) y Overpass (<a href="fuentes/OFL-overpass.txt">licencia</a>): SIL Open Font License 1.1, servidas desde esta web.</li>
<li>Trazados de «JEAN» con Graduate (SIL Open Font License 1.1) y de «Shop» con Yellowtail (Apache License 2.0).</li>
</ul>
</div>`,
});

/* ---------- Derivados ---------- */
const pct = (m) => (((m - INI) / (FIN - INI)) * 100).toFixed(2);
fs.writeFileSync('css/horario.css', `/* Lo escribe construir.mjs: alto de cada poste según el horario */\n${[...clases].map((k) => { const [a, b] = k.split('-').map(Number); return `.t${k}{top:${pct(a)}%;height:${(pct(b) - pct(a)).toFixed(2)}%}`; }).join('\n')}\n${[10, 12, 14, 16, 18, 20].map((h) => `.h${h}{top:${pct(h * 60)}%}`).join('\n')}\n`);
fs.writeFileSync('ficha.json', JSON.stringify({ telefono: N.telefono, direccion: N.direccion, precios: Object.fromEntries(SERVICIOS.map((s) => [s.nombre, s.precio])) }, null, 1));
fs.writeFileSync('img/icono.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path fill="#1d409b" d="M0 0H52L64 11V64Q32 50 0 64Z"/><path fill="#fff" d="M29 12h12v22q0 15-14 15-12 0-14-12l8-2q1 7 6 7t5-8V19h-3z"/></svg>`);
fs.writeFileSync('robots.txt', 'User-agent: *\nDisallow: /\n');
fs.writeFileSync('verificar.json', JSON.stringify({ demo: true, imagenes_ia: false, tienda: false, restaurante: false, aceptados: { 'RE-04': 'marco.js va antes que nada a propósito: impide meter la web dentro de otra página' }, asistente: { abrir: '#abrirChat', entrada: '#chatTexto' } }, null, 1));
fs.writeFileSync('_config.yml', '# GitHub Pages: lo interno no se publica\nexclude:\n  - README.md\n  - DESIGN.md\n  - CLAUDE.md\n  - construir.mjs\n  - package.json\n  - verificar.json\n  - ficha.json\n  - fuente\n  - pruebas\n');
console.log('Páginas escritas');
