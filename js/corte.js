// «Tu corte»: seis cortes, de frente y por detrás, los lados y la barba. Lo elegido se va a la cita.
import { ESTILOS, CORTE, corteValido, estiloDe, textoCorte, servicioDeCorte, servicio, precio, minutos } from './datos.js';
import { leer, guardar, leerCita, guardarCita } from './almacen.js';
const $ = (id) => document.getElementById(id), form = $('probador'), espejo = $('espejo');
const fotos = [...espejo.querySelectorAll('img')], giros = [...document.querySelectorAll('[data-ver]')];
let vista = 'frente';
// cada foto se pide la primera vez que hace falta
const pedir = (i) => { if (i?.dataset.src) { i.src = i.dataset.src; delete i.dataset.src; } };
const poner = (k, barba) => { const { arriba, fade, lados } = ESTILOS[k]; return { arriba, fade, lados, barba }; };
let c = leer('jean-corte'); if (!corteValido(c) || !estiloDe(c)) c = poner('medio', 'no');
function deEnlace() {
  const k = new URLSearchParams(location.hash.slice(1)).get('estilo'); if (!k || !Object.hasOwn(ESTILOS, k)) return;
  c = poner(k, c.barba); history.replaceState(null, '', location.pathname);
}
function pintar() {
  const k = estiloDe(c), marcar = (n, v) => { const i = form.querySelector(`[name=${n}][value="${v}"]`); if (i) i.checked = true; };
  marcar('estilo', k); marcar('lados', c.lados); marcar('barba', c.barba);
  fotos.forEach((i) => { const si = i.dataset.estilo === k && i.dataset.vista === vista; if (si) pedir(i); i.classList.toggle('ver', si); });
  giros.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ver === vista)));
  espejo.setAttribute('aria-label', `Foto de ejemplo, ${vista === 'frente' ? 'de frente' : 'por detrás'}: ${ESTILOS[k].nombre.toLowerCase()}`);
  const sv = servicio(servicioDeCorte(c));
  $('corteTexto').textContent = textoCorte(c); $('cortePrecio').textContent = precio(sv); $('corteServicio').textContent = `${sv.nombre}, ${minutos(sv.min)}`;
  guardar('jean-corte', c);
}
form.addEventListener('change', ({ target: { name, value } }) => {
  if (name === 'estilo' && Object.hasOwn(ESTILOS, value)) c = poner(value, c.barba);
  else if (Object.hasOwn(CORTE, name)) c = { ...c, [name]: value };
  pintar();
});
giros.forEach((b) => b.addEventListener('click', () => { vista = b.dataset.ver; pintar(); adelantar(vista); }));
$('corteCita').addEventListener('click', () => { const a = leerCita(), otros = a.servicios.filter((x) => !['corte', 'corte_barba', 'rapado', 'recorte_barba'].includes(x)); guardarCita({ ...a, servicios: [servicioDeCorte(c), ...otros], corte: c }); });
addEventListener('hashchange', () => { deEnlace(); pintar(); });
deEnlace(); pintar();
// solo se mueve la tira, nunca la página
{ const m = form.querySelector('[name=estilo]:checked').parentElement, t = m.parentElement; t.scrollLeft += m.getBoundingClientRect().left - t.getBoundingClientRect().left - (t.clientWidth - m.offsetWidth) / 2; }
// con la página ya quieta se adelantan las de frente, para que el cambio sea inmediato; las de atrás, cuando alguien gira la foto
const adelantar = (v) => { if (!navigator.connection?.saveData) fotos.filter((i) => i.dataset.vista === v).forEach(pedir); };
addEventListener('load', () => (window.requestIdleCallback || setTimeout)(() => adelantar('frente')));
