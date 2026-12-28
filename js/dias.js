// «¿Qué día te viene bien?»: los cinco próximos días en que abren y da tiempo a un corte. Tocar uno abre la cita con el día puesto.
import { ahoraMadrid, sumar, horas, tramos, festivo, diaSemana, fechaLarga, corta, DIAS } from './horario.js';
const caja = document.querySelector('[data-proximos]'), ahora = ahoraMadrid(), ul = document.createElement('ul');
const pon = (t, cls, txt) => { const e = document.createElement(t); if (cls) e.className = cls; e.textContent = txt; return e; };
for (let i = 0; ul.children.length < 5 && i < 14; i++) {
  const f = sumar(ahora.hoy, i); if (festivo(f) || !horas(f, 30, ahora).length) continue;
  const li = document.createElement('li'), a = document.createElement('a'), n = i === 0 ? 'hoy' : i === 1 ? 'mañana' : DIAS[diaSemana(f)], cierra = `hasta las ${corta(tramos(f).at(-1)[1])}`;
  a.href = `cita.html#dia=${f}`; a.title = `Pedir cita el ${fechaLarga(f)}`;
  if (i === 0) li.className = 'hoy';
  a.append(pon('span', 'dia', n), pon('b', '', +f.slice(8)), pon('small', '', cierra)); li.append(a); ul.append(li);
}
if (caja && ul.children.length) caja.replaceChildren(ul);
