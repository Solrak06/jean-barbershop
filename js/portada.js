// Vídeo de la portada: entra fundido sobre su primer fotograma. No se descarga con «reducir movimiento» ni con ahorro de datos,
// se para fuera de la vista y tiene su botón para pararlo.
const v = document.getElementById('video'), b = document.getElementById('parar');
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
let parado = false, visible = true;
const seguir = () => (parado || !visible || document.hidden || quieto.matches ? v.pause() : v.play().catch(() => {}));
function empezar() {
  if (v.src || quieto.matches || navigator.connection?.saveData) return;
  v.src = matchMedia('(max-width: 720px)').matches ? 'img/local/portada-movil.mp4' : 'img/local/portada.mp4';
  v.addEventListener('playing', () => { v.classList.add('va'); b.hidden = false; }, { once: true });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; seguir(); }).observe(v);
  document.addEventListener('visibilitychange', seguir);
}
b.addEventListener('click', () => { parado = !parado; b.classList.toggle('parado', parado); b.setAttribute('aria-label', parado ? 'Poner el vídeo en marcha' : 'Parar el vídeo'); seguir(); });
quieto.addEventListener('change', () => { empezar(); if (v.src) seguir(); });
if (document.readyState === 'complete') empezar(); else addEventListener('load', empezar);
