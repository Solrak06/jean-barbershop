// «Tu corte»: seis cortes, de frente y por detrás, los lados y la barba. Lo elegido se va a la cita.
import { ESTILOS, CORTE, corteValido, estiloDe, textoCorte, servicioDeCorte, servicio, precio, minutos, pizarra } from './datos.js';
import { leer, guardar, leerCita, guardarCita } from './almacen.js';
const $ = (id) => document.getElementById(id), form = $('probador'), espejo = $('espejo');
const fotos = [...espejo.querySelectorAll('img')], giros = [...document.querySelectorAll('[data-ver]')];
let vista = 'frente', turno = 0;
const mueve = document.documentElement.classList.contains('mueve'), ORDEN = Object.keys(ESTILOS);
// cada foto se pide la primera vez que hace falta
const pedir = (i) => { if (i?.dataset.src) { i.src = i.dataset.src; delete i.dataset.src; } };
// La pasada: la foto nueva entra barrida en diagonal, con un filo de luz, como si la máquina la fuera descubriendo. «sentido» 1 va hacia la derecha.
const PASADA = { duration: 520, easing: 'cubic-bezier(.45, .05, .15, 1)' }, BORDE = { 1: ['0%', '-20%', '120%', '100%'], [-1]: ['100%', '120%', '-20%', '0%'] };
const filo = document.createElement('i'); filo.className = 'filo'; espejo.append(filo);
function ensenar(i, sentido) {
  const antes = espejo.querySelector('.ver'), mio = ++turno; if (!i || antes === i) return;
  pedir(i);
  const cambiar = () => {
    if (mio !== turno) return; // ya se ha pedido otra
    fotos.forEach((f) => { f.classList.toggle('ver', f === i); f.classList.toggle('antes', mueve && !!sentido && f === antes); });
    if (!mueve || !sentido) return;
    const [a, b, c2, d] = BORDE[sentido], lado = sentido === 1 ? '0%' : '100%', ancho = '4px';
    const tapa = (x, y) => (sentido === 1 ? `polygon(0% 0%, ${x} 0%, ${y} 100%, 0% 100%)` : `polygon(${lado} 0%, ${x} 0%, ${y} 100%, ${lado} 100%)`), raya = (x, y) => `polygon(calc(${x} - ${ancho}) 0%, ${x} 0%, ${y} 100%, calc(${y} - ${ancho}) 100%)`;
    filo.animate([{ clipPath: raya(a, b), opacity: 1 }, { clipPath: raya(c2, d), opacity: 1 }], PASADA);
    i.animate([{ clipPath: tapa(a, b) }, { clipPath: tapa(c2, d) }], PASADA).finished.then(() => antes?.classList.remove('antes'), () => {});
  };
  i.decode().then(cambiar, cambiar);
}
// Los lados y la barba: encima de la foto van solo esas dos zonas, más largas o más cortas, y se mezclan según lo elegido (img/cortes/capas, de lados.py)
const capas = document.createElement('div'), PELO = { no: 0, perfilada: .4, corta: .7, larga: 1 }; let deQuien = '', espera = 0; capas.className = 'capas';
capas.append(...['lados-menos', 'lados-mas', 'barba-menos', 'barba-mas'].map((t) => { const i = document.createElement('img'); i.alt = ''; i.dataset.capa = t; i.width = 900; i.height = 1200; return i; })); espejo.append(capas);
function retocar(k) {
  const n = +c.lados, b = +ESTILOS[k].lados, op = { 'lados-menos': n < b ? (b - n) / b : 0, 'lados-mas': n > b ? (n - b) / (4 - b) : 0, 'barba-menos': c.barba === 'no' ? 1 : 0, 'barba-mas': PELO[c.barba] };
  const poner = () => [...capas.children].forEach((i) => { const t = i.dataset.capa, o = k === 'alto' && t.endsWith('menos') ? 0 : op[t]; if (o && i.dataset.de !== k) { i.dataset.de = k; i.src = `img/cortes/capas/${k}-${t}.webp`; } i.style.opacity = o; });
  clearTimeout(espera); capas.classList.toggle('fuera', vista !== 'frente' || (listo && deQuien !== k)); if (vista !== 'frente') return;
  if (!listo || deQuien === k) { deQuien = k; capas.classList.remove('fuera'); return poner(); }
  espera = setTimeout(() => { deQuien = k; poner(); Promise.allSettled([...capas.children].filter((i) => +i.style.opacity).map((i) => i.decode())).then(() => { if (deQuien === k && vista === 'frente') capas.classList.remove('fuera'); }); }, mueve ? 560 : 0); // cuando acaba la pasada
}
// un número o una frase que cambia sube a su sitio
const escribir = (e, t) => { if (e.textContent === t) return; const era = e.textContent; pizarra(e, t); if (mueve && era && listo) e.animate([{ transform: 'translateY(45%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2, .7, .2, 1)' }); };
let listo = false;
const poner = (k, barba) => { const { arriba, fade, lados } = ESTILOS[k]; return { arriba, fade, lados, barba }; };
let c = leer('jean-corte'); if (!corteValido(c) || !estiloDe(c)) c = poner('medio', 'no');
function deEnlace() {
  const k = new URLSearchParams(location.hash.slice(1)).get('estilo'); if (!k || !Object.hasOwn(ESTILOS, k)) return;
  c = poner(k, c.barba); history.replaceState(null, '', location.pathname);
}
function pintar(sentido = 1) {
  const k = estiloDe(c), marcar = (n, v) => { const i = form.querySelector(`[name=${n}][value="${v}"]`); if (i) i.checked = true; };
  marcar('estilo', k); marcar('lados', c.lados); marcar('barba', c.barba);
  ensenar(fotos.find((i) => i.dataset.estilo === k && i.dataset.vista === vista), listo ? sentido : 0);
  retocar(k);
  giros.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ver === vista)));
  espejo.setAttribute('aria-label', `Foto de ejemplo, ${vista === 'frente' ? 'de frente' : 'por detrás'}: ${ESTILOS[k].nombre.toLowerCase()}`);
  const sv = servicio(servicioDeCorte(c));
  escribir($('corteTexto'), textoCorte(c)); escribir($('cortePrecio'), precio(sv)); escribir($('corteServicio'), `${sv.nombre}, ${minutos(sv.min)}`);
  guardar('jean-corte', c);
}
form.addEventListener('change', ({ target: { name, value } }) => {
  if (name === 'estilo' && Object.hasOwn(ESTILOS, value)) return ir(value);
  if (Object.hasOwn(CORTE, name)) c = { ...c, [name]: value };
  if (vista === 'atras' && name === 'barba') vista = 'frente'; // la barba solo se ve de frente
  pintar();
});
// pasa a otro corte: la foto se barre hacia el lado al que se va y la miniatura elegida se pone en medio
function ir(k) {
  const s = ORDEN.indexOf(k) >= ORDEN.indexOf(estiloDe(c)) ? -1 : 1; c = poner(k, c.barba); pintar(s); centrar(mueve ? 'smooth' : 'instant');
}
// en el móvil la foto se pasa con el dedo
{ let x = null, y = 0;
  espejo.addEventListener('pointerdown', (e) => { x = e.pointerType === 'mouse' ? null : e.clientX; y = e.clientY; });
  espejo.addEventListener('pointercancel', () => { x = null; });
  espejo.addEventListener('pointerup', (e) => { if (x === null) return; const dx = e.clientX - x, dy = e.clientY - y; x = null; if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.4) return; const k = ORDEN[ORDEN.indexOf(estiloDe(c)) + (dx < 0 ? 1 : -1)]; if (k) ir(k); });
}
giros.forEach((b) => b.addEventListener('click', () => { vista = b.dataset.ver; pintar(vista === 'atras' ? -1 : 1); adelantar(vista); }));
$('corteCita').addEventListener('click', () => { const a = leerCita(), otros = a.servicios.filter((x) => !['corte', 'corte_barba', 'rapado', 'recorte_barba'].includes(x)); guardarCita({ ...a, servicios: [servicioDeCorte(c), ...otros], corte: c }); });
addEventListener('hashchange', () => { deEnlace(); pintar(); });
// solo se mueve la tira, nunca la página
function centrar(behavior) { const m = form.querySelector('[name=estilo]:checked').parentElement, t = m.parentElement; t.scrollBy({ left: m.getBoundingClientRect().left - t.getBoundingClientRect().left - (t.clientWidth - m.offsetWidth) / 2, behavior }); }
deEnlace(); pintar(); centrar('instant'); listo = true;
// con la página ya quieta se adelantan las de frente, para que el cambio sea inmediato; las de atrás, cuando alguien gira la foto
const adelantar = (v) => { if (!navigator.connection?.saveData) fotos.filter((i) => i.dataset.vista === v).forEach(pedir); };
addEventListener('load', () => (window.requestIdleCallback || setTimeout)(() => adelantar('frente')));
