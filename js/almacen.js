// Lo que se recuerda: la cita a medias (esta pestaña) y las reservas hechas (este navegador). Lo leído se valida: nunca se confía en su forma.
import { servicio, barbero, corteValido } from './datos.js';
export const leer = (k, donde = sessionStorage) => { try { return JSON.parse(donde.getItem(k)); } catch { return null; } };
export const guardar = (k, v, donde = sessionStorage) => { try { donde.setItem(k, JSON.stringify(v)); } catch { /* sin sitio: se sigue sin recordar */ } };
const texto = (t) => (typeof t === 'string' ? t.replace(/\s+/g, ' ').trim().slice(0, 40) : '');
const limpia = (c) => {
  c = c && typeof c === 'object' ? c : {};
  return {
    servicios: Array.isArray(c.servicios) ? c.servicios.filter((x) => typeof x === 'string' && servicio(x)) : [],
    barbero: barbero(c.barbero) ? c.barbero : null,
    dia: /^\d{4}-\d{2}-\d{2}$/.test(c.dia) && !Number.isNaN(Date.parse(c.dia)) ? c.dia : null,
    hora: Number.isInteger(c.hora) && c.hora >= 0 && c.hora < 1440 ? c.hora : null,
    corte: corteValido(c.corte) ? { arriba: c.corte.arriba, lados: String(c.corte.lados), fade: c.corte.fade, barba: c.corte.barba } : null,
    nombre: texto(c.nombre),
  };
};
export const leerCita = () => limpia(leer('jean-cita'));
export const guardarCita = (c) => guardar('jean-cita', limpia(c));
// Reservas de demostración: se borran solas cuando pasa su día
export function leerReservas(hoy) {
  const l = leer('jean-reservas', localStorage);
  return (Array.isArray(l) ? l : []).map((x) => ({ ...limpia(x), id: String(x?.id ?? '').slice(0, 40) })).filter((x) => x.id && x.servicios.length && x.dia && x.dia >= hoy && x.hora !== null).sort((a, b) => (a.dia + String(a.hora).padStart(4, '0')).localeCompare(b.dia + String(b.hora).padStart(4, '0')));
}
// Devuelve si de verdad han quedado guardadas: se vuelve a leer lo escrito, y si el navegador solo las tiene en memoria no cuenta
export function guardarReservas(l) {
  guardar('jean-reservas', l, localStorage);
  try { return !window.sinMemoria && localStorage.getItem('jean-reservas') === JSON.stringify(l); } catch { return false; }
}
// La próxima cita, para recordarla al volver
export const proximaReserva = ({ hoy, min }) => leerReservas(hoy).find((r) => r.dia > hoy || r.hora >= min) || null;
