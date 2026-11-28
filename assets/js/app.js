/* CosechaDirecta GT · Simulación del prototipo
   Todo corre en el navegador (sin servidor). El estado se guarda en localStorage
   para que la demo sobreviva a recargas; "Reiniciar" lo borra. */
(function () {
  'use strict';

  // ---------- Reglas del modelo ----------
  const SHARE = { prod: 0.72, log: 0.18, plat: 0.10 };  // reparto de cada Q100
  const COYOTE = 0.25;                                     // lo que paga hoy el intermediario
  const FEE_DOMICILIO = 20;
  const STAGES = [
    { d: 'Lun–Mié', t: 'Preventa abierta', st: 'Pagado · en preventa', sh: 'En preventa' },
    { d: 'Mié 23:59', t: 'Preventa cerrada', st: 'Confirmado al productor', sh: 'Confirmado' },
    { d: 'Jueves', t: 'Cosecha y acopio', st: 'Cosechado · en acopio', sh: 'En acopio' },
    { d: 'Viernes', t: 'En ruta a la ciudad', st: 'En ruta', sh: 'En ruta' },
    { d: 'Sábado', t: 'Entrega', st: 'Entregado', sh: 'Entregado' }
  ];
  const HISTORY = [2120, 2890, 3480, 4170, 4830, 5590, 6340]; // semanas 1–7 (simuladas)
  const STORE = 'cdgt-demo-v2';

  const PRODUCERS = [
    { id: 'p1', name: 'Rosa Xoyón', place: 'Patzún, Chimaltenango', finca: 'Finca El Chilar', av: '👩🏽‍🌾', woman: true, rating: 4.8, reviews: 126, years: 12, method: 'Cultivo sin químicos', dep: 'Chimaltenango' },
    { id: 'p2', name: 'Cooperativa San Martín', place: 'San Martín Jilotepeque, Chimaltenango', finca: '38 familias socias', av: '🧑🏽‍🌾', woman: false, rating: 4.7, reviews: 88, years: 20, method: 'Buenas prácticas agrícolas', dep: 'Chimaltenango' },
    { id: 'p3', name: 'Julián Sutuj', place: 'Patzún, Chimaltenango', finca: 'Parcela Los Pinos', av: '👨🏽‍🌾', woman: false, rating: 4.6, reviews: 54, years: 25, method: 'Buenas prácticas agrícolas', dep: 'Chimaltenango' },
    { id: 'p4', name: 'Asoc. de Mujeres de Sumpango', place: 'Sumpango, Sacatepéquez', finca: '22 productoras', av: '👩🏽‍🌾', woman: true, rating: 4.9, reviews: 143, years: 9, method: 'Orgánico certificado', dep: 'Sacatepéquez' },
    { id: 'p5', name: 'Pedro Cumes', place: 'Santa María de Jesús, Sacatepéquez', finca: 'Finca Volcán de Agua', av: '👨🏽‍🌾', woman: false, rating: 4.5, reviews: 37, years: 15, method: 'Buenas prácticas agrícolas', dep: 'Sacatepéquez' },
    { id: 'p6', name: 'Marta Chicol', place: 'Santiago Sacatepéquez', finca: 'Huerto Ixchel', av: '👩🏽‍🌾', woman: true, rating: 4.8, reviews: 61, years: 7, method: 'Cultivo sin químicos', dep: 'Sacatepéquez' }
  ];
  const PRODUCTS = [
    { id: 'tom', name: 'Tomate manzano', unit: 'lb', price: 6, em: '🍅', prod: 'p1', org: false, offered: 160 },
    { id: 'elo', name: 'Elote', unit: 'unidad', price: 2.5, em: '🌽', prod: 'p1', org: false, offered: 150 },
    { id: 'agu', name: 'Aguacate Hass', unit: 'unidad', price: 5, em: '🥑', prod: 'p2', org: false, offered: 220 },
    { id: 'ceb', name: 'Cebolla blanca', unit: 'lb', price: 5, em: '🧅', prod: 'p2', org: false, offered: 120 },
    { id: 'pap', name: 'Papa loman', unit: 'lb', price: 4, em: '🥔', prod: 'p3', org: false, offered: 180 },
    { id: 'gui', name: 'Güisquil', unit: 'unidad', price: 1.5, em: '🥒', prod: 'p3', org: false, offered: 200 },
    { id: 'lec', name: 'Lechuga romana', unit: 'unidad', price: 5, em: '🥬', prod: 'p4', org: true, offered: 90 },
    { id: 'cil', name: 'Cilantro', unit: 'manojo', price: 2, em: '🌿', prod: 'p4', org: true, offered: 100 },
    { id: 'zan', name: 'Zanahoria', unit: 'lb', price: 3.5, em: '🥕', prod: 'p5', org: false, offered: 140 },
    { id: 'bro', name: 'Brócoli', unit: 'unidad', price: 7, em: '🥦', prod: 'p5', org: false, offered: 70 },
    { id: 'fre', name: 'Fresa', unit: 'lb', price: 15, em: '🍓', prod: 'p6', org: false, offered: 60 },
    { id: 'chi', name: 'Chipilín', unit: 'manojo', price: 3, em: '🌱', prod: 'p6', org: false, offered: 80 }
  ];
  const ZONES = ['Mixco', 'Zona 15', 'Zona 16', 'Villa Nueva', 'Zona 10', 'Zona 14', 'Mixco', 'Zona 15'];
  const NAMES = ['Lucía Herrera', 'Carlos Méndez', 'Gabriela Pérez', 'José Castillo', 'Mariela López', 'Diego Ruiz', 'Ana Sofía Barrios', 'Luis Aguilar', 'Fernanda Rosales', 'Pablo Morales', 'Karla Orellana', 'Ricardo Samayoa', 'Daniela Fuentes', 'Héctor Cifuentes', 'Paola Girón', 'Javier Monzón', 'Silvia Ordóñez', 'Andrés Paz', 'Claudia Reyes', 'Mario Estrada'];

  // ---------- Estado ----------
  function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
  function seedState() {
    const r = rng(42);
    const orders = [];
    for (let i = 0; i < 64; i++) {
      const n = 3 + Math.floor(r() * 3), items = [], used = new Set();
      while (items.length < n) {
        const p = PRODUCTS[Math.floor(r() * PRODUCTS.length)];
        if (used.has(p.id)) continue; used.add(p.id);
        const qn = p.price >= 10 ? 1 + Math.floor(r() * 2) : p.unit === 'lb' ? 3 + Math.floor(r() * 6) : 4 + Math.floor(r() * 8);
        items.push({ pid: p.id, qty: qn, price: p.price });
      }
      const dom = r() < 0.35;
      orders.push(mkOrder(1001 + i, NAMES[i % NAMES.length] + (i >= NAMES.length ? ' ' + 'ABCDEFGH'[Math.floor(i / NAMES.length) - 1] + '.' : ''), ZONES[i % ZONES.length], items, dom ? 'domicilio' : (r() < .5 ? 'punto' : 'punto15'), ['tarjeta', 'transferencia', 'contra'][Math.floor(r() * 3)], false));
    }
    // Lo ofrecido por cada productor deja margen sobre lo ya vendido
    const offered = {};
    PRODUCTS.forEach(p => {
      const sold = orders.reduce((a, o) => a + o.items.filter(x => x.pid === p.id).reduce((b, x) => b + x.qty, 0), 0);
      offered[p.id] = Math.ceil((sold * 1.35 + 25) / 10) * 10;
    });
    return {
      stage: 0, offered, orders, cart: {}, recurring: true, delivery: 'punto', pay: 'tarjeta',
      acopio: {}, chats: {}, nextId: 1065
    };
  }
  function mkOrder(id, customer, zone, items, delivery, pay, mine) {
    const sub = items.reduce((s, it) => s + it.qty * it.price, 0);
    return { id, customer, zone, items, delivery, pay, mine, sub, fee: delivery === 'domicilio' ? FEE_DOMICILIO : 0, total: sub + (delivery === 'domicilio' ? FEE_DOMICILIO : 0) };
  }
  let S;
  try { S = JSON.parse(localStorage.getItem(STORE)) || seedState(); } catch (e) { S = seedState(); }
  function save() { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { /* almacenamiento no disponible */ } }

  // ---------- Utilidades ----------
  const $ = s => document.querySelector(s);
  const P = id => PRODUCTS.find(p => p.id === id);
  const PR = id => PRODUCERS.find(p => p.id === id);
  const q = n => 'Q' + n.toLocaleString('es-GT', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const q2 = n => 'Q' + n.toLocaleString('es-GT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const unitTxt = (p, n) => p.unit === 'unidad' ? (n === 1 ? 'unidad' : 'unidades') : p.unit === 'manojo' ? (n === 1 ? 'manojo' : 'manojos') : 'lb';
  function soldOf(pid) { return S.orders.reduce((s, o) => s + o.items.filter(i => i.pid === pid).reduce((a, i) => a + i.qty, 0), 0); }
  function avail(pid) { return Math.max(0, S.offered[pid] - soldOf(pid) - (S.cart[pid] || 0)); }
  function producerSales(prid) {
    const lines = PRODUCTS.filter(p => p.prod === prid).map(p => ({ p, qty: soldOf(p.id) })).filter(x => x.qty > 0);
    const retail = lines.reduce((s, x) => s + x.qty * x.p.price, 0);
    return { lines, retail, payout: retail * SHARE.prod };
  }
  function weekSales() { return S.orders.reduce((s, o) => s + o.sub, 0); }
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600); }
  function modal(html) { $('#mbody').innerHTML = html; $('#modal').classList.add('on'); }
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal' || e.target.classList.contains('mclose')) $('#modal').classList.remove('on'); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') $('#modal').classList.remove('on'); });

  // QR ilustrativo determinístico (no es un QR real escaneable)
  function qrSVG(text, size) {
    let h = 2166136261; for (const c of text) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    const r = rng((h >>> 0) % 2147483646 + 1), N = 21; let cells = '';
    const finder = (x, y) => (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (finder(x, y)) continue;
      if (r() < 0.48) cells += `M${x} ${y}h1v1h-1z`;
    }
    const fp = (x, y) => `M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z`;
    return `<svg width="${size}" height="${size}" viewBox="-1 -1 23 23" shape-rendering="crispEdges" role="img" aria-label="Código QR de trazabilidad"><rect x="-1" y="-1" width="23" height="23" fill="#fff"/><path fill-rule="evenodd" d="${fp(0, 0)}${fp(14, 0)}${fp(0, 14)}" fill="#1E2B22"/><path d="${cells}" fill="#1E2B22"/></svg>`;
  }

  // ---------- Barra de etapas ----------
  function renderStages() {
    $('#stages').innerHTML = STAGES.map((s, i) => `<div class="st ${i < S.stage ? 'done' : ''} ${i === S.stage ? 'now' : ''}"><span class="d">${i < S.stage ? '✓' : s.d}</span>${s.t}</div>`).join('');
    const cur = $('#stages .now'); if (cur && cur.scrollIntoView) { const box = $('#stages'); box.scrollLeft = cur.offsetLeft - 14; }
    $('#nextStage').disabled = S.stage >= STAGES.length - 1;
    $('#nextStage').textContent = S.stage >= STAGES.length - 1 ? 'Semana completada ✓' : 'Avanzar a: ' + STAGES[S.stage + 1].d + ' →';
  }
  $('#nextStage').addEventListener('click', () => {
    if (S.stage >= STAGES.length - 1) return;
    S.stage++;
    if (S.stage === 1) { S.cart = {}; toast('Preventa cerrada: cada productor recibió por WhatsApp lo que vendió.'); }
    if (S.stage === 2) toast('Jueves: los productores llegan al punto de acopio. Revisá la vista de Acopio.');
    if (S.stage === 3) {
      let n = 0; PRODUCERS.forEach(p => { if (producerSales(p.id).retail > 0 && S.acopio[p.id] !== 'paid') { S.acopio[p.id] = 'paid'; n++; } });
      toast(n ? `El acopio registró y pagó ${n} entregas pendientes. ¡Pedidos en ruta!` : 'Pedidos en ruta a la ciudad.');
    }
    if (S.stage === 4) toast('Sábado: pedidos entregados. ¡Semana completada!');
    save(); renderAll();
  });
  $('#resetDemo').addEventListener('click', () => {
    S = seedState(); cv = { screen: 'home', filter: 'all', q: '' }; save(); renderAll(); toast('Demo reiniciada.');
  });

  // ---------- Pestañas de rol ----------
  let view = 'consumidor';
  document.querySelectorAll('.roles button').forEach(b => b.addEventListener('click', () => {
    view = b.dataset.view;
    document.querySelectorAll('.roles button').forEach(x => x.classList.toggle('on', x === b));
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('on', v.id === 'v-' + view));
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }));

  // ======================================================
  //  CONSUMIDOR
  // ======================================================
  let cv = { screen: 'home', filter: 'all', q: '' };
  const FILTERS = [['all', 'Todo'], ['org', '🌱 Orgánico'], ['woman', '👩‍🌾 Mujeres productoras'], ['Chimaltenango', '📍 Chimaltenango'], ['Sacatepéquez', '📍 Sacatepéquez']];
  const cartCount = () => Object.values(S.cart).reduce((a, b) => a + b, 0);
  const cartSub = () => Object.entries(S.cart).reduce((s, [id, n]) => s + P(id).price * n, 0);

  function renderConsumer() {
    const scr = $('#cScreen'); const open = S.stage === 0;
    let h = '';
    if (cv.screen === 'home') {
      const list = PRODUCTS.filter(p => {
        const pr = PR(p.prod);
        if (cv.filter === 'org' && !p.org) return false;
        if (cv.filter === 'woman' && !pr.woman) return false;
        if ((cv.filter === 'Chimaltenango' || cv.filter === 'Sacatepéquez') && pr.dep !== cv.filter) return false;
        if (cv.q && !(p.name + ' ' + pr.name).toLowerCase().includes(cv.q.toLowerCase())) return false;
        return true;
      });
      h += `<div class="hello"><div><small class="muted">Hola, Andrea 👋</small><br><b>¿Qué cocinamos esta semana?</b></div><div style="font-size:30px">🧺</div></div>
        <input class="search" id="cSearch" placeholder="🔍 Buscar tomate, aguacate, productora…" value="${esc(cv.q)}" aria-label="Buscar productos">
        <div class="chips">${FILTERS.map(([k, t]) => `<button class="chip ${cv.filter === k ? 'on' : ''}" data-f="${k}">${t}</button>`).join('')}</div>
        ${open ? '<div class="banner open">⏰ <span>Pedidos de esta semana hasta el <b>miércoles 11:59 p. m.</b> Entrega el sábado.</span></div>'
               : '<div class="banner closed">🔒 <span>La preventa de esta semana ya cerró. Podés ver el catálogo y seguir tu pedido en <b>Pedidos</b>.</span></div>'}
        <div class="pgrid">${list.map(p => {
          const pr = PR(p.prod), a = avail(p.id);
          return `<div class="pcard" data-open="${p.id}" tabindex="0" role="button" aria-label="${esc(p.name)}">
            ${pr.woman ? '<span class="tagw">Mujer productora</span>' : ''}${p.org ? '<span class="tago">Orgánico</span>' : ''}
            <div class="em">${p.em}</div><div class="n">${esc(p.name)}</div><div class="p">${esc(pr.name)}</div>
            <div class="row"><span class="pr">${q(p.price)}<small class="muted">/${p.unit === 'unidad' ? 'u' : p.unit}</small></span>
            <button class="add" data-add="${p.id}" ${!open || !a ? 'disabled' : ''} aria-label="Agregar ${esc(p.name)}">+</button></div>
            <div class="left">${a ? a + ' disponibles' : 'Agotado esta semana'}</div></div>`;
        }).join('') || '<p class="muted">No hay productos con ese filtro.</p>'}</div>`;
    }
    if (cv.screen === 'detail') {
      const p = P(cv.pid), pr = PR(p.prod), a = avail(p.id); cv.qty = Math.min(cv.qty || 1, Math.max(1, a));
      h += `<button class="backb" data-go="home">← Catálogo</button>
        <div class="hero-em">${p.em}</div>
        <h3 style="font-size:21px;margin:0">${esc(p.name)}</h3>
        <div class="muted">${q(p.price)} por ${p.unit === 'unidad' ? 'unidad' : p.unit} · ${a} disponibles</div>
        <div class="prodcard"><div class="av">${pr.av}</div><div style="font-size:13px;line-height:1.4"><b style="font-size:14.5px">${esc(pr.name)}</b> <span class="ver">✔ Verificado</span><br>${esc(pr.finca)} · ${esc(pr.place)}<br>⭐ ${pr.rating} (${pr.reviews} reseñas) · ${pr.years} años cultivando</div></div>
        <button class="trace" data-trace="${p.id}">${qrSVG(p.id + pr.id, 54)}<span><b>Ver trazabilidad</b><br><span class="muted">Quién, dónde y cuándo se cosechó</span></span></button>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px">
          <div class="stepper"><button data-qty="-1" aria-label="Menos">−</button><b>${cv.qty}</b><button data-qty="1" aria-label="Más">+</button><span class="muted">${unitTxt(p, cv.qty)}</span></div>
          <b style="font-size:18px;color:var(--verde)">${q2(p.price * cv.qty)}</b></div>
        <button class="bigbtn" data-addqty="${p.id}" ${!open || !a ? 'disabled' : ''}>${!open ? 'Preventa cerrada' : !a ? 'Agotado' : 'Agregar a mi canasta'}</button>
        <p class="muted" style="font-size:12.5px;margin-top:12px">De cada ${q(p.price * cv.qty)} que pagás, ${esc(pr.name.split(' ')[0])} recibe ${q2(p.price * cv.qty * SHARE.prod)}. Con un intermediario recibiría cerca de ${q2(p.price * cv.qty * COYOTE)}.</p>`;
    }
    if (cv.screen === 'cart') {
      const ids = Object.keys(S.cart);
      if (!ids.length) h += `<h3>🧺 Mi canasta</h3><div class="empty"><div class="e">🧺</div><p>Tu canasta está vacía.</p><button class="bigbtn" data-go="home">Ver catálogo</button></div>`;
      else {
        const sub = cartSub(), fee = S.delivery === 'domicilio' ? FEE_DOMICILIO : 0;
        h += `<h3>🧺 Mi canasta</h3>${ids.map(id => { const p = P(id), n = S.cart[id]; return `<div class="citem"><div class="em">${p.em}</div><div class="info"><b>${esc(p.name)}</b><br><span class="muted">${esc(PR(p.prod).name)}</span></div>
          <div class="stepper"><button data-cq="${id}" data-d="-1" aria-label="Menos">−</button><b>${n}</b><button data-cq="${id}" data-d="1" ${avail(id) ? '' : 'disabled'} aria-label="Más">+</button></div><b style="width:62px;text-align:right">${q(p.price * n)}</b></div>`; }).join('')}
          <div class="switch"><span>🔁 Repetir esta canasta cada semana</span><button class="tg ${S.recurring ? 'on' : ''}" id="tgRec" aria-pressed="${S.recurring}" aria-label="Repetir cada semana"></button></div>
          <div class="sec-l">Entrega · sábado</div>
          ${[['punto', '📍 Punto Mixco (Colegio aliado) · 9–12 h', 'Gratis'], ['punto15', '📍 Punto Zona 15 (gasolinera) · 9–12 h', 'Gratis'], ['domicilio', '🏠 A domicilio · 8–14 h', '+' + q(FEE_DOMICILIO)]].map(([k, t, r]) => `<label class="opt ${S.delivery === k ? 'on' : ''}"><input type="radio" name="dl" value="${k}" ${S.delivery === k ? 'checked' : ''}>${t}<span class="r">${r}</span></label>`).join('')}
          <div class="sec-l">Pago</div>
          ${[['tarjeta', '💳 Tarjeta / billetera móvil'], ['transferencia', '🏦 Transferencia bancaria'], ['contra', '💵 Contra entrega']].map(([k, t]) => `<label class="opt ${S.pay === k ? 'on' : ''}"><input type="radio" name="py" value="${k}" ${S.pay === k ? 'checked' : ''}>${t}</label>`).join('')}
          <div class="totals"><div><span>Subtotal</span><span>${q2(sub)}</span></div><div><span>Entrega</span><span>${fee ? q2(fee) : 'Gratis'}</span></div><div class="t"><span>Total</span><span>${q2(sub + fee)}</span></div></div>
          <button class="bigbtn y" id="confirm" ${open ? '' : 'disabled'}>${open ? 'Confirmar pedido' : 'Preventa cerrada'}</button>
          <p class="muted" style="font-size:12px;text-align:center;margin-top:8px">Pago simulado: no se realiza ningún cobro real.</p>`;
      }
    }
    if (cv.screen === 'success') {
      const o = S.orders.find(x => x.id === cv.last);
      h += `<div class="success"><div class="e">🎉</div><h3>¡Pedido confirmado!</h3><p class="muted">Pedido <b>#${o.id}</b> · ${q2(o.total)}</p>
        <p style="font-size:14px">Los productores ya ven tu pedido. El miércoles cierra la preventa, el jueves cosechan y el sábado lo recibís.</p>
        <button class="bigbtn" data-go="orders">Seguir mi pedido</button><button class="bigbtn y" data-role="panel">Ver el pedido en el Panel de control →</button></div>`;
    }
    if (cv.screen === 'orders') {
      const mine = S.orders.filter(o => o.mine).slice().reverse();
      h += `<h3>📦 Mis pedidos</h3>`;
      if (!mine.length) h += `<div class="empty"><div class="e">📦</div><p>Todavía no hiciste ningún pedido.</p><button class="bigbtn" data-go="home">Ir al catálogo</button></div>`;
      mine.forEach(o => {
        h += `<div class="ordcard"><div class="h"><span>#${o.id}</span><span>${q2(o.total)}</span></div>
          <div class="muted" style="font-size:13px">${o.items.map(i => i.qty + ' ' + P(i.pid).name.toLowerCase()).join(', ')}</div>
          <div class="track">${STAGES.map((s, i) => { const done = i < S.stage || S.stage === STAGES.length - 1; return `<div class="${done ? 'ok' : i === S.stage ? 'cur' : ''}">${s.st}${i === S.stage ? ' · ' + s.d : ''}${done && i === STAGES.length - 1 ? ' ✓' : ''}</div>`; }).join('')}</div>
          ${S.stage >= 2 ? `<button class="trace" data-trace="${o.items[0].pid}">${qrSVG(o.items[0].pid + P(o.items[0].pid).prod, 44)}<span><b>Escanear QR de tu ${esc(P(o.items[0].pid).name.toLowerCase())}</b></span></button>` : ''}</div>`;
      });
    }
    scr.innerHTML = h;
    scr.scrollTop = cv.keepScroll ? scr.scrollTop : 0;
    const cc = cartCount();
    $('#cTabs').innerHTML = [['home', '🏡', 'Inicio'], ['cart', '🧺', 'Canasta'], ['orders', '📦', 'Pedidos']].map(([k, e, t]) => `<button class="${(cv.screen === k || (k === 'home' && cv.screen === 'detail')) ? 'on' : ''}" data-go="${k}"><span class="e">${e}</span>${t}${k === 'cart' && cc ? `<span class="badge">${cc}</span>` : ''}</button>`).join('');
  }

  function goC(screen, extra) { Object.assign(cv, { screen }, extra || {}); renderConsumer(); }
  function traceModal(pid) {
    const p = P(pid), pr = PR(p.prod);
    modal(`<h3>🔎 Trazabilidad</h3><div class="qrwrap">${qrSVG(p.id + pr.id, 170)}</div>
      <div class="label" style="border-width:2px"><div class="lb" style="display:block">
      <b>${p.em} ${esc(p.name)}</b><br>👤 ${esc(pr.name)} ${pr.woman ? '· <span class="ver">Sello mujer productora</span>' : ''}<br>📍 ${esc(pr.finca)}, ${esc(pr.place)}<br>
      🗓️ Cosecha: jueves de esta semana<br>🌱 ${esc(pr.method)}<br>📦 Acopio ${esc(pr.place.split(',')[0])} → Ciudad de Guatemala<br>⭐ ${pr.rating} de 5 (${pr.reviews} reseñas)</div></div>
      <p class="muted" style="font-size:12px;margin-bottom:0">QR ilustrativo del prototipo. En la versión real abre esta ficha al escanearlo.</p>`);
  }

  $('#cScreen').addEventListener('click', e => {
    const t = e.target.closest('[data-add],[data-open],[data-go],[data-trace],[data-qty],[data-addqty],[data-cq],[data-f],[data-role],#confirm,#tgRec');
    if (!t) return;
    if (t.dataset.f) { cv.filter = t.dataset.f; return renderConsumer(); }
    if (t.dataset.add) { e.stopPropagation(); S.cart[t.dataset.add] = (S.cart[t.dataset.add] || 0) + 1; save(); toast(P(t.dataset.add).em + ' Agregado a tu canasta'); cv.keepScroll = true; renderConsumer(); cv.keepScroll = false; return; }
    if (t.dataset.open) return goC('detail', { pid: t.dataset.open, qty: 1 });
    if (t.dataset.go) return goC(t.dataset.go);
    if (t.dataset.role) return document.querySelector(`.roles button[data-view="${t.dataset.role}"]`).click();
    if (t.dataset.trace) return traceModal(t.dataset.trace);
    if (t.dataset.qty) { const a = avail(cv.pid); cv.qty = Math.max(1, Math.min(a || 1, cv.qty + (+t.dataset.qty))); return renderConsumer(); }
    if (t.dataset.addqty) { const id = t.dataset.addqty; S.cart[id] = (S.cart[id] || 0) + cv.qty; save(); toast(`${P(id).em} ${cv.qty} ${unitTxt(P(id), cv.qty)} agregadas`); return goC('home'); }
    if (t.dataset.cq) { const id = t.dataset.cq; S.cart[id] = (S.cart[id] || 0) + (+t.dataset.d); if (S.cart[id] <= 0) delete S.cart[id]; save(); cv.keepScroll = true; renderConsumer(); cv.keepScroll = false; return; }
    if (t.id === 'tgRec') { S.recurring = !S.recurring; save(); cv.keepScroll = true; renderConsumer(); cv.keepScroll = false; return; }
    if (t.id === 'confirm') {
      if (S.stage !== 0 || !cartCount()) return;
      const items = Object.entries(S.cart).map(([pid, qty]) => ({ pid, qty, price: P(pid).price }));
      const o = mkOrder(S.nextId++, 'Andrea Morales (vos)', 'Mixco', items, S.delivery, S.pay, true);
      S.orders.push(o); S.cart = {}; S.lastNew = o.id; save();
      renderStages(); goC('success', { last: o.id });
    }
  });
  $('#cScreen').addEventListener('change', e => {
    if (e.target.name === 'dl') S.delivery = e.target.value;
    if (e.target.name === 'py') S.pay = e.target.value;
    save(); cv.keepScroll = true; renderConsumer(); cv.keepScroll = false;
  });
  $('#cScreen').addEventListener('input', e => {
    if (e.target.id === 'cSearch') { cv.q = e.target.value; const pos = e.target.selectionStart; renderConsumer(); const s = $('#cSearch'); s.focus(); s.setSelectionRange(pos, pos); }
  });
  $('#cScreen').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.open) goC('detail', { pid: e.target.dataset.open, qty: 1 }); });
  $('#cTabs').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) goC(b.dataset.go); });

  // ======================================================
  //  PRODUCTOR (WhatsApp)
  // ======================================================
  let wp = 'p3', wa = { step: 'menu' }, busy = false;
  const now = () => new Date().toLocaleTimeString('es-GT', { hour: '2-digit', minute: '2-digit' });
  $('#prodSel').innerHTML = PRODUCERS.map(p => `<option value="${p.id}">${p.av} ${esc(p.name)} · ${esc(p.place)}</option>`).join('');
  $('#prodSel').value = wp;
  $('#prodSel').addEventListener('change', e => { wp = e.target.value; wa = { step: 'menu' }; renderWA(); });

  function chat() {
    if (!S.chats[wp]) {
      const pr = PR(wp);
      S.chats[wp] = [{ who: 'in', txt: `Buenos días, ${pr.name.split(' ')[0]} 👋 Soy el asistente de CosechaDirecta del acopio de ${pr.place.split(',')[0]}.\n¿En qué le ayudo? Puede tocar una opción o mandar un audio.`, t: now() }];
    }
    return S.chats[wp];
  }
  function push(who, txt, extra) { chat().push(Object.assign({ who, txt, t: now() }, extra || {})); save(); renderWA(); }
  function bot(txt, delay) {
    busy = true; renderWA(true);
    setTimeout(() => { busy = false; push('in', txt); }, delay || 900);
  }
  function quick() {
    if (busy) return [];
    const mine = PRODUCTS.filter(p => p.prod === wp);
    if (wa.step === 'pick') return mine.map(p => [p.em + ' ' + p.name, 'p:' + p.id]).concat([['↩ Menú', 'menu']]);
    if (wa.step === 'qty') { const p = P(wa.pid); const opts = p.unit === 'lb' ? [20, 50, 100] : [30, 60, 120]; return opts.map(n => [n + ' ' + unitTxt(p, n), 'q:' + n]).concat([['↩ Menú', 'menu']]); }
    return [['📦 Publicar cosecha', 'pub'], ['🎤 Mandar audio', 'audio'], ['💰 ¿Cuánto vendí?', 'sold'], ['📍 ¿Cuándo entrego?', 'when']];
  }
  function renderWA(typing) {
    const c = $('#waChat');
    c.innerHTML = chat().map(m => m.audio
      ? `<div class="msg out"><div class="audio">▶️ <span class="wave"></span> 0:${m.audio}</div><i style="color:#5C6B60;font-size:12.5px">“${esc(m.txt)}”</i><span class="t">${m.t} ✓✓</span></div>`
      : `<div class="msg ${m.who}">${esc(m.txt).replace(/\*(.+?)\*/g, '<b>$1</b>')}<span class="t">${m.t}${m.who === 'out' ? ' ✓✓' : ''}</span></div>`).join('')
      + (typing || busy ? '<div class="msg in typing">escribiendo…</div>' : '');
    c.scrollTop = c.scrollHeight;
    $('#waSub').textContent = busy ? 'escribiendo…' : 'en línea';
    $('#waQuick').innerHTML = quick().map(([t, a]) => `<button class="qb" data-a="${a}">${esc(t)}</button>`).join('');
  }
  function publish(pid, n, fromAudio) {
    const p = P(pid);
    if (S.stage > 0) { wa = { step: 'menu' }; return bot('La preventa de esta semana ya cerró 🔒. Su oferta queda guardada para la *próxima semana*, que abre el lunes.'); }
    S.offered[pid] += n; save(); wa = { step: 'menu' };
    bot(`${fromAudio ? 'Entendí su audio 👍\n' : ''}✅ Publicado: *${n} ${unitTxt(p, n)} de ${p.name.toLowerCase()}* a ${q(p.price)} c/${p.unit === 'unidad' ? 'u' : p.unit}.\nYa aparece en la app. Ahora tiene ${avail(pid)} disponibles para venta.\nEl *miércoles* le confirmo cuánto se vendió.`, 1100);
  }
  $('#waQuick').addEventListener('click', e => {
    const b = e.target.closest('.qb'); if (!b || busy) return; const a = b.dataset.a;
    if (a === 'menu') { wa = { step: 'menu' }; return renderWA(); }
    if (a === 'pub') { push('out', 'Quiero publicar mi cosecha'); wa = { step: 'pick' }; return bot('¿Qué producto va a cosechar esta semana?', 700); }
    if (a.startsWith('p:')) { wa = { step: 'qty', pid: a.slice(2) }; push('out', P(wa.pid).name); return bot(`¿Cuánto ${P(wa.pid).name.toLowerCase()} tiene disponible?`, 700); }
    if (a.startsWith('q:')) { const n = +a.slice(2); push('out', n + ' ' + unitTxt(P(wa.pid), n)); return publish(wa.pid, n); }
    if (a === 'audio') {
      const p = PRODUCTS.find(x => x.prod === wp), n = p.unit === 'lb' ? 40 : 50;
      push('out', `Tengo unas ${n} ${unitTxt(p, n)} más de ${p.name.toLowerCase()} para esta semana`, { audio: 14 });
      return publish(p.id, n, true);
    }
    if (a === 'sold') {
      push('out', '¿Cuánto llevo vendido?');
      const s = producerSales(wp);
      if (!s.lines.length) return bot('Todavía no tiene ventas esta semana. Publique su cosecha y se la mostramos a las familias 🙌');
      const det = s.lines.map(x => `• ${x.p.name}: ${x.qty} ${unitTxt(x.p, x.qty)}`).join('\n');
      return bot(S.stage === 0
        ? `📊 Preventa abierta (cierra el miércoles). Lleva vendido:\n${det}\nSi se mantiene, cobrará *${q2(s.payout)}* al entregar en el acopio.`
        : `📦 *Preventa cerrada.* Coseche solo esto:\n${det}\nTotal a cobrar al entregar: *${q2(s.payout)}* 💵\n(Con el intermediario habría recibido cerca de ${q2(s.retail * COYOTE)}).`, 1100);
    }
    if (a === 'when') {
      push('out', '¿Cuándo y dónde entrego?');
      const st = S.acopio[wp];
      return bot(st === 'paid' ? '✅ Ya entregó y cobró esta semana. ¡Gracias! La próxima preventa abre el lunes.'
        : S.stage < 2 ? `Entregue el *jueves antes de las 10 a. m.* en el Acopio ${PR(wp).place.split(',')[0]}. Allí se pesa, se etiqueta y *le pagamos en el momento*.`
        : 'Hoy es jueves: lo esperamos en el acopio antes de las 10 a. m. Al entregar le pagamos en efectivo o a su billetera móvil.');
    }
  });

  // ======================================================
  //  ACOPIO
  // ======================================================
  function renderAcopio() {
    const list = PRODUCERS.map(p => ({ p, s: producerSales(p.id), st: S.acopio[p.id] || 'wait' })).filter(x => x.s.retail > 0);
    const paid = list.filter(x => x.st === 'paid');
    $('#acopioInfo').innerHTML = `<b>${STAGES[S.stage].d}</b> · ${paid.length}/${list.length} productores pagados · ${q2(paid.reduce((a, x) => a + x.s.payout, 0))} entregados`;
    $('#acopioList').innerHTML = list.map(({ p, s, st }) => `
      <div class="acard"><div class="top"><div class="av">${p.av}</div><div><b>${esc(p.name)}</b><br><span class="muted">${esc(p.place)}</span></div></div>
      <span class="status ${st}">${st === 'wait' ? '⏳ Esperando entrega' : st === 'rec' ? '⚖️ Recibido y pesado' : '✅ Pagado'}</span>
      <ul style="margin-top:10px">${s.lines.map(x => `<li><span>${x.p.em} ${esc(x.p.name)}</span><b>${x.qty} ${unitTxt(x.p, x.qty)}</b></li>`).join('')}</ul>
      <div class="pay"><span>A pagar (72 %)</span><span>${q2(s.payout)}</span></div>
      ${S.stage < 2 && st === 'wait' ? '<button class="abtn w" disabled>Las entregas se reciben el jueves</button>'
        : st === 'wait' ? `<button class="abtn y" data-rec="${p.id}">⚖️ Recibir, pesar y revisar calidad</button>`
        : st === 'rec' ? `<button class="abtn g" data-pay="${p.id}">💵 Pagar ${q2(s.payout)} ahora</button><button class="abtn w" data-lbl="${p.id}">🏷️ Ver etiqueta QR</button>`
        : `<button class="abtn w" data-lbl="${p.id}">🏷️ Ver etiqueta QR</button>`}
      </div>`).join('') || '<p class="muted">Todavía no hay ventas esta semana.</p>';
  }
  $('#acopioList').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.rec) { S.acopio[b.dataset.rec] = 'rec'; save(); toast('Entrega pesada y aprobada. Etiquetas QR impresas.'); renderAll(); }
    if (b.dataset.pay) { const pr = PR(b.dataset.pay); S.acopio[b.dataset.pay] = 'paid'; save(); toast(`💵 ${pr.name} cobró ${q2(producerSales(pr.id).payout)} en el momento.`); renderAll(); }
    if (b.dataset.lbl) {
      const pr = PR(b.dataset.lbl), x = producerSales(pr.id).lines[0];
      modal(`<h3>🏷️ Etiqueta de trazabilidad</h3><div class="label"><div class="lh"><img src="assets/img/logo-icon.svg" alt=""><span>Cosecha<span style="color:#F2A900">Directa</span>&nbsp;GT</span></div>
        <div class="lb">${qrSVG(x.p.id + pr.id, 110)}<div><b>${esc(x.p.name)}</b><br>${esc(pr.name)}<br>${esc(pr.place)}<br>Cosecha: jueves de esta semana<br>Lote: ${pr.id.toUpperCase()}-${String(1000 + x.qty).slice(-3)}</div></div>
        <p class="muted" style="font-size:12px;margin:10px 0 0">Escaneá y conocé quién cultivó tus alimentos</p></div>
        <button class="abtn g" onclick="window.print()">🖨️ Imprimir</button>`);
    }
  });

  // ======================================================
  //  PANEL
  // ======================================================
  const tip = $('#tip');
  function showTip(e, html) { tip.innerHTML = html; tip.classList.add('on'); const x = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8); tip.style.left = x + 'px'; tip.style.top = (e.clientY - tip.offsetHeight - 12) + 'px'; }
  function hideTip() { tip.classList.remove('on'); }

  function renderPanel() {
    const sales = weekSales(), n = S.orders.length, homes = new Set(S.orders.map(o => o.customer)).size;
    const prodPaid = PRODUCERS.reduce((a, p) => a + (S.acopio[p.id] === 'paid' ? producerSales(p.id).payout : 0), 0);
    const prev = HISTORY[HISTORY.length - 1], growth = ((sales / prev - 1) * 100);
    const k = [
      ['Ventas de la semana', q(Math.round(sales)), `${growth >= 0 ? '+' : ''}${growth.toFixed(1)} % vs. semana anterior`],
      ['Pedidos', n, `${S.orders.filter(o => o.mine).length} tuyos`],
      ['Ticket promedio', q2(n ? sales / n : 0), 'meta: Q150'],
      ['Comisión plataforma (10 %)', q2(sales * SHARE.plat), 'ingreso de CosechaDirecta'],
      ['Para productores (72 %)', q2(sales * SHARE.prod), `${q2(prodPaid)} ya pagados`],
      ['Hogares atendidos', homes, `${PRODUCERS.filter(p => producerSales(p.id).retail > 0).length} productores activos`]
    ];
    $('#kpis').innerHTML = k.map(([a, b, c]) => `<div class="kpi"><span>${a}</span><b>${b}</b><small>${c}</small></div>`).join('');

    // Ventas por semana (barra única por semana; la actual se distingue por color y etiqueta)
    const data = HISTORY.map((v, i) => ({ l: 'S' + (i + 1), v, cur: false })).concat([{ l: 'S8', v: Math.round(sales), cur: true }]);
    const W = Math.max(330, Math.min(760, $('#chartWeeks').clientWidth || 640)), H = 250, m = { l: 44, r: 8, t: 18, b: 30 }, iw = W - m.l - m.r, ih = H - m.t - m.b;
    const max = Math.ceil(Math.max(...data.map(d => d.v)) / 2000) * 2000 || 2000;
    const bw = iw / data.length, gap = Math.min(18, bw * 0.3);
    let g = '';
    for (let t = 0; t <= max; t += max / 4) { const y = m.t + ih - (t / max) * ih; g += `<line x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}"/><text x="${m.l - 8}" y="${y + 4}" text-anchor="end">${t >= 1000 ? (t / 1000) + 'k' : t}</text>`; }
    let bars = '';
    data.forEach((d, i) => {
      const x = m.l + i * bw + gap / 2, w = bw - gap, h = Math.max(2, (d.v / max) * ih), y = m.t + ih - h, r = Math.min(4, w / 2);
      const path = `M${x},${m.t + ih}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${m.t + ih}Z`;
      bars += `<g class="b" data-i="${i}"><rect class="hit" x="${m.l + i * bw}" y="${m.t}" width="${bw}" height="${ih}"/><path class="bar ${d.cur ? 'cur' : ''}" d="${path}"/>
        <text x="${x + w / 2}" y="${H - 10}" text-anchor="middle">${d.l}${d.cur && bw > 70 ? ' (en curso)' : d.cur ? '*' : ''}</text>
        ${d.cur || i === HISTORY.length - 1 ? `<text x="${x + w / 2}" y="${y - 6}" text-anchor="middle" style="fill:#1E2B22;font-weight:600">${q(d.v)}</text>` : ''}</g>`;
    });
    $('#chartWeeks').innerHTML = `<p class="muted" style="margin:0 0 4px">Verde: semanas cerradas · Ocre: semana en curso</p><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Ventas por semana del piloto, de ${q(data[0].v)} en la semana 1 a ${q(data[data.length - 1].v)} en la semana en curso"><g class="grid">${g}</g>${bars}</svg>`;
    $('#chartWeeks').querySelectorAll('g.b').forEach(el => {
      const d = data[+el.dataset.i];
      el.addEventListener('mousemove', e => showTip(e, `<b>Semana ${d.l.slice(1)}${d.cur ? ' (en curso)' : ''}</b><br>Ventas: ${q(d.v)}<br>Comisión: ${q2(d.v * SHARE.plat)}`));
      el.addEventListener('mouseleave', hideTip);
    });
    $('#tblWeeks').innerHTML = `<table class="tbl"><tr><th>Semana</th><th class="num">Ventas</th><th class="num">Comisión</th><th class="num">Para productores</th></tr>${data.map(d => `<tr><td>${d.l}${d.cur ? ' (en curso)' : ''}</td><td class="num">${q(d.v)}</td><td class="num">${q2(d.v * SHARE.plat)}</td><td class="num">${q2(d.v * SHARE.prod)}</td></tr>`).join('')}</table>`;

    // Reparto de cada Q100
    const segs = [['Productor', SHARE.prod, '#2E7D32'], ['Logística y acopio', SHARE.log, '#C98A00'], ['Plataforma', SHARE.plat, '#5B6CB0']];
    $('#splitBar').innerHTML = `<div class="split-track" role="img" aria-label="Productor 72 por ciento, logística 18 por ciento, plataforma 10 por ciento">${segs.map(([l, v, c]) => `<div style="flex:${v};background:${c}" title="${l}">Q${Math.round(v * 100)}</div>`).join('')}</div>
      <div class="legend">${segs.map(([l, v, c]) => `<div><i style="background:${c}"></i>${l} (${Math.round(v * 100)} %)<b>${q2(sales * v)}</b></div>`).join('')}</div>`;
    $('#compare').innerHTML = `Esta semana los productores reciben<b>${q2(sales * SHARE.prod)}</b>Con un intermediario habrían recibido cerca de ${q2(sales * COYOTE)}. Son <b style="display:inline;font-size:inherit">${q2(sales * (SHARE.prod - COYOTE))} más</b> para las familias del campo.`;

    // Pedidos
    const ords = S.orders.slice().reverse();
    $('#ordCount').textContent = `${ords.length} pedidos · ${STAGES[S.stage].sh.toLowerCase()}`;
    const shown = ords.slice(0, 12);
    $('#tblOrders').innerHTML = `<tr><th>#</th><th>Cliente</th><th>Productos</th><th>Entrega</th><th>Pago</th><th class="num">Total</th><th>Estado</th></tr>` +
      shown.map(o => `<tr class="${o.mine ? 'new' : ''}"><td>${o.id}</td><td>${esc(o.customer)}<br><span class="muted">${esc(o.zone)}</span></td><td>${o.items.map(i => P(i.pid).em).join(' ')}</td>
        <td>${o.delivery === 'domicilio' ? '🏠 Domicilio' : o.delivery === 'punto15' ? '📍 Punto Z15' : '📍 Punto Mixco'}</td><td>${{ tarjeta: '💳 Tarjeta', transferencia: '🏦 Transf.', contra: '💵 Contra entrega' }[o.pay]}</td>
        <td class="num">${q2(o.total)}</td><td><span class="status ${S.stage >= 4 ? 'paid' : S.stage >= 2 ? 'rec' : 'wait'}">${STAGES[S.stage].sh}</span></td></tr>`).join('') +
      (ords.length > shown.length ? `<tr><td colspan="7" class="muted" style="text-align:center">Mostrando los ${shown.length} pedidos más recientes de ${ords.length}</td></tr>` : '');

    // Preventa por producto
    $('#stockBars').innerHTML = PRODUCTS.map(p => { const s = soldOf(p.id), o = S.offered[p.id], pct = Math.min(100, (s / o) * 100); return `<div class="sbar"><div class="l"><span>${p.em} ${esc(p.name)}</span><span class="muted">${s} / ${o}</span></div><div class="trk"><i style="width:${pct}%"></i></div></div>`; }).join('');

    // Productores
    $('#tblProd').innerHTML = `<tr><th>Productor</th><th>Lugar</th><th>Sello</th><th class="num">Vendido (precio final)</th><th class="num">Recibe (72 %)</th><th class="num">Con intermediario (25 %)</th><th>Estado en acopio</th></tr>` +
      PRODUCERS.map(p => { const s = producerSales(p.id), st = S.acopio[p.id] || 'wait'; return `<tr><td>${p.av} ${esc(p.name)}</td><td>${esc(p.place)}</td><td>${p.woman ? '<span class="status rec">Mujer productora</span>' : '—'}</td><td class="num">${q2(s.retail)}</td><td class="num"><b>${q2(s.payout)}</b></td><td class="num muted">${q2(s.retail * COYOTE)}</td><td><span class="status ${st}">${st === 'wait' ? 'Pendiente' : st === 'rec' ? 'Recibido' : 'Pagado'}</span></td></tr>`; }).join('');
  }

  // ---------- Render general ----------
  function renderAll() {
    renderStages();
    if (view === 'consumidor') renderConsumer();
    if (view === 'productor') renderWA();
    if (view === 'acopio') renderAcopio();
    if (view === 'panel') renderPanel();
  }
  let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (view === 'panel') renderPanel(); }, 200); });
  renderAll();
})();
