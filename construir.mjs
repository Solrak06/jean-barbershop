// node construir.mjs : escribe las páginas a partir de js/datos.js y fuente/. Las .html no se editan a mano.
import fs from 'node:fs';
import { NEGOCIO as N, SERVICIOS, EQUIPO, HORARIO, PAGOS, CORTE, ESTILOS, MM, servicio, precio, minutos, enlaceBooksy } from './js/datos.js';
import { DIAS } from './js/horario.js';
import { plano } from './fuente/dibujos.mjs';

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const may = (t) => t[0].toUpperCase() + t.slice(1);
const CARPETA = '/jean-barbershop/';
const CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; media-src 'self'; font-src 'self'; connect-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'none'; upgrade-insecure-requests";

const MENU = [['./', 'Inicio', 'inicio'], ['servicios.html', 'Servicios', 'servicios'], ['corte.html', 'Tu corte', 'corte'], ['local.html', 'El local', 'local'], ['cita.html', 'Cita', 'cita']];
const fuera = (href, t, cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="${esc(href)}" target="_blank" rel="noopener noreferrer">${t}</a>`;
const ico = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${d}</svg>`;
// cada foto va en dos tamaños: img/local/<nombre>.webp y <nombre>-p.webp (móvil)
const foto = (n, w, h, alt, extra = '') => `<picture><source media="(max-width: 720px)" srcset="img/local/${n}-p.webp"><img src="img/local/${n}.webp" width="${w}" height="${h}" alt="${esc(alt)}"${extra}></picture>`;
// cabecera de las pantallas interiores: una foto del local de noche y el título encima
// una palabra de cada título va a pincel, como el «Shop» del rótulo; «sobre» es para la palabra pequeña que va delante
const pincel = (t, cls = '') => `<span class="pincel${cls && ` ${cls}`}">${t}</span>`;
// precio de pizarra: el € pequeño y en alto (el espacio va dentro para que se lea «14 €»)
const pizarra = (t) => String(t).replace(/\s€/, '<i class="eur">\u00a0€</i>');
const cabecera = (texto, img, alt, id = '') => `<div class="cab">${foto(img, 1536, 1024, alt, ' fetchpriority="high"')}<h1${id}>${texto}</h1></div>`;

/* Barra de abajo: WhatsApp, mapa y reseña enseñan antes una vista previa; sin JavaScript son enlaces normales. */
const WA = `https://wa.me/${N.tel.slice(1)}?text=${encodeURIComponent('Hola, quería cita para un corte.')}`;
const CERRAR = `<button class="cerrar" type="button" aria-label="Cerrar">${ico('<path d="M6 6l12 12M18 6L6 18"/>')}</button>`;
const PREVIAS = [
  { id: 'wa', t: 'WhatsApp', href: WA, d: '<path d="M4.500 19.500l1.100-3.900A8 8 0 1 1 8.500 18.500z"/><path d="M9.200 8.600c-.5 2.700 2.900 6.300 5.900 6l.6-1.700-2-1-.9.900c-1-.4-1.800-1.200-2.200-2.200l.9-.9-.9-1.900z"/>',
    vista: `<div class="movil" aria-hidden="true"><p class="quien">${N.nombre}</p><p class="burbuja">Hola, quería cita para un corte.</p></div>`, h: `Escríbeles ${pincel('por WhatsApp')}`, p: `Al ${N.telefono}. El mensaje va empezado y lo cambias antes de enviarlo.`, b: 'Abrir WhatsApp' },
  { id: 'mapa', t: 'Cómo llegar', href: N.mapa, d: '<path d="M12 21s-6.500-5.700-6.500-11a6.500 6.500 0 0 1 13 0c0 5.300-6.500 11-6.500 11z"/><circle cx="12" cy="10" r="2.300"/>', vista: plano(), h: N.direccion, p: `${N.cp} ${N.ciudad}`, b: 'Abrir en Google Maps' },
  { id: 'res', t: 'Reseñar', href: N.resena, d: '<path d="M12 4l2.400 5 5.500.7-4 3.800 1 5.500-4.900-2.700L7.100 19l1-5.500-4-3.800 5.500-.7z"/>', vista: '<img src="img/local/poste-p.webp" width="800" height="1200" alt="" loading="lazy">', h: `¿Qué tal ${pincel('el corte?')}`, p: 'Se abre su ficha de Google. Tu reseña sale allí con tu nombre de Google.', b: 'Reseñar en Google' },
];
const contacto = (chat) => `<nav class="contacto" aria-label="Contacto">${PREVIAS.map((v) => `<a href="${esc(v.href)}" target="_blank" rel="noopener noreferrer" data-previa="p-${v.id}">${ico(v.d)}<span>${v.t}</span></a>`).join('')}${chat ? `<button type="button" id="abrirChat" aria-controls="chat" aria-expanded="false" hidden>${ico('<path d="M4 5h16v11h-8l-4.500 3.500V16H4z"/><path d="M8.500 9.200h7M8.500 12h4.500"/>')}<span>Asistente</span></button>` : ''}</nav>
${PREVIAS.map((v) => `<dialog id="p-${v.id}" aria-labelledby="p-${v.id}-t"><div class="vista">${v.vista}</div><div class="previa"><h2 id="p-${v.id}-t">${v.h}</h2><p>${v.p}</p>${fuera(v.href, v.b, 'boton claro')}</div>${CERRAR}</dialog>`).join('\n')}
<script type="module" src="js/barra.js"></script>`;

function pagina({ id, archivo, titulo, desc, cuerpo, chat = true, js = [], base = false, cabeza = '', foto = false }) {
  const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
${base ? `<base href="${CARPETA}">\n` : ''}<meta http-equiv="Content-Security-Policy" content="${CSP}">
<script src="js/marco.js"></script>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#110f0d">
<meta name="color-scheme" content="dark">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_ES">
<meta property="og:image" content="https://solrak06.github.io${CARPETA}img/compartir.jpg">
<link rel="icon" href="img/icono.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="img/icono-180.png">
<link rel="preload" href="fuentes/sofia-sans-extra-condensed.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fuentes/norican.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fuentes/hanken-grotesk.woff2" as="font" type="font/woff2" crossorigin>
${cabeza}<link rel="stylesheet" href="css/sitio.css">
</head>
<body class="pag-${id}${foto ? ' sobre-foto' : ''}">
<a class="salto" href="${base ? `${CARPETA}${archivo}` : ''}#contenido">Saltar al contenido</a>
<aside class="aviso" aria-label="Aviso">Propuesta de <a href="privacidad.html">ImpactWere</a>. No es la web oficial.</aside>
<header class="cabecera">
<div class="arriba">
<a class="marca" href="./"><img src="img/logo.webp" width="440" height="328" alt="Jean Barbershop, inicio"></a>
<nav class="menu" aria-label="Pantallas"><ul>${MENU.map(([h, t, k]) => `<li${k === 'inicio' ? ' class="no-movil"' : k === 'cita' ? ' class="reserva"' : ''}><a href="${h}"${k === id ? ' aria-current="page"' : ''}>${k === 'cita' ? '<span class="ancho">Pedir cita</span><span class="corto">Cita</span>' : t}</a></li>`).join('')}</ul></nav>
</div>
</header>
<main id="contenido">
${cuerpo}
</main>
<footer class="pie">
<img src="img/logo.webp" width="440" height="328" alt="" loading="lazy">
<p><strong>${N.direccion}</strong><br>${N.cp} ${N.ciudad}<br><a href="tel:${N.tel}">${N.telefono}</a></p>
<p>Lunes a viernes, <span class="junto">de 9:30 a 21:00</span><br>Sábados, <span class="junto">de 9:30 a 18:00</span><br>${fuera(N.booksy, 'Ficha en Booksy')}</p>
<p><a href="privacidad.html">Aviso legal y privacidad</a><br><a href="privacidad.html#creditos">Créditos</a></p>
</footer>
${contacto(chat)}
${chat ? `<section class="chat" id="chat" role="dialog" aria-labelledby="chatTitulo" hidden>
<div class="chat-cab"><h2 id="chatTitulo">Asistente automático</h2><button type="button" id="chatNuevo">Empezar de nuevo</button><button type="button" id="chatCerrar" aria-label="Cerrar el asistente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>
<div class="chat-msgs" id="chatMsgs" role="log" aria-live="polite" tabindex="0" aria-label="Conversación"></div>
<div class="chat-op" id="chatOp"></div>
<form id="chatForm"><label class="oculto" for="chatTexto">Escribe tu pregunta</label><input type="text" id="chatTexto" maxlength="600" autocomplete="off" enterkeyhint="send" placeholder="¿Cuánto cuesta…?"><button type="submit" class="boton">Enviar</button></form>
<p class="chat-nota">Lo que escribes no sale de tu navegador. <a href="privacidad.html#asistente">Privacidad</a></p>
</section>
<script type="module" src="js/chat.js"></script>` : ''}
${['hoy.js', 'escena.js', ...js].map((j) => `<script type="module" src="js/${j}"></script>`).join('\n')}
</body>
</html>
`;
  fs.writeFileSync(archivo, html);
}

/* ---------- Inicio ---------- */
// cada servicio lleva su útil en foto: img/utiles/<id>.webp, sin fondo
const util = (id, extra = ' loading="lazy"') => `<img class="util" src="img/utiles/${id}.webp" width="192" height="192" alt=""${extra}>`;
// objetos de la barbería en foto, para los pasos de la cita y las dudas: img/objetos/<nombre>.webp
const objeto = (n, cls = 'objeto', extra = ' loading="lazy"') => `<img class="${cls}" src="img/objetos/${n}.webp" width="192" height="192" alt=""${extra}>`;
const fila = (s) => `<li><a href="cita.html#servicio=${s.id}">${util(s.id)}<span class="nom">${s.nombre}</span><span class="min">${minutos(s.min)}</span><span class="pre">${s.desde ? '<small>desde</small> ' : ''}${pizarra(`${s.precio} €`)}</span></a></li>`;
const de = (...ids) => ids.map((i) => fila(servicio(i))).join('\n');
// el peine del día: js/hoy.js le pone una púa por cada media hora abierta
const peine = '<div class="peine" data-peine data-entra hidden></div>';
const horas = `<div class="turnos"><p class="hora">Lunes a viernes <b>9:30 a 21:00</b></p><p class="hora">Sábados <b>9:30 a 18:00</b></p></div>`;
// cierre de página: los próximos días con hueco de horario; js/dias.js los pinta y sin JavaScript queda el botón
const cierre = `<section class="cierre" aria-labelledby="t-cierre" data-entra><h2 id="t-cierre">¿Qué día ${pincel('te viene bien?')}</h2>
<div class="proximos" data-proximos data-entra><a class="boton grande" href="cita.html">Pedir cita</a></div></section>`;
const IA = 'Fotos de ejemplo hechas con IA: no son clientes ni trabajos de la barbería.';
const mapa = `<a class="mapa" href="${esc(N.mapa)}" target="_blank" rel="noopener noreferrer"><span class="oculto">Abrir ${N.direccion} en Google Maps</span>${plano()}</a>`;
pagina({
  id: 'inicio', archivo: 'index.html', titulo: 'Jean Barbershop, barbería en Guadalajara (propuesta)',
  desc: 'Barbería en Guadalajara desde 2004. Corte caballero 14 €, corte y barba 20 €. Precios, horario y cita. Propuesta de ImpactWere.',
  js: ['portada.js', 'dias.js'], foto: true,
  cabeza: `<link rel="preload" as="image" href="img/local/portada.webp" media="(min-width: 721px)" fetchpriority="high">
<link rel="preload" as="image" href="img/local/portada-movil.webp" media="(max-width: 720px)" fetchpriority="high">
`,
  cuerpo: `<section class="heroe" aria-label="Portada">
<picture><source media="(max-width: 720px)" srcset="img/local/portada-movil.webp"><img src="img/local/portada.webp" width="1248" height="704" alt="El rincón de la barbería al anochecer: sillón negro, listones de madera y el poste encendido" fetchpriority="high"></picture>
<video id="video" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>
<button type="button" class="parar" id="parar" hidden aria-label="Parar el vídeo">${ico('<path class="p" d="M9 6v12M15 6v12"/><path class="s" d="M8 5.500l10 6.500-10 6.500z"/>')}</button>
<div class="titular"><h1><span class="linea"><span>Barbería</span></span> <span class="linea pinta">${pincel('de barrio')}</span> <span class="linea"><span>desde ${N.desde}</span></span></h1>
<div class="hazlo"><a class="boton grande" href="cita.html">Pedir cita</a><p class="estado" data-estado>Lunes a sábado</p><p class="mia" data-mia hidden></p></div></div>
</section>
<section class="cortes" aria-labelledby="t-corte">
<div class="cortes-txt" data-entra><h2 id="t-corte">Enséñale el corte ${pincel('que quieres')}</h2>
<p>Señálalo como en las revistas de peluquería. Toca el que más se le parezca, ajusta los lados y la barba, y va apuntado en tu cita.</p></div>
<ul class="tira" data-entra>${Object.entries(ESTILOS).map(([k, e]) => `<li><a href="corte.html#estilo=${k}"><img src="img/cortes/${k}-m.webp" width="600" height="900" alt="" loading="lazy"><span>${e.nombre}</span></a></li>`).join('')}</ul>
<p class="nota">${IA}</p>
</section>
<section class="cruce" aria-labelledby="t-pide" data-entra>
${foto('tijera', 1200, 1200, 'Corte a tijera sobre peine en el lateral de la cabeza', ' loading="lazy"')}
<div><h2 id="t-pide">Lo que ${pincel('más se pide')}</h2>
<ul class="carta carta-grande">
${de('corte', 'corte_barba', 'rapado', 'recorte_barba')}
</ul>
<p class="mas"><a href="servicios.html">Los ${SERVICIOS.length} servicios con su precio</a></p></div>
</section>
<section class="noche" aria-labelledby="t-hor">
${foto('sillon', 1536, 1024, 'Brazo cromado del sillón de barbero, con el poste encendido al fondo', ' loading="lazy"')}
<div data-entra><h2 id="t-hor">Entre semana ${pincel('hasta las nueve')}</h2>
<p class="entradilla">Sales de trabajar y todavía llegas.</p>${horas}
${peine}
<p class="sitio">${N.direccion}, ${N.ciudad}<br><a href="local.html">El local y el equipo</a></p></div>
</section>
${cierre}`,
});

/* ---------- Servicios ---------- */
const grupo = (g) => `<section class="grupo" aria-labelledby="g-${g}" data-entra><h2 id="g-${g}" tabindex="-1">${g}</h2><ul class="carta">\n${SERVICIOS.filter((s) => s.grupo === g).map(fila).join('\n')}\n</ul></section>`;
const CUANTOS = { 14: 'catorce' }[SERVICIOS.length] || String(SERVICIOS.length);
const tramo = (img, alt, ...gs) => `<div class="tramo" data-entra>${foto(img, 900, 1200, alt, ' loading="lazy"')}<div>${gs.map(grupo).join('\n')}</div></div>`;
pagina({
  id: 'servicios', archivo: 'servicios.html', titulo: 'Servicios y precios · Jean Barbershop, Guadalajara',
  desc: 'Precios y duración de los 14 servicios de Jean Barbershop en Guadalajara: corte, barba, tinte, mechas y cejas.',
  js: ['dias.js'], foto: true,
  cuerpo: `${cabecera(`Servicios ${pincel('y precios')}`, 'consola', 'Consola negra con la máquina, las tijeras, dos peines y el cepillo')}
<div class="lista"><nav class="saltos" aria-label="Tipos de servicio">${[['Pelo', 'rapado'], ['Barba', 'italiana'], ['Color', 'tinte_pelo'], ['Cejas', 'ceja']].map(([g, u]) => `<a href="#g-${g}">${util(u, '')}<span>${g}</span></a>`).join('')}</nav>
<p class="entrada">${may(CUANTOS)} servicios, desde ${Math.min(...SERVICIOS.map((s) => s.precio))}\u00a0€. Toca el tuyo y lo reservas.</p>
${tramo('nuca', 'La máquina haciendo un degradado en la nuca', 'Pelo')}
${tramo('navaja', 'Perfilado de barba a navaja', 'Barba')}
${tramo('color', 'Tinte con paletina y papel de aluminio', 'Color', 'Cejas')}
</div>
<p class="letra">Precios y duración de su ficha en Booksy, consultada el ${N.consultado}. En color, el precio final puede depender del largo y de la cantidad de pelo. Las fotos de personas son de ejemplo y están hechas con IA.</p>
${cierre}`,
});

/* ---------- Tu corte ---------- */
const radios = (k, leyenda, carpeta, w, h, extra = {}) => `<fieldset><legend>${leyenda}</legend><div class="muestras m-${k}">${Object.entries(CORTE[k]).map(([v, t]) => `<label><input type="radio" name="${k}" value="${v}"><img src="img/${carpeta}/${v}.webp" width="${w}" height="${h}" alt=""><span>${t}${extra[v] ? `<small>${extra[v]}</small>` : ''}</span></label>`).join('')}</div></fieldset>`;
pagina({
  id: 'corte', archivo: 'corte.html', titulo: 'Tu corte · Jean Barbershop, Guadalajara',
  desc: 'Mira seis cortes en foto, elige el número de la máquina en los lados y la barba, y añádelo a tu cita.',
  js: ['corte.js'],
  cabeza: `<link rel="preload" as="image" href="img/cortes/medio.webp" fetchpriority="high">
`,
  cuerpo: `<form id="probador" class="estudio" aria-label="Elige tu corte">
<div class="visor"><div class="espejo" id="espejo" role="img" aria-label="Foto del corte elegido">${Object.keys(ESTILOS).flatMap((k) => [['', 'frente'], ['-atras', 'atras']].map(([f, v]) => (k === 'medio' && !f ? `<img src="img/cortes/${k}.webp" width="900" height="1200" alt="" data-estilo="${k}" data-vista="${v}" class="ver" fetchpriority="high">` : `<img data-src="img/cortes/${k}${f}.webp" width="900" height="1200" alt="" data-estilo="${k}" data-vista="${v}">`))).join('')}</div></div>
<div class="mandos">
<div class="rotulo"><h1>${pincel('Tu', 'sobre')} corte</h1><div class="giro" role="group" aria-label="Lado de la foto"><button type="button" data-ver="frente" aria-pressed="true">De frente</button><button type="button" data-ver="atras" aria-pressed="false">${util('espejo', '')}Por detrás</button></div></div>
<fieldset><legend class="oculto">Corte</legend><div class="muestras m-estilo">${Object.entries(ESTILOS).map(([k, e]) => `<label><input type="radio" name="estilo" value="${k}"${k === 'medio' ? ' checked' : ''}><img src="img/cortes/${k}-mini.webp" width="240" height="300" alt=""><span>${e.nombre}</span></label>`).join('')}</div></fieldset>
${radios('lados', 'Lados', 'lados', 240, 240, MM)}
${radios('barba', 'Barba', 'barbas', 320, 240)}
<div class="resumen"><div class="resultado"><p id="corteTexto" class="frase" role="status">Medio arriba, lados al 1</p>
<p class="linea-precio" id="corteServicio">Corte caballero, 30 min</p></div>
<a class="boton grande" id="corteCita" href="cita.html"><span>Reservar <span class="linea-corta">con este corte</span></span> <b id="cortePrecio">14<i class="eur">&nbsp;€</i></b></a></div>
<noscript><p>Para cambiar la foto hace falta JavaScript.</p></noscript>
<p class="nota">${IA} Los lados y la barba van en tu cita, no cambian la foto. Cómo queda en tu pelo te lo dice el barbero.</p>
</div>
</form>`,
});

/* ---------- El local ---------- */
const semana = [1, 2, 3, 4, 5, 6, 0];
const corta = (d) => HORARIO[d].length ? HORARIO[d].map(([a, b]) => `${a} a ${b}`).join(' y ') : 'Cerrado';
const DUDAS = [
  ['datafono', '¿Cómo se paga?', `Con ${PAGOS}. Lo pone en el mostrador.`],
  ['libreta', '¿Puedo cambiar la cita?', 'Las veces que haga falta. En la pantalla Cita salen las tuyas: un botón las cambia y otro las anula.'],
  ['cronometro', '¿Cuánto se tarda?', `Un corte, ${minutos(servicio('corte').min)}. Con barba, ${minutos(servicio('corte_barba').min)}. Unas mechas, ${minutos(servicio('mechas').min)}: tráete una serie.`],
  ['telefono', '¿Abrís en festivos?', `Mejor una llamada que un paseo en balde: <a href="tel:${N.tel}">${N.telefono}</a>. Los domingos, cerrado.`],
];
pagina({
  id: 'local', archivo: 'local.html', titulo: 'Horario, dirección y equipo · Jean Barbershop, Guadalajara',
  desc: 'Horario de lunes a sábado, equipo, formas de pago, dirección y teléfono de Jean Barbershop, en la calle Felipe Solano Antelo 8A de Guadalajara.',
  foto: true,
  cuerpo: `${cabecera(`${pincel('El', 'sobre')} local`, 'mostrador', 'Mostrador negro bajo el rótulo de Jean Barbershop')}
<p class="estado entrada" data-estado>Lunes a sábado</p>
<div class="dos">
<section aria-labelledby="t-hor" data-entra><h2 id="t-hor">Horario</h2>
${peine}
<dl class="lista-horas">${semana.map((d) => `<div data-dia="${d}"><dt>${may(DIAS[d])}</dt><dd>${corta(d)}</dd></div>`).join('')}</dl></section>
<section aria-labelledby="t-donde" data-entra><h2 id="t-donde">${N.direccion}</h2>
${mapa}
<p class="bajo-mapa">${fuera(N.mapa, 'Abrir en Google Maps')} <a href="tel:${N.tel}">Llamar al ${N.telefono}</a></p></section>
</div>
<section class="cruce" aria-labelledby="t-equipo" data-entra>
${foto('poste', 1024, 1200, 'El poste de barbero encendido junto a la ventana, al anochecer', ' loading="lazy"')}
<div><h2 id="t-equipo">Quién ${pincel('te corta')}</h2>
<ul class="carta equipo">${EQUIPO.map((b) => `<li><a href="cita.html#barbero=${b.id}"><span class="nom">${b.nombre}</span><span class="pre-texto">Pedir cita</span></a></li>`).join('')}</ul></div></section>
<section class="banda" aria-labelledby="t-dudas" data-entra><h2 id="t-dudas">Antes ${pincel('de venir')}</h2>
<dl class="dudas">${DUDAS.map(([o, p, r]) => `<div><dt>${objeto(o)}${p}</dt><dd>${r}</dd></div>`).join('')}</dl></section>
<p class="letra">Horario y pagos, los que se leen en su local. Equipo, de su ficha en Booksy, donde también están ${fuera(N.booksy, 'las reseñas')}. Del ${N.consultado}. Plano: © ${fuera('https://www.openstreetmap.org/copyright', 'colaboradores de OpenStreetMap')}.</p>`,
});

/* ---------- Cita ---------- */
const casilla = (s) => `<label class="ficha"><input type="checkbox" name="servicio" value="${s.id}"><span>${util(s.id, '')}<span class="que">${s.nombre}<small>${minutos(s.min)}</small></span> <b>${pizarra(precio(s))}</b></span></label>`;
pagina({
  id: 'cita', archivo: 'cita.html', titulo: 'Pedir cita · Jean Barbershop, Guadalajara',
  desc: 'Elige servicio, barbero, día y hora en Jean Barbershop, y cambia o anula tu cita cuando quieras.',
  js: ['cita.js'],
  cuerpo: `<h1 id="t-cita" tabindex="-1">${pincel('Pedir', 'sobre')} cita</h1>
<noscript><p class="entrada">Para reservar aquí hace falta JavaScript. Puedes <a href="${N.booksy}">reservar en Booksy</a> o llamar al <a href="tel:${N.tel}">${N.telefono}</a>.</p></noscript>
<section class="hecha" id="hecha" aria-labelledby="hechaTitulo" hidden>
<div class="hecha-cuerpo">${objeto('campanilla', 'objeto campana', '')}<h2 id="hechaTitulo" tabindex="-1">Reservada</h2>
<p class="cuando"><span id="hechaDia"></span> <b id="hechaHora"></b></p>
<p class="sitio">${N.direccion}, ${N.ciudad}</p>
<p class="guardada" id="guardada"></p>
<div class="hecha-acc"><button type="button" class="boton claro" id="calendario">Añadir al calendario</button><button type="button" class="enlace" id="hechaCambiar">Cambiarla</button><button type="button" class="enlace" id="otra">Pedir otra</button></div></div>
<div class="hecha-lado"><dl id="hechaResumen"></dl>
<p><strong>Es una demostración.</strong> Esta reserva solo está en tu navegador y la barbería no la ha recibido. Para ir de verdad, ${fuera(enlaceBooksy(), 'resérvala en Booksy').replace('<a ', '<a id="booksy" ')} o llama al <a href="tel:${N.tel}">${N.telefono}</a>.</p></div>
</section>
<section class="mias" id="mias" aria-labelledby="t-mias" hidden><h2 id="t-mias">Tus citas</h2><ul id="listaMias"></ul></section>
<div class="mesa" id="mesa">
<form id="cita" class="pasos" novalidate autocomplete="on">
<fieldset><legend>${util('corte', '')}¿Qué te haces?</legend>${['Pelo', 'Barba', 'Color', 'Cejas'].map((g) => `<div class="fichas" role="group" aria-labelledby="c-${g}"><p id="c-${g}">${g}</p>${SERVICIOS.filter((s) => s.grupo === g).map(casilla).join('')}</div>`).join('')}
<p class="consejo" id="consejo" role="status"></p></fieldset>
<fieldset><legend>${objeto('sillon')}¿Con quién?</legend><div class="opciones"><label class="ficha"><input type="radio" name="barbero" value="" checked><span>El que esté libre</span></label>${EQUIPO.map((b) => `<label class="ficha"><input type="radio" name="barbero" value="${b.id}"><span>${b.nombre}</span></label>`).join('')}</div></fieldset>
<fieldset><legend id="t-dia">${objeto('calendario')}¿Qué día?</legend><div class="semana" aria-hidden="true">${'LMXJVSD'.split('').map((d) => `<span>${d}</span>`).join('')}</div><div class="calendario" id="dias"></div></fieldset>
<fieldset><legend>${objeto('reloj')}¿A qué hora?</legend><div id="horas"></div></fieldset>
<fieldset><legend>${objeto('libreta')}<label for="nombre">¿A nombre de quién?</label></legend><input type="text" class="campo" id="nombre" name="nombre" maxlength="40" autocomplete="given-name" enterkeyhint="done" aria-describedby="n-nombre"><p class="nota" id="n-nombre">Tu nombre se queda en tu navegador. <a href="privacidad.html">Privacidad</a></p></fieldset>
</form>
<aside class="ticket" aria-labelledby="t-ticket">
<h2 id="t-ticket">Tu cita</h2>
<p class="avance" aria-hidden="true"><i></i><i></i><i></i><i></i></p>
<img id="ticketFoto" width="240" height="300" alt="" hidden>
<dl id="resumen"><div><dt>Servicio</dt><dd>Sin elegir</dd></div></dl>
<button type="button" class="enlace" id="quitarCorte" hidden>Quitar el corte elegido</button>
<p class="total">Total <b id="total">0<i class="eur">&nbsp;€</i></b></p>
<p class="error" id="aviso" role="alert"></p>
<button type="submit" form="cita" class="boton grande" id="reservar">Reservar</button>
<button type="button" class="enlace" id="dejarCambio" hidden>Dejarla como estaba</button>
<p>Demostración: no llega a la barbería.</p>
</aside>
</div>
<button type="submit" form="cita" class="boton reservar-movil" id="reservarMovil" hidden><span class="avance" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span id="reservarQue">Reservar</span> <b id="reservarPrecio"></b></button>`,
});

/* ---------- 404 ---------- */
pagina({
  id: 'error', archivo: '404.html', base: true, chat: false, titulo: 'Página no encontrada · Jean Barbershop', desc: 'Esta página no existe. Vuelve al inicio de Jean Barbershop o mira los precios.',
  foto: true, cuerpo: `${cabecera(`Aquí no hay ${pincel('nada que cortar')}`, 'sillon', 'Sillón de barbero vacío')}
<p class="entrada">Esta página no existe: la dirección está mal escrita o ha cambiado.</p>
<p><a class="boton claro grande" href="./">Ir al inicio</a></p>`,
});

/* ---------- Privacidad ---------- */
const IW = 'https://impactwere.com/legal.html';
pagina({
  id: 'legal', archivo: 'privacidad.html', chat: false, titulo: 'Aviso legal y privacidad · Jean Barbershop (propuesta)', desc: 'Quién publica esta propuesta, qué datos trata (ninguno), qué guarda tu navegador y los créditos de fotos y letras.',
  cuerpo: `<div class="legal">
<h1>Aviso legal y privacidad</h1>
<p>Actualizada el 28 de diciembre de 2026.</p>
<h2 id="aviso">Quién publica esta página</h2>
<p>Es una demostración que ImpactWere ha preparado para enseñar a Jean Barbershop cómo podría ser su web. No es su web oficial, no habla en su nombre y no recibe citas, pagos ni mensajes: <strong>las reservas que se hacen aquí son de demostración y no llegan a la barbería</strong>.</p>
<ul><li>Titular: ImpactWere · NIF 03249196D</li><li>Domicilio: Travesía Medina, 2, Guadalajara</li><li>Contacto: <a href="mailto:impactwere@gmail.com">impactwere@gmail.com</a></li></ul>
<p>Aviso legal completo: <a href="${IW}#aviso">impactwere.com/legal.html</a>.</p>
<p>Los precios, la dirección y los nombres del equipo salen de la ficha pública de Jean Barbershop en Booksy; el teléfono, de su ficha pública en Fresha. El horario y las formas de pago son los que se leen en su local. Todo, del ${N.consultado}. Son orientativos hasta que el negocio los confirme.</p>
<h2 id="privacidad">Qué datos tratamos</h2>
<p>Ninguno llega a ImpactWere ni a la barbería. No hay cuentas ni formularios que se envíen: el nombre y la cita que pones en «Pedir cita» se quedan en tu navegador. Los botones de WhatsApp, Google Maps, Google y Booksy abren esas páginas solo cuando los pulsas, y desde ahí se aplican sus condiciones: política de privacidad de <a href="https://www.whatsapp.com/legal/privacy-policy-eea" target="_blank" rel="noopener noreferrer">WhatsApp</a>, de <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google</a> y de <a href="https://booksy.com/es-es/p/privacy" target="_blank" rel="noopener noreferrer">Booksy</a>. Si llamas, la llamada es entre tú y la barbería.</p>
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
<h2 id="creditos">Fotos, letras y créditos</h2>
<ul>
<li>Fotos del local: hechas a partir de fotos reales de Jean Barbershop y <strong>retocadas con inteligencia artificial</strong> (ChatGPT): la luz de noche, el orden y algunos detalles no son exactamente los del local. El vídeo de la portada se generó con IA (Dreamina) desde una de esas fotos y su poste se repasó por ordenador.</li>
<li>Fotos de personas (los seis cortes, las muestras de lados y barba y las escenas de corte, afeitado y color): <strong>generadas con IA</strong> (ChatGPT). Esas personas no existen: no son clientes, ni barberos, ni trabajos de la barbería.</li>
<li>Fotos de los útiles que acompañan a cada servicio y de los objetos que marcan los pasos de la cita y las dudas: generadas con IA. Son orientativas: no enseñan el material exacto del local.</li>
<li>El nombre, el rótulo y la identidad de Jean Barbershop son de su titular. El rótulo está sacado de una foto de su pared y se cambiaría por su archivo original.</li>
<li>Plano: datos de <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">colaboradores de OpenStreetMap</a>, licencia ODbL.</li>
<li>Letras Sofia Sans Extra Condensed (<a href="fuentes/OFL-sofia-sans.txt">licencia</a>), Norican (<a href="fuentes/OFL-norican.txt">licencia</a>) y Hanken Grotesk (<a href="fuentes/OFL-hanken-grotesk.txt">licencia</a>): SIL Open Font License 1.1, servidas desde esta web.</li>
</ul>
</div>`,
});

/* ---------- Derivados ---------- */
fs.writeFileSync('ficha.json', JSON.stringify({ telefono: N.telefono, direccion: N.direccion, precios: Object.fromEntries(SERVICIOS.map((s) => [s.nombre, s.precio])) }, null, 1));
fs.writeFileSync('img/icono.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path fill="#110f0d" d="M0 0H64V64H0Z"/><path fill="#c8202c" d="M0 54H64V64H0Z"/><path fill="#f3ecdf" d="M31 8h13v26q0 14-14 14-13 0-14-13l10-1q0 5 3 5t2-6z"/></svg>`);
fs.writeFileSync('robots.txt', 'User-agent: *\nDisallow: /\n');
fs.writeFileSync('verificar.json', JSON.stringify({ demo: true, imagenes_ia: true, tienda: false, restaurante: false, aceptados: { 'RE-04': 'marco.js va antes que nada a propósito: impide meter la web dentro de otra página' }, asistente: { abrir: '#abrirChat', entrada: '#chatTexto' } }, null, 1));
fs.writeFileSync('_config.yml', '# GitHub Pages: lo interno no se publica\nexclude:\n  - README.md\n  - DESIGN.md\n  - CLAUDE.md\n  - construir.mjs\n  - package.json\n  - verificar.json\n  - ficha.json\n  - fuente/\n  - pruebas/\n');
console.log('Páginas escritas');
