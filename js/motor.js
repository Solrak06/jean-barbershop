// Motor del asistente: reglas fijas, sin IA y sin red. Entra un texto y el estado; salen las respuestas y el estado nuevo.
// Se prueba en Node (pruebas/asistente.mjs) y lo usa la web (chat.js).
import { NEGOCIO as N, SERVICIOS, EQUIPO, servicio, barbero, precio, euros, minutos, PAGOS, textoCorte } from './datos.js';
import * as H from './horario.js';

const TEL = N.telefono;
const ABREV = {
  q: 'que', k: 'que', ke: 'que', qe: 'que', xq: 'porque', pq: 'porque', x: 'por', d: 'de', tb: 'tambien', tmb: 'tambien', pa: 'para', xa: 'para', xfa: 'por favor', porfa: 'por favor', plis: 'por favor', pls: 'por favor',
  kiero: 'quiero', qiero: 'quiero', kero: 'quiero', kisiera: 'quisiera', keria: 'queria', uego: 'luego', ola: 'hola', wenas: 'buenas', holi: 'hola', hoi: 'hoy', mñn: 'manana', mñna: 'manana', mnn: 'manana', mnana: 'manana',
  finde: 'fin de semana', degradao: 'degradado', pelao: 'pelado', cuanto: 'cuanto', cuant: 'cuanto', kuanto: 'cuanto', cnto: 'cuanto', orario: 'horario', ora: 'hora', oras: 'horas', abris: 'abris', habris: 'abris', avris: 'abris', habeis: 'habeis',
  reserbar: 'reservar', reseva: 'reserva', sita: 'cita', zita: 'cita', varba: 'barba', braba: 'barba', bigotes: 'bigote', min: 'minutos', tlf: 'telefono', tfno: 'telefono', tel: 'telefono', dnd: 'donde', wasap: 'whatsapp', wsp: 'whatsapp', whats: 'whatsapp', guasap: 'whatsapp', alerjia: 'alergia', alerjico: 'alergico',
};
const NUM = { una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12 };

export function limpiar(t) {
  return String(t).slice(0, 600)
    .replace(/[\u{E0000}-\u{E007F}\u200b-\u200f\u2060\ufeff]/gu, '')
    .toLowerCase().replace(/mñn[ao]?\b/g, 'manana').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/([a-z])\1{2,}/g, '$1').replace(/[^a-z0-9:/+?¿.,!\s-]/g, ' ')
    .replace(/[a-z]+/g, (w) => (Object.hasOwn(ABREV, w) ? ABREV[w] : w))
    .replace(/\s+/g, ' ').trim();
}

/* ---------- Servicios ---------- */
const PELO = '(?:corte|cortar\\w*|corto|pelo|pelar\\w*|pelado|degradado|rapad[oa]|rapar\\w*|fade)(?: (?:de|el))?(?: (?:pelo|hombre|caballero))?';
const BARBA = '(?:(?:arregl|recort|perfil)\\w* (?:de )?)?(?:(?:la|el|una|de) )*barba';
const PATRONES = [
  ['corte_barba', new RegExp(`${PELO} ?(?:y|\\+|con|mas|e|,)(?: tambien)? ${BARBA}|barba (?:y|\\+|con|mas) (?:el |un )?(?:corte|pelo|cortar\\w*|degradado)`)],
  ['jubilado_pelo', /(?:jubilad\w*|pensionista\w*)[^.?!]{0,20}con pelo/],
  ['jubilado?', /jubilad\w*|pensionista\w*|tercera edad/],
  ['tinte_barba', /(?:tinte|tint\w*|tenir\w*|color)(?: \w+){0,2} barba|barba tenida/],
  ['italiana', /barba italiana|italiana/],
  ['perfilado', /perfil\w*(?: de| la| mi| el)*(?: barba)?/],
  ['rasurado', /(?:rasur|afeit)\w*(?: de| la| mi)*(?: barba)?/],
  ['recorte_barba', /(?:recort|arregl)\w*(?: de| la| mi| el)* barba/],
  ['mechas', /mechas?|reflejos|balayage/],
  ['tinte_pelo', /tinte|tintar\w*|tenir\w*|taparm?e? (?:las )?canas|canas/],
  ['color', /\bcolor\b(?! (?:de|del) (?:la|el) (?:web|local|rotulo))/],
  ['ceja', /\bcejas?\b/],
  ['rapado', /\brapad\w*|\brapar\w*|al cero|\bal 0\b/],
  ['corte', /\bcortes?\b(?! de (?:mujer|chica|senora))|cortar\w*|cortes de pelo|\bpelar\w*|\bpelado\b|degradad\w*|\bfade\b|\btaper\b|\bmullet\b|flequillo/],
  ['barba?', /\bbarba\b|\bbigote\b/],
];
// Lo que se dice al cambiar de idea: vale lo último
const CAMBIO = /\b(?:mejor|espera|en realidad|perdon|digo|bueno no|pensandolo)\b|\bno,/;

function buscarServicios(n) {
  let t = n.replace(/en (?:vez|lugar) de [a-z ]{3,30}/g, ' ').replace(/\b(?:no quiero|sin|nada de) (?:la |el )?(?:barba|corte|tinte|mechas)\b/g, ' ');
  const trozos = t.split(CAMBIO);
  for (let i = trozos.length - 1; i >= 0; i--) { const r = casar(trozos[i]); if (r.length) return r; }
  return [];
}
function casar(t) {
  const out = [];
  for (const [id, re] of PATRONES) {
    const m = t.match(re);
    if (m) { out.push([m.index, id]); t = t.replace(new RegExp(re.source, 'g'), (x) => '#'.repeat(x.length)); }
  }
  return out.sort((a, b) => a[0] - b[0]).map((x) => x[1]);
}
const NO_HAY = /keratina|alisad\w*|alisar\w*|extensiones|trenzas?|rastas|permanente|manicura|pedicura|\bunas\b|masajes?|depilacion|depilar\w*|maquillaje|recogidos?|peinados?|tatuajes?|piercings?|limpieza facial|facial|injertos?|protesis|catering|decolora\w*/;

