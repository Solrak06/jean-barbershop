// Lo que se recuerda en esta pestaña (sessionStorage). Lo leído se valida: nunca se confía en su forma.
import { servicio, barbero } from './datos.js';
export const leer = (k) => { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } };
export const guardar = (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* sin sitio: se sigue sin recordar */ } };
export function leerCita() {
  const c = leer('jean-cita') || {};
  return {
    servicios: Array.isArray(c.servicios) ? c.servicios.filter(servicio) : [],
    barbero: barbero(c.barbero) ? c.barbero : null,
    dia: /^\d{4}-\d{2}-\d{2}$/.test(c.dia) ? c.dia : null,
    hora: Number.isInteger(c.hora) && c.hora >= 0 && c.hora < 1440 ? c.hora : null,
  };
}
export const guardarCita = ({ servicios, barbero: b, dia, hora }) => guardar('jean-cita', { servicios, barbero: b, dia, hora });
