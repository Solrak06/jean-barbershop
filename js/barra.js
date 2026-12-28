// Barra de abajo: el primer toque enseña una vista previa y el botón de dentro abre WhatsApp, el mapa o la reseña.
document.querySelectorAll('[data-previa]').forEach((a) => {
  const d = document.getElementById(a.dataset.previa); if (!d?.showModal) return;
  a.setAttribute('aria-haspopup', 'dialog');
  a.addEventListener('click', (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); d.showModal(); d.querySelector('.boton').focus(); });
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('.cerrar, .boton')) d.close(); });
  d.addEventListener('close', () => a.focus({ preventScroll: true }));
});
