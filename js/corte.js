// Probador: cambia el dibujo según lo elegido y se lo lleva a la cita.
import { CORTE, corteValido, textoCorte, servicioDeCorte, servicio, precio, minutos } from './datos.js';
import { leer, guardar, leerCita, guardarCita } from './almacen.js';
const $ = (id) => document.getElementById(id), form = $('probador'), svg = $('cabeza');
const LADOS = [.05, .3, .5, .68, .84], FADE = { no: [196, 200], bajo: [300, 400], medio: [225, 350], alto: [165, 285] };
let c = leer('jean-corte'); if (!corteValido(c)) c = { arriba: 'medio', lados: '1', fade: 'medio', barba: 'corta' };
function pintar() {
  for (const k of Object.keys(CORTE)) { const i = form.querySelector(`[name=${k}][value="${c[k]}"]`); if (i) i.checked = true; }
  svg.querySelectorAll('[data-arriba]').forEach((e) => e.classList.toggle('ver', e.dataset.arriba === c.arriba));
  svg.querySelectorAll('[data-mechon]').forEach((e) => e.classList.toggle('ver', e.dataset.mechon === c.arriba));
  svg.querySelectorAll('[data-barba]').forEach((e) => e.classList.toggle('ver', e.dataset.barba === c.barba));
  // el pelo va de lleno a corto entre esas dos alturas; rapado arriba nunca llega a lleno
  const [y1, y2] = FADE[c.fade], fin = LADOS[c.lados], ini = c.arriba === 'rapado' ? Math.max(.55, fin) : 1, p = (y) => String((y - 80) / 370), s = (n) => svg.querySelector(`.f${n}`);
  s(0).setAttribute('stop-opacity', ini); s(1).setAttribute('offset', p(y1)); s(1).setAttribute('stop-opacity', ini);
  s(2).setAttribute('offset', p(y2)); s(2).setAttribute('stop-opacity', fin); s(3).setAttribute('stop-opacity', c.fade === 'no' ? fin : fin * .7);
  const sv = servicio(servicioDeCorte(c)), t = textoCorte(c);
  svg.setAttribute('aria-label', `Dibujo de perfil: ${t}`);
  $('corteTexto').textContent = t; $('cortePrecio').textContent = precio(sv); $('corteServicio').textContent = `${sv.nombre}, ${minutos(sv.min)}`;
  guardar('jean-corte', c);
}
form.addEventListener('change', (e) => { if (Object.hasOwn(CORTE, e.target.name)) { c = { ...c, [e.target.name]: e.target.value }; pintar(); } });
$('corteCita').addEventListener('click', () => { const a = leerCita(), otros = a.servicios.filter((x) => !['corte', 'corte_barba', 'rapado', 'recorte_barba'].includes(x)); guardarCita({ ...a, servicios: [servicioDeCorte(c), ...otros], corte: c }); });
pintar();
