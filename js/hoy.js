// Lo que depende de la hora: el día de hoy, si está abierto, el peine con lo que queda para cerrar y tu próxima cita. Se repasa cada minuto.
import { ahoraMadrid, diaSemana, estadoAhora, tramos, festivo, proximoAbierto, corta, nombreDia } from './horario.js';
import { minutos } from './datos.js';
import { proximaReserva } from './almacen.js';
const nodo = (t, cls, txt) => { const e = document.createElement(t); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

const dia = (f, ahora) => nombreDia(f, ahora.hoy).split(',')[0].replace(/ de \w+$/, '');

// El peine: una púa por cada media hora abierta. Las que ya han pasado se apagan.
function peine(caja, ahora) {
  const cierra = tramos(ahora.hoy).at(-1)?.[1], esHoy = !festivo(ahora.hoy) && ahora.min < cierra, f = esHoy ? ahora.hoy : proximoAbierto(ahora.hoy, ahora);
  if (!f) { caja.hidden = true; return; }
  const [a, b] = [tramos(f)[0][0], tramos(f).at(-1)[1]], min = esHoy ? ahora.min : 0, abierto = esHoy && min >= a;
  const queda = b - min, t = abierto ? `Queda${queda === 1 || (queda >= 60 && queda < 120) ? '' : 'n'} ${minutos(queda)}` : `Abre ${dia(f, ahora)} a las ${corta(a)}`;
  const n = Math.round((b - a) / 30), van = abierto ? Math.floor((min - a) / 30) : 0, clave = `${f} ${van} ${t}`;
  if (caja.dataset.clave === clave) return;
  const puas = nodo('div', 'puas'), marcas = nodo('div', 'marcas');
  puas.append(...Array.from({ length: n }, (_, i) => { const e = nodo('i', i < van ? 'fue' : ''); e.style.setProperty('--i', i); return e; }));
  marcas.append(nodo('span', '', corta(a)), nodo('strong', '', t), nodo('span', '', corta(b)));
  // al pasar los minutos solo cambia lo escrito: la entrada no se repite
  if (caja.dataset.clave) caja.classList.add('ya', 'listo');
  caja.dataset.clave = clave; caja.setAttribute('role', 'img'); caja.setAttribute('aria-label', `De ${corta(a)} a ${corta(b)}. ${t}.`);
  caja.replaceChildren(puas, marcas); caja.hidden = false;
}
function tuCita(caja, ahora) {
  const r = proximaReserva(ahora); caja.hidden = !r; if (!r) return;
  const a = nodo('a', '', `${dia(r.dia, ahora)} a las ${corta(r.hora)}`); a.href = 'cita.html';
  caja.replaceChildren(nodo('span', '', 'Tu cita:'), ' ', a);
}
const pintar = () => {
  const ahora = ahoraMadrid(), s = estadoAhora(ahora), cada = (q, f) => document.querySelectorAll(q).forEach(f);
  cada('[data-dia]', (e) => e.classList.toggle('es-hoy', +e.dataset.dia === diaSemana(ahora.hoy)));
  cada('[data-estado]', (e) => { if (e.textContent !== s.texto) e.textContent = s.texto; e.dataset.estado = s.abierto ? 'si' : s.abierto === null ? 'duda' : 'no'; });
  cada('[data-peine]', (e) => peine(e, ahora)); cada('[data-mia]', (e) => tuCita(e, ahora));
};
pintar(); setInterval(pintar, 60000);
// al volver con «Atrás» o al reservar en otra pestaña se pone al día
addEventListener('pageshow', (e) => { if (e.persisted) pintar(); }); addEventListener('storage', pintar);
