// Marca el día de hoy y dice su horario.
import { ahoraMadrid, diaSemana, textoTramos, festivo } from './horario.js';
const { hoy } = ahoraMadrid(), d = diaSemana(hoy);
document.querySelectorAll(`[data-dia="${d}"]`).forEach((e) => e.classList.add('es-hoy'));
const t = document.getElementById('hoyTexto');
if (t) t.textContent = !d ? 'Cerrado. Abre el lunes' : festivo(hoy) ? `Es ${festivo(hoy)}: llama antes de venir` : `Abre ${textoTramos(d)}`;