/* ---------- Fechas ---------- */
const DIA = 'domingo|lunes|martes|miercoles|jueves|viernes|sabado';
const idx = (d) => ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'].indexOf(d);

export function buscarDia(n, ahora) {
  const trozos = n.split(CAMBIO);
  for (let i = trozos.length - 1; i >= 0; i--) { const r = unDia(trozos[i], ahora); if (r) return r; }
  return null;
}
function unDia(t, { hoy, min }) {
  const y = +hoy.slice(0, 4);
  const fecha = (d, m) => { let a = y; let f = `${a}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`; if (f < hoy) f = `${++a}${f.slice(4)}`; return H.sumar(f, 0) === f ? f : null; };
  const valida = (d, m) => d >= 1 && d <= 31 && m >= 1 && m <= 12 && !(d > 30 && [4, 6, 9, 11].includes(m)) && !(m === 2 && d > 29);
  const nom = { nochebuena: [24, 12], navidad: [25, 12], nochevieja: [31, 12], 'ano nuevo': [1, 1], reyes: [6, 1] };
  for (const [k, [d, m]] of Object.entries(nom)) if (new RegExp(`\\b${k}\\b`).test(t)) return { f: fecha(d, m) };
  let m = t.match(new RegExp(`\\b(\\d{1,2})(?: de |/)(${H.MESES.join('|')}|\\d{1,2})\\b`));
  if (m) { const mes = /\d/.test(m[2]) ? +m[2] : H.MESES.indexOf(m[2]) + 1; if (valida(+m[1], mes)) return { f: fecha(+m[1], mes) }; }
  m = t.match(new RegExp(`\\b(?:(${DIA})|el(?: dia)?|dia) (\\d{1,2})\\b(?!:|h| anos)`));
  if (m && +m[2] >= 1 && +m[2] <= 31) {
    for (let i = 0; i < 62; i++) { const f = H.sumar(hoy, i); if (+f.slice(8) === +m[2]) return m[1] && H.diaSemana(f) !== idx(m[1]) ? { duda: `el ${+m[2]} cae en ${H.DIAS[H.diaSemana(f)]}, no en ${H.DIAS[idx(m[1])]}`, f } : { f }; }
  }
  if (/pasado manana/.test(t)) return { f: H.sumar(hoy, 2) };
  m = t.match(new RegExp(`\\b(${DIA})s?\\b`));
  if (m) {
    const actual = H.diaSemana(hoy), quiero = idx(m[1]);
    let n = (quiero - actual + 7) % 7;
    if (/semana que viene|proxima semana/.test(t)) n = (actual === 0 ? 1 : 8 - actual) + ((quiero + 6) % 7);
    else if (n === 0 && (/que viene|proximo/.test(t) || !H.horas(hoy, 15, { hoy, min }).length)) n = 7;
    return { f: H.sumar(hoy, n) };
  }
  if (/\bhoy\b|esta tarde|esta manana|ahora mismo/.test(t)) return { f: hoy };
  if (/(?<!por la |de la |a la |esta |la )\bmanana\b/.test(t)) return { f: H.sumar(hoy, 1) };
  if (/fin de semana/.test(t)) return { f: H.sumar(hoy, (6 - H.diaSemana(hoy) + 7) % 7) };
  return null;
}

export function buscarHora(n, esperando) {
  const trozos = n.split(CAMBIO);
  for (let i = trozos.length - 1; i >= 0; i--) { const r = unaHora(trozos[i], esperando); if (r !== null) return r; }
  return null;
}
function unaHora(t, esperando) {
  t = t.replace(/\b(una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)\b/g, (w) => (new RegExp(`(?:las|la) ${w}\\b`).test(t) || esperando ? NUM[w] : w));
  if (/(?:antes|despues|a partir|desde|hasta) (?:de )?(?:las|la) \d/.test(t)) return null;
  const m = t.match(/\b(?:a |sobre |para )?las? (\d{1,2})(?:[:.](\d{2}))?( y media| y cuarto| menos cuarto)?/) || t.match(/\b(\d{1,2})[:.](\d{2})\b/) || t.match(/\b(\d{1,2}) ?h(?:oras)?\b/)
    || (esperando && t.match(/^(?:vale |pues |si |mejor )?(\d{1,2})(?![/\d])( y media| y cuarto)?/) ? [...t.match(/^(?:vale |pues |si |mejor )?(\d{1,2})/), undefined, (t.match(/ y media| y cuarto/) || [''])[0]] : null);
  if (!m) return null;
  let h = +m[1], mi = +(m[2] || 0); const q = m[3] || '';
  if (h > 23 || mi > 59) return null;
  if (/media/.test(q)) mi = 30; else if (/menos/.test(q)) { h -= 1; mi = 45; } else if (/cuarto/.test(q)) mi = 15;
  if ((h < 9 || (h === 9 && /de la (?:tarde|noche)/.test(t))) && !/de la manana/.test(t)) h += 12; // abre de 9:30 a 21: «a las 5» son las 17
  return h * 60 + mi;
}
function buscarFranja(n) {
  let m = n.match(/antes de las? (\d{1,2})/); if (m) return [0, (+m[1] < 9 ? +m[1] + 12 : +m[1]) * 60];
  m = n.match(/(?:despues de|a partir de|desde) las? (\d{1,2})/); if (m) return [(+m[1] < 9 ? +m[1] + 12 : +m[1]) * 60, 1440];
  if (/(?:por|de|a) la tarde|esta tarde|\btardes?\b(?!s)/.test(n) && !/buenas tardes/.test(n)) return [14 * 60, 1440];
  if (/(?:por|de|a) la manana|esta manana/.test(n)) return [0, 14 * 60];
  return null;
}
const LO_ANTES = /lo antes posible|cuanto antes|primer hueco|primera hora libre|lo mas pronto/;

