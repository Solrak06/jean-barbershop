// Única fuente de datos de la web y del asistente. Si cambia un precio o un horario, se cambia aquí y se lanza `node construir.mjs`.
// Origen: ficha pública de Jean Barbershop en Booksy, consultada el 28/12/2026. Lo que no consta va en `sinConfirmar`.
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

// 0 = domingo … 6 = sábado
export const HORARIO = {
  0: [],
  1: [['10:00', '14:30'], ['16:30', '21:00']],
  2: [['11:00', '14:30'], ['16:30', '21:00']],
  3: [['10:00', '14:30'], ['16:30', '21:00']],
  4: [['11:00', '14:30'], ['16:30', '21:00']],
  5: [['10:00', '15:45'], ['17:00', '21:00']],
  6: [['10:00', '15:00']],
};

export const servicio = (id) => SERVICIOS.find((s) => s.id === id);
export const barbero = (id) => EQUIPO.find((b) => b.id === id);
export const euros = (n) => `${String(n).replace('.', ',')}\u00a0€`;
export const precio = (s) => (s.desde ? 'desde ' : '') + euros(s.precio);
export const minutos = (m) => (m < 60 ? `${m}\u00a0min` : `${Math.floor(m / 60)}\u00a0h${m % 60 ? ` ${m % 60}\u00a0min` : ''}`);
export const enlaceBooksy = (s) => (s ? `${BOOKSY}?do=open-widget&variantId=${s.booksy}` : BOOKSY);
