/* ==========================================================================
   FonoJex Pro · main.js
   Sin dependencias externas. Secciones:
   1. Utilidades y WhatsApp   2. Menú y scroll-spy   3. Reveal en cascada
   4. Carrusel del Hero       5. Carrusel de gamas  6. Catálogo (gama, búsqueda, orden)
   7. Modal de detalles       8. Comparador 1 vs 1   9. Clientes y lightbox
   10. Modo oscuro
   ========================================================================== */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var PHONE = '51913291289';
  /* ---------- 0. Siempre se abre arriba (sin saltar a Promos por posición guardada o #hash) ---------- */
  window.scrollTo(0, 0);
  addEventListener('pageshow', function (e) { if (e.persisted) window.scrollTo(0, 0); });
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  root.classList.add('js');

  /* ---------- 1. Utilidades y enlaces de WhatsApp ---------- */
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || d).querySelectorAll(s)); }
  function wa(msg) { return 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(msg); }
  /* Etiquetas comerciales por gama */
  var GAMA = { entrada: 'gama de entrada', media: 'gama media', alta: 'gama alta' };
  /* Mensaje inteligente: modelo exacto + gama + precio */
  function buyMsg(o) { return 'Hola FonoJex Pro, vi el ' + o.name + ' de ' + (GAMA[o.gama] || 'nuestro catálogo') + ' a ' + o.price + ' y quiero aplicar mi descuento.'; }
  /* Mensaje armado para crédito: modelo + gama + precio + interés */
  function creditMsg(o) { return 'Hola FonoJex Pro, quiero comprar a crédito el ' + o.name + ' de ' + (GAMA[o.gama] || 'nuestro catálogo') + ' a ' + o.price + ' (interés de solo 10%). ¿Qué requisitos, plazos y cuotas tienen?'; }
  function setWa(a, msg) { a.href = wa(msg); a.target = '_blank'; a.rel = 'noopener'; }
  $$('.wa').forEach(function (a) { setWa(a, a.dataset.msg || 'Hola FonoJex Pro'); });
  $('#year').textContent = new Date().getFullYear();
  function openDlg(dl) { if (dl.showModal) dl.showModal(); else dl.setAttribute('open', ''); d.body.classList.add('lock'); }
  function closeDlg(dl) { if (dl.close) dl.close(); else dl.removeAttribute('open'); d.body.classList.remove('lock'); }
  $$('dialog').forEach(function (dl) {
    dl.addEventListener('close', function () { d.body.classList.remove('lock'); });
    /* clic en el fondo oscuro cierra la ventana */
    dl.addEventListener('click', function (e) { if (e.target === dl) closeDlg(dl); });
  });

  /* ---------- 2. Menú móvil y sección activa ---------- */
  var nav = $('#nav'), burger = $('#burger'), drawer = $('#drawer'), dwx = $('#dwx'), dwbg = $('#dwbg');
  function menu(o) {
    o = !!o; if (o === d.body.classList.contains('menu')) return;
    d.body.classList.toggle('menu', o); drawer.classList.toggle('open', o);
    burger.setAttribute('aria-expanded', o); drawer.setAttribute('aria-hidden', !o);
    if (o) setTimeout(function () { dwx.focus(); }, 60); else burger.focus({ preventScroll: true });
  }
  burger.onclick = function () { menu(!drawer.classList.contains('open')); };
  dwx.onclick = function () { menu(false); };
  dwbg.onclick = function () { menu(false); };
  /* al elegir una sección el panel se cierra; los botones de abajo (instalar, redes, WhatsApp) no lo cierran salvo WhatsApp/redes que abren otra pestaña */
  drawer.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('.dw-nav a, .dw-brand'); if (a) menu(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });
  addEventListener('resize', function () { if (innerWidth >= 1024) menu(false); });
  var hdr = $('#hdr'), links = $$('#nav a'), dlinks = $$('.dw-nav a'), secs = links.map(function (a) { return $(a.getAttribute('href')); });
  function onScroll() {
    hdr.classList.toggle('sc', scrollY > 10);
    var y = scrollY + 130, cur = 0;
    secs.forEach(function (s, i) { if (s && s.offsetTop <= y) cur = i; });
    links.forEach(function (a, i) { a.classList.toggle('on', i === cur); });
    dlinks.forEach(function (a, i) { a.classList.toggle('on', i === cur); });
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- 3. Scroll reveal en cascada (IntersectionObserver) ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      var k = 0;
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.style.setProperty('--d', (k++ * 0.09) + 's'); /* retraso secuencial */
        e.target.classList.add('in'); io.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -4% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  /* ---------- 4. Carrusel del Hero (fundido, imágenes siempre visibles) ---------- */
  (function () {
    var box = $('#hcar'); if (!box) return;
    var sl = $$('.hslide', box), dots = $('#hdots'), cur = 0, timer;
    var dts = sl.map(function (_, i) {
      var b = d.createElement('button'); b.setAttribute('aria-label', 'Ver diapositiva ' + (i + 1));
      b.onclick = function () { go(i); restart(); }; dots.appendChild(b); return b;
    });
    function go(i) {
      cur = (i + sl.length) % sl.length;
      sl.forEach(function (s, k) { s.classList.toggle('on', k === cur); });
      dts.forEach(function (b, k) { b.classList.toggle('on', k === cur); });
    }
    function play() { if (!reduce) timer = setInterval(function () { go(cur + 1); }, 4500); }
    function restart() { clearInterval(timer); play(); }
    $('#hprev').onclick = function () { go(cur - 1); restart(); };
    $('#hnext').onclick = function () { go(cur + 1); restart(); };
    box.addEventListener('pointerenter', function () { clearInterval(timer); });
    box.addEventListener('pointerleave', restart);
    /* deslizar con el dedo */
    var x0 = null;
    box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) { go(cur + (dx < 0 ? 1 : -1)); restart(); } x0 = null;
    });
    go(0); play();
  })();

  /* ---------- 5. Carrusel de gamas (scroll-snap nativo) ---------- */
  (function () {
    var emN = $('#emb'), dots = $('#dots'); if (!emN) return;
    var sl = $$('.emb-slide', emN), cur = 0, timer;
    var dts = sl.map(function (_, i) {
      var b = d.createElement('button'); b.setAttribute('aria-label', 'Ir a la diapositiva ' + (i + 1));
      b.onclick = function () { go(i); rest(); }; dots.appendChild(b); return b;
    });
    function go(i) { cur = (i + sl.length) % sl.length; emN.scrollTo({ left: sl[cur].offsetLeft - emN.offsetLeft, behavior: reduce ? 'auto' : 'smooth' }); }
    function mark() { var i = Math.round(emN.scrollLeft / emN.clientWidth); i = Math.max(0, Math.min(sl.length - 1, i)); cur = i; dts.forEach(function (b, k) { b.classList.toggle('on', k === i); }); }
    emN.addEventListener('scroll', mark, { passive: true });
    $('#eprev').onclick = function () { go(cur - 1); rest(); };
    $('#enext').onclick = function () { go(cur + 1); rest(); };
    emN.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { go(cur + 1); rest(); } if (e.key === 'ArrowLeft') { go(cur - 1); rest(); } });
    function play() { if (!reduce) timer = setInterval(function () { go(cur + 1); }, 5200); }
    function rest() { clearInterval(timer); play(); }
    emN.addEventListener('pointerenter', function () { clearInterval(timer); }); emN.addEventListener('pointerleave', rest);
    addEventListener('resize', function () { emN.scrollLeft = sl[cur].offsetLeft - emN.offsetLeft; });
    mark(); play();
  })();

  /* ---------- 6. Catálogo: gama + búsqueda + orden ---------- */
  var grid = $('#grid'), cards = $$('#grid .card'), chips = $$('#gamas .chip');
  var qIn = $('#q'), sortSel = $('#sort'), emptyMsg = $('#empty'), gama = 'all';
  function norm(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function applyCatalog() {
    var before = flipRead(), q = norm(qIn.value.trim()), vis = [];
    cards.forEach(function (c) {
      var ok = (gama === 'all' || c.dataset.gama === gama) && (!q || norm(c.dataset.name + ' ' + (GAMA[c.dataset.gama] || '')).indexOf(q) > -1);
      c.hidden = !ok; if (ok) vis.push(c);
    });
    var mode = sortSel.value;
    var ordered = cards.slice().sort(function (a, b) {
      if (mode === 'asc') return a.dataset.price - b.dataset.price;
      if (mode === 'desc') return b.dataset.price - a.dataset.price;
      return a.dataset.i - b.dataset.i;
    });
    ordered.forEach(function (c) { grid.appendChild(c); });
    flipPlay(before, vis);
    emptyMsg.hidden = vis.length > 0;
  }
  chips.forEach(function (c) { c.onclick = function () { chips.forEach(function (x) { x.classList.remove('on'); }); c.classList.add('on'); setGama(c.dataset.f); }; });
  /* Activa una gama desde chips o desde el carrusel de gamas */
  function setGama(g) {
    gama = g;
    chips.forEach(function (x) { var on = x.dataset.f === g; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    applyCatalog();
  }
  chips.forEach(function (x) { x.setAttribute('aria-pressed', x.classList.contains('on')); });
  $$('[data-gama-go]').forEach(function (b) {
    b.onclick = function () { setGama(b.dataset.gamaGo); $('#equipos').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); };
  });
  /* Precio anterior tachado: se activa con "old" en data-d (ej. "old":"S/ 699"); el % se calcula solo */
  function offOf(o) { var a = parseInt(String(o.old || '').replace(/\D/g, ''), 10); return a > o.num ? Math.round((1 - o.num / a) * 100) : 0; }
  cards.forEach(function (c) {
    var o = JSON.parse(c.dataset.d); if (!offOf(o)) return;
    var pr = $('.price', c), sm = $('small', pr), b = $('b', pr), w = d.createElement('span'), e = d.createElement('em'), s = d.createElement('s');
    sm.textContent = 'Antes '; s.textContent = o.old; sm.appendChild(s);
    w.className = 'pr'; pr.insertBefore(w, b); w.appendChild(b);
    e.className = 'off'; e.textContent = '-' + offOf(o) + '%'; w.appendChild(e);
  });
  /* Hero: nombre, especificación y precios salen de la tarjeta del catálogo (una sola fuente de datos) */
  $$('.hslide .hcap').forEach(function (h) {
    var bt = $('[data-p]', h), c = bt && cards.filter(function (x) { return +x.dataset.i === +bt.dataset.p; })[0]; if (!c) return;
    var o = JSON.parse(c.dataset.d), old = $('.hc-old', h), sp = $('.specs li', c), off = offOf(o);
    $('.hc-now strong', h).textContent = o.price; $('.hc-now small', h).textContent = off ? 'Oferta' : 'Precio';
    if (sp) $('.hc-spec', h).textContent = sp.textContent.trim();
    old.hidden = !off; if (off) { $('s', old).textContent = o.old; $('em', old).textContent = 'Ahorras S/ ' + (parseInt(o.old.replace(/\D/g, ''), 10) - o.num); }
  });

  /* Imagen principal del inicio: al tocar el celular se abren sus detalles */
  $$('.hslide').forEach(function (sl) {
    var bt = $('[data-p]', sl), box = $('.carousel-img-container', sl), im = box && $('img', box); if (!bt || !box) return;
    box.setAttribute('role', 'button'); box.setAttribute('tabindex', '0'); box.setAttribute('aria-label', 'Ver detalles de ' + (im ? im.alt : 'este celular'));
    box.addEventListener('click', function () { bt.click(); });
    box.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bt.click(); } });
  });

  /* WhatsApp inteligente: cada tarjeta envía modelo + gama + precio */
  cards.forEach(function (c) { var o = JSON.parse(c.dataset.d); var a = $('a.wa', c); if (a) setWa(a, buyMsg(o)); });
  qIn.addEventListener('input', applyCatalog); sortSel.addEventListener('change', applyCatalog);

  /* ---------- 7. Modal de detalles ---------- */
  var pd = $('#pd'), pdw = $('#pdw'), pdc = $('#pdc');
  function openP(card) {
    var o = JSON.parse(card.dataset.d), im = $('.pd-pic img', pd);
    im.src = o.img; im.alt = o.name; im.className = /zte/.test(o.img) ? 'mult' : '';
    $('#pdb').textContent = o.badge; $('#pdn').textContent = o.name; pdMedia(o);
    var pp = $('#pdp'); pp.textContent = o.price;
    if (offOf(o)) { var os = d.createElement('s'), oe = d.createElement('em'); os.textContent = o.old; oe.textContent = '-' + offOf(o) + '%'; pp.appendChild(os); pp.appendChild(oe); }
    $('#pdd').textContent = o.desc || '';
    var pk = $('#pdk'); pk.innerHTML = '';
    (o.perks || []).forEach(function (t) {
      var li = d.createElement('li');
      li.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-check"/></svg>'; li.appendChild(d.createTextNode(t)); pk.appendChild(li);
    });
    var dl = $('#pds'); dl.innerHTML = '';
    if (o.rows.length) o.rows.forEach(function (r) {
      var row = d.createElement('div'), a = d.createElement('dt'), b = d.createElement('dd');
      a.textContent = r[0]; b.textContent = r[1]; row.appendChild(a); row.appendChild(b); dl.appendChild(row);
    });
    else { var p = d.createElement('p'); p.textContent = 'Escríbenos por WhatsApp y te enviamos las especificaciones completas de este equipo.'; dl.appendChild(p); }
    setWa(pdw, buyMsg(o));
    setWa(pdc, creditMsg(o));
    $('.pd-scroll', pd).scrollTop = 0;
    openDlg(pd);
    requestAnimationFrame(function () { $('.pd-scroll', pd).scrollTop = 0; });
  }
  cards.forEach(function (c) {
    c.addEventListener('click', function (e) { if (e.target.closest('a.wa,.cmp')) return; openP(c); });
    c.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target === c) { e.preventDefault(); openP(c); } });
  });
  /* botones "Ver detalles" de los carruseles: data-p = posición original de la tarjeta */
  $$('[data-p]').forEach(function (b) {
    b.onclick = function () { var c = cards.filter(function (x) { return +x.dataset.i === +b.dataset.p; })[0]; if (c) openP(c); };
  });
  $('.pd-x', pd).onclick = function () { closeDlg(pd); };
  $('.pd-close', pd).onclick = function () { closeDlg(pd); };
  pdw.addEventListener('click', function () { setTimeout(function () { closeDlg(pd); }, 150); });
  pdc.addEventListener('click', function () { setTimeout(function () { closeDlg(pd); }, 150); });

  /* ---------- 8. Comparador rápido 1 vs 1 ---------- */
  var cbar = $('#cbar'), cbt = $('#cbt'), cbgo = $('#cbgo'), cm = $('#cm'), sel = [];
  var KEYS = ['Pantalla', 'Procesador', 'RAM', 'Almacenamiento', 'Cámara', 'Batería', 'Carga'];
  function refreshBar() {
    cbar.hidden = sel.length === 0;
    cbt.textContent = sel.length === 1 ? 'Elige un equipo más para comparar' : sel.length === 2 ? sel[0].name + ' vs ' + sel[1].name : '';
    cbgo.disabled = sel.length < 2;
    cards.forEach(function (c) {
      var on = sel.some(function (s) { return s.card === c; });
      $('.cmp-i', c).checked = on; c.classList.toggle('picked', on);
    });
  }
  cards.forEach(function (c) {
    $('.cmp-i', c).addEventListener('change', function (e) {
      var o = JSON.parse(c.dataset.d);
      if (e.target.checked) { sel.push({ card: c, name: o.name }); if (sel.length > 2) sel.shift(); } /* máx. 2: reemplaza el más antiguo */
      else sel = sel.filter(function (s) { return s.card !== c; });
      refreshBar();
    });
  });
  $('#cbx').onclick = function () { sel = []; refreshBar(); };
  cbgo.onclick = function () {
    var A = JSON.parse(sel[0].card.dataset.d), B = JSON.parse(sel[1].card.dataset.d);
    var t = $('#cmtab'), html = '<thead><tr><th></th>';
    [A, B].forEach(function (o) {
      html += '<th><img src="' + o.img + '" alt="' + o.name + '"><b>' + o.name + '</b><span>' + o.price + '</span></th>';
    });
    html += '</tr></thead><tbody>';
    KEYS.forEach(function (k) {
      var va = cmpNum(k, A.cmp[k]), vb = cmpNum(k, B.cmp[k]);
      var cell = function (t, v, o) { var both = va != null && vb != null, bar = both ? '<span class="cmp-bar"><i style="width:' + Math.max(6, Math.round(v / (Math.max(va, vb) || 1) * 100)) + '%"></i></span>' : ''; return '<td' + (both && v > o ? ' class="win"' : '') + '>' + (t || 'Consultar') + bar + '</td>'; };
      html += '<tr><td>' + k + '</td>' + cell(A.cmp[k], va, vb) + cell(B.cmp[k], vb, va) + '</tr>';
    });
    html += '<tr class="cm-act"><td></td>';
    [A, B].forEach(function (o) { html += '<td><a class="btn btn-p" target="_blank" rel="noopener" href="' + wa(buyMsg(o)) + '">Consultar</a></td>'; });
    t.innerHTML = html + '</tr></tbody>';
    openDlg(cm);
  };
  $('#cmx').onclick = function () { closeDlg(cm); };

  /* ---------- 9. Clientes: carrusel y lightbox ---------- */
  var tr = $('#track');
  function step(dir) { var c = $('.cl', tr); tr.scrollBy({ left: dir * (c.offsetWidth + 19), behavior: 'smooth' }); }
  $('#prev').onclick = function () { step(-1); }; $('#next').onclick = function () { step(1); };
  var lb = $('#lb'), lbi = $('img', lb);
  $$('.zoom').forEach(function (b) { b.onclick = function () { lbi.src = b.dataset.full; openDlg(lb); }; });
  lb.addEventListener('click', function () { closeDlg(lb); });
  $('.lbx', lb).onclick = function (e) { e.stopPropagation(); closeDlg(lb); };
  /* ---------- 10. Modo oscuro (preferencia guardada + tema del sistema) ---------- */
  (function () {
    var btn = $('#theme'); if (!btn) return;
    var KEY = 'fjx-theme', meta = $('meta[name="theme-color"]'), mq = matchMedia('(prefers-color-scheme:dark)'), tm;
    function stored() { try { var v = localStorage.getItem(KEY); return v === 'dark' || v === 'light' ? v : null; } catch (e) { return null; } }
    function apply(t, animate) {
      if (animate && !reduce) { root.classList.add('theme-t'); clearTimeout(tm); tm = setTimeout(function () { root.classList.remove('theme-t'); }, 450); }
      root.setAttribute('data-theme', t);
      var dark = t === 'dark';
      btn.setAttribute('aria-checked', dark);
      btn.title = dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';
      if (meta) meta.setAttribute('content', dark ? '#0e0a1d' : '#5b21b6');
    }
    apply(root.getAttribute('data-theme') || stored() || (mq.matches ? 'dark' : 'light'));
    btn.addEventListener('click', function () {
      var t = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      if (d.startViewTransition && !reduce) {
        var rc = btn.getBoundingClientRect();
        root.style.setProperty('--vx', (rc.left + rc.width / 2) + 'px'); root.style.setProperty('--vy', (rc.top + rc.height / 2) + 'px');
        root.classList.add('vt-theme');
        d.startViewTransition(function () { apply(t); }).finished.finally(function () { root.classList.remove('vt-theme'); });
      } else apply(t, true);
      try { localStorage.setItem(KEY, t); } catch (e) {}
    });
    /* mientras la persona no elija, se sigue el tema del sistema */
    function onSys(e) { if (!stored()) apply(e.matches ? 'dark' : 'light', true); }
    if (mq.addEventListener) mq.addEventListener('change', onSys); else if (mq.addListener) mq.addListener(onSys);
  })();

  /* ---------- 11. Barra inferior móvil: resalta la sección visible ---------- */
  (function () {
    var items = $$('.bbar a[data-bb]'); if (!items.length) return;
    var secs = items.map(function (a) { return $('#' + a.dataset.bb); }), tick = false;
    function upd() { tick = false; var y = window.scrollY + window.innerHeight * 0.4;
      items.forEach(function (a, i) { var s = secs[i]; a.classList.toggle('on', !!s && y >= s.offsetTop && y < s.offsetTop + s.offsetHeight); }); }
    addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); upd();
  })();
  /* ---------- 13. Inicio (barra móvil), números que suben y globo de WhatsApp ---------- */
  (function () {
    var bi = $('.bbar a[data-home]');
    if (bi) bi.addEventListener('click', function (e) { e.preventDefault(); scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
    /* números que suben al entrar en pantalla */
    var cs = $$('[data-count]');
    function fmt(el, n) { el.textContent = (el.dataset.pre || '') + Math.round(n) + (el.dataset.suf || ''); }
    if (cs.length && !reduce && 'IntersectionObserver' in window) {
      cs.forEach(function (el) { fmt(el, 0); });
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) {
        if (!e.isIntersecting) return; io.unobserve(e.target);
        var el = e.target, to = +el.dataset.count, t0 = performance.now();
        (function step(t) { var k = Math.min(1, (t - t0) / 1200); fmt(el, to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); })(t0);
      }); }, { threshold: 0.6 });
      cs.forEach(function (el) { io.observe(el); });
    }
    /* globo "¿Te ayudo?": sale una vez por visita, a los 8 s, y se cierra solo */
    var tip = $('#watip'); if (!tip) return;
    var seen = false; try { seen = sessionStorage.getItem('fj-tip') === '1'; } catch (e) {}
    function hide() { tip.classList.remove('on'); try { sessionStorage.setItem('fj-tip', '1'); } catch (e) {} setTimeout(function () { tip.hidden = true; }, 400); }
    if (!seen) setTimeout(function () { tip.hidden = false; requestAnimationFrame(function () { tip.classList.add('on'); }); setTimeout(hide, 10000); }, 8000);
    $('.wa-tip-x', tip).addEventListener('click', hide);
    $('a', tip).addEventListener('click', hide);
  })();
  /* ---------- 14. Capa de diseño: progreso, aurora, ondas en botones, brillo en tarjetas ---------- */
  (function () {
    var pr = $('#prog'), tick = false;
    function upd() { tick = false; var h = d.documentElement.scrollHeight - innerHeight; pr.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')'; }
    if (pr) { addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); upd(); }
    /* la aurora del hero se mueve un poco al hacer scroll */
    var hero = $('.hero');
    if (hero && !reduce) { var pt = false; addEventListener('scroll', function () { if (pt || scrollY > 1100) return; pt = true; requestAnimationFrame(function () { pt = false; hero.style.setProperty('--sy', scrollY); }); }, { passive: true }); }
    /* onda al tocar un botón */
    d.addEventListener('pointerdown', function (e) {
      var b = e.target.closest && e.target.closest('.btn'); if (!b || reduce) return;
      var r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2, i = d.createElement('i');
      i.className = 'rip'; i.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (e.clientX - r.left - s / 2) + 'px;top:' + (e.clientY - r.top - s / 2) + 'px';
      b.appendChild(i); setTimeout(function () { i.remove(); }, 700);
    });
    /* tarjetas: brillo y paralaje de la foto (solo con mouse) */
    if (matchMedia('(hover:hover) and (pointer:fine)').matches && !reduce) {
      d.addEventListener('pointermove', function (e) {
        var c = e.target.closest && e.target.closest('.card'); if (!c) return;
        var g = c.querySelector('.glare'); if (!g) { g = d.createElement('i'); g.className = 'glare'; c.appendChild(g); }
        var r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        c.style.setProperty('--mx', x + 'px'); c.style.setProperty('--my', y + 'px');
        c.style.setProperty('--tx', ((x / r.width - 0.5) * -10).toFixed(1) + 'px'); c.style.setProperty('--ty', ((y / r.height - 0.5) * -8).toFixed(1) + 'px');
      }, { passive: true });
      d.addEventListener('pointerout', function (e) {
        var c = e.target.closest && e.target.closest('.card');
        if (c && !c.contains(e.relatedTarget)) { c.style.setProperty('--tx', '0px'); c.style.setProperty('--ty', '0px'); }
      });
    }
    /* fotos de los celulares aparecen con suavidad al cargar */
    $$('.card .pimg img, .card .phone-img-wrapper img').forEach(function (im) {
      if (im.complete) im.classList.add('ld');
      else { im.addEventListener('load', function () { im.classList.add('ld'); }); im.addEventListener('error', function () { im.classList.add('ld'); }); }
    });
  })();
  /* ---------- 15a. Funciones de apoyo: filtros animados (FLIP), barras del comparador, galería ---------- */
  function flipRead() { var m = new Map(); cards.forEach(function (c) { if (!c.hidden) m.set(c, c.getBoundingClientRect()); }); return m; }
  function flipPlay(before, vis) {
    vis.forEach(function (c, k) {
      c.classList.add('in');
      if (reduce || !c.animate) return;
      var r = before.get(c), n = c.getBoundingClientRect();
      if (r) {
        var dx = r.left - n.left, dy = r.top - n.top; if (Math.abs(dx) + Math.abs(dy) < 2) return;
        c.animate([{ translate: dx + 'px ' + dy + 'px' }, { translate: '0 0' }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' });
      } else {
        c.animate([{ opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1 }], { duration: 420, delay: Math.min(k, 8) * 40, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
      }
    });
  }
  function cmpNum(k, t) {
    t = String(t || ''); if (!/Batería|Cámara|RAM|Almacenamiento|Carga/.test(k)) return null;
    var n = t.match(/\d+(?:[.,]\d+)?/g); if (!n) return null;
    var v = n.map(function (x) { return parseFloat(x.replace(',', '.')); });
    return k === 'RAM' && /\+/.test(t) ? v.slice(0, 2).reduce(function (a, b) { return a + b; }, 0) : v[0];
  }
  function pdMedia(o) {
    var pic = $('.pd-pic', pd), im = $('img', pic), box = $('.pd-img', pd), old = $('.pd-thumbs', box); if (old) old.remove();
    pic.classList.remove('zoomed'); im.style.transformOrigin = '';
    var g = o.gallery;
    if (g && g.length > 1) {
      var th = d.createElement('div'); th.className = 'pd-thumbs';
      g.forEach(function (src, k) {
        var b = d.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Ver foto ' + (k + 1)); b.innerHTML = '<img alt="" src="' + src + '">'; if (!k) b.className = 'on';
        b.onclick = function () { im.src = src; $$('button', th).forEach(function (x) { x.classList.toggle('on', x === b); }); pic.classList.remove('zoomed'); };
        th.appendChild(b);
      });
      pic.parentNode.insertBefore(th, pic.nextSibling);
    }
  }

  /* ---------- 15. Mejoras de diseño: indicador de filtros, favoritos, zoom, hoja inferior, aurora, giroscopio ---------- */
  (function () {
    /* indicador morado que se desliza entre los filtros */
    var cw = $('#gamas');
    if (cw) {
      var ind = d.createElement('span'); ind.className = 'chip-ind'; cw.insertBefore(ind, cw.firstChild); cw.classList.add('has-ind');
      var place = function () { var a = $('.chip.on', cw); if (!a) return; ind.style.left = a.offsetLeft + 'px'; ind.style.top = a.offsetTop + 'px'; ind.style.width = a.offsetWidth + 'px'; ind.style.height = a.offsetHeight + 'px'; };
      new MutationObserver(place).observe(cw, { subtree: true, attributes: true, attributeFilter: ['class'] });
      addEventListener('resize', place); if (d.fonts && d.fonts.ready) d.fonts.ready.then(place); place();
    }
    /* favoritos guardados en el celular + mensaje de WhatsApp con la lista */
    (function () {
      var KEY = 'fj-fav', fav = []; try { fav = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
      var tools = $('.tools'), go = d.createElement('button'); go.type = 'button'; go.className = 'btn btn-o fav-go'; go.hidden = true;
      go.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-heart"/></svg><span></span>'; if (tools) tools.insertBefore(go, tools.firstChild);
      function save() { try { localStorage.setItem(KEY, JSON.stringify(fav)); } catch (e) {} }
      function sync() { cards.forEach(function (c) { $('.fav', c).setAttribute('aria-pressed', fav.indexOf(c.dataset.i) > -1); }); go.hidden = !fav.length; $('span', go).textContent = 'Mis favoritos (' + fav.length + ')'; }
      function burst(b) { if (reduce) return; for (var n = 0; n < 9; n++) { var p = d.createElement('i'), a = n / 9 * 6.283, r = 20 + Math.random() * 10; p.className = 'fav-p'; p.style.setProperty('--dx', Math.cos(a) * r + 'px'); p.style.setProperty('--dy', Math.sin(a) * r + 'px'); b.appendChild(p); setTimeout(function (q) { q.remove(); }, 650, p); } }
      cards.forEach(function (c) {
        var o = JSON.parse(c.dataset.d), b = d.createElement('button'); b.type = 'button'; b.className = 'fav'; b.setAttribute('aria-label', 'Guardar ' + o.name + ' en favoritos'); b.setAttribute('aria-pressed', 'false');
        b.innerHTML = '<svg class="i" aria-hidden="true"><use href="#i-heart"/></svg>'; c.appendChild(b);
        b.addEventListener('click', function (e) { e.stopPropagation(); var i = c.dataset.i, k = fav.indexOf(i); if (k > -1) fav.splice(k, 1); else { fav.push(i); burst(b); } save(); sync(); });
      });
      go.addEventListener('click', function () {
        var list = fav.map(function (i) { var c = cards.filter(function (x) { return x.dataset.i === i; })[0]; if (!c) return null; var o = JSON.parse(c.dataset.d); return '• ' + o.name + ' (' + o.price + ')'; }).filter(Boolean);
        if (list.length) window.open(wa('Hola FonoJex Pro, me interesan estos equipos:\n' + list.join('\n') + '\n¿Me ayudas con el descuento y la disponibilidad?'), '_blank', 'noopener');
      });
      sync();
    })();
    /* zoom de la foto en la ficha */
    var pic = $('.pd-pic', pd);
    if (pic) {
      var im = $('img', pic);
      pic.addEventListener('click', function (e) { var r = pic.getBoundingClientRect(); im.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%'; pic.classList.toggle('zoomed'); });
      pic.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse' || !pic.classList.contains('zoomed')) return; var r = pic.getBoundingClientRect(); im.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%'; });
      pic.addEventListener('pointerleave', function () { pic.classList.remove('zoomed'); });
    }
    /* hoja inferior: se cierra deslizando hacia abajo */
    if (pd) {
      var gr = d.createElement('span'); gr.className = 'pd-grab'; pd.appendChild(gr);
      var y0 = null, dy = 0;
      pd.addEventListener('touchstart', function (e) { if (!matchMedia('(max-width:767px)').matches) return; var t = e.target; if (t === gr || (t.closest && t.closest('.pd-img'))) { y0 = e.touches[0].clientY; dy = 0; pd.style.transition = 'none'; } else y0 = null; }, { passive: true });
      pd.addEventListener('touchmove', function (e) { if (y0 === null) return; dy = e.touches[0].clientY - y0; if (dy > 0) pd.style.transform = 'translateY(' + dy + 'px)'; }, { passive: true });
      pd.addEventListener('touchend', function () {
        if (y0 === null) return; pd.style.transition = 'transform .28s ease';
        if (dy > 110) { pd.style.transform = 'translateY(100%)'; setTimeout(function () { closeDlg(pd); pd.style.transform = ''; pd.style.transition = ''; }, 260); } else { pd.style.transform = ''; }
        y0 = null;
      });
      pd.addEventListener('close', function () { pd.style.transform = ''; pd.style.transition = ''; });
    }
    /* la aurora del hero toma el color del celular que se muestra */
    var hero = $('.hero'), hb = $('#hcar');
    if (hero && hb && !d.documentElement.dataset.season) {
      var hs = $$('.hslide', hb), cols = [];
      var avg = function (img) {
        try {
          var c = d.createElement('canvas'); c.width = c.height = 24; var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, 24, 24);
          var p = x.getImageData(0, 0, 24, 24).data, R = 0, G = 0, B = 0, W = 0;
          for (var i = 0; i < p.length; i += 4) {
            if (p[i + 3] < 200) continue; var r = p[i], g = p[i + 1], b = p[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), s = mx ? (mx - mn) / mx : 0;
            if (mx < 40 || (mx > 235 && s < 0.1)) continue; var w = s * s + 0.02; R += r * w; G += g * w; B += b * w; W += w;
          }
          return W ? [Math.round(R / W), Math.round(G / W), Math.round(B / W)] : null;
        } catch (e) { return null; }
      };
      var upd = function () { var k = hs.findIndex(function (s) { return s.classList.contains('on'); }), c = cols[k]; if (c) var m = (c[0] + c[1] + c[2]) / 3, v = c.map(function (x) { return Math.max(0, Math.min(255, Math.round(m + (x - m) * 1.9 + 28))); }); hero.style.setProperty('--aur', 'rgba(' + v.join(',') + ',.55)'); };
      hs.forEach(function (s, k) { var im = $('img', s); if (!im) return; var f = function () { cols[k] = avg(im); upd(); }; if (im.complete && im.naturalWidth) f(); else im.addEventListener('load', f); });
      new MutationObserver(upd).observe(hb, { subtree: true, attributes: true, attributeFilter: ['class'] });
    }
    /* giroscopio: el celular del inicio se mueve al inclinar el teléfono */
    var hv = $('.hero-vis');
    if (hv && !reduce && matchMedia('(pointer:coarse)').matches && 'DeviceOrientationEvent' in window) {
      var tx = 0, ty = 0, gx = 0, gy = 0, on = false, seen = true;
      var h = function (e) { if (e.gamma == null) return; tx = Math.max(-1, Math.min(1, e.gamma / 25)); ty = Math.max(-1, Math.min(1, ((e.beta || 0) - 50) / 25)); };
      var start = function () { if (on) return; on = true; addEventListener('deviceorientation', h); (function loop() { if (seen) { gx += (tx - gx) * 0.08; gy += (ty - gy) * 0.08; hv.style.setProperty('--gx', (gx * 12).toFixed(1) + 'px'); hv.style.setProperty('--gy', (gy * 10).toFixed(1) + 'px'); } requestAnimationFrame(loop); })(); };
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; }).observe(hv);
      if (typeof DeviceOrientationEvent.requestPermission === 'function') hv.addEventListener('click', function () { DeviceOrientationEvent.requestPermission().then(function (r) { if (r === 'granted') start(); }).catch(function () {}); }, { once: true });
      else start();
    }
    /* vibración suave en celular */
    if (navigator.vibrate && matchMedia('(pointer:coarse)').matches) d.addEventListener('pointerdown', function (e) { if (e.target.closest && e.target.closest('.btn-p,.btn-w,.chip,.cat,.bbar a,.fav,.cmp')) navigator.vibrate(8); }, { passive: true });
    /* clientes: el carrusel avanza solo hasta que la persona lo toca */
    var nx = $('#next'), car = $('.car');
    if (nx && car && !reduce) {
      var vis = false, stop = false;
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }, { threshold: 0.4 }).observe(car);
      ['pointerdown', 'keydown', 'wheel'].forEach(function (ev) { car.addEventListener(ev, function () { stop = true; }, { passive: true }); });
      var t = setInterval(function () { if (stop) { clearInterval(t); return; } if (vis && !d.hidden) nx.click(); }, 4500);
    }
    /* pantalla de carga con el logo */
    var ld = $('#loader');
    if (ld) { var done = function () { ld.classList.add('out'); setTimeout(function () { ld.remove(); }, 600); }; if (d.readyState === 'complete') setTimeout(done, 350); else addEventListener('load', function () { setTimeout(done, 350); }); setTimeout(done, 3000); }
  })();

  /* ---------- 16. Instalar app: Android (aviso nativo), iPhone (guía paso a paso), navegadores de Instagram/Facebook (guía para abrir en el navegador) ---------- */
  (function () {
    var ua = navigator.userAgent || '';
    var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var isAndroid = /Android/i.test(ua);
    var inApp = /Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|Snapchat|Line\//i.test(ua);
    var standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    var mobile = isIOS || isAndroid;
    var act = $('.ftr-act'), btns = $$('[data-install]'), sb = $('#share-btn'), ev = null;
    var SHARE = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
    var PLUS = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
    var MORE = '<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';
    /* "Instalar app" está SIEMPRE visible (menú y pie de página), en PC y celular, aunque la app ya esté instalada */
    var KEY = 'fj-installed', was = false;
    try { was = localStorage.getItem(KEY) === '1'; } catch (e) {}
    if (standalone) { was = true; try { localStorage.setItem(KEY, '1'); } catch (e) {} }
    addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); ev = e; });
    addEventListener('appinstalled', function () { was = true; ev = null; try { localStorage.setItem(KEY, '1'); } catch (e) {} var t = $('.ins-tip'); if (t) t.remove(); });

    /* guía en una hoja inferior */
    var dlg = null;
    function guide() {
      var G;
      if (standalone || (was && !ev && !inApp)) G = { t: '¡FonoJex ya está instalada!', s: standalone ? 'Ya estás usando la app instalada.' : 'La app ya está en tu dispositivo. Ábrela desde tu pantalla de inicio, tu escritorio o el menú de aplicaciones.', li: [], note: standalone ? '' : 'Si la desinstalaste, vuelve a tocar Instalar app o usa el menú del navegador para instalarla otra vez.' };
      else if (inApp) G = { t: 'Ábrela en tu navegador', s: 'Desde Instagram o Facebook no se puede instalar. Ábrela en ' + (isIOS ? 'Safari' : 'Chrome') + ':', li: ['Toca los tres puntos ' + MORE + ' (arriba o abajo a la derecha).', 'Elige <b>Abrir en ' + (isIOS ? 'Safari' : 'el navegador') + '</b>.', 'Ahí toca de nuevo <b>Instalar app</b>.'], copy: true };
      else if (isIOS) G = { t: 'Instala FonoJex en tu iPhone', s: 'Quedará en tu pantalla de inicio como una app.', li: ['Toca el botón <b>Compartir</b> ' + SHARE + ' de la barra de Safari.', 'Desliza y elige <b>Añadir a pantalla de inicio</b> ' + PLUS + '.', 'Toca <b>Añadir</b>, arriba a la derecha.'], note: /CriOS|FxiOS|EdgiOS/.test(ua) ? 'Si no ves la opción, abre esta página en Safari.' : '' };
      else if (isAndroid) G = { t: 'Instala FonoJex en tu celular', s: 'Quedará en tu pantalla de inicio como una app.', li: ['Toca el menú ' + MORE + ' de Chrome (arriba a la derecha).', 'Elige <b>Instalar app</b> o <b>Añadir a pantalla de inicio</b>.', 'Confirma con <b>Instalar</b>.'] };
      else if (/Firefox\//.test(ua)) G = { t: 'Abre FonoJex en Chrome o Edge', s: 'Firefox para computadora no permite instalar apps web.', li: ['Abre esta página en <b>Chrome</b> o <b>Edge</b>.', 'Haz clic en el ícono de instalar ' + PLUS + ' de la barra de direcciones.', 'Elige <b>Instalar</b>.'] };
      else if (/Safari\//.test(ua) && !/Chrome|Chromium|Edg\//.test(ua)) G = { t: 'Instala FonoJex en tu Mac', s: 'Se abre en su propia ventana, como una app.', li: ['En el menú de Safari toca <b>Archivo</b>.', 'Elige <b>Añadir al Dock</b>.', 'Confirma con <b>Añadir</b>.'] };
      else G = { t: 'Instala FonoJex en tu computadora', s: 'Se abre en su propia ventana, como una app.', li: ['Busca el ícono de instalar ' + PLUS + ' al final de la barra de direcciones.', 'Haz clic en <b>Instalar</b>.'], note: 'También puedes ir al menú ' + MORE + ' del navegador y elegir <b>Instalar FonoJex</b>.' };
      if (!dlg) { dlg = d.createElement('dialog'); dlg.className = 'ins'; d.body.appendChild(dlg); dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); }); }
      dlg.innerHTML = '<div class="ins-in"><h3>' + G.t + '</h3><p class="ins-sub">' + G.s + '</p>' + (G.li.length ? '<ol>' + G.li.map(function (x) { return '<li><span>' + x + '</span></li>'; }).join('') + '</ol>' : '') + (G.note ? '<p class="ins-sub">' + G.note + '</p>' : '') +
        '<div class="ins-act">' + (G.copy ? '<button type="button" class="btn btn-p" data-cp>Copiar enlace</button>' : '') + '<button type="button" class="btn btn-o" data-ok>Entendido</button></div></div>';
      $('[data-ok]', dlg).onclick = function () { dlg.close(); };
      var cp = $('[data-cp]', dlg);
      if (cp) cp.onclick = function () { var u = location.href.split('#')[0]; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { cp.textContent = '¡Enlace copiado!'; }).catch(function () { cp.textContent = u; }); };
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    }
    function install() {
      if (ev && !inApp && !standalone) { var e0 = ev; ev = null; e0.prompt(); e0.userChoice.then(function (r) { if (r && r.outcome === 'accepted') { was = true; try { localStorage.setItem(KEY, '1'); } catch (e) {} } else ev = e0; }).catch(function () {}); }
      else guide();
    }
    btns.forEach(function (b) { b.addEventListener('click', install); });
    if (sb && navigator.share) { sb.hidden = false; sb.addEventListener('click', function () { navigator.share({ title: d.title, text: 'Mira los celulares de FonoJex Pro', url: location.href.split('#')[0] }).catch(function () {}); }); }
    /* aviso discreto a los 25 s (una vez por semana) */
    var last = 0; try { last = +localStorage.getItem('fj-ins') || 0; } catch (e) {}
    if (!standalone && !was && mobile && !inApp && Date.now() - last > 7 * 864e5) setTimeout(function () {
      if (standalone || (isAndroid && !ev)) return;
      var t = d.createElement('div'); t.className = 'ins-tip'; t.setAttribute('role', 'dialog'); t.setAttribute('aria-label', 'Instalar FonoJex'); t.innerHTML = '<img class="ins-ico" src="img/icon-192.png" alt="" width="44" height="44"><span class="ins-txt"><b>Instala FonoJex</b><small>Accede rápido desde tu inicio</small></span><button type="button" class="btn btn-p" data-i>Instalar</button><button type="button" class="ins-x" aria-label="Cerrar"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
      function bye() { t.classList.remove('on'); try { localStorage.setItem('fj-ins', String(Date.now())); } catch (e) {} setTimeout(function () { t.remove(); }, 400); }
      $('[data-i]', t).onclick = function () { bye(); install(); }; $('.ins-x', t).onclick = bye;
      d.body.appendChild(t); requestAnimationFrame(function () { t.classList.add('on'); }); setTimeout(bye, 14000);
    }, 25000);
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  })();

  /* ---------- 17. Mapa: tarjeta siempre visible; el mapa de Google se carga al tocar ---------- */
  (function () {
    var m = $('#map'), b = $('#map-load'); if (!m || !b) return;
    b.addEventListener('click', function () {
      if (b.disabled) return; b.disabled = true; b.textContent = 'Cargando mapa…';
      var f = d.createElement('iframe'); f.title = 'Ubicación de FonoJex Pro'; f.referrerPolicy = 'no-referrer-when-downgrade'; f.allowFullscreen = true;
      f.addEventListener('load', function () { m.classList.add('loaded'); });
      f.src = b.dataset.src; m.appendChild(f);
      setTimeout(function () { if (!m.classList.contains('loaded')) { b.disabled = false; b.textContent = 'Reintentar mapa'; } }, 8000);
    });
  })();

  /* ---------- 18. WhatsApp según la sección que se mira + etiqueta de poco stock ---------- */
  (function () {
    var tip = $('#watip'), fab = $('.fab.wa');
    var T = { promos: ['¿Te gustó la promo?', 'Pregunta por el Redmi A7 Pro con mica de regalo', 'Hola FonoJex Pro, quiero la promo del Redmi A7 Pro.'],
      equipos: ['¿Cuál te llamó la atención?', 'Te cotizamos al instante por WhatsApp', 'Hola FonoJex Pro, quiero cotizar un celular.'],
      ventajas: ['¿Dudas con la garantía?', 'Todos los equipos son nuevos y con garantía', 'Hola FonoJex Pro, quiero saber cómo funciona la garantía.'],
      pagos: ['¿Dudas con el pago?', 'Yape, Plin, tarjeta o crédito con 10% de interés', 'Hola FonoJex Pro, quiero información sobre formas de pago y crédito.'],
      clientes: ['¿Quieres el tuyo?', 'Mira cómo entregamos y escríbenos', 'Hola FonoJex Pro, vi sus entregas y quiero comprar un celular.'],
      faq: ['¿No encontraste tu respuesta?', 'Escríbenos y te ayudamos', 'Hola FonoJex Pro, tengo una consulta.'],
      contacto: ['¿Vienes a la tienda?', 'Te damos la ubicación y el horario', 'Hola FonoJex Pro, quiero saber cómo llegar a la tienda.'] };
    function setCtx(id) {
      var c = T[id]; if (!c) return;
      if (fab) { fab.dataset.msg = c[2]; fab.href = wa(c[2]); }
      if (tip) { var a = $('a', tip); $('b', a).textContent = c[0]; $('span', a).textContent = c[1]; a.dataset.msg = c[2]; a.href = wa(c[2]); }
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) setCtx(e.target.id); }); }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
      Object.keys(T).forEach(function (id) { var s = $('#' + id); if (s) io.observe(s); });
    }
    /* "Quedan N": si una tarjeta trae "stock" en sus datos y quedan 5 o menos */
    cards.forEach(function (c) {
      var o = JSON.parse(c.dataset.d), n = +o.stock; if (!(n > 0 && n <= 5)) return;
      var s = d.createElement('span'); s.className = 'stock'; s.textContent = n === 1 ? '¡Última unidad!' : 'Quedan ' + n; c.appendChild(s);
    });
  })();

  /* ---------- 12. Botón "Promo" (barra inferior móvil): lleva al video y lo reproduce ---------- */
  (function () {
    var v = $('#pvid'), b = $('.bbar a[data-promo]'); if (!v) return;
    var seen = false, fr = $('.pv-frame'), pb = $('.pv-play');
    if (pb) pb.addEventListener('click', function () { v.preload = 'auto'; play(); });
    v.addEventListener('play', function () { if (fr) fr.classList.add('on'); });
    v.addEventListener('pause', function () { if (fr) fr.classList.remove('on'); });
    v.addEventListener('ended', function () { if (fr) fr.classList.remove('on'); });
    function play() { var p = v.play(); if (p && p.catch) p.catch(function () { v.muted = true; var q = v.play(); if (q && q.catch) q.catch(function () {}); }); }
    if (b) b.addEventListener('click', function (e) { e.preventDefault(); v.preload = 'auto'; v.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); play(); });
    /* se pausa solo cuando la persona se aleja del video */
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { es.forEach(function (e) {
        if (e.intersectionRatio > 0.5) seen = true;
        else if (e.intersectionRatio < 0.15 && seen && !v.paused) { v.pause(); seen = false; }
      }); }, { threshold: [0, 0.15, 0.5] }).observe(v);
    }
  })();
})();
