// Pantalla Cita: elegir, reservar, cambiar y anular. Es una demostración: las reservas se quedan en este navegador.
import { NEGOCIO as N, servicio, barbero, euros, precio, minutos, enlaceBooksy, textoCorte, estiloDe, pizarra } from './datos.js';
import { ahoraMadrid, sumar, horas, diaSemana, festivo, tramos, fechaLarga, corta, enUTC, MESES } from './horario.js';
import { total, duracion, textoTotal } from './motor.js';
import { leerCita, guardarCita, leerReservas, guardarReservas } from './almacen.js';

const $ = (id) => document.getElementById(id), form = $('cita');
const may = (t) => t[0].toUpperCase() + t.slice(1);
const nodo = (t, cls, txt) => { const e = document.createElement(t); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
let c = leerCita(), cambiando = null, hecha = null, diaPintado = null;
const mueve = document.documentElement.classList.contains('mueve');
function deEnlace() {
  const q = new URLSearchParams(location.hash.slice(1)), s = q.get('servicio'), b = q.get('barbero'), d = q.get('dia'), { hoy } = ahoraMadrid();
  if (servicio(s) && !c.servicios.includes(s)) c.servicios = [s];
  if (barbero(b)) c.barbero = b;
  if (/^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) && d >= hoy && d <= sumar(hoy, 60)) { c.dia = d; c.hora = null; }
  if (location.hash && location.hash !== '#contenido') history.replaceState(null, '', location.pathname);
}
const reservas = () => leerReservas(ahoraMadrid().hoy);
const otras = () => reservas().filter((r) => r.id !== cambiando);
const tuya = (f, m, dur) => otras().some((r) => r.dia === f && m < r.hora + duracion(r.servicios) && r.hora < m + dur);
const libres = (f, dur, ahora) => (festivo(f) ? [] : horas(f, dur, ahora).filter((m) => !tuya(f, m, dur)));

