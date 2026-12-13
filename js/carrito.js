/* ==========================================================================
   FonoJex Pro · carrito.js
   Carrito de compras: añade varios celulares con cantidades, calcula el total y,
   al "Comprar", pide registrarse UNA vez (con aceptación de Términos y casilla de
   notificaciones). Tras el registro el carrito sigue intacto y el pedido se envía a WhatsApp.
   Con FJ.scriptUrl el pedido y el cliente quedan en tu Google Sheet.
   ========================================================================== */
(function () {
  'use strict';
  var d = document, F = window.FJ || {}, PHONE = F.whatsapp || '51913291289', KEY = 'fj_cart_v1', MAXQ = 10, cart = [], P = {};
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || d).querySelectorAll(s)); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} }
  function count() { return cart.reduce(function (a, x) { return a + x.q; }, 0); }
  function total() { return cart.reduce(function (a, x) { return a + x.q * x.num; }, 0); }
  function qtyOf(name) { var it = cart.filter(function (x) { return x.name === name; })[0]; return it ? it.q : 0; }
  function openDlg(dl) { if (dl.showModal) dl.showModal(); else dl.setAttribute('open', ''); d.body.classList.add('lock'); }
  function closeDlg(dl) { if (dl.close) dl.close(); else dl.removeAttribute('open'); d.body.classList.remove('lock'); }
  function R() { return window.fjRegistro || null; }

  /* ---- catálogo: lee los datos de cada tarjeta ---- */
  var cards = $$('.card[data-d]');
  cards.forEach(function (c) {
    var o; try { o = JSON.parse(c.dataset.d); } catch (e) { return; }
    if (o && o.name && +o.num > 0) P[o.name] = { name: o.name, num: +o.num, img: o.img || '' };
  });
  try {
    var raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (Array.isArray(raw)) cart = raw.filter(function (x) { return x && P[x.name] && x.q > 0; }).map(function (x) {
      return { name: x.name, num: P[x.name].num, img: P[x.name].img, q: Math.min(MAXQ, Math.floor(x.q)) }; /* precios siempre al día */
    });
  } catch (e) { cart = []; }
  if (!Object.keys(P).length) return;

  /* ---- interfaz ---- */
  var btn = d.createElement('button');
  btn.type = 'button'; btn.className = 'cart-btn'; btn.id = 'cartBtn';
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/></svg><span class="cart-n" hidden>0</span>';
  var th = $('#theme');
  if (th && th.parentNode) th.parentNode.insertBefore(btn, th.nextSibling); else ($('.hdr-in') || d.body).appendChild(btn);
  var badge = $('.cart-n', btn);

  var dlg = d.createElement('dialog');
  dlg.id = 'cart'; dlg.setAttribute('aria-labelledby', 'cartT'); dlg.setAttribute('closedby', 'any'); dlg.dataset.v = 'a';
  dlg.innerHTML =
    '<div class="cart-h"><h3 id="cartT">Mi carrito</h3><button type="button" class="cart-x" id="cartX" aria-label="Cerrar">×</button></div>' +
    '<div class="cart-b">' +
    '<section class="cv cv-a"><ul class="cart-list" id="cartList"></ul>' +
    '<label class="cart-nota" id="cartNotaW">Nota o comentario (opcional)<textarea id="cNota" rows="2" maxlength="300" placeholder="Color, forma de pago, zona de entrega…"></textarea></label></section>' +
    '<section class="cv cv-b" hidden><button type="button" class="cart-back" id="cartBack">← Volver al carrito</button>' +
    '<h4>Un paso antes de comprar</h4><p class="cart-sub">Regístrate una sola vez y sigue tu compra por WhatsApp. Tu carrito se queda guardado.</p><div id="cartReg"></div></section>' +
    '<section class="cv cv-c" hidden><div class="rgf-ok"><b>✔ ¡Registro listo!</b><p id="cartOkTx"></p><p class="cart-sum" id="cartSum"></p>' +
    '<button type="button" class="btn cart-send" id="cartGo">Continuar mi compra por WhatsApp</button>' +
    '<button type="button" class="cart-back" id="cartBack2">← Revisar mi carrito</button></div></section>' +
    '</div>' +
    '<div class="cart-ft"><div class="cart-tot"><span>Total referencial</span><b id="cartTot">S/ 0</b></div>' +
    '<p class="cart-ship" id="cartShip"></p><p class="cart-who" id="cartWho" hidden></p><p class="cart-msg" id="cartMsg" role="status" hidden></p>' +
    '<div class="cart-act"><button type="button" class="btn cart-send" id="cartSend">Comprar</button>' +
    '<button type="button" class="btn btn-o" id="cartKeep">Seguir viendo</button>' +
    '<button type="button" class="cart-clear" id="cartClear">Vaciar carrito</button></div>' +
    '<p class="fine">Precios referenciales; la tienda confirma disponibilidad, pago y entrega por WhatsApp.</p></div>';
  d.body.appendChild(dlg);
  var toastEl = d.createElement('div');
  toastEl.className = 'cart-toast'; toastEl.hidden = true; toastEl.setAttribute('role', 'status');
  toastEl.innerHTML = '<span></span><button type="button">Ver carrito</button>';
  d.body.appendChild(toastEl);

  /* ---- botones "Añadir al carrito" ---- */
  cards.forEach(function (c) {
    if (c.hasAttribute('data-avisame')) return; /* equipos por llegar usan "Avísame" */
    var o; try { o = JSON.parse(c.dataset.d); } catch (e) { return; }
    var p = P[o.name], buy = $('.buy', c); if (!p || !buy) return;
    var b = d.createElement('button'); b.type = 'button'; b.className = 'btn btn-o add'; b.dataset.n = p.name;
    b.addEventListener('click', function (e) { e.stopPropagation(); add(p, 1); toast(p.name); });
    buy.appendChild(b);
  });
  var pdAdd = null, pdcta = $('#pd .pd-cta');
  if (pdcta) {
    pdAdd = d.createElement('button'); pdAdd.type = 'button'; pdAdd.className = 'btn btn-o pd-add'; pdAdd.textContent = 'Añadir al carrito';
    pdcta.insertBefore(pdAdd, pdcta.firstChild);
    pdAdd.addEventListener('click', function () {
      var p = P[($('#pdn').textContent || '').trim()]; if (!p) return;
      add(p, 1); pdAdd.textContent = '✔ Añadido (' + qtyOf(p.name) + ')';
      setTimeout(function () { pdAdd.textContent = 'Añadir al carrito'; }, 1700);
    });
  }

  /* ---- operaciones ---- */
  function add(p, q) {
    var it = cart.filter(function (x) { return x.name === p.name; })[0];
    if (it) it.q = Math.min(MAXQ, it.q + q); else cart.push({ name: p.name, num: p.num, img: p.img, q: Math.min(MAXQ, q) });
    save(); render();
  }
  var tt;
  function toast(name) {
    $('span', toastEl).textContent = 'Añadido: ' + name; toastEl.hidden = false;
    clearTimeout(tt); tt = setTimeout(function () { toastEl.hidden = true; }, 4000);
  }
  function vista(v) {
    dlg.dataset.v = v;
    ['a', 'b', 'c'].forEach(function (k) { $('.cv-' + k, dlg).hidden = k !== v; });
    $('.cart-b', dlg).scrollTop = 0;
  }
  function openCart() { render(); $('#cartMsg').hidden = true; vista('a'); openDlg(dlg); }
  $('button', toastEl).addEventListener('click', function () { toastEl.hidden = true; openCart(); });
  btn.addEventListener('click', openCart);
  $('#cartX').onclick = $('#cartKeep').onclick = function () { closeDlg(dlg); };
  dlg.addEventListener('close', function () { d.body.classList.remove('lock'); });
  $('#cartClear').onclick = function () { cart = []; save(); render(); };
  $('#cartBack').onclick = $('#cartBack2').onclick = function () { vista('a'); };
  $('#cartWho').addEventListener('click', function (e) { if (e.target.closest('a')) { e.preventDefault(); if (R()) R().olvidar(); render(); } });

  $('#cartList').addEventListener('click', function (e) {
    if (e.target.closest('[data-close]')) { closeDlg(dlg); return; }
    var t = e.target.closest('[data-a]'); if (!t) return;
    var i = +t.dataset.i, a = t.dataset.a, it = cart[i]; if (!it) return;
    if (a === 'p') it.q = Math.min(MAXQ, it.q + 1);
    else if (a === 'm') it.q = Math.max(1, it.q - 1);
    else if (a === 'd') cart.splice(i, 1);
    save(); render();
    var again = $('[data-a="' + a + '"][data-i="' + i + '"]', dlg); if (again && !again.disabled) again.focus();
  });

  /* ---- dibujo ---- */
  function render() {
    var n = count();
    badge.textContent = n; badge.hidden = n === 0;
    btn.setAttribute('aria-label', n ? 'Ver mi carrito (' + n + ' equipos)' : 'Ver mi carrito');
    $$('.add').forEach(function (b) {
      var q = qtyOf(b.dataset.n);
      b.textContent = q ? '✔ En tu carrito (' + q + ')' : '+ Añadir al carrito';
      b.classList.toggle('in', q > 0);
    });
    var ul = $('#cartList'); ul.innerHTML = '';
    if (!cart.length) {
      var e0 = d.createElement('li'); e0.className = 'cart-empty';
      e0.innerHTML = '<b>Tu carrito está vacío</b><span>Añade uno o varios celulares del catálogo y cómpralos juntos por WhatsApp.</span><a class="btn btn-p" href="#equipos" data-close>Ver celulares</a>';
      ul.appendChild(e0);
    }
    cart.forEach(function (it, i) {
      var li = d.createElement('li'); li.className = 'ci';
      var im = d.createElement('img'); im.src = it.img; im.alt = ''; im.width = 56; im.height = 56;
      var inf = d.createElement('div'); inf.className = 'ci-i';
      var nm = d.createElement('b'); nm.textContent = it.name;
      var pr = d.createElement('small'); pr.textContent = 'S/ ' + it.num + ' c/u';
      inf.appendChild(nm); inf.appendChild(pr);
      var sub = d.createElement('strong'); sub.className = 'ci-s'; sub.textContent = 'S/ ' + it.q * it.num;
      var q = d.createElement('div'); q.className = 'ci-q';
      q.innerHTML = '<button type="button" data-a="m" data-i="' + i + '" aria-label="Quitar uno"' + (it.q <= 1 ? ' disabled' : '') + '>−</button><span>' + it.q + '</span><button type="button" data-a="p" data-i="' + i + '" aria-label="Añadir uno"' + (it.q >= MAXQ ? ' disabled' : '') + '>+</button>';
      var x = d.createElement('button'); x.type = 'button'; x.className = 'ci-x'; x.dataset.a = 'd'; x.dataset.i = i; x.textContent = 'Quitar';
      x.setAttribute('aria-label', 'Quitar ' + it.name + ' del carrito');
      [im, inf, sub, q, x].forEach(function (el) { li.appendChild(el); });
      ul.appendChild(li);
    });
    var t = total();
    $('#cartTot').textContent = 'S/ ' + t + (n ? ' · ' + n + (n === 1 ? ' equipo' : ' equipos') : '');
    var min = +F.deliveryMin || 0, sh = $('#cartShip');
    sh.hidden = !n || !min;
    sh.textContent = t >= min ? '¡Tu pedido califica para delivery gratis!' : 'Te faltan S/ ' + (min - t) + ' para delivery gratis.';
    sh.classList.toggle('ok', t >= min);
    $('#cartNotaW').hidden = !n;
    $('#cartSend').disabled = !n;
    $('#cartClear').hidden = !n;
    var u = getUser(), who = $('#cartWho');
    who.hidden = !(n && u && F.scriptUrl);
    if (!who.hidden) { who.textContent = ''; who.appendChild(d.createTextNode('Comprando como ' + u.nombre + ' · ')); var a = d.createElement('a'); a.href = '#'; a.textContent = 'No soy yo'; who.appendChild(a); }
  }

  /* ---- compra: registro (si hace falta) → WhatsApp ---- */
  function getUser() { var u = R() && R().usuario(); return u && R().completo(u) ? u : null; }
  function nota() { return ($('#cNota').value || '').trim(); }
  function aviso(t, ok) { var m = $('#cartMsg'); m.textContent = t; m.className = 'cart-msg' + (ok ? ' ok' : ' err'); m.hidden = false; }

  $('#cartSend').onclick = function () {
    if (!cart.length) return;
    $('#cartMsg').hidden = true;
    if (!F.scriptUrl || !R()) { enviarWA({}); return; }   /* sin backend no se puede exigir registro */
    var u = getUser();
    if (u) { enviarWA(u); return; }                       /* ya registrado: directo a WhatsApp */
    var box = $('#cartReg'); box.innerHTML = '';
    box.appendChild(R().crear({
      campos: 'completo', consent: 'doble', canal: true, origen: 'carrito', boton: 'Registrarme y continuar', gracias: false,
      valores: R().usuario() || {},
      alOk: function (r) {
        var m = getUser() ? getUser().mail : '';
        $('#cartOkTx').textContent = r.repetido ? 'Ya estabas registrado, así que puedes continuar.' : r.correo ? 'Te enviamos un correo a ' + m + '. Si no lo ves, revisa spam.' : 'Tu registro quedó guardado.';
        $('#cartSum').textContent = count() + (count() === 1 ? ' equipo' : ' equipos') + ' · Total S/ ' + total();
        render(); vista('c');
      },
      alOmitir: function () { enviarWA({}); }
    }).el);
    vista('b');
  };
  $('#cartGo').onclick = function () { enviarWA(getUser() || {}); };

  function mensaje(num, u) {
    var L = ['*PEDIDO FONOJEX PRO*' + (num ? ' · ' + num : ''), ''];
    if (u.nombre) L.push('Cliente: ' + u.nombre);
    if (u.tel) L.push('Celular: ' + (R() ? R().bonito(u.tel) : u.tel));
    if (u.mail) L.push('Correo: ' + u.mail);
    if (u.nombre || u.tel || u.mail) L.push('');
    cart.forEach(function (it, i) { L.push((i + 1) + '. ' + it.q + ' x ' + it.name + ' — S/ ' + it.num + ' c/u = S/ ' + it.q * it.num); });
    L.push('', '*Total referencial: S/ ' + total() + '*');
    if (nota()) L.push('Nota: ' + nota());
    L.push('', 'Quiero confirmar disponibilidad, forma de pago y entrega. ¡Gracias!');
    return L.join('\n');
  }
  function enviarWA(u) {
    if (!cart.length) return;
    /* la pestaña se abre ya, dentro del clic, para que el navegador no la bloquee */
    var w = window.open('', '_blank');
    if (w) { try { w.opener = null; w.document.body.innerHTML = '<p style="font:16px sans-serif;padding:2rem">Abriendo WhatsApp…</p>'; } catch (e) {} }
    var btns = [$('#cartSend'), $('#cartGo')];
    btns.forEach(function (b) { b.disabled = true; });
    var registrar = !!(F.scriptUrl && u.nombre && u.tel && window.fjEnviar);
    var reg = registrar ? Promise.race([
      window.fjEnviar({
        form: 'pedido', nombre: u.nombre, tel: u.tel, mail: u.mail || '', nota: nota(), total: String(total()),
        equipos: cart.map(function (it) { return it.q + ' x ' + it.name + ' (S/ ' + it.num + ' c/u) = S/ ' + it.q * it.num; }).join('\n'), web: ''
      }),
      new Promise(function (r) { setTimeout(function () { r(null); }, 8000); })
    ]) : Promise.resolve(null);
    reg.then(function (r) {
      var num = r && r.ok && r.num ? r.num : '';
      var url = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(mensaje(num, u));
      if (w && !w.closed) w.location.href = url; else location.href = url;
      vista('a'); render();
      var fin = ' Envía el mensaje en WhatsApp para completar tu compra. Si ya lo enviaste, puedes vaciar el carrito.';
      if (num) aviso('✔ Pedido ' + num + ' registrado' + (u.mail ? (r.correo ? ' y enviamos la confirmación a tu correo.' : '.') : '.') + fin, true);
      else if (registrar && r && r.error === 'demasiados_envios') aviso('Hiciste varios pedidos seguidos, por eso no se registró en línea.' + fin, false);
      else if (registrar) aviso('No pudimos registrar el pedido en línea, pero WhatsApp se abrió con tu carrito.' + fin, false);
      else aviso('Se abrió WhatsApp con tu carrito.' + fin, true);
    });
  }

  render();
})();
