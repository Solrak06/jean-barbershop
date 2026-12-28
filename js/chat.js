// Ventana del asistente. Todo se pinta con textContent: nada de lo que se escribe llega como HTML.
import { NEGOCIO as N, servicio, enlaceBooksy } from './datos.js';
import { ahoraMadrid } from './horario.js';
import { responder, saludo, estadoInicial, lineasTicket, textoTotal } from './motor.js';
import { leer, guardar, guardarCita } from './almacen.js';

const $ = (id) => document.getElementById(id);
const boton = $('abrirChat'), chat = $('chat'), msgs = $('chatMsgs'), op = $('chatOp'), texto = $('chatTexto');
const nuevo = () => { const s = saludo(); return { abierto: false, estado: estadoInicial(), msgs: [{ bot: 1, ...s }] }; };
const guardado = leer('jean-chat');
let S = guardado && Array.isArray(guardado.msgs) && guardado.msgs.length && guardado.estado ? guardado : nuevo();

const nodo = (t, cls, txt) => { const e = document.createElement(t); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const enlace = (href, txt, fuera, cls = '') => { const a = nodo('a', cls, txt); a.href = href; if (fuera) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } return a; };
const ACC = {
  llamar: () => enlace(`tel:${N.tel}`, `Llamar al ${N.telefono}`), booksy: () => enlace(N.booksy, 'Abrir Booksy', true),
  mapa: () => enlace(N.mapa, 'Abrir en Google Maps', true), servicios: () => enlace('servicios.html', 'Ver todos los precios'),
};
function pintarTicket(c) {
  const t = nodo('div', 'chat-ticket'), dl = nodo('dl');
  for (const [a, b] of lineasTicket(c)) { const d = nodo('div'); d.append(nodo('dt', '', a), nodo('dd', '', b)); dl.append(d); }
  const uno = c.servicios.map(servicio).sort((a, b) => b.min - a.min)[0];
  t.append(dl, nodo('p', 'chat-total', `Total ${textoTotal(c.servicios)}`), enlace(enlaceBooksy(uno), 'Confirmar en Booksy', true, 'boton'), enlace('cita.html', 'Ver o cambiar la cita'));
  if (c.servicios.length > 1) t.append(nodo('p', '', 'En Booksy, usa «Añadir otro servicio» para sumar el resto.'));
  return t;
}
function pintarMsg(m) {
  const d = nodo('div', m.bot ? 'msg bot' : 'msg yo');
  d.append(nodo('span', 'oculto', m.bot ? 'Asistente: ' : 'Tú: '));
  for (const t of m.textos) d.append(nodo('p', '', t));
  if (m.ticket) d.append(pintarTicket(m.ticket));
  const acc = (m.acciones || []).filter((a) => Object.hasOwn(ACC, a));
  if (acc.length) { const p = nodo('p', 'msg-acc'); acc.forEach((a) => p.append(ACC[a]())); d.append(p); }
  msgs.append(d);
}
function pintarOpciones() {
  op.replaceChildren(...(S.msgs.at(-1).opciones || []).map((o) => { const b = nodo('button', '', o); b.type = 'button'; b.addEventListener('click', () => { decir(o); texto.focus({ preventScroll: true }); }); return b; }));
}
const abajo = () => { const u = msgs.lastElementChild; msgs.scrollTop = u ? u.offsetTop - 12 : 0; };
function decir(t) {
  t = t.trim().slice(0, 600); if (!t) return;
  const yo = { textos: [t] };
  const { estado, ...r } = responder(t, S.estado, ahoraMadrid());
  S.estado = estado;
  const bot = { bot: 1, ...r };
  if (r.acciones.includes('ticket')) { bot.ticket = structuredClone(estado.cita); guardarCita(estado.cita); dispatchEvent(new Event('jean:cita')); }
  S.msgs.push(yo, bot); pintarMsg(yo); pintarMsg(bot);
  while (S.msgs.length > 40) { S.msgs.shift(); msgs.firstElementChild.remove(); }
  pintarOpciones(); abajo(); guardar('jean-chat', S);
}
function mostrar(si, foco = true) {
  S.abierto = si; chat.hidden = !si; boton.setAttribute('aria-expanded', String(si)); guardar('jean-chat', S);
  if (si) abajo();
  if (foco) (si ? texto : boton).focus({ preventScroll: true });
}
boton.addEventListener('click', () => mostrar(chat.hidden));
$('chatCerrar').addEventListener('click', () => mostrar(false));
$('chatNuevo').addEventListener('click', () => { S = { ...nuevo(), abierto: true }; msgs.replaceChildren(); S.msgs.forEach(pintarMsg); pintarOpciones(); guardar('jean-chat', S); texto.focus(); });
$('chatForm').addEventListener('submit', (e) => { e.preventDefault(); decir(texto.value); texto.value = ''; });
chat.addEventListener('keydown', (e) => { if (e.key === 'Escape') mostrar(false); });
try { S.msgs.forEach(pintarMsg); pintarOpciones(); } catch { S = nuevo(); msgs.replaceChildren(); S.msgs.forEach(pintarMsg); pintarOpciones(); }
boton.hidden = false;
// al cambiar de pantalla la conversación sigue; en el móvil se queda cerrada para no tapar la página
if (S.abierto) mostrar(innerWidth > 720, false);