function celda(name, value, texto, nombre, detalle, marcado, apagado) {
  const l = nodo('label', 'ficha'), i = nodo('input'), s = nodo('span', '', texto);
  Object.assign(i, { type: 'radio', name, value, checked: marcado, disabled: apagado }); i.setAttribute('aria-label', nombre);
  if (detalle) s.append(nodo('small', '', detalle));
  l.append(i, s); return l;
}
function pintar() {
  const ahora = ahoraMadrid(), dur = duracion(c.servicios);
  form.querySelectorAll('[name=servicio]').forEach((i) => { i.checked = c.servicios.includes(i.value); });
  form.querySelectorAll('[name=barbero]').forEach((i) => { i.checked = i.value === (c.barbero || ''); });
  if ($('nombre').value.trim() !== c.nombre) $('nombre').value = c.nombre;
  let quitado = '';
  if (c.dia && !libres(c.dia, dur, ahora).length) { c.dia = null; c.hora = null; quitado = 'Ese día ya no da tiempo: elige otro.'; }

  // calendario: semanas enteras de lunes a domingo; el domingo ya empieza por la siguiente
  const ds = diaSemana(ahora.hoy), lunes = sumar(ahora.hoy, ds === 0 ? 1 : 1 - ds);
  let n = 21; while (c.dia && sumar(lunes, n - 1) < c.dia && n < 84) n += 7;
  let mes = '';
  $('dias').replaceChildren(...Array.from({ length: n }, (_, i) => sumar(lunes, i)).map((f) => {
    const no = f < ahora.hoy || !libres(f, dur, ahora).length, m = MESES[+f.slice(5, 7) - 1];
    const det = f === ahora.hoy ? 'hoy' : !tramos(f).length ? '' : festivo(f) ? 'llama' : m !== mes ? m.slice(0, 3) : '';
    mes = m;
    return celda('dia', f, +f.slice(8), `${may(fechaLarga(f))}${f < ahora.hoy ? ', ya pasó' : !tramos(f).length ? ', cerrado' : festivo(f) ? `, ${festivo(f)}: llama para saber si abren` : no ? ', sin tiempo' : ''}`, det, f === c.dia, no);
  }));
  const hs = c.dia ? horas(c.dia, dur, ahora) : [];
  if (c.hora !== null && c.dia) {
    if (!hs.includes(c.hora) && c.hora % 30 && tramos(c.dia).some(([a, b]) => c.hora >= a && c.hora + dur <= b) && !(c.dia === ahora.hoy && c.hora < ahora.min)) hs.push(c.hora);
    if (!hs.includes(c.hora) || tuya(c.dia, c.hora, dur)) { quitado = `A las ${corta(c.hora)} no puede ser: elige otra hora.`; c.hora = null; }
  }
  hs.sort((a, b) => a - b);
  $('horas').classList.toggle('llegan', c.dia !== diaPintado); diaPintado = c.dia; // las horas entran solo al cambiar de día
  $('horas').replaceChildren(...(hs.length ? [['Mañana', hs.filter((m) => m < 840)], ['Tarde', hs.filter((m) => m >= 840)]].filter((g) => g[1].length).map(([t, xs]) => {
    const g = nodo('div', 'turno'), r = nodo('div', 'horas'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', t);
    r.append(...xs.map((m) => { const ya = tuya(c.dia, m, dur); return celda('hora', m, corta(m), `${corta(m)}${ya ? ', ya tienes otra cita' : ''}`, ya ? 'tuya' : '', m === c.hora, ya); }));
    g.append(nodo('p', '', t), r); return g;
  }) : [nodo('p', 'nota', 'Elige antes el día.')]));

  const filas = [
    ...(c.servicios.length ? c.servicios.map((x) => [servicio(x).nombre, precio(servicio(x))]) : [['Servicio', 'Sin elegir']]),
    ...(c.corte && conCorte() ? [['Corte', textoCorte(c.corte)]] : []),
    ['Barbero', c.barbero ? barbero(c.barbero).nombre : 'El que esté libre'],
    ['Día', c.dia ? may(fechaLarga(c.dia)) : 'Sin elegir'],
    ['Hora', c.hora !== null ? `${corta(c.hora)} a ${corta(c.hora + dur)}` : 'Sin elegir'],
  ];
  $('resumen').replaceChildren(...filas.map(([a, b]) => { const d = nodo('div'); d.append(nodo('dt', '', a), nodo('dd', b === 'Sin elegir' ? 'falta' : '', b)); return d; }));
  const estilo = c.corte && conCorte() ? estiloDe(c.corte) : null, foto = $('ticketFoto'); foto.hidden = !estilo; if (estilo && foto.dataset.estilo !== estilo) { foto.dataset.estilo = estilo; foto.src = `img/cortes/${estilo}-m.webp`; }
  const suma = c.servicios.length ? textoTotal(c.servicios) : euros(0), tot = $('total');
  if (tot.textContent !== suma) { pizarra(tot, suma); if (mueve) tot.animate([{ transform: 'translateY(45%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2, .7, .2, 1)' }); }
  botones();
  $('reservarMovil').hidden = !c.servicios.length || $('mesa').hidden;
  $('dejarCambio').hidden = !cambiando; $('quitarCorte').hidden = !(c.corte && conCorte());
  if (quitado) avisar(quitado);

  const junto = c.servicios.includes('corte') && c.servicios.includes('recorte_barba'), k = $('consejo');
  if (junto !== !!k.firstChild) {
    k.replaceChildren();
    if (junto) { const b = nodo('button', 'enlace', `Cambiar a Corte + barba, ${euros(servicio('corte_barba').precio)}`); b.type = 'button'; b.addEventListener('click', () => { c.servicios = ['corte_barba', ...c.servicios.filter((x) => !['corte', 'recorte_barba'].includes(x))]; pintar(); form.querySelector('[value=corte_barba]').focus(); }); k.append(`Por separado son ${euros(total(['corte', 'recorte_barba']))}. `, b); }
  }
  guardarCita(c); pintarMias();
}
// el peine de cuatro púas y el botón fijo del móvil dicen qué falta; se ponen al día también mientras se escribe el nombre
function botones() {
  const verbo = cambiando ? 'Guardar el cambio' : 'Reservar', f = falta(), van = [c.servicios.length > 0, !!c.dia, c.hora !== null, !!c.nombre];
  document.querySelectorAll('.avance').forEach((e) => [...e.children].forEach((x, i) => x.classList.toggle('va', van[i])));
  $('reservar').textContent = verbo; $('reservarQue').textContent = f ? f[0].replace(/\.$/, '') : verbo; pizarra($('reservarPrecio'), c.servicios.length ? textoTotal(c.servicios) : '');
}
const conCorte = () => c.servicios.some((x) => ['corte', 'corte_barba', 'rapado'].includes(x));
const avisar = (t) => { $('aviso').textContent = t; };

function pintarMias() {
  const l = reservas(); $('mias').hidden = !l.length;
  $('listaMias').replaceChildren(...l.map((r) => {
    const li = nodo('li', r.id === cambiando ? 'activa' : ''), p = nodo('p'), q = nodo('p', 'acc'), cu = `${may(fechaLarga(r.dia))}, ${corta(r.hora)}`, num = nodo('b', 'numero', +r.dia.slice(8)); num.setAttribute('aria-hidden', 'true');
    p.append(nodo('strong', '', cu), nodo('span', '', `${r.servicios.map((x) => servicio(x).nombre).join(' y ')}${r.barbero ? ` con ${barbero(r.barbero).nombre}` : ''}`));
    const a = nodo('button', 'enlace', 'Cambiar'), b = nodo('button', 'enlace', 'Anular'); a.type = b.type = 'button';
    a.setAttribute('aria-label', `Cambiar la cita: ${cu}`); b.setAttribute('aria-label', `Anular la cita: ${cu}`);
    a.addEventListener('click', () => cambiar(r.id));
    b.addEventListener('click', () => { if (b.dataset.seguro) return anular(r.id); b.dataset.seguro = 1; b.textContent = 'Sí, anular'; b.setAttribute('aria-label', `Confirmar que anulas la cita: ${cu}`); });
    q.append(a, b); li.append(num, p, q); return li;
  }));
}
// el botón fijo del móvil se aparta cuando ya se ve el de «Tu cita»
new IntersectionObserver(([e]) => $('reservarMovil').classList.toggle('sobra', e.isIntersecting), { rootMargin: '0px 0px -64px' }).observe($('reservar'));
function verFormulario(si) { $('t-cita').classList.toggle('oculto', !si); $('mesa').hidden = !si; $('hecha').hidden = si; if (!si) $('reservarMovil').hidden = true; }
function cambiar(id) {
  const r = reservas().find((x) => x.id === id); if (!r) return;
  cambiando = id; const { id: _, ...datos } = r; c = datos; verFormulario(true); pintar(); avisar('Cambia lo que quieras y guarda.');
  $('t-dia').scrollIntoView({ block: 'center' }); form.querySelector('[name=dia]:checked')?.focus({ preventScroll: true });
}
function anular(id) {
  const bien = guardarReservas(reservas().filter((x) => x.id !== id)); if (cambiando === id) cambiando = null;
  if (hecha === id) verFormulario(true);
  pintar(); avisar(bien ? 'Cita anulada.' : 'Cita anulada, pero este navegador no deja guardar cambios: al volver puede salir otra vez.'); $('t-cita').focus({ preventScroll: false });
}
function falta() {
  if (!c.servicios.length) return ['Elige qué te haces.', '[name=servicio]'];
  if (!c.dia) return ['Elige el día.', '[name=dia]:not(:disabled)'];
  if (c.hora === null) return ['Elige la hora.', '[name=hora]:not(:disabled)'];
  if (!c.nombre) return ['Escribe tu nombre.', '#nombre'];
  return null;
}
form.addEventListener('submit', (ev) => {
  ev.preventDefault(); c.nombre = $('nombre').value.replace(/\s+/g, ' ').trim().slice(0, 40); pintar();
  const f = falta();
  if (f) { avisar(f[0]); const e = form.querySelector(f[1]); e?.focus({ preventScroll: true }); (e?.closest('fieldset') || e)?.scrollIntoView({ block: 'center' }); return; }
  const id = cambiando || `r${Date.now().toString(36)}`, r = { ...c, corte: conCorte() ? c.corte : null, id };
  const bien = guardarReservas([...otras(), r]), era = cambiando; cambiando = null; hecha = id;
  const nombre = c.nombre; c = { servicios: [], barbero: null, dia: null, hora: null, corte: null, nombre };
  pintar(); avisar(''); mostrarHecha(r, era, bien); if (mueve) navigator.vibrate?.(18);
});
function mostrarHecha(r, era, bien) {
  verFormulario(false);
  $('hechaTitulo').replaceChildren(era ? 'Cambiada, ' : 'Reservada, ', nodo('span', 'pincel', r.nombre));
  $('hechaDia').textContent = may(fechaLarga(r.dia)); const hora = nodo('span', 'cifras'); hora.setAttribute('aria-hidden', 'true'); hora.append(...[...corta(r.hora)].map((x) => nodo('span', '', x)));
  $('hechaHora').replaceChildren(nodo('span', 'oculto', corta(r.hora)), hora);
  $('guardada').textContent = bien ? 'Guardada en este navegador: cuando vuelvas, aquí la tienes.' : 'Este navegador no deja guardar nada: añádela al calendario antes de cerrar, o se perderá.'; $('guardada').classList.toggle('error', !bien);
  const filas = [...r.servicios.map((x) => [servicio(x).nombre, precio(servicio(x))]), ...(r.corte ? [['Corte', textoCorte(r.corte)]] : []), ['Barbero', r.barbero ? barbero(r.barbero).nombre : 'El que esté libre'], ['Duración', minutos(duracion(r.servicios))], ['Total', textoTotal(r.servicios)]];
  $('hechaResumen').replaceChildren(...filas.map(([a, b]) => { const d = nodo('div'); d.append(nodo('dt', '', a), nodo('dd', '', b)); return d; }));
  $('booksy').href = enlaceBooksy(r.servicios.map(servicio).sort((a, b) => b.min - a.min)[0]);
  $('calendario').onclick = () => bajarCalendario(r); $('hechaCambiar').onclick = () => cambiar(r.id);
  $('hechaTitulo').focus({ preventScroll: true }); scrollTo({ top: 0, behavior: 'instant' });
}
function bajarCalendario(r) {
  const z = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, ''), t = (s) => s.replace(/([,;\\])/g, '\\$1');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ImpactWere//Jean Barbershop//ES', 'BEGIN:VEVENT', `UID:${r.id}@jean-barbershop`, `DTSTAMP:${z(new Date())}`, `DTSTART:${z(enUTC(r.dia, r.hora))}`, `DTEND:${z(enUTC(r.dia, r.hora + duracion(r.servicios)))}`,
    `SUMMARY:${t(`${N.nombre} (demostración): ${r.servicios.map((x) => servicio(x).nombre).join(' y ')}`)}`, `LOCATION:${t(`${N.direccion}, ${N.cp} ${N.ciudad}`)}`, 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
  const a = nodo('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'cita-jean-barbershop.ics'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
form.addEventListener('change', (ev) => {
  const { name, value } = ev.target; avisar('');
  if (name === 'servicio') c.servicios = [...form.querySelectorAll('[name=servicio]:checked')].map((i) => i.value);
  if (name === 'barbero') c.barbero = value || null;
  if (name === 'dia') c.dia = value;
  if (name === 'hora') c.hora = +value;
  if (name === 'nombre') c.nombre = value.replace(/\s+/g, ' ').trim().slice(0, 40);
  pintar();
  if (name === 'dia' || name === 'hora') form.querySelector(`[name=${name}]:checked`)?.focus({ preventScroll: true });
});
$('nombre').addEventListener('input', () => { c.nombre = $('nombre').value.replace(/\s+/g, ' ').trim().slice(0, 40); guardarCita(c); botones(); });
$('dejarCambio').addEventListener('click', () => { cambiando = null; c = { servicios: [], barbero: null, dia: null, hora: null, corte: null, nombre: c.nombre }; pintar(); avisar('Tu cita sigue como estaba.'); });
$('quitarCorte').addEventListener('click', () => { c.corte = null; pintar(); });
$('otra').addEventListener('click', () => { verFormulario(true); pintar(); $('t-cita').focus(); });
addEventListener('jean:cita', () => { c = leerCita(); cambiando = null; verFormulario(true); pintar(); });
addEventListener('hashchange', () => { deEnlace(); pintar(); });
// otra pestaña ha reservado, cambiado o anulado; o se vuelve aquí con «Atrás» y la cita a medias ha cambiado en otra pantalla
addEventListener('storage', (e) => { if (e.key !== 'jean-reservas' && e.key !== null) return; if (cambiando && !reservas().some((r) => r.id === cambiando)) cambiando = null; if (hecha && !$('hecha').hidden && !reservas().some((r) => r.id === hecha)) verFormulario(true); pintar(); });
addEventListener('pageshow', (e) => { if (e.persisted && !cambiando) { c = leerCita(); pintar(); } });
const terminar = location.hash === '#terminar';
deEnlace(); pintar();
if (terminar && !$('mesa').hidden) { const f = falta(); if (f) form.querySelector(f[1])?.closest('fieldset')?.scrollIntoView({ block: 'center' }); }