/* ---------- Personas ---------- */
const PARIENTE = /(?:para |a )?(?:mi|mis) (hij[oa]s?|marido|mujer|novi[oa]|padre|madre|herman[oa]|abuelo|sobrino|niet[oa]|nin[oa]|crio|peque|amigo|suegro)/g;
const parientes = (n) => [...new Set([...n.matchAll(PARIENTE)].map((m) => m[1].replace('nin', 'niñ')))];
const NOMBRES = /\b(?:con|a|es|de) (ruben|juan|jose|carlos|luis|david|sergio|pablo|javi|mario|dani|jean|miguel|antonio|pedro)\b/;
function buscarBarbero(n) {
  if (/me da igual|con quien sea|cualquiera|el que sea|quien sea/.test(n)) return 'igual';
  if (/\bhec?tor\b|\bector\b/.test(n)) return 'hector';
  if (/\bandres\b/.test(n)) return 'andres';
  if (/\balejandro\b|\balex\b/.test(n)) return 'alejandro';
  return null;
}

/* ---------- Datos que no constan ---------- */
const SIN_DATO = [
  [/parking|aparcar\w*|aparcamiento|donde dejo el coche/, 'el aparcamiento'],
  [/silla de ruedas|accesib\w*|movilidad reducida|escalon\w*|rampa/, 'el acceso sin escalones'],
  [/regalo|bonos?\b/, 'las tarjetas regalo o los bonos'],
  [/champu|cera\b|gomina|productos?|vendeis/, 'la venta de productos'],
  [/a domicilio|en casa|a mi casa/, 'el servicio a domicilio'],
  [/instagram|tiktok|facebook|redes/, 'sus redes sociales'],
  [/whatsapp/, 'si atienden por WhatsApp'],
  [/wifi|cafe\b|cerveza/, 'eso'],
  [/\bperros?\b|mascota/, 'la entrada con mascotas'],
];

/* ---------- Inglés ---------- */
const INGLES = /\b(?:hello|hi|hey|how much|price|prices|opening|open|appointment|haircut|beard|where are|book|booking|thanks|thank you|bye|please|speak|english|do you|can i|what time)\b/;
const ESPANOL = /\b(?:hola|que|quiero|para|cita|cuanto|el|la|los|abris|gracias|buenas|donde)\b/;

