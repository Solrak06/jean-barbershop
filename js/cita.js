import { servicio, euros, precio, minutos, enlaceBooksy, barbero } from './datos.js';
import { ahoraMadrid, sumar, horas, diaSemana, festivo, DIAS, aHora, fechaLarga } from './horario.js';
import { total, duracion, textoTotal } from './motor.js';
import { leerCita, guardarCita } from './almacen.js';

const $ = (id) => document.getElementById(id), form = $('cita');
let c = leerCita();
const pedido = new URLSearchParams(location.hash.slice(1)).get('servicio');
if (servicio(pedido)) { if (!c.servicios.includes(pedido)) c.servicios = [pedido]; history.replaceState(null, '', location.pathname); }

const nodo = (t, cls, txt) => { const e = document.createElement(t); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
function ficha(name, value, texto, detalle, marcado, apagado) {
  const l = nodo('label', 'ficha'), i = nodo('input'), s = nodo('span', '', texto);
  Object.assign(i, { type: 'radio', name, value, checked: marcado, disabled: apagado });
  if (detalle) s.append(' ', nodo('small', '', detalle));
  l.append(i, s); return l;
}
function pintar() {
  const ahora = ahoraMadrid(), dur = duracion(c.servicios);
  form.querySelectorAll('[name=servicio]').forEach((i) => { i.checked = c.servicios.includes(i.value); });
  form.querySelectorAll('[name=barbero]').forEach((i) => { i.checked = i.value === (c.barbero || ''); });
  if (c.dia && !horas(c.dia, dur, ahora).length) { c.dia = null; c.hora = null; }
  const dias = Array.from({ length: 10 }, (_, i) => sumar(ahora.hoy, i));
  if (c.dia && !dias.includes(c.dia)) dias.push(c.dia);
  $('dias').replaceChildren(...dias.map((f, i) => {
    const sin = !horas(f, dur, ahora).length;
    const n = i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : `${DIAS[diaSemana(f)].slice(0, 3)} ${+f.slice(8)}`;
    return ficha('dia', f, n[0].toUpperCase() + n.slice(1), !diaSemana(f) ? 'cerrado' : sin ? 'sin tiempo' : festivo(f) ? 'consulta' : '', f === c.dia, sin);
  }));
  const hs = c.dia ? horas(c.dia, dur, ahora) : [];
  if (c.hora != null && !hs.includes(c.hora)) { if (c.dia && horas(c.dia, dur, ahora).length && c.hora % 30) hs.push(c.hora); else c.hora = null; }
  $('horas').replaceChildren(...(hs.length ? hs.sort((a, b) => a - b).map((m) => ficha('hora', m, aHora(m), '', m === c.hora, false)) : [nodo('p', '', 'Elige antes el día.')]));

  const filas = [
    ...(c.servicios.length ? c.servicios.map((x) => [servicio(x).nombre, precio(servicio(x))]) : [['Servicio', 'Sin elegir']]),
    ['Barbero', c.barbero ? barbero(c.barbero).nombre : 'El que esté libre'],
    ['Día', c.dia ? fechaLarga(c.dia) : 'Sin elegir'], ['Hora', c.hora != null ? aHora(c.hora) : 'Sin elegir'],
    ...(c.servicios.length ? [['Duración', minutos(dur)]] : []),
  ];
  $('resumen').replaceChildren(...filas.map(([a, b]) => { const d = nodo('div'); d.append(nodo('dt', '', a), nodo('dd', '', b)); return d; }));
  $('total').textContent = c.servicios.length ? textoTotal(c.servicios) : euros(0);
  // Booksy se abre con el servicio más largo; el resto se añade allí
  const [uno, ...resto] = c.servicios.map(servicio).sort((a, b) => b.min - a.min);
  $('confirmar').href = enlaceBooksy(uno);
  $('notaBooksy').textContent = (resto.length ? `En Booksy, pulsa «Añadir otro servicio» para sumar ${resto.map((s) => s.nombre.toLowerCase()).join(' y ')}. ` : '') + (festivo(c.dia || '') ? `Ese día es ${festivo(c.dia)}: comprueba que abren. ` : '') + 'La cita existe cuando la confirmas en Booksy: allí se ven las horas libres.';

  const junto = c.servicios.includes('corte') && c.servicios.includes('recorte_barba');
  const k = $('consejo');
  if (junto !== !!k.firstChild) {
    k.replaceChildren();
    if (junto) { const b = nodo('button', 'enlace', `Cambiar a Corte + barba, ${euros(20)}`); b.type = 'button'; b.addEventListener('click', () => { c.servicios = ['corte_barba', ...c.servicios.filter((x) => !['corte', 'recorte_barba'].includes(x))]; pintar(); form.querySelector('[value=corte_barba]').focus(); }); k.append(`Por separado son ${euros(total(['corte', 'recorte_barba']))}. `, b); }
  }
  guardarCita(c);
}
form.addEventListener('change', (ev) => {
  const { name, value } = ev.target;
  if (name === 'servicio') c.servicios = [...form.querySelectorAll('[name=servicio]:checked')].map((i) => i.value);
  if (name === 'barbero') c.barbero = value || null;
  if (name === 'dia') c.dia = value;
  if (name === 'hora') c.hora = +value;
  pintar();
  if (name === 'dia' || name === 'hora') form.querySelector(`[name=${name}]:checked`)?.focus({ preventScroll: true });
});
form.addEventListener('submit', (ev) => ev.preventDefault());
addEventListener('jean:cita', () => { c = leerCita(); pintar(); });
addEventListener('hashchange', () => { const s = new URLSearchParams(location.hash.slice(1)).get('servicio'); if (servicio(s)) { c.servicios = [s]; pintar(); } });
pintar();
