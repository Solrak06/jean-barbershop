// Calendario de la barbería: fechas como «2026-12-29» y horas en minutos desde medianoche, siempre en hora de Madrid.
import { HORARIO } from './datos.js';

export const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
// Festivos nacionales de fecha fija: no consta si abren, así que se avisa en vez de darlo por hecho.
const FESTIVOS = { '01-01': 'Año Nuevo', '01-06': 'Reyes', '05-01': 'el 1 de mayo', '08-15': 'el 15 de agosto', '10-12': 'el 12 de octubre', '11-01': 'Todos los Santos', '12-06': 'el día de la Constitución', '12-08': 'la Inmaculada', '12-24': 'Nochebuena', '12-25': 'Navidad', '12-31': 'Nochevieja' };

const aFecha = (f) => new Date(`${f}T12:00:00Z`);
export const sumar = (f, n) => { const d = aFecha(f); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const diaSemana = (f) => aFecha(f).getUTCDay();
export const festivo = (f) => FESTIVOS[f.slice(5)] || '';
export const aMin = (h) => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
export const aHora = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

export function ahoraMadrid(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map((x) => [x.type, x.value]));
  return { hoy: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute };
}

export const tramos = (f) => HORARIO[diaSemana(f)].map(([a, b]) => [aMin(a), aMin(b)]);
export const textoTramos = (dia) => (HORARIO[dia].length ? HORARIO[dia].map(([a, b]) => `de ${a} a ${b}`).join(' y ') : 'cerrado');
export const fechaLarga = (f) => { const d = aFecha(f); return `${DIAS[d.getUTCDay()]} ${d.getUTCDate()} de ${MESES[d.getUTCMonth()]}`; };
export function nombreDia(f, hoy) {
  if (f === hoy) return `hoy, ${fechaLarga(f)}`;
  if (f === sumar(hoy, 1)) return `mañana, ${fechaLarga(f)}`;
  return `el ${fechaLarga(f)}`;
}

// Horas a las que da tiempo a hacer el servicio antes de cerrar. No dice si están libres: eso solo lo sabe la agenda.
export function horas(f, duracion, ahora, franja = null) {
  const out = [];
  for (const [a, b] of tramos(f)) for (let m = a; m + duracion <= b; m += 30) {
    if (f === ahora.hoy && m < ahora.min + 15) continue;
    if (franja && (m < franja[0] || m >= franja[1])) continue;
    out.push(m);
  }
  return out;
}

// Por qué no vale una hora, o '' si vale
export function problemaHora(f, m, duracion, ahora) {
  if (f < ahora.hoy || (f === ahora.hoy && m < ahora.min)) return 'pasada';
  const ts = tramos(f);
  if (!ts.length) return 'cerrado';
  const t = ts.find(([a, b]) => m >= a && m < b);
  if (!t) return 'fuera';
  return m + duracion > t[1] ? 'no-cabe' : '';
}

export const proximoAbierto = (f, ahora, duracion = 30) => { for (let i = 0; i < 14; i++) { const d = sumar(f, i); if (d >= ahora.hoy && horas(d, duracion, ahora).length) return d; } return null; };

export function resumenSemana() {
  const grupos = [];
  for (const d of [1, 2, 3, 4, 5, 6, 0]) {
    const t = textoTramos(d); const g = grupos.at(-1);
    if (g?.t === t) g.d.push(d); else grupos.push({ t, d: [d] });
  }
  return grupos.map((g) => `${DIAS[g.d[0]]}${g.d.length > 1 ? ` a ${DIAS[g.d.at(-1)]}` : ''}: ${g.t}`);
}

// Abierto o cerrado en este momento, para la cabecera
export function estadoAhora(ahora) {
  if (festivo(ahora.hoy) && diaSemana(ahora.hoy)) return { abierto: null, texto: `Hoy es ${festivo(ahora.hoy)}: llama antes` };
  const t = tramos(ahora.hoy).find(([a, b]) => ahora.min >= a && ahora.min < b);
  if (t) return { abierto: true, texto: `Abierto, hasta las ${corta(t[1])}` };
  for (let i = 0; i < 8; i++) {
    const f = sumar(ahora.hoy, i), sig = tramos(f).find(([a]) => i || a > ahora.min);
    if (sig && !festivo(f)) return { abierto: false, texto: `Cerrado, abre ${i === 0 ? 'hoy' : i === 1 ? 'mañana' : `el ${DIAS[diaSemana(f)]}`} a las ${corta(sig[0])}` };
  }
  return { abierto: false, texto: 'Cerrado' };
}
export const corta = (m) => aHora(m).replace(/^0/, '');
// Momento exacto (UTC) de una hora de Madrid, para el archivo de calendario
export function enUTC(f, min) {
  const base = Date.parse(`${f}T00:00:00Z`) + min * 60000;
  for (const h of [1, 2]) { const d = new Date(base - h * 3600000), a = ahoraMadrid(d); if (a.hoy === f && a.min === min) return d; }
  return new Date(base);
}