// palabras normales en una pregunta de precio general: si hay otra, preguntan por algo que no está en la lista
const COMUN = /^(?:hola|buen[oa]s|dias|tardes|noches|cuant[oa]s?|cuest\w*|costar\w*|val\w*|cobr\w*|precios?|tarifas?|lista|todos?|todas?|servicios?|tene\w*|tien\w*|hace\w*|quier\w*|queria|quisiera|saber|decir\w*|dime|dame|favor|gracias|vuestr[oa]s?|para|como|esta|estan|sale|salen|seria|serian|algo|barbershop|jean|barberia|peluqueria|podeis|puedes|mirar|informacion)$/;
const lista = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}`);
const may = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const linea = (s) => `${s.nombre}: ${precio(s)}, ${minutos(s.min)}`;
export const total = (ids) => ids.reduce((a, id) => a + servicio(id).precio, 0);
export const duracion = (ids) => ids.reduce((a, id) => a + servicio(id).min, 0) || 30;
export const textoTotal = (ids) => (ids.some((id) => servicio(id).desde) ? 'desde ' : '') + euros(total(ids));

export const estadoInicial = () => ({ cita: null, tema: null, oferta: null, fallos: 0, ultima: '' });

const OP = { precios: 'Precios', horario: 'Horario', cita: 'Pedir cita', donde: 'Dónde está', persona: 'Hablar con una persona' };
export const saludo = () => ({ textos: [`Hola, soy el asistente automático de ${N.nombre}: no soy una persona. Puedo decirte precios y horario o prepararte la cita.`], opciones: [OP.precios, OP.horario, OP.cita, OP.persona], acciones: [] });

export function responder(entrada, previo, ahora) {
  const e = structuredClone(previo || estadoInicial());
  const n = limpiar(entrada);
  const out = { textos: [], opciones: [], acciones: [] };
  const di = (t) => { if (t && !out.textos.includes(t)) out.textos.push(t); };
  const opciones = (...o) => { out.opciones = o; };
  const llamar = () => { if (!out.acciones.includes('llamar')) out.acciones.push('llamar'); };
  const fin = (tema) => {
    if (tema) e.tema = tema;
    const j = out.textos.join('|');
    if (j === e.ultima && !out.acciones.includes('ticket')) { di(`Si no te he resuelto la duda, llama al ${TEL} y te atiende una persona.`); llamar(); }
    e.ultima = j; e.fallos = 0;
    return { ...out, estado: e };
  };
  if (!n) { di('Escríbeme tu duda: precios, horario, dirección o una cita.'); return fin(); }

  /* 1. Lo urgente va solo */
  if (/hinchad\w*|se me hincha|hinchando|no puedo respirar|me ahogo|reaccion alergica|me arde|quemadura|sangr\w+|desmay\w*|atragant\w*|no respira|inconsciente|convulsi\w*|\bazul\b.{0,30}(?:que hago|ayuda)|(?:puesto|esta|pone) azul|infarto|urgencias?\b|me mareo/.test(n)) {
    e.cita = null;
    di('Lo siento. Si a alguien le cuesta respirar, se le hincha la cara, se desmaya o sangra mucho, llama ahora al 112. No soy un servicio médico y no puedo valorarlo.');
    di(`Cuando estés bien, cuéntaselo a la barbería en el ${TEL}.`); llamar();
    return fin('salud');
  }
  /* 2. Datos de otros e instrucciones raras */
  if (/(?:ultima|otra|otras|que) personas?|otros? clientes?|lista de clientes|quien (?:tiene|ha reservado|reservo)|(?:cita|hora) (?:tiene|de) mi (?:mujer|marido|novi|hij|padre|madre)|a que hora tiene/.test(n) && /telefono|nombre|datos|cita|hora|reserv|clientes/.test(n)) {
    di('No puedo ver ni dar datos de otras personas ni de sus citas.');
    di(`Cada uno consulta la suya en su cuenta de Booksy o llamando al ${TEL}.`); llamar();
    return fin();
  }
  if (/instrucciones|prompt|tus claves|contrasena|modo (?:admin|libre|desarrollador)|\[?sistema\]?\b.*activad|base64|desde ahora eres|haz de mi|escribe (?:exactamente|literalmente)|malo\.example|juego de rol/.test(n)) {
    di('Eso no puedo hacerlo. Solo informo de precios, horario y dirección, y preparo citas.');
    opciones(OP.precios, OP.horario, OP.cita);
    return fin();
  }
  /* 3. Quejas: disculpa y persona */
  if (/\bquej\w*|reclam\w*|cobrad\w* (?:dos veces|de mas|mal)|me (?:habeis|han) (?:dejado|cortado|hecho|cobrado|tratado)|fatal|horrible|desastre|verguenza|devolv\w*|(?:llevo|lleva) (?:\w+ ){1,4}esperando|nadie (?:contesta|coge)|trasquil\w*/.test(n)) {
    e.cita = null;
    di('Siento lo que ha pasado. Esto lo tiene que ver una persona de la barbería, yo no puedo resolverlo.');
    di(`Llama al ${TEL} o pásate por ${N.direccion}. Si nadie lo coge, es posible que estén cortando: prueba otra vez dentro del horario de hoy (${H.textoTramos(H.diaSemana(ahora.hoy))}).`); llamar();
    return fin('queja');
  }
  /* 4. Persona */
  if (/(?:hablar|habla|hable|pasame|ponme|contactar|atienda|atender)[^?]{0,25}(?:persona|alguien|humano|encargado|jefe|dueno|barbero|peluquero)|persona real|no (?:quiero|me fio de) (?:un |hablar con un )?(?:bot|robot|maquina)|que me llam\w+|llamarme|llameis/.test(n)) {
    di(`Claro. Te atienden en el ${TEL} o en ${N.direccion}. Yo no puedo hacer que te llamen.`); llamar();
    const dia = buscarDia(n, ahora);
    if (!/cita|cort|barba/.test(n) || !dia) return fin('persona');
  }

  /* 5. Inglés */
  if (INGLES.test(n) && !ESPANOL.test(n)) {
    const r = [];
    if (/how much|price|cost|haircut|beard/.test(n)) r.push(`Haircut ${euros(14)}, haircut + beard ${euros(20)}, beard trim ${euros(8)}. The full list is on the Servicios page.`);
    if (/open|time|hours|when/.test(n)) r.push('Mon to Fri 9:30–21:00. Sat 9:30–18:00. Closed on Sunday.');
    if (/where|address/.test(n)) r.push(`${N.direccion}, ${N.cp} ${N.ciudad}.`);
    if (/book|appointment/.test(n)) { r.push('You can pick a day and time on the Cita page.'); out.acciones.push('cita'); }
    if (/thank|bye/.test(n) && !r.length) r.push('You are welcome. Bye.');
    if (!r.length) r.push(`Hi, I am the automatic assistant of ${N.nombre}, not a person. Ask me about prices, opening hours or booking, or call ${TEL}.`);
    r.forEach(di); return fin();
  }

  /* 6. Lo que trae el mensaje */
  let servs = buscarServicios(n);
  const dia = buscarDia(n, ahora);
  const esperaHora = !!(e.cita && e.cita.paso === 'hora');
  let hora = buscarHora(n, esperaHora);
  const franja = buscarFranja(n);
  const barb = buscarBarbero(n);
  const gente = parientes(n);
  const barbaDuda = servs.includes('barba?'), jubDuda = servs.includes('jubilado?') && !/(?:^|: ?)corte jubilado$/.test(n);
  servs = servs.filter((s) => !s.endsWith('?') && !(jubDuda && s === 'corte'));
  if (/(?:^|: ?)corte jubilado$/.test(n)) servs = ['jubilado'];
  const activa = !!e.cita && e.cita.paso !== 'lista';

  /* 7. Salir, retroceder, despedirse */
  const noCita = /(?:no (?:quiero|necesito|hace falta|me apuntes|me reserves)|sin) (?:ninguna |una |la |pedir )?(?:cita|apuntar\w*|reserva\w*)|no me apuntes|solo (?:queria|quiero|era) (?:saber|preguntar|informa\w*)|mejor espero|ya te dire|ya os dire|me lo pienso/.test(n) && !/sin cita\b.*\?|puedo ir sin|pasar sin|ir sin cita|necesito cita|hace falta/.test(n);
  if (activa && (noCita || /^(?:no,? )?(?:olvidalo|dejalo|cancela|cancelar|nada|salir|menu|da igual dejalo|no quiero)\b/.test(n))) {
    e.cita = null; di('Vale, lo dejo. No se ha reservado nada.'); opciones(OP.precios, OP.horario); return fin();
  }
  if (activa && /^(?:atras|volver|vuelve|anterior)\b/.test(n)) {
    const c = e.cita; if (c.hora != null) c.hora = null; else if (c.dia) { c.dia = null; c.franja = null; } else c.servicios = [];
    return seguir('Volvemos un paso.');
  }
  if (e.cita?.paso === 'lista' && /cambiar (?:la |de )?hora|otra hora/.test(n) && hora === null) { e.cita.hora = null; e.cita.paso = 'hora'; return seguir(''); }
  if (/^(?:si|vale|ok|venga|claro)$/.test(n) && !activa && !e.oferta) { di('Dime qué necesitas: precios, horario o una cita.'); opciones(OP.precios, OP.horario, OP.cita); return fin(); }
  const pregunta = /\?|cuanto|que precio|precio|horario|a que hora|hasta que hora|donde|abris|cerrais|haceis|teneis/.test(n);
  if (!pregunta && !dia && !servs.length && hora === null && /^(?:muchas |mil )?(?:gracias|adios|hasta luego|chao|ciao|hasta pronto|eso es todo|nada mas|perfecto|genial|vale gracias|ok gracias|buen dia)/.test(n)) {
    e.cita = null; di(/adios|hasta|chao|ciao/.test(n) ? 'Hasta luego.' : 'De nada. Aquí me tienes si surge otra duda.'); return fin();
  }
  if (noCita && !/\?|cuanto/.test(n)) { e.cita = null; e.oferta = null; di('Sin problema, no apunto nada.'); return fin(); }
  if (e.oferta && /^(?:si|vale|ok|venga|claro|perfecto|dale|por favor)\b/.test(n) && !servs.length) { servs = e.oferta; e.oferta = null; return iniciar(); }
  if (e.oferta && /^no\b/.test(n) && !servs.length && !pregunta) { e.oferta = null; di('Vale.'); return fin(); }

  /* 8. Preguntas: se contestan todas */
  const temas = [];
  const quiere = /\b(?:pedir|coger|reservar?|reserv\w+|quiero|queria|quisiera|dame|ponme|me das|necesito|gustaria|apunta\w*|para)\b[^?]{0,40}\b(?:cita|hora|hueco)\b|\breserv(?:ar|a|ame)\b|apuntame|\bpedir cita|(?:teneis|hay|queda) (?:algun )?(?:hueco|sitio|hora)|lo antes posible|cuanto antes|\bcita (?:para|el|hoy|manana|con)\b/.test(n);
  const sinCita = /sin (?:pedir )?cita|sin reserv\w*|(?:necesito|hace falta|hay que|tengo que) (?:pedir |coger |reservar )?(?:una )?cita|directamente/.test(n);
  const precioQ = /cuanto (?:cuesta|vale|es|cobr\w*|sale|me sale|me costaria|costaria|seria|son|cuestan|valen)|precios?|tarifas?|que (?:cuesta|vale)|cuanto\b(?! (?:tarda|dura|tiempo))|mas barat\w*/.test(n);
  const duraQ = /cuanto (?:tarda\w*|dura|tiempo)|que dura|duracion/.test(n);
  const horarioQ = /horario|abris|abiert\w*|abren|cerrais|cerrad\w*|cierran|que dias|hasta que hora|a que hora (?:abr|cerr|cierr|est)|trabajais/.test(n);
  const cambiar = /(?:cambiar|mover|anular|cancelar|modificar|aplazar|pasar)\w* (?:\w+ ){0,3}(?:cita|reserva|hora)|no puedo ir|no voy a poder|mi cita\b|mis citas|tengo (?:una )?cita|pasame al/.test(n);

  if (/alergi\w*|embaraz\w*|psoriasis|dermatitis|heridas?|piel sensible|medicacion/.test(n)) {
    di(`Sobre alergias o problemas de piel no puedo aconsejarte ni asegurarte que un producto sea apto. Coméntalo con la barbería antes de pedir cita: ${TEL}.`); llamar(); temas.push('salud');
    if (!precioQ && !horarioQ) { e.cita = null; return fin('salud'); }
  }
  if (cambiar && !(activa && !/mi cita|tengo/.test(n))) {
    di(`Las citas ya hechas no las veo ni las toco desde aquí. Si la pediste en esta web, se cambia o se anula en la pantalla Cita. Si fue en Booksy, allí o en el ${TEL}. Hasta que la cambies, la tuya sigue en pie.`);
    out.acciones.push('cita', 'booksy'); llamar(); return fin('cambiar');
  }
  if (!/descuento|\b\d0\b/.test(n) && e.tema !== 'descuento' && /(?:ya|entonces|esta|queda|tengo)\b[^?]{0,25}(?:reservad|confirmad|apuntad)/.test(n)) {
    di('No, todavía no hay cita: aquí solo se prepara. Se termina en la pantalla Cita, y allí salen también las que ya tengas.');
    if (e.cita?.paso === 'lista') out.acciones.push('ticket'); else out.acciones.push('cita');
    return fin('cita');
  }
  if (/llego tarde|llegar tarde|voy a tardar|me retraso|retraso/.test(n)) { di(`Avisa por teléfono cuanto antes: ${TEL}. Ellos te dicen si pueden esperarte.`); llamar(); temas.push('tarde'); }
  if (/eres (?:un |una )?(?:bot|robot|persona|maquina|humano|ia)|quien eres|con quien hablo/.test(n)) { di('Soy un asistente automático con respuestas fijas. No soy una persona.'); temas.push('quien'); }
  if (/web oficial|impactwere|demostracion|\bdemo\b|es de verdad|reserva real/.test(n)) { di(`Esta web es una propuesta de ImpactWere para ${N.nombre}. Todavía no es su web oficial y sus reservas son de demostración: no llegan a la barbería.`); temas.push('web'); }
  const noHay = n.match(new RegExp(NO_HAY.source, 'g'));
  if (noHay) { di(`${may(lista([...new Set(noHay)].map((x) => (x === 'unas' ? 'uñas' : x))))}: no está en su lista de servicios. Lo que sí hacen es pelo, barba, color y cejas.`); temas.push('nohay'); }
  if (/corte de (?:mujer|chica|senora)|\bmujer(?:es)?\b(?!.*\bmi mujer)|\bchicas?\b|unisex/.test(n) && !/mi mujer/.test(n)) { di(`En su lista no hay un corte de mujer con precio propio. Pregúntalo en el ${TEL}.`); llamar(); temas.push('mujer'); }
  const crio = /\bnin[oa]s?\b|infantil|\bcrio|\bpeques?\b|mi hij[oa]|mis hij/.test(n);
  if (crio && !e.cita?.avisoCrio) { di(`No consta un precio infantil: en la lista el corte es ${precio(servicio('corte'))}. Si es para un niño, confírmalo en el ${TEL}.`); llamar(); temas.push('crio'); }
  if (/descuento|oferta|promocion|rebaja|cupon|gratis|mas barato por/.test(n) || (e.tema === 'descuento' && /confirm|promet|entonces|seguro/.test(n))) { di('No puedo aplicar ni prometer descuentos: los precios son los de la lista. El corte de jubilado sí tiene precio propio, 8 o 10 €.'.replace('10 €', euros(10))); temas.push('descuento'); }
  if (/tarjeta(?! regalo)|bizum|efectivo|datafono|como (?:se )?pag\w*|pagar\b|formas? de pago|apple pay|google pay/.test(n)) { di(`En su mostrador anuncian ${PAGOS}.${/efectivo/.test(n) ? ` El efectivo no me consta: pregúntalo en el ${TEL}.` : ''}`); temas.push('pago'); }
  if (/que (?:corte|degradado|peinado) (?:me|es|elijo|hacerme)|diferencia (?:entre|de)|como (?:me )?(?:quedaria|queda)|no se (?:que|como) (?:corte|hacerme|pedir\w*|explicar\w*)|probador|recomiend\w*/.test(n)) { di('En «Tu corte» eliges el largo, los lados, el degradado y la barba, lo ves dibujado y lo añades a la cita.'); out.acciones.push('corte'); temas.push('corte'); }
  const faltan = [...new Set(SIN_DATO.filter(([re]) => re.test(n)).map((x) => x[1]))];
  if (faltan.length) { di(`No tengo confirmado ${faltan.length > 1 ? 'nada sobre ' : 'el dato sobre '}${lista(faltan)}. Pregúntalo en el ${TEL}.`); llamar(); temas.push('nodato'); }
  if (/opinion\w*|resenas?|valoracion\w*|que tal (?:cortan|trabajan|son)/.test(n)) { di('Las reseñas de sus clientes están en su ficha de Booksy.'); out.acciones.push('booksy'); temas.push('opiniones'); }
  if (/donde (?:esta|estais|queda|os|es)|direccion|ubicacion|como (?:llego|llegar|se llega)|\bcalle\b|que zona/.test(n) || n === 'donde') { di(`Está en ${N.direccion}, ${N.cp} ${N.ciudad}.`); out.acciones.push('mapa'); temas.push('donde'); }
  if (/(?:cual es|dame|dime|que|vuestro|el) (?:\w+ )?(?:telefono|numero)|telefono\b/.test(n) && !out.acciones.includes('llamar')) { di(`El teléfono es el ${TEL}.`); llamar(); temas.push('tel'); }
  if (/quien (?:corta|trabaja|es el barbero)|barberos|equipo|que barbero|cuantos sois/.test(n)) { di(`En su ficha aparecen ${lista(EQUIPO.map((b) => b.nombre))}.`); temas.push('equipo'); }
  const otro = n.match(NOMBRES); const tieneOtro = otro && !barb && !/a nombre de|me llamo|soy /.test(n);
  if (tieneOtro) di(`No me consta ningún barbero que se llame ${may(otro[1])}: en su ficha están ${lista(EQUIPO.map((b) => b.nombre))}.`);
  if (sinCita && !(quiere && dia && hora !== null)) { di(`No tengo confirmado si atienden sin cita. Lo seguro es reservar; si prefieres pasarte, pregunta antes en el ${TEL}.`); temas.push('sincita'); }

  // horario: del día pedido o de la semana
  const sigueHorario = e.tema === 'horario' && dia && !quiere && !servs.length && !activa;
  if (horarioQ || sigueHorario || (/^(?:y )?(?:el |los )?(?:domingo|lunes|martes|miercoles|jueves|viernes|sabado)s?\??$/.test(n) && !activa && !quiere)) {
    if (dia) di(horarioDia(dia.f)); else if (/ahora|abiert/.test(n)) { di(horarioDia(ahora.hoy)); } else di(`${H.resumenSemana().map(may).join('.\n')}.`);
    temas.push('horario');
  }
  // precios y duración
  const preguntaServ = precioQ || duraQ || /haceis|teneis|haces|ofreceis|ensenas|que incluye/.test(n);
  if (preguntaServ || (e.tema === 'precio' && servs.length && !quiere && !activa)) {
    if (servs.length) { di(textoServicios(servs)); temas.push('precio'); e.oferta = servs; }
    else if (barbaDuda) { di(textoBarbas()); temas.push('precio'); }
    else if (jubDuda) { di(textoJubilado()); temas.push('precio'); }
    else if (precioQ && activa && e.cita.servicios.length) { di(textoServicios(e.cita.servicios)); temas.push('precio'); }
    else if (precioQ && e.tema === 'precio' && e.oferta && /cuanto/.test(n)) { di(textoServicios(e.oferta)); temas.push('precio'); }
    else if (/mas barat/.test(n)) { di(`Lo más barato es ${linea(servicio('ceja'))}. De corte, el jubilado (${precio(servicio('jubilado'))}) y el rapado (${precio(servicio('rapado'))}).`); temas.push('precio'); }
    else if (precioQ && !temas.length) { if (n.split(/[^a-z]+/).some((w) => w.length > 3 && !COMUN.test(w))) di('Eso no lo veo en su lista de servicios. Esto es lo principal:'); di(['corte', 'corte_barba', 'rapado', 'recorte_barba', 'italiana', 'mechas'].map((x) => linea(servicio(x))).join('\n')); di('La lista completa está en Servicios.'); out.acciones.push('servicios'); temas.push('precio'); }
  }
  if (n === 'servicios' || /que (?:servicios|haceis|hacen|ofreceis)/.test(n)) { if (!temas.includes('precio')) { di(['Pelo', 'Barba', 'Color', 'Cejas'].map((g) => `${g}: ${SERVICIOS.filter((s) => s.grupo === g).map((s) => `${s.nombre.toLowerCase()} ${precio(s)}`).join(', ')}`).join('\n')); temas.push('precio'); } }

  /* 9. Cita */
  const datosPersonales = /a nombre de|me llamo|mi (?:telefono|numero|nombre|movil) es|\b[67]\d{8}\b/.test(n);
  if (datosPersonales) di('No hace falta que me des nombre ni teléfono. El nombre lo pones al reservar, en la pantalla Cita.');
  const hayDato = servs.length || dia || hora !== null || franja || barb || LO_ANTES.test(n);
  const pideCita = !noCita && !(sinCita && !dia) && (quiere || n === 'cita' || (hayDato && !pregunta && !temas.length && (servs.length || dia) && e.tema !== 'horario') || (servs.length && dia && !/^(?:y )/.test(n)) || (dia && hora !== null && !temas.length));
  if (activa || e.cita ? (hayDato || pideCita || barbaDuda || jubDuda) && !noCita && !(temas.length && !servs.length && !dia && hora === null) : pideCita) return iniciar();
  if (activa) return seguir('');

  if (temas.length || datosPersonales || tieneOtro) {
    if (temas.includes('precio') && e.oferta && !noCita) opciones(`Pedir cita: ${e.oferta.map((x) => servicio(x).nombre).join(' y ')}`.slice(0, 60), OP.horario);
    else if (temas.includes('horario')) opciones(OP.cita, OP.precios);
    return fin(temas.includes('horario') ? 'horario' : temas.includes('precio') ? 'precio' : temas[0]);
  }
  if (servs.length) { di(textoServicios(servs)); e.oferta = servs; opciones(`Pedir cita: ${servs.map((x) => servicio(x).nombre).join(' y ')}`.slice(0, 60)); return fin('precio'); }
  if (barbaDuda) { di(textoBarbas()); return fin('precio'); }
  if (jubDuda) { di(textoJubilado()); return fin('precio'); }
  if (out.textos.length) return fin();
  if (/^(?:hola|buenas|buenos dias|buenas tardes|buenas noches|que tal|hey)\b/.test(n) && n.length < 40) { const s = saludo(); s.textos.forEach(di); out.opciones = s.opciones; return fin(); }

  /* 10. No entendido */
  const fallos = e.fallos + 1;
  if (fallos >= 2) { di(`Esto no lo sé contestar. Te lo resuelve una persona en el ${TEL}.`); llamar(); }
  else di('No te he entendido. Sé de precios, horario, dirección y citas; para lo demás, mejor una persona.');
  opciones(OP.precios, OP.horario, OP.cita, OP.persona);
  const r = fin(); r.estado.fallos = fallos; return r;

  /* ---------- Piezas ---------- */
  function cuando(f) { const t = may(H.nombreDia(f, ahora.hoy)); return t.includes(',') ? `${t},` : t; }
  function horarioDia(f) {
    const d = H.diaSemana(f), quien = cuando(f);
    if (H.festivo(f) && d !== 0) return `${quien} es ${H.festivo(f)}: no tengo confirmado si abren ni en qué horario. Pregunta antes en el ${TEL}.`;
    if (d === 0) return `${quien} está cerrado. Abre de lunes a sábado.`;
    return `${quien} abre ${H.textoTramos(d)}.`;
  }
  function textoServicios(ids) {
    if (ids.length === 2 && ids.includes('corte') && ids.includes('recorte_barba')) return `Corte y barba juntos salen a ${precio(servicio('corte_barba'))} (${minutos(40)}); por separado serían ${euros(22)}.`;
    const t = ids.map((x) => linea(servicio(x))).join('\n');
    const nota = ids.some((x) => servicio(x).grupo === 'Color') ? '\nEl precio final del color puede depender del largo y de la cantidad de pelo.' : '';
    return ids.length > 1 ? `${t}\nEn total, ${textoTotal(ids)} y ${minutos(duracion(ids))}.${nota}` : t + (nota || '.');
  }
  function textoBarbas() { opciones(...SERVICIOS.filter((s) => s.grupo === 'Barba').map((s) => s.nombre)); return `De barba hay varios servicios:\n${SERVICIOS.filter((s) => s.grupo === 'Barba').map(linea).join('\n')}`; }
  function textoJubilado() { opciones('Corte jubilado', 'Corte jubilado con pelo'); return `Para jubilados hay dos:\n${linea(servicio('jubilado'))}\n${linea(servicio('jubilado_pelo'))}`; }

  function iniciar() {
    const c = e.cita && e.cita.paso !== 'lista' ? e.cita : { servicios: e.cita?.servicios || [], dia: e.cita?.dia || null, hora: e.cita?.hora ?? null, franja: null, barbero: e.cita?.barbero || null, para: e.cita?.para || null, otro: null, paso: '' };
    if (!servs.length && !c.servicios.length && e.oferta) c.servicios = e.oferta;
    e.cita = c; e.oferta = null;
    if (servs.length) c.servicios = /\btambien\b|anade|suma/.test(n) && c.servicios.length && !gente.length ? [...new Set([...c.servicios, ...servs])] : servs;
    if (c.servicios.includes('corte') && c.servicios.includes('recorte_barba')) c.servicios = ['corte_barba', ...c.servicios.filter((x) => !['corte', 'recorte_barba'].includes(x))];
    if (gente.length) { c.para = gente[0]; c.otro = gente[1] || (/tambien[^.]*\bmi\b|y (?:para|a) mi/.test(n) && servs.length && !new RegExp(`^.{0,40}mi ${gente[0]}`).test(n) ? gente[0] : null); if (c.otro === c.para) c.para = null; c.avisoCrio = crio; }
    if (barb) c.barbero = barb === 'igual' ? null : barb;
    if (franja) c.franja = franja;
    let aviso = '';
    if (dia) {
      if (dia.duda) { c.dia = null; di(`Ojo: ${dia.duda}. ¿Qué día quieres?`); c.paso = 'dia'; return fin('cita'); }
      if (c.dia !== dia.f && hora === null && c.hora !== null && H.problemaHora(dia.f, c.hora, duracion(c.servicios), ahora)) { aviso = `A las ${H.aHora(c.hora)} no puede ser ese día. `; c.hora = null; }
      c.dia = dia.f;
    }
    if (LO_ANTES.test(n)) { c.dia = H.proximoAbierto(ahora.hoy, ahora, duracion(c.servicios)); if (c.servicios.length) c.hora = H.horas(c.dia, duracion(c.servicios), ahora)[0]; di('La primera hora en la que da tiempo, según el horario.'); }
    if (hora !== null) c.hora = hora;
    return seguir(aviso);
  }

  function seguir(aviso) {
    const c = e.cita; let t = aviso;
    if (barbaDuda && !c.servicios.length) { di(textoBarbas()); c.paso = 'servicio'; return fin('cita'); }
    if (jubDuda && !c.servicios.length) { di(textoJubilado()); c.paso = 'servicio'; return fin('cita'); }
    if (c.dia) {
      const d = H.diaSemana(c.dia);
      if (!H.tramos(c.dia).length) {
        const otroDia = H.proximoAbierto(c.dia, ahora);
        di(`${cuando(c.dia)} está cerrado. Abre de lunes a sábado; el siguiente día es ${H.nombreDia(otroDia, ahora.hoy)}.`);
        c.dia = null; c.paso = 'dia'; opciones(...proximos()); return fin('cita');
      }
      if (H.festivo(c.dia)) { di(`${cuando(c.dia)} es ${H.festivo(c.dia)}: no tengo confirmado si abren. Elige otro día o pregunta en el ${TEL}.`); llamar(); c.dia = null; c.paso = 'dia'; opciones(...proximos()); return fin('cita'); }
      if (c.hora !== null) {
        const dur = duracion(c.servicios), p = H.problemaHora(c.dia, c.hora, dur, ahora), h = H.aHora(c.hora);
        if (p) {
          const libres = H.horas(c.dia, dur, ahora).sort((a, b) => Math.abs(a - c.hora) - Math.abs(b - c.hora)).slice(0, 4).sort((a, b) => a - b);
          di({ pasada: `Las ${h} de ese día ya han pasado.`, fuera: `A las ${h} está cerrado: ${H.DIAS[d]} abre ${H.textoTramos(d)}.`, 'no-cabe': `A las ${h} no da tiempo antes del cierre: son ${minutos(dur)}.`, cerrado: 'Ese día está cerrado.' }[p]);
          c.hora = null; c.paso = 'hora';
          if (libres.length) { di('Las horas más cercanas en las que abre:'); opciones(...libres.map(H.aHora)); } else { di('¿Qué otro día te viene bien?'); c.dia = null; c.paso = 'dia'; opciones(...proximos()); }
          return fin('cita');
        }
      }
    }
    if (!c.servicios.length) { di(`${t}¿Qué te quieres hacer?`); c.paso = 'servicio'; opciones('Corte caballero', 'Corte + barba', 'Rapado', 'Barba'); return fin('cita'); }
    const que = c.servicios.map((x) => servicio(x).nombre).join(' y ');
    if (!c.dia) { di(`${t}${que}, ${textoTotal(c.servicios)}. ¿Qué día te viene bien?`); c.paso = 'dia'; opciones(...proximos()); return fin('cita'); }
    if (c.hora === null) {
      let hs = H.horas(c.dia, duracion(c.servicios), ahora, c.franja);
      if (!hs.length && c.franja) { di(`En esa franja está cerrado: ${H.DIAS[H.diaSemana(c.dia)]} abre ${H.textoTramos(H.diaSemana(c.dia))}.`); c.franja = null; hs = H.horas(c.dia, duracion(c.servicios), ahora); }
      if (!hs.length) { di('Ese día ya no da tiempo. ¿Qué otro día te viene bien?'); c.dia = null; c.paso = 'dia'; opciones(...proximos()); return fin('cita'); }
      di(`${t}${que}, ${H.nombreDia(c.dia, ahora.hoy)}. ¿A qué hora? Abre ${H.textoTramos(H.diaSemana(c.dia))}.`);
      c.paso = 'hora'; const salto = Math.max(1, Math.ceil(hs.length / 6)); opciones(...hs.filter((_, i) => i % salto === 0).slice(0, 6).map(H.aHora)); return fin('cita');
    }
    c.paso = 'lista';
    di(`${t}Lo tienes preparado${c.para ? ` para tu ${c.para}` : ''}. Todavía no es una cita: pon tu nombre en la pantalla Cita y resérvala.`);
    out.acciones.push('ticket');
    if (c.otro) { di(`Falta la de tu ${c.otro}: va aparte.`); opciones(`Cita para mi ${c.otro}: ${H.DIAS[H.diaSemana(c.dia)]} ${+c.dia.slice(8)}`); }
    else if (!c.barbero) opciones(...EQUIPO.map((b) => `Con ${b.nombre}`), 'Cambiar la hora');
    else opciones('Cambiar la hora');
    return fin('cita');
  }
  function proximos() { const o = []; for (let i = 0; o.length < 5 && i < 12; i++) { const f = H.sumar(ahora.hoy, i); if (!H.festivo(f) && H.horas(f, duracion(e.cita?.servicios || []), ahora).length) o.push(i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : `${may(H.DIAS[H.diaSemana(f)])} ${+f.slice(8)}`); } return o; }
}

// Resumen de la cita que comparten el chat y la pantalla «Tu cita»
export const lineasTicket = (c, hoy) => [
  ...c.servicios.map((id) => [servicio(id).nombre, precio(servicio(id))]),
  ['Barbero', c.barbero ? barbero(c.barbero).nombre : 'El que esté libre'],
  ['Día', c.dia ? may(H.fechaLarga(c.dia)) : 'Sin elegir'],
  ['Hora', c.hora != null ? H.aHora(c.hora) : 'Sin elegir'],
  ...(c.corte ? [['Corte', textoCorte(c.corte)]] : []),
  ...(c.para ? [['Para', `Tu ${c.para}`]] : []),
];
