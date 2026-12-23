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

  /* ---------- La Ruta 5: el camión baja de Arica a Castro con el scroll ---------- */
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
    2000:  { kg: 2000,  m3: 14, pallets: 3,  nombre: 'Furgón', uso: 'Carrocería cerrada', foto: 'furgones-boxer-hyundai', alt: 'Furgones Peugeot Boxer y Hyundai de la flota', pie: 'Furgones Peugeot Boxer y Hyundai.', plano: { L: 4.07, W: 1.87, cab: 1.6, fila: 1, pl: 1.2, pa: 1.0, arcos: { desde: 2.55, largo: 0.9, libre: 1.42 } } },
    5000:  { kg: 5000,  m3: 30, pallets: 8,  nombre: 'Camión ¾ con furgón', uso: 'Furgón cerrado', foto: 'npr-ttzj29-furgon', alt: 'Camión Chevrolet NPR con furgón cerrado', pie: 'Chevrolet NPR 816 con furgón cerrado.', plano: { L: 5.5, W: 2.2, cab: 1.8, fila: 2, pl: 1.2, pa: 1.0 } },
    10000: { kg: 10000, m3: 45, pallets: 14, nombre: 'Camión con furgón', uso: 'Furgón cerrado', foto: 'actros-vrfs67-furgon', pos: '50% 58%', alt: 'Camión Mercedes-Benz Actros con furgón cerrado', pie: 'Mercedes-Benz Actros con furgón cerrado.', plano: { L: 7.3, W: 2.45, cab: 2.0, fila: 2, pl: 1.0, pa: 1.2 } },
    25000: { kg: 25000, m3: 95, pallets: 30, nombre: 'Tracto con semirremolque', uso: 'Semirremolque cerrado', foto: 'actros-kjjc33-semirremolque', alt: 'Tracto Mercedes-Benz Actros con semirremolque cerrado', pie: 'Mercedes-Benz Actros con semirremolque cerrado.', plano: { L: 15.9, W: 2.48, cab: 2.3, fila: 2, pl: 1.0, pa: 1.2 } }
  };
  const ORDEN = [2000, 5000, 10000, 25000];
  const LARGO_MAX = 2.3 + 0.15 + 15.9 + 0.2;
  const ANCHO_MAX = 2.6;
  const fmt = n => n.toLocaleString('es-CL');
  let actual = 25000;

  const pestanas = $$('.pestana');
  const caja = $('#plano-caja');
  const vehiculo = $('#plano-vehiculo');
  const pista = $('.plano__pista');
  const foto = $('#equipo-foto');

  const dibujarPlano = eq => {
    if (!caja || !vehiculo || !pista) return;
    const p = eq.plano;
    const m = pista.clientWidth / LARGO_MAX;
    const px = v => Math.round(v * m);
    pista.style.height = px(ANCHO_MAX) + 'px';
    vehiculo.style.setProperty('--cab', px(p.cab) + 'px');
    vehiculo.style.setProperty('--cab-alto', px(p.W + 0.14) + 'px');
    vehiculo.style.width = px(p.cab + 0.15 + p.L) + 'px';
    caja.style.width = px(p.L) + 'px';
    caja.style.height = px(p.W) + 'px';
    caja.innerHTML = '';
    if (p.arcos) {
      const lado = (p.W - p.arcos.libre) / 2;
      ['arriba', 'abajo'].forEach(pos => {
        const a = document.createElement('span');
        a.className = 'plano__arco plano__arco--' + pos;
        a.style.left = px(p.arcos.desde) + 'px';
        a.style.width = px(p.arcos.largo) + 'px';
        a.style.height = px(lado) + 'px';
        caja.appendChild(a);
      });
    }
    const margen = (p.W - p.fila * p.pa) / 2;
    for (let i = 0; i < eq.pallets; i++) {
      const fila = Math.floor(i / p.fila);
      const lado = i % p.fila;
      const s = document.createElement('span');
      s.className = 'pallet';
      s.style.setProperty('--i', i);
      s.style.left = px(fila * p.pl) + 1 + 'px';
      s.style.top = px(margen + lado * p.pa) + 1 + 'px';
      s.style.width = px(p.pl) - 2 + 'px';
      s.style.height = px(p.pa) - 2 + 'px';
      caja.appendChild(s);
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
