// «Tu corte»: seis fotos, los lados y la barba. Lo elegido se va a la cita.
import { ESTILOS, CORTE, corteValido, textoCorte, servicioDeCorte, servicio, precio, minutos } from './datos.js';
import { leer, guardar, leerCita, guardarCita } from './almacen.js';
const $ = (id) => document.getElementById(id), form = $('probador'), espejo = $('espejo');
const estiloDe = (c) => Object.keys(ESTILOS).find((k) => ESTILOS[k].arriba === c.arriba && ESTILOS[k].fade === c.fade);
const poner = (k, barba) => { const { arriba, fade, lados } = ESTILOS[k]; return { arriba, fade, lados, barba }; };
let c = leer('jean-corte'); if (!corteValido(c) || !estiloDe(c)) c = poner('medio', 'no');
function pintar() {
  const k = estiloDe(c), marcar = (n, v) => { const i = form.querySelector(`[name=${n}][value="${v}"]`); if (i) i.checked = true; };
  marcar('estilo', k); marcar('lados', c.lados); marcar('barba', c.barba);
  espejo.querySelectorAll('img').forEach((i) => i.classList.toggle('ver', i.dataset.estilo === k));
  espejo.setAttribute('aria-label', `Foto de ejemplo: ${ESTILOS[k].nombre.toLowerCase()}`);
  const sv = servicio(servicioDeCorte(c));
  $('corteTexto').textContent = textoCorte(c); $('cortePrecio').textContent = precio(sv); $('corteServicio').textContent = `${sv.nombre}, ${minutos(sv.min)}`;
  guardar('jean-corte', c);
}
form.addEventListener('change', ({ target: { name, value } }) => {
  if (name === 'estilo' && Object.hasOwn(ESTILOS, value)) c = poner(value, c.barba);
  else if (Object.hasOwn(CORTE, name)) c = { ...c, [name]: value };
  pintar();
});
$('corteCita').addEventListener('click', () => { const a = leerCita(), otros = a.servicios.filter((x) => !['corte', 'corte_barba', 'rapado', 'recorte_barba'].includes(x)); guardarCita({ ...a, servicios: [servicioDeCorte(c), ...otros], corte: c }); });
pintar();
