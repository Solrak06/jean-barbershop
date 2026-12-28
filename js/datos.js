// Única fuente de datos de la web y del asistente. Si cambia un precio o un horario, se cambia aquí y se lanza `node construir.mjs`.
// Origen: precios y equipo, ficha pública de Jean Barbershop en Booksy (28/12/2026); horario y pagos, fotos del local del mismo día.
const BOOKSY = 'https://booksy.com/es-es/187048_jean-barbershop_barberia_36635_guadalajara';

export const NEGOCIO = {
  nombre: 'Jean Barbershop',
  desde: 2004,
  direccion: 'C. Felipe Solano Antelo, 8A',
  cp: '19002',
  ciudad: 'Guadalajara',
  telefono: '642 403 548',
  tel: '+34642403548',
  mapa: 'https://www.google.com/maps/search/?api=1&query=Jean%20Barbershop%20Calle%20Felipe%20Solano%20Antelo%208A%20Guadalajara',
  resena: 'https://share.google/CFnNRFWmBJGDUbNSF', // su ficha de Google; con el identificador del negocio se abriría directamente el formulario
  booksy: BOOKSY,
  consultado: '28 de diciembre de 2026',
};

// id, nombre, precio, minutos, grupo; desde = el precio es «desde»; booksy = enlace directo a ese servicio
export const SERVICIOS = [
  { id: 'corte', nombre: 'Corte caballero', precio: 14, min: 30, grupo: 'Pelo', booksy: 2656257 },
  { id: 'corte_barba', nombre: 'Corte + barba', precio: 20, min: 40, grupo: 'Pelo', booksy: 2661376 },
  { id: 'rapado', nombre: 'Rapado', precio: 10, min: 15, grupo: 'Pelo', booksy: 2656299 },
  { id: 'jubilado', nombre: 'Corte jubilado', precio: 8, min: 15, grupo: 'Pelo', booksy: 2656309 },
  { id: 'jubilado_pelo', nombre: 'Corte jubilado con pelo', precio: 10, min: 20, grupo: 'Pelo', booksy: 2656316 },
  { id: 'recorte_barba', nombre: 'Recorte de la barba', precio: 8, min: 15, grupo: 'Barba', booksy: 2656258 },
  { id: 'perfilado', nombre: 'Perfilado de barba', precio: 10, min: 20, grupo: 'Barba', booksy: 2656321 },
  { id: 'rasurado', nombre: 'Rasurado de barba', precio: 8, min: 20, grupo: 'Barba', booksy: 2656329 },
  { id: 'italiana', nombre: 'Barba italiana', precio: 10, min: 25, grupo: 'Barba', booksy: 2656388 },
  { id: 'tinte_barba', nombre: 'Tinte de barba', precio: 12, min: 30, grupo: 'Barba', booksy: 2656378 },
  { id: 'tinte_pelo', nombre: 'Tinte de pelo', precio: 20, min: 30, grupo: 'Color', desde: true, booksy: 2656381 },
  { id: 'color', nombre: 'Color', precio: 60, min: 90, grupo: 'Color', booksy: 2661420 },
  { id: 'mechas', nombre: 'Mechas', precio: 70, min: 150, grupo: 'Color', desde: true, booksy: 2656340 },
  { id: 'ceja', nombre: 'Ceja', precio: 3, min: 5, grupo: 'Cejas', booksy: 2656345 },
];

export const EQUIPO = [
  { id: 'hector', nombre: 'Héctor' },
  { id: 'andres', nombre: 'Andrés' },
  { id: 'alejandro', nombre: 'Alejandro' },
];

// 0 = domingo … 6 = sábado. Es el horario rotulado en su escaparate (foto del 28/12/2026). Booksy publica otro, partido.
const SEMANA = [['9:30', '21:00']];
export const HORARIO = { 0: [], 1: SEMANA, 2: SEMANA, 3: SEMANA, 4: SEMANA, 5: SEMANA, 6: [['9:30', '18:00']] };
// Lo que anuncian los adhesivos de su mostrador (foto del 28/12/2026)
export const PAGOS = 'tarjeta (Visa y Mastercard), Bizum, Apple Pay y Google Pay';

// Probador «Tu corte». Los números son los de la máquina y sus milímetros habituales.
export const CORTE = {
  arriba: { rapado: 'Rapado', corto: 'Corto', medio: 'Medio', largo: 'Largo' },
  lados: { 0: 'Al 0', 1: 'Al 1', 2: 'Al 2', 3: 'Al 3', 4: 'Al 4' },
  fade: { no: 'Sin degradado', bajo: 'Bajo', medio: 'Medio', alto: 'Alto' },
  barba: { no: 'Sin barba', perfilada: 'Perfilada', corta: 'Corta', larga: 'Larga' },
};
// Los seis cortes con foto (img/cortes/<clave>.webp y <clave>-atras.webp): cada uno fija arriba, degradado y los lados de partida.
export const ESTILOS = {
  rapado: { nombre: 'Rapado', arriba: 'rapado', fade: 'no', lados: '1' },
  bajo: { nombre: 'Degradado bajo', arriba: 'corto', fade: 'bajo', lados: '1' },
  medio: { nombre: 'Degradado medio', arriba: 'medio', fade: 'medio', lados: '1' },
  alto: { nombre: 'Degradado alto', arriba: 'medio', fade: 'alto', lados: '0' },
  clasico: { nombre: 'Clásico', arriba: 'medio', fade: 'no', lados: '4' },
  largo: { nombre: 'Largo', arriba: 'largo', fade: 'no', lados: '4' },
};
export const estiloDe = (c) => Object.keys(ESTILOS).find((k) => ESTILOS[k].arriba === c.arriba && ESTILOS[k].fade === c.fade);
export const MM = { 0: 'casi piel', 1: '3 mm', 2: '6 mm', 3: '10 mm', 4: '13 mm' };
export const corteValido = (c) => !!c && Object.keys(CORTE).every((k) => Object.hasOwn(CORTE[k], c[k]));
export const textoCorte = (c) => `${CORTE.arriba[c.arriba]} arriba, lados al ${c.lados} (${MM[c.lados]}), ${c.fade === 'no' ? 'sin degradado' : `degradado ${c.fade}`}${c.barba === 'no' ? '' : `, barba ${c.barba}`}`;
export const servicioDeCorte = (c) => (c.barba !== 'no' ? 'corte_barba' : c.arriba === 'rapado' && c.fade === 'no' ? 'rapado' : 'corte');

export const servicio = (id) => SERVICIOS.find((s) => s.id === id);
export const barbero = (id) => EQUIPO.find((b) => b.id === id);
export const euros = (n) => `${String(n).replace('.', ',')}\u00a0€`;
export const precio = (s) => (s.desde ? 'desde ' : '') + euros(s.precio);
export const minutos = (m) => (m < 60 ? `${m}\u00a0min` : `${Math.floor(m / 60)}\u00a0h${m % 60 ? ` ${m % 60}\u00a0min` : ''}`);
export const enlaceBooksy = (s) => (s ? `${BOOKSY}?do=open-widget&variantId=${s.booksy}` : BOOKSY);
// Precio de pizarra: el € pequeño y en alto. El texto sigue siendo «14 €»
export const pizarra = (e, t) => { const [a, b] = String(t).split(/(?=\s€)/); e.replaceChildren(a); if (b) { const s = document.createElement('i'); s.className = 'eur'; s.textContent = b; e.append(s); } };
