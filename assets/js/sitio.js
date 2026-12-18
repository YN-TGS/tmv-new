(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Menú en pantallas chicas ---------- */
  const menuBoton = $('.menu-boton');
  const menu = $('#menu');
  if (menuBoton && menu) {
    const cerrar = () => { menu.classList.remove('abierto'); menuBoton.setAttribute('aria-expanded', 'false'); menuBoton.setAttribute('aria-label', 'Abrir el menú'); };
    menuBoton.addEventListener('click', () => {
      const abre = !menu.classList.contains('abierto');
      menu.classList.toggle('abierto', abre);
      menuBoton.setAttribute('aria-expanded', String(abre));
      menuBoton.setAttribute('aria-label', abre ? 'Cerrar el menú' : 'Abrir el menú');
    });
    menu.addEventListener('click', e => { if (e.target.closest('a')) cerrar(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });
  }

  /* ---------- Sección activa en el menú ---------- */
  const enlaces = $$('.menu a[href^="#"]');
  const secciones = enlaces.map(a => $(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && secciones.length) {
    const io = new IntersectionObserver(entradas => {
      entradas.forEach(en => {
        if (!en.isIntersecting) return;
        enlaces.forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + en.target.id));
        enlaces.forEach(a => { if (a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'true'); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secciones.forEach(s => io.observe(s));
  }

  /* ---------- Aparición al entrar en pantalla ---------- */
  const aparecen = $$('.aparece');
  if ('IntersectionObserver' in window && !quieto.matches) {
    const io = new IntersectionObserver(entradas => {
      entradas.forEach(en => { if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    aparecen.forEach(el => io.observe(el));
  } else {
    aparecen.forEach(el => el.classList.add('visible'));
  }

  /* ---------- La Ruta 5: el camión baja de Arica a Puerto Montt con el scroll ---------- */
  const ruta = $('.ruta');
  const camion = $('.ruta__camion');
  const hitos = $$('.hito', ruta || document);
  if (ruta && camion && hitos.length) {
    let pedido = false;
    const mover = () => {
      pedido = false;
      const caja = ruta.getBoundingClientRect();
      const alto = caja.height - camion.offsetHeight;
      const foco = innerHeight * 0.55;
      const avance = Math.min(1, Math.max(0, (foco - caja.top) / caja.height));
      const y = quieto.matches ? ruta.querySelector('.hito--base').offsetTop + 20 : avance * alto;
      camion.style.setProperty('--ruta-y', y + 'px');
      const yCamion = y + camion.offsetHeight / 2;
      hitos.forEach(h => h.classList.toggle('pasado', !h.classList.contains('hito--base') && h.offsetTop + h.offsetHeight / 2 < yCamion));
    };
    const pedir = () => { if (!pedido) { pedido = true; requestAnimationFrame(mover); } };
    addEventListener('scroll', pedir, { passive: true });
    addEventListener('resize', pedir);
    mover();
  }

  /* ---------- Flota: selector de capacidad + plano de pallets + sugerencia ---------- */
  const EQUIPOS = {
    2000:  { kg: 2000,  m3: 14, pallets: 3,  filas: 1, nombre: 'Furgón', uso: 'Carrocería cerrada', foto: 'furgones-boxer-hyundai', alt: 'Furgones Peugeot Boxer y Hyundai de la flota', pie: 'Furgones Peugeot Boxer y Hyundai.', cab: 0.9 },
    5000:  { kg: 5000,  m3: 30, pallets: 8,  nombre: 'Camión ¾ con furgón', uso: 'Furgón cerrado', foto: 'npr-ttzj29-furgon', alt: 'Camión Chevrolet NPR con furgón cerrado', pie: 'Chevrolet NPR 816 con furgón cerrado.', cab: 1.1 },
    10000: { kg: 10000, m3: 45, pallets: 14, nombre: 'Camión con furgón', uso: 'Furgón cerrado', foto: 'hyundai-hd120-10000', pos: '30% 50%', alt: 'Camión Hyundai HD120 con caja cerrada', pie: 'Hyundai HD120 con caja cerrada.', cab: 1.3 },
    25000: { kg: 25000, m3: 95, pallets: 30, nombre: 'Tracto con semirremolque', uso: 'Semirremolque cerrado', foto: 'actros-kjjc33-semirremolque', alt: 'Tracto Mercedes-Benz Actros con semirremolque cerrado', pie: 'Mercedes-Benz Actros con semirremolque cerrado.', cab: 1.6 }
  };
  const ORDEN = [2000, 5000, 10000, 25000];
  const MAX_COLUMNAS = 15;
  const fmt = n => n.toLocaleString('es-CL');
  let actual = 25000;

  const pestanas = $$('.pestana');
  const caja = $('#plano-caja');
  const vehiculo = $('#plano-vehiculo');
  const pista = $('.plano__pista');
  const foto = $('#equipo-foto');

  const dibujarPlano = eq => {
    if (!caja || !vehiculo || !pista) return;
    const filas = eq.filas || 2;
    const columnas = Math.ceil(eq.pallets / filas);
    const unidad = pista.clientWidth / (MAX_COLUMNAS + 1.6);
    const uPx = Math.round(unidad * 0.92);
    pista.style.setProperty('--u-px', uPx + 'px');
    caja.style.gridTemplateRows = `repeat(${filas}, 1fr)`;
    const alto = uPx * filas + (filas - 1) * 4 + 12;
    const altoPista = uPx * 2 + 18;
    vehiculo.style.top = Math.round((altoPista - alto) / 2) + 'px';
    vehiculo.style.bottom = Math.round((altoPista - alto) / 2) + 'px';
    vehiculo.style.setProperty('--cab', Math.round(unidad * eq.cab) + 'px');
    vehiculo.style.width = Math.round(unidad * (columnas + eq.cab) + 16) + 'px';
    caja.style.gridTemplateColumns = `repeat(${columnas}, 1fr)`;
    caja.innerHTML = '';
    for (let i = 0; i < eq.pallets; i++) {
      const p = document.createElement('span');
      p.className = 'pallet';
      p.style.setProperty('--i', i);
      caja.appendChild(p);
    }
  };

  const elegir = (clave, { enfocar = false } = {}) => {
    const eq = EQUIPOS[clave];
    if (!eq) return;
    actual = clave;
    pestanas.forEach(p => {
      const si = Number(p.dataset.equipo) === clave;
      p.setAttribute('aria-selected', String(si));
      p.tabIndex = si ? 0 : -1;
      if (si && enfocar) p.focus();
    });
    $('#panel-equipo')?.setAttribute('aria-labelledby', 'tab-' + clave);
    $('#equipo-nombre').textContent = eq.nombre;
    $('#equipo-uso').textContent = eq.uso;
    $('#equipo-kg').textContent = fmt(eq.kg) + ' kg';
    $('#equipo-m3').textContent = eq.m3 + ' m³';
    $('#equipo-pallets').textContent = eq.pallets;
    $('#plano-cuenta').textContent = eq.pallets + ' pallets';
    if (foto && !foto.src.includes(eq.foto + '.webp')) {
      foto.classList.add('cargando');
      const nueva = new Image();
      nueva.onload = () => { foto.src = nueva.src; foto.alt = eq.alt; foto.style.objectPosition = eq.pos || '50% 60%'; foto.classList.remove('cargando'); };
      nueva.src = `assets/img/flota/${eq.foto}.webp`;
      $('#equipo-pie').textContent = eq.pie;
    }
    dibujarPlano(eq);
  };

  pestanas.forEach((p, i) => {
    p.addEventListener('click', () => elegir(Number(p.dataset.equipo)));
    p.addEventListener('keydown', e => {
      const mov = { ArrowRight: 1, ArrowLeft: -1, Home: -99, End: 99 }[e.key];
      if (mov === undefined) return;
      e.preventDefault();
      const j = Math.min(pestanas.length - 1, Math.max(0, i + mov));
      elegir(Number(pestanas[j].dataset.equipo), { enfocar: true });
    });
  });
  if (pestanas.length) {
    elegir(actual);
    let ancho = innerWidth;
    addEventListener('resize', () => { if (innerWidth !== ancho) { ancho = innerWidth; dibujarPlano(EQUIPOS[actual]); } });
  }

  /* Sugerencia por pallets o peso */
  const inPallets = $('#calc-pallets');
  const inKg = $('#calc-kg');
  const resultado = $('#calc-resultado');
  const sugerir = () => {
    const pal = Math.max(0, parseInt(inPallets.value, 10) || 0);
    const kg = Math.max(0, parseInt(String(inKg.value).replace(/\D/g, ''), 10) || 0);
    if (!pal && !kg) { resultado.textContent = 'Escriba los pallets o el peso de su carga.'; return; }
    const clave = ORDEN.find(c => EQUIPOS[c].pallets >= pal && EQUIPOS[c].kg >= kg);
    if (!clave) {
      const porPal = pal ? Math.ceil(pal / 30) : 0;
      const porKg = kg ? Math.ceil(kg / 25000) : 0;
      const n = Math.max(porPal, porKg);
      resultado.innerHTML = `Su carga necesita más de un equipo: al menos <strong>${n} tractos con semirremolque</strong>. Cotícela y le proponemos la mejor combinación.`;
      elegir(25000);
      return;
    }
    const eq = EQUIPOS[clave];
    resultado.innerHTML = `Le sugerimos el <strong>${eq.nombre.toLowerCase()} de ${fmt(eq.kg)} kg</strong> (${eq.pallets} pallets, ${eq.m3} m³).`;
    elegir(clave);
  };
  inPallets?.addEventListener('input', sugerir);
  inKg?.addEventListener('input', sugerir);
  $('#calculo')?.addEventListener('submit', e => e.preventDefault());

  /* ---------- Formulario: pasa el equipo y el servicio elegidos ---------- */
  const fEquipo = $('#f-equipo');
  const fServicio = $('#f-servicio');
  const fCarga = $('#f-carga');
  $('#cotizar-equipo')?.addEventListener('click', () => {
    if (fEquipo) fEquipo.value = String(actual);
    const pal = parseInt(inPallets?.value, 10);
    const kg = parseInt(String(inKg?.value || '').replace(/\D/g, ''), 10);
    const partes = [];
    if (pal) partes.push(pal + ' pallets');
    if (kg) partes.push(fmt(kg) + ' kg');
    if (partes.length && fCarga && !fCarga.value) fCarga.value = partes.join(', ');
  });
  $$('[data-servicio]').forEach(a => a.addEventListener('click', () => { if (fServicio) fServicio.value = a.dataset.servicio; }));

  /* ---------- Formulario: arma el mensaje para WhatsApp o correo ---------- */
  const form = $('#formulario');
  if (form) {
    let via = 'whatsapp';
    $$('button[type="submit"]', form).forEach(b => b.addEventListener('click', () => { via = b.dataset.via; }));
    const obligatorios = [['f-origen', 'e-origen', 'Indique desde dónde sale la carga.'], ['f-destino', 'e-destino', 'Indique hacia dónde va la carga.'], ['f-nombre', 'e-nombre', 'Escriba su nombre para saber con quién hablamos.']];
    obligatorios.forEach(([id, eid]) => $('#' + id).addEventListener('input', e => { if (e.target.value.trim()) { e.target.removeAttribute('aria-invalid'); $('#' + eid).textContent = ''; } }));

    form.addEventListener('submit', e => {
      e.preventDefault();
      let primero = null;
      obligatorios.forEach(([id, eid, msj]) => {
        const el = $('#' + id);
        const vacio = !el.value.trim();
        el.toggleAttribute('aria-invalid', vacio);
        if (vacio) el.setAttribute('aria-invalid', 'true');
        el.setAttribute('aria-describedby', eid);
        $('#' + eid).textContent = vacio ? msj : '';
        if (vacio && !primero) primero = el;
      });
      if (primero) { primero.focus(); $('#f-estado').textContent = ''; return; }

      const v = id => $('#' + id).value.trim();
      const equipoTxt = fEquipo.value ? fEquipo.options[fEquipo.selectedIndex].text : 'Por sugerir';
      let fecha = v('f-fecha');
      if (fecha) { const [a, m, d] = fecha.split('-'); fecha = `${d}-${m}-${a}`; }
      const lineas = [
        'Hola, quisiera cotizar un traslado.',
        '',
        `Servicio: ${v('f-servicio')}`,
        `Origen: ${v('f-origen')}`,
        `Destino: ${v('f-destino')}`,
        `Equipo: ${equipoTxt}`,
        v('f-carga') ? `Carga: ${v('f-carga')}` : null,
        fecha ? `Fecha estimada: ${fecha}` : null,
        `Frecuencia: ${v('f-frecuencia')}`,
        '',
        `Nombre: ${v('f-nombre')}`,
        v('f-empresa') ? `Empresa: ${v('f-empresa')}` : null,
        v('f-nota') ? `Comentarios: ${v('f-nota')}` : null
      ].filter(l => l !== null);
      const texto = lineas.join('\n').replace(/\n{3,}/g, '\n\n');
      if (via === 'correo') {
        const asunto = `Cotización: ${v('f-origen')} → ${v('f-destino')}`;
        location.href = `mailto:mvargas@transportesmvargas.cl?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(texto)}`;
        $('#f-estado').textContent = 'Abrimos su programa de correo con el mensaje listo. Revíselo y envíelo desde ahí.';
      } else {
        window.open(`https://wa.me/56992993601?text=${encodeURIComponent(texto)}`, '_blank', 'noopener');
        $('#f-estado').textContent = 'Abrimos WhatsApp con el mensaje listo. Revíselo y envíelo desde ahí.';
      }
    });
  }
})();
