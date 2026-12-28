// Marca el día de hoy y dice si está abierto ahora. Se repasa cada minuto.
import { ahoraMadrid, diaSemana, estadoAhora } from './horario.js';
const pintar = () => {
  const ahora = ahoraMadrid(), s = estadoAhora(ahora);
  document.querySelectorAll('[data-dia]').forEach((e) => e.classList.toggle('es-hoy', +e.dataset.dia === diaSemana(ahora.hoy)));
  document.querySelectorAll('[data-estado]').forEach((e) => { if (e.textContent !== s.texto) e.textContent = s.texto; e.dataset.estado = s.abierto ? 'si' : s.abierto === null ? 'duda' : 'no'; });
};
pintar(); setInterval(pintar, 60000);
