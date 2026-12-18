(() => {
  'use strict';
  const $ = s => document.querySelector(s);

  /* Volver al lugar exacto de la página principal desde donde se llegó */
  const DESTINOS = { flota: 'la flota', inicio: 'el inicio', cobertura: 'la cobertura', servicios: 'los servicios', contacto: 'el contacto' };
  const desde = new URLSearchParams(location.search).get('volver');
  const volver = $('#volver');
  if (volver && desde && DESTINOS[desde]) {
    volver.href = desde === 'inicio' ? 'index.html' : 'index.html#' + desde;
    volver.querySelector('span').textContent = 'Volver a ' + DESTINOS[desde];
  }

  /* Visor de fotos */
  const visor = $('#visor');
  const botones = [...document.querySelectorAll('.galeria button[data-grande]')];
  if (!visor || !botones.length || typeof visor.showModal !== 'function') return;
  const img = $('#visor-img');
  const pie = $('#visor-pie');
  const cuenta = $('#visor-cuenta');
  let i = 0;
  let origen = null;

  const mostrar = n => {
    i = (n + botones.length) % botones.length;
    const b = botones[i];
    const chica = b.querySelector('img');
    img.src = chica.currentSrc || chica.src;
    const grande = new Image();
    grande.onload = () => { if (botones[i] === b) img.src = grande.src; };
    grande.src = b.dataset.grande;
    img.alt = chica.alt;
    pie.textContent = chica.alt;
    cuenta.textContent = `${i + 1} / ${botones.length}`;
  };

  botones.forEach((b, n) => b.addEventListener('click', () => { origen = b; mostrar(n); visor.showModal(); }));
  $('#visor-cerrar').addEventListener('click', () => visor.close());
  $('#visor-ant').addEventListener('click', () => mostrar(i - 1));
  $('#visor-sig').addEventListener('click', () => mostrar(i + 1));
  visor.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') mostrar(i - 1);
    if (e.key === 'ArrowRight') mostrar(i + 1);
  });
  visor.addEventListener('click', e => { if (e.target === visor) visor.close(); });
  visor.addEventListener('close', () => { origen?.focus(); });

  let x0 = null;
  visor.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  visor.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) mostrar(i + (dx < 0 ? 1 : -1));
    x0 = null;
  });

  /* Si se llegó con #f-…, resaltar esa foto */
  if (location.hash.startsWith('#f-')) {
    const li = document.getElementById(location.hash.slice(1));
    li?.querySelector('button')?.focus({ preventScroll: true });
  }
})();
