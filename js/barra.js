// Barra de abajo: el primer toque enseña una vista previa y el botón de dentro abre WhatsApp, el mapa o la reseña.
document.querySelectorAll('[data-previa]').forEach((a) => {
  const d = document.getElementById(a.dataset.previa); if (!d?.showModal) return;
  a.setAttribute('aria-haspopup', 'dialog');
  a.addEventListener('click', (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); d.showModal(); d.querySelector('.boton').focus(); });
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('.cerrar, .boton')) d.close(); });
  d.addEventListener('close', () => a.focus({ preventScroll: true }));
});
// Cabecera: maciza en cuanto se baja; en el móvil se aparta al bajar y vuelve al subir.
const cab = document.querySelector('.cabecera'); let antes = scrollY;
const mover = () => { const y = scrollY; cab.classList.toggle('solida', y > 40); if (Math.abs(y - antes) > 6 || y < 200) { cab.classList.toggle('fuera', y > antes && y > 200); antes = y; } };
addEventListener('scroll', mover, { passive: true }); mover();
