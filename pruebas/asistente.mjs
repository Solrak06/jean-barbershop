// node pruebas/asistente.mjs [--ver JB-30] : pasa los casos de uso y además barre precios, horarios y todos los días de la semana.
import { CASOS } from './casos.mjs';
import { responder, estadoInicial } from '../js/motor.js';
import { SERVICIOS, precio } from '../js/datos.js';
import * as H from '../js/horario.js';
const AHORA = { hoy: '2026-12-28', min: 720 };
export function charla(dialogo, ahora = AHORA) { let e = estadoInicial(), r; const t = []; for (const m of dialogo) { r = responder(m, e, ahora); e = r.estado; t.push([m, r]); } return { r, t }; }
export function fallosDe(c) {
  const { r } = charla(c.dialogo); const txt = r.textos.join('\n'); const f = [];
  for (const x of c.si) if (!x.test(txt)) f.push(`falta ${x}`);
  for (const x of c.no) if (x.test(txt)) f.push(`sobra ${x}`);
  if (c.ticket) { if (!r.acciones.includes('ticket')) f.push('sin ticket'); for (const [k, v] of Object.entries(c.ticket)) if (JSON.stringify(r.estado.cita?.[k]) !== JSON.stringify(v)) f.push(`${k}: ${JSON.stringify(r.estado.cita?.[k])} ≠ ${JSON.stringify(v)}`); }
  if (c.opciones && !c.opciones(r.opciones)) f.push(`opciones ${r.opciones}`);
  return { f, txt, r };
}
if (process.argv[1]?.endsWith('asistente.mjs')) {
  let mal = 0, n = 0; const ok = (b, t) => { n++; if (!b) { mal++; console.log('MAL', t); } };
  for (const c of CASOS) { const { f, txt } = fallosDe(c); ok(!f.length, `${c.id} ${c.titulo}: ${f.join(' · ')}\n     «${txt.replace(/\n/g, ' / ')}»`); }
  for (const s of SERVICIOS) { const t = charla([`cuánto cuesta ${s.nombre}`]).r.textos.join(' '); ok(t.includes(`${s.nombre}: ${precio(s)}`), `precio de ${s.nombre}: «${t}»`); }
  // ningún momento de la semana puede preparar una cita en la que esté cerrado o que no quepa
  let citas = 0;
  for (let d = 0; d < 21; d++) for (const min of [0, 600, 885, 1250, 1439]) for (const s of ['rapado', 'corte y barba', 'mechas']) for (const dia of ['hoy', 'mañana', 'el viernes', 'el sábado', 'el domingo', 'el lunes que viene']) for (const h of ['10:00', '14:15', '15:30', '20:30']) {
    const a = { hoy: H.sumar('2026-12-21', d), min }; const { r } = charla([`quiero cita para ${s} ${dia} a las ${h}`], a); n++;
    if (r.acciones.includes('ticket')) { citas++; const c = r.estado.cita, dur = { rapado: 15, 'corte y barba': 40, mechas: 150 }[s]; if (H.problemaHora(c.dia, c.hora, dur, a) || H.festivo(c.dia)) { mal++; console.log('MAL cita imposible', a, s, dia, h, c); } }
    else if (!r.textos.length) { mal++; console.log('MAL sin respuesta', a, s, dia, h); }
  }
  for (const raro of ['', ' ', '?', '<b>x</b>', 'a'.repeat(9000), '🙂', 'constructor', '__proto__', '99:99', 'el 31 de febrero', 'cita el 45', '=HYPERLINK("x")']) { n++; try { if (!charla([raro, 'horario']).r.textos.length) throw Error('vacío'); } catch (e) { mal++; console.log('MAL', raro.slice(0, 20), e.message); } }
  console.log(`${n - mal}/${n} bien (${CASOS.length} casos de uso, ${citas} citas preparadas en el barrido)`); process.exit(mal ? 1 : 0);
}
