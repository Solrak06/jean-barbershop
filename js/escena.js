// Movimiento. Cada sección marcada con data-entra hace su entrada una sola vez, cuando se ve; cómo entra cada una está en css/sitio.css.
window.escena = true;
if (document.documentElement.classList.contains('mueve')) {
  const fotos = (t) => [...t.querySelectorAll('img[loading="lazy"]')], secciones = document.querySelectorAll('[data-entra]');
  const entrar = (t) => { t.classList.add('ya'); setTimeout(() => t.classList.add('listo'), 1700); }; // «listo» quita los retardos: lo que venga después responde al momento
  // el navegador no baja una foto recortada, así que se piden un poco antes de llegar y la entrada las espera (como mucho, medio segundo)
  const cerca = new IntersectionObserver((l) => l.forEach(({ isIntersecting, target: t }) => { if (isIntersecting) { cerca.unobserve(t); fotos(t).forEach((i) => { i.loading = 'eager'; }); } }), { rootMargin: '700px 0px' });
  const mira = new IntersectionObserver((l) => l.forEach(({ isIntersecting, target: t }) => {
    if (!isIntersecting) return;
    mira.unobserve(t); const l2 = [...t.querySelectorAll(t.matches('.tira') ? 'img' : ':scope > picture img')]; fotos(t).forEach((i) => { i.loading = 'eager'; });
    Promise.race([Promise.allSettled(l2.map((i) => i.decode())), new Promise((k) => setTimeout(k, 500))]).then(() => entrar(t));
  }), { rootMargin: '0px 0px -10% 0px' });
  secciones.forEach((e) => { cerca.observe(e); mira.observe(e); });
}
const suave = document.documentElement.classList.contains('mueve') ? 'smooth' : 'instant';

// La tira de cortes en el móvil: un peine de seis púas dice por cuál vas
const tira = document.querySelector('.tira');
if (tira) {
  const guia = document.createElement('div'), n = tira.children.length; guia.className = 'guia'; guia.setAttribute('aria-hidden', 'true');
  guia.append(...Array.from({ length: n }, () => document.createElement('i'))); tira.after(guia);
  let pide = 0; const marca = () => { pide = 0; const max = tira.scrollWidth - tira.clientWidth, k = max > 0 ? Math.round((tira.scrollLeft / max) * (n - 1)) : 0; [...guia.children].forEach((e, i) => e.classList.toggle('va', i === k)); };
  tira.addEventListener('scroll', () => { pide ||= requestAnimationFrame(marca); }, { passive: true }); marca();
}

// Servicios: los cuatro saltos marcan en qué grupo estás
const saltos = [...document.querySelectorAll('.saltos a')];
if (saltos.length) {
  const metas = saltos.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))));
  saltos.forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); metas[i].scrollIntoView({ behavior: suave, block: 'start' }); metas[i].focus({ preventScroll: true }); }));
  const espia = new IntersectionObserver(() => {
    const k = metas.findLastIndex((m) => m.getBoundingClientRect().top < innerHeight * .45);
    saltos.forEach((a, i) => (i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  }, { rootMargin: '0px 0px -55% 0px', threshold: [0, 1] });
  metas.forEach((m) => espia.observe(m));
}
