(function () {
  'use strict';
  var SECS = {
    inicio:    { name: 'Inicio',    acc: '#818CF8', bg: '#0B0D17' },
    empresa:   { name: 'Empresa',   acc: '#818CF8', bg: '#0B0D17' },
    productos: { name: 'Productos', acc: '#F43F5E', bg: '#120A0B' },
    negocio:   { name: 'Negocio',   acc: '#38BDF8', bg: '#08111A' },
    contigo:   { name: 'Contigo',   acc: '#22C55E', bg: '#07110B' },
    empezar:   { name: 'Empezar',   acc: '#E0B44C', bg: '#16120A' }
  };
  var ORDER = ['inicio', 'empresa', 'productos', 'negocio', 'contigo', 'empezar'];
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var stage = document.getElementById('stage');
  var viewport = document.getElementById('viewport');
  var slides = Array.prototype.slice.call(document.querySelectorAll('#slides > .slide'));
  var byId = {};
  slides.forEach(function (s, i) { byId[s.dataset.id] = i; });
  function firstOf(sec) { for (var i = 0; i < slides.length; i++) if (slides[i].dataset.sec === sec) return i; return 0; }
  var current = -1, scale = 1, hooks = {};
  function $(id) { return document.getElementById(id); }

  /* ---------- Escalado ---------- */
  function fit() {
    var cs = getComputedStyle(viewport);
    var pl = parseFloat(cs.paddingLeft), pr = parseFloat(cs.paddingRight), pt = parseFloat(cs.paddingTop), pb = parseFloat(cs.paddingBottom);
    var w = viewport.clientWidth - pl - pr, h = viewport.clientHeight - pt - pb;
    /* Celular horizontal: el escenario se ensancha para llenar la pantalla (sin franjas) */
    var SW = Math.max(1920, Math.min(2400, Math.round(1080 * w / h)));
    stage.style.width = SW + 'px';
    scale = Math.min(w / SW, h / 1080);
    stage.style.transform = 'translate(' + (pl + (w - SW * scale) / 2) + 'px,' + (pt + (h - 1080 * scale) / 2) + 'px) scale(' + scale + ')';
  }
  window.addEventListener('resize', fit); fit();

  /* ---------- Pestañas ---------- */
  ORDER.forEach(function (key) {
    var b = document.createElement('button');
    b.className = 'tab'; b.type = 'button'; b.textContent = SECS[key].name; b.dataset.sec = key; b.dataset.n = 'global.barra-superior.pestanas.' + key;
    b.addEventListener('click', function () { go(firstOf(key)); });
    $('tabs').appendChild(b);
  });

  /* ---------- Láminas embebidas (referencias) ---------- */
  var refState = {};
  function send(id, cmd) { var r = refState[id]; if (r && r.ready) { try { r.frame.contentWindow.postMessage({ dxnCmd: cmd }, '*'); } catch (e) {} } }
  function loadRef(id) {
    if (refState[id] || REF_IDS.indexOf(id) < 0) return;
    var slide = slides[byId[id]], frame = slide.querySelector('iframe');
    var r = refState[id] = { frame: frame, ready: false, pending: null, st: { atEnd: false, atStart: true } };
    frame.addEventListener('load', function () {
      r.ready = true;
      var ld = slide.querySelector('.refload'); if (ld) ld.remove();
      var isCur = slides[current] && slides[current].dataset.id === id;
      if (isCur && r.pending) send(id, r.pending);
      send(id, isCur ? 'play' : 'pause');
      r.pending = null;
    });
    // Al exportar, las láminas embebidas van dentro del archivo (REFS); en el editor se cargan desde la carpeta referencias/.
    if (window.REFS && window.REFS[id]) frame.srcdoc = window.REFS[id]; else frame.src = 'referencias/' + id + '.html';
    // si el navegador bloquea la lámina embebida, se muestra su imagen fija
    setTimeout(function () {
      if (r.alive) return;
      var ld = slide.querySelector('.refload'); if (ld) ld.remove();
      var im = document.createElement('img'); im.className = 'reffallback'; im.alt = slide.dataset.title; im.src = THUMBS[id];
      frame.replaceWith(im); r.ready = false;
    }, 6000);
  }
  function refHook(id) {
    return {
      enter: function (dir) {
        loadRef(id);
        var r = refState[id], cmd = dir < 0 ? 'toEnd' : 'reset';
        r.st = dir < 0 ? { atEnd: true, atStart: false } : { atEnd: false, atStart: true };
        if (r.ready) { send(id, 'play'); send(id, cmd); } else r.pending = cmd;
      },
      leave: function () { send(id, 'pause'); },
      next: function () { var r = refState[id]; if (r && r.ready && !r.st.atEnd) { r.st.atStart = false; send(id, 'next'); return true; } return false; },
      prev: function () { var r = refState[id]; if (r && r.ready && !r.st.atStart) { r.st.atEnd = false; send(id, 'prev'); return true; } return false; }
    };
  }
  var REF_IDS = slides.filter(function (s) { return s.classList.contains('ref'); }).map(function (s) { return s.dataset.id; });
  REF_IDS.forEach(function (id) { hooks[id] = refHook(id); });
  window.addEventListener('message', function (e) {
    var d = e.data; if (!d) return;
    if (d.dxnKey) handleKey(d.dxnKey);
    else if (d.dxnState && refState[d.dxnState.id]) { refState[d.dxnState.id].st = d.dxnState; refState[d.dxnState.id].alive = true; }
  });

  /* ---------- 3 · Quién es DXN ---------- */
  var QDATA = [
    { big: '1993', h: 'Nace cultivando su propio Ganoderma', p: 'Fundada en Kedah, Malasia. Desde el inicio cultiva el hongo en granjas propias, sin depender de terceros.' },
    { big: '90<small>días</small>', h: 'Cosecha en su punto', p: 'El cuerpo fructífero (RG) se cosecha a los 90 días; el micelio (GL), a los 18. Cada uno tiene su uso.' },
    { big: '14<small>plantas</small>', h: 'Plantas propias de producción', p: 'Una está en Chilca, Perú: más de US$ 30 millones de inversión, 4 hectáreas y cerca de 300 empleos.' },
    { big: '5318', h: 'Cotiza en la Bolsa de Malasia', p: 'DXN Holdings está listada en Bursa Malaysia: publica sus resultados y es auditada cada año.' },
    { big: '3.6<small>M</small>', h: 'Llega a tu mesa', p: 'Miembros activos en el mundo que consumen y comparten los productos.' }
  ];
  var qi = 0, stations = Array.prototype.slice.call(document.querySelectorAll('#chain .station'));
  function setQ(k) {
    qi = k;
    stations.forEach(function (s, j) { s.classList.toggle('on', j === k); s.classList.toggle('done', j < k); s.setAttribute('aria-pressed', j === k ? 'true' : 'false'); });
    $('chainFill').style.setProperty('--p', k / 4);
    var d = QDATA[k];
    $('qPanel').innerHTML = '<div class="num big swap" data-n="quien.panel-datos.numero" data-dyn>' + d.big + '</div><div class="swap" data-n="quien.panel-datos.textos" data-dyn><h3 data-n="quien.panel-datos.titulo" data-dyn>' + d.h + '</h3><p data-n="quien.panel-datos.texto" data-dyn>' + d.p + '</p></div>';
  }
  stations.forEach(function (s) { s.addEventListener('click', function () { setQ(+s.dataset.k); }); });
  hooks.quien = { enter: function () { setQ(0); }, next: function () { if (qi < 4) { setQ(qi + 1); return true; } return false; }, prev: function () { if (qi > 0) { setQ(qi - 1); return true; } return false; } };

  /* ---------- 4 · Globo ---------- */
  var globeBox = $('globeBox'), globeCv = globeBox.querySelector('canvas'), gctx = globeCv.getContext('2d');
  var PERU_LL = [-9.5, -75.0], HOME = -62, lon = HOME, globeRaf = null, dragging = false;
  function drawGlobe(lon0, pulse) {
    var W = globeCv.width, R = W * 0.42, cx = W / 2, cy = W / 2;
    var lat0 = -10 * Math.PI / 180, l0 = lon0 * Math.PI / 180, sL0 = Math.sin(lat0), cL0 = Math.cos(lat0);
    gctx.clearRect(0, 0, W, W);
    var halo = gctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.18);
    halo.addColorStop(0, 'rgba(129,140,248,0.28)'); halo.addColorStop(1, 'rgba(129,140,248,0)');
    gctx.fillStyle = halo; gctx.beginPath(); gctx.arc(cx, cy, R * 1.18, 0, 6.2832); gctx.fill();
    var body = gctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
    body.addColorStop(0, '#1C2048'); body.addColorStop(1, '#0A0C1C');
    gctx.fillStyle = body; gctx.beginPath(); gctx.arc(cx, cy, R, 0, 6.2832); gctx.fill();
    gctx.strokeStyle = 'rgba(165,180,252,0.35)'; gctx.lineWidth = 2; gctx.stroke();
    for (var i = 0; i < LAND.length; i += 2) {
      var la = LAND[i] / 10 * Math.PI / 180, lo = LAND[i + 1] / 10 * Math.PI / 180 - l0;
      var cla = Math.cos(la), sla = Math.sin(la), clo = Math.cos(lo);
      var z = sL0 * sla + cL0 * cla * clo;
      if (z <= 0.02) continue;
      var x = cla * Math.sin(lo), y = cL0 * sla - sL0 * cla * clo, a = 0.25 + 0.75 * z;
      var sa = LAND[i + 1] > -820 && LAND[i + 1] < -340 && LAND[i] < 130;
      gctx.fillStyle = sa ? 'rgba(199,210,254,' + a + ')' : 'rgba(129,140,248,' + (a * 0.75) + ')';
      gctx.beginPath(); gctx.arc(cx + R * x, cy - R * y, sa ? 5.4 : 4.6, 0, 6.2832); gctx.fill();
    }
    var pla = PERU_LL[0] * Math.PI / 180, plo = PERU_LL[1] * Math.PI / 180 - l0;
    var pz = sL0 * Math.sin(pla) + cL0 * Math.cos(pla) * Math.cos(plo);
    if (pz > 0) {
      var px = cx + R * Math.cos(pla) * Math.sin(plo), py = cy - R * (cL0 * Math.sin(pla) - sL0 * Math.cos(pla) * Math.cos(plo));
      if (pulse > 0) { gctx.strokeStyle = 'rgba(226,180,88,' + (1 - pulse) * 0.9 + ')'; gctx.lineWidth = 4; gctx.beginPath(); gctx.arc(px, py, 18 + pulse * 70, 0, 6.2832); gctx.stroke(); }
      gctx.fillStyle = '#E2B458'; gctx.beginPath(); gctx.arc(px, py, 15, 0, 6.2832); gctx.fill();
      gctx.strokeStyle = '#0B0D17'; gctx.lineWidth = 4; gctx.stroke();
      gctx.font = '700 42px "Bricolage Grotesque", sans-serif'; gctx.fillStyle = '#F4F2EE'; gctx.fillText('Perú', px + 30, py + 14);
    }
  }
  function spinTo(from, to, dur, pulses) {
    cancelAnimationFrame(globeRaf);
    if (reduce) { lon = to; drawGlobe(to, 0); return; }
    var t0 = performance.now();
    (function frame(t) {
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3), p = 0;
      lon = from + (to - from) * e;
      var after = (t - t0 - dur) / 1600;
      if (k >= 1 && pulses && after < pulses) p = after % 1;
      drawGlobe(lon, p);
      if (k < 1 || (pulses && after < pulses)) globeRaf = requestAnimationFrame(frame); else drawGlobe(to, 0);
    })(t0);
  }
  var dx0 = 0, lon0 = 0;
  globeBox.addEventListener('pointerdown', function (e) { dragging = true; dx0 = e.clientX; lon0 = lon; cancelAnimationFrame(globeRaf); globeBox.classList.add('dragging'); globeBox.setPointerCapture(e.pointerId); });
  globeBox.addEventListener('pointermove', function (e) { if (!dragging) return; lon = lon0 - (e.clientX - dx0) / scale * 0.22; drawGlobe(lon, 0); });
  function release() { if (!dragging) return; dragging = false; globeBox.classList.remove('dragging'); spinTo(lon, HOME + Math.round((lon - HOME) / 360) * 360, 900, 1); }
  globeBox.addEventListener('pointerup', release); globeBox.addEventListener('pointercancel', release);
  hooks.globo = { enter: function () { spinTo(-150, HOME, 2600, 3); }, leave: function () { cancelAnimationFrame(globeRaf); } };

  /* ---------- 5 · Mapa del Perú ---------- */
  (function buildPeru() {
    var NS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + PERU.w + ' ' + PERU.h);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    var defs = '<defs><filter id="pblur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="38"/></filter>' +
      '<filter id="pinglow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
    var glow = '', dots = '', d = PERU.dots;
    for (var i = 0; i < d.length; i += 2) {
      glow += '<circle cx="' + d[i] + '" cy="' + d[i + 1] + '" r="22"/>';
      dots += '<circle cx="' + d[i] + '" cy="' + d[i + 1] + '" r="5.5"/>';
    }
    var pins = '';
    PERU.pins.forEach(function (p, k) {
      var x = p[0], y = p[1], s = p[2] ? 1.5 : 0.72;
      pins += '<g class="pin" style="--i:' + k + '" filter="url(#pinglow)"><g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
        '<path d="M0 -96 V -40 M-15 -56 L0 -36 L15 -56" fill="none" stroke="#E2B458" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle class="ring" r="13" fill="none" stroke="#E2B458" stroke-width="3"/>' +
        '<circle r="13" fill="#E2B458" stroke="#0B0D17" stroke-width="5"/></g></g>';
    });
    svg.innerHTML = defs + '<g class="zoom"><g fill="#6366F1" opacity="0.38" filter="url(#pblur)">' + glow + '</g><g fill="#DDE3FF" opacity="0.85">' + dots + '</g></g><g>' + pins + '</g>';
    $('peruMap').appendChild(svg);
  })();
  hooks.peru = { enter: function () {
    var el = $('pinCount'), to = PERU.total || PERU.pins.length;
    if (reduce) { el.textContent = to; return; }
    el.textContent = '0';
    var t0 = performance.now() + 1300;
    (function st(t) { var k = Math.max(0, Math.min(1, (t - t0) / 1900)); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(st); })(performance.now());
  } };

  /* ---------- 6 · Escalera ---------- */
  var escBars = Array.prototype.slice.call(document.querySelectorAll('.esc-bar'));
  var escN = 0, stairSegs = Array.prototype.slice.call(document.querySelectorAll('#stair path'));
  function setEsc(n) {
    escN = n;
    escBars.forEach(function (b, k) { b.classList.toggle('on', k < n); });
    stairSegs.forEach(function (p, k) { p.classList.toggle('on', k < n); });
  }
  escBars.forEach(function (b, k) { b.addEventListener('click', function (e) { e.stopPropagation(); if (k + 1 > escN) setEsc(k + 1); else { var n = document.getElementById('pNext'); if (n) n.click(); } }); });
  hooks.escalera = {
    enter: function (dir) { setEsc(dir < 0 ? 4 : 0); },
    next: function () { if (escN < 4) { setEsc(escN + 1); return true; } return false; },
    prev: function () { if (escN > 0) { setEsc(escN - 1); return true; } return false; }
  };

  /* ---------- 7 · Ganoderma ---------- */
  var gStage = $('ganoStage');
  function setGano(grown) {
    gStage.classList.toggle('grown', grown);
    $('gJoven').classList.toggle('on', !grown); $('gAdulto').classList.toggle('on', grown);
    gStage.querySelector('.tap').textContent = grown ? 'Toca para volver al joven' : 'Toca para verlo crecer';
  }
  gStage.addEventListener('click', function () { setGano(!gStage.classList.contains('grown')); });
  hooks.ganoderma = {
    enter: function (dir) { setGano(dir < 0); },
    next: function () { if (!gStage.classList.contains('grown')) { setGano(true); return true; } return false; },
    prev: function () { if (gStage.classList.contains('grown')) { setGano(false); return true; } return false; }
  };

  /* ---------- 8 · Cafés ---------- */
  var CAFES = [
    { img: IMG.cafeBlack, n: 'Lingzhi Black Coffee', m: 'Para tu mañana', p: 'Café negro con extracto de Ganoderma. Intenso y sin crema.' },
    { img: IMG.cafe3en1, n: 'Lingzhi Coffee 3 en 1', m: 'Todo el día', p: 'Café, crema y azúcar con extracto de Ganoderma. El clásico, el más pedido.' },
    { img: IMG.cafeVita, n: 'Vita Café', m: 'Tardes largas', p: 'Café con ginseng, tongkat ali y extracto de Ganoderma.' },
    { img: IMG.cafeWhite, n: 'White Coffee Zhino', m: 'Media tarde', p: 'Café blanco estilo malayo, cremoso y suave, con extracto de Ganoderma.' },
    { img: IMG.cafeCocozhi, n: 'Cocozhi', m: 'Sin café', p: 'Bebida de cacao con extracto de Ganoderma. Para la noche o para quien no toma café.' }
  ];
  var car = $('carousel'), cIdx = 0, cSeen = 0, cups = [];
  CAFES.forEach(function (c, k) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'cup'; b.setAttribute('aria-label', c.n); b.dataset.n = 'cafes.carrusel.cafe-' + (k + 1);
    var im = document.createElement('img'); im.src = c.img; im.alt = c.n; im.dataset.n = 'cafes.carrusel.cafe-' + (k + 1) + '.imagen'; b.appendChild(im);
    b.addEventListener('click', function () { setCafe(k); });
    car.appendChild(b); cups.push(b);
    var dot = document.createElement('i'); dot.dataset.n = 'cafes.puntos.punto-' + (k + 1); $('cDots').appendChild(dot);
  });
  var cDots = Array.prototype.slice.call(document.querySelectorAll('#cDots i'));
  function setCafe(k) {
    var n = CAFES.length; cIdx = (k + n) % n;
    cups.forEach(function (b, j) {
      var o = j - cIdx; if (o > 2) o -= n; if (o < -2) o += n;
      var a = Math.abs(o);
      b.style.setProperty('--o', o * (a === 2 ? 0.93 : 1.08));
      b.style.setProperty('--s', a === 0 ? 1.08 : a === 1 ? 0.74 : 0.52);
      b.style.setProperty('--op', a === 0 ? 1 : a === 1 ? 0.75 : 0.32);
      b.style.setProperty('--b', a === 0 ? 1 : 0.6);
      b.style.setProperty('--z', 10 - a);
      b.classList.toggle('is-c', a === 0);
      b.tabIndex = a === 0 ? 0 : -1;
    });
    cDots.forEach(function (d, j) { d.classList.toggle('on', j === cIdx); });
    var c = CAFES[cIdx];
    $('cDesc').innerHTML = '<h3 data-n="cafes.descripcion.nombre" data-dyn>' + c.n + '</h3><span class="chip" data-n="cafes.descripcion.momento" data-dyn>' + c.m + '</span><p data-n="cafes.descripcion.texto" data-dyn>' + c.p + '</p>';
  }
  $('cPrev').addEventListener('click', function () { setCafe(cIdx - 1); });
  $('cNext').addEventListener('click', function () { setCafe(cIdx + 1); });
  hooks.cafes = {
    enter: function (dir) { cSeen = dir < 0 ? CAFES.length - 1 : 0; setCafe(cSeen); },
    next: function () { if (cSeen < CAFES.length - 1) { cSeen++; setCafe(cSeen); return true; } return false; },
    prev: function () { if (cSeen > 0) { cSeen--; setCafe(cSeen); return true; } return false; }
  };
  setCafe(0);

  /* ---------- 9 · Otras líneas ---------- */
  var flips = [$('flipA'), $('flipB')];
  function setFlip(el, v) { el.classList.toggle('on', v); el.setAttribute('aria-pressed', v ? 'true' : 'false'); }
  flips.forEach(function (f) {
    f.addEventListener('click', function () { setFlip(f, !f.classList.contains('on')); });
    f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); setFlip(f, !f.classList.contains('on')); } });
  });
  hooks.lineas = {
    enter: function (dir) { flips.forEach(function (f) { setFlip(f, dir < 0); }); },
    next: function () { for (var i = 0; i < flips.length; i++) if (!flips[i].classList.contains('on')) { setFlip(flips[i], true); return true; } return false; },
    prev: function () { for (var i = flips.length - 1; i >= 0; i--) if (flips[i].classList.contains('on')) { setFlip(flips[i], false); return true; } return false; }
  };

  /* ---------- 10 · Hub de Negocio ---------- */
  [['venta', 'Venta directa'], ['equipo', 'En equipo'], ['ioc', 'IOC'], ['bonos', 'Bonos']].forEach(function (t, k) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'thumb'; b.style.setProperty('--i', k); b.dataset.n = 'ganar.miniaturas.miniatura-' + (k + 1);
    b.setAttribute('aria-label', 'Abrir ' + t[1]);
    b.innerHTML = '<span class="frame"><img alt="" src="' + THUMBS[t[0]] + '"></span><span class="cap"><span class="dot"></span><span></span><small>' + (byId[t[0]] + 1) + '</small></span>';
    b.querySelector('.cap span:nth-child(2)').textContent = t[1];
    b.addEventListener('click', function () { go(byId[t[0]]); });
    b.addEventListener('mouseenter', function () { loadRef(t[0]); });
    $('hubThumbs').appendChild(b);
  });

  /* ---------- 15 · Tu plus ---------- */
  var ICON = {
    web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
    folder: '<path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    mega: '<path d="M3 10v4a1 1 0 0 0 1 1h3l8 5V4L7 9H4a1 1 0 0 0-1 1z"/><path d="M18.5 8.5a5 5 0 0 1 0 7"/>',
    calc: '<rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M8 6.5h8M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.5h.01M12 14.5h.01M15.5 14.5h.01M8.5 18h.01M12 18h.01M15.5 18h.01"/>'
  };
  var PLUS = [
    { ic: 'web', t: 'Sitio web', p: 'Tu página propia para que tus clientes te encuentren y te escriban.' },
    { ic: 'folder', t: 'Carpetas', p: 'Material de presentación listo para mostrar productos y negocio.' },
    { ic: 'user', t: 'Marca personal', p: 'Armamos tu perfil y tu contenido en redes para que vendas.' },
    { ic: 'mic', t: 'Oratoria', p: 'Aprendes a presentar el negocio con seguridad, en vivo o por video.' },
    { ic: 'mega', t: 'Equipo de marketing', p: 'Un equipo que trabaja tu publicidad contigo.' },
    { ic: 'calc', t: 'Contador MLM', p: 'Asesoría contable para ordenar tus ingresos de red.' }
  ];
  var plusEls = [];
  PLUS.forEach(function (c, k) {
    var el = document.createElement('button'); el.type = 'button'; el.className = 'ab glass pcard'; el.setAttribute('data-a', ''); el.setAttribute('aria-pressed', 'false'); el.style.setProperty('--i', 3 + k); el.dataset.n = 'plus.tarjetas.extra-' + (k + 1);
    el.style.left = (128 + (k % 3) * 567) + 'px'; el.style.top = (400 + Math.floor(k / 3) * 262) + 'px';
    el.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + ICON[c.ic] + '</svg><h3></h3><p></p>';
    el.querySelector('h3').textContent = c.t; el.querySelector('p').textContent = c.p;
    el.querySelector('svg').dataset.n = el.dataset.n + '.icono'; el.querySelector('h3').dataset.n = el.dataset.n + '.titulo'; el.querySelector('p').dataset.n = el.dataset.n + '.texto';
    el.addEventListener('click', function () { var on = !el.classList.contains('on'); el.classList.toggle('on', on); el.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    $('plusCards').appendChild(el); plusEls.push(el);
  });
  hooks.plus = {
    enter: function () { plusEls.forEach(function (el) { el.classList.remove('on'); el.setAttribute('aria-pressed', 'false'); }); }
  };

  /* ---------- 18 · Tu siguiente paso ---------- */
  var sts = Array.prototype.slice.call(document.querySelectorAll('#pasoSteps .stp')), stN = 1;
  function setSt(n) { stN = n; sts.forEach(function (s, k) { s.classList.toggle('lit', k < n); }); }
  hooks.paso = {
    enter: function (dir) { setSt(dir < 0 ? 3 : 1); },
    next: function () { if (stN < 3) { setSt(stN + 1); return true; } return false; },
    prev: function () { if (stN > 1) { setSt(stN - 1); return true; } return false; }
  };
  if ($('copyTel')) $('copyTel').addEventListener('click', function () {
    var txt = '910552273', msg = $('copyMsg');
    function fallback() { msg.textContent = 'Número: 910 552 273'; }
    try { navigator.clipboard.writeText(txt).then(function () { msg.textContent = 'Número copiado'; }, fallback); } catch (e) { fallback(); }
  });

  /* ---------- Vista general ---------- */
  var snap = '';
  function miniOf(slide, frame) {
    var id = slide.dataset.id;
    if (THUMBS[id]) { var im = document.createElement('img'); im.src = THUMBS[id]; im.alt = ''; frame.appendChild(im); return; }
    var sec = SECS[slide.dataset.sec], acc = slide.dataset.acc || sec.acc;
    var mini = document.createElement('div'); mini.className = 'mini';
    mini.style.setProperty('--acc', acc); mini.style.setProperty('--stagebg', sec.bg); mini.style.background = sec.bg;
    mini.appendChild(stage.querySelector('.atmos').cloneNode(true));
    var c = slide.cloneNode(true);
    c.classList.remove('is-active');
    c.querySelectorAll('canvas').forEach(function (cv) { var img = document.createElement('img'); img.src = snap; img.alt = ''; img.style.cssText = 'width:760px;height:760px;margin:0 auto'; cv.replaceWith(img); });
    c.querySelectorAll('iframe').forEach(function (f) { f.remove(); });
    c.querySelectorAll('[id]').forEach(function (n) { if (!n.closest('defs')) n.removeAttribute('id'); });
    c.removeAttribute('data-n'); c.querySelectorAll('[data-n]').forEach(function (n) { n.removeAttribute('data-n'); });
    c.querySelectorAll('button,a,[tabindex]').forEach(function (n) { n.tabIndex = -1; });
    c.querySelectorAll('.pin').forEach(function (n) { n.style.opacity = 1; });
    mini.appendChild(c); frame.appendChild(mini);
  }
  var ovBuilt = false;
  function buildOverview() {
    if (ovBuilt) return; ovBuilt = true;
    snap = globeCv.toDataURL('image/png');
    slides.forEach(function (s, i) {
      var sec = SECS[s.dataset.sec];
      var b = document.createElement('button'); b.className = 'thumb'; b.type = 'button'; b.style.setProperty('--tc', s.dataset.acc || sec.acc);
      b.setAttribute('aria-label', 'Abrir ' + s.dataset.title);
      var f = document.createElement('div'); f.className = 'frame'; miniOf(s, f);
      var cap = document.createElement('div'); cap.className = 'cap'; cap.innerHTML = '<span class="dot"></span><span></span><small></small>';
      cap.children[1].textContent = (i + 1) + '. ' + s.dataset.title; cap.children[2].textContent = sec.name;
      b.appendChild(f); b.appendChild(cap);
      b.addEventListener('click', function () { overview.hidden = true; go(i); });
      $('ovGrid').appendChild(b);
    });
  }
  function scaleMinis() { document.querySelectorAll('.overview .thumb .frame').forEach(function (f) { var m = f.firstElementChild; if (m && m.classList.contains('mini')) m.style.transform = 'scale(' + (f.clientWidth / 1920) + ')'; }); }

  /* ---------- Navegación ---------- */
  var winctl = $('winctl'), notesPanel = $('notesPanel'), notesText = $('notesText'), overview = $('overview');
  function go(i) {
    if (i < 0 || i >= slides.length || i === current) return;
    var dir = i > current ? 1 : -1;
    var prev = slides[current];
    if (prev) { prev.classList.remove('is-active'); var h0 = hooks[prev.dataset.id]; if (h0 && h0.leave) h0.leave(); }
    current = i;
    var s = slides[i], sec = SECS[s.dataset.sec];
    void s.offsetWidth; s.classList.add('is-active');
    stage.style.setProperty('--acc', s.dataset.acc || sec.acc); stage.style.setProperty('--stagebg', sec.bg); document.body.style.backgroundColor = sec.bg;
    stage.classList.toggle('is-cover', s.dataset.id === 'portada');
    stage.classList.toggle('is-ref', s.classList.contains('ref'));
    document.querySelectorAll('.tab').forEach(function (t) { t.classList.toggle('is-on', t.dataset.sec === s.dataset.sec); });
    winctl.hidden = s.dataset.id === 'portada';
    $('progBar').style.width = ((i + 1) / slides.length * 100) + '%';
    $('pCount').textContent = (i + 1) + ' / ' + slides.length;
    var note = s.querySelector(':scope > aside.notes'); notesText.textContent = note ? note.textContent.trim() : '';
    if (location.hash.slice(1) !== s.dataset.id) { try { history.replaceState(null, '', '#' + s.dataset.id); } catch (e) {} }
    s.querySelectorAll('[data-count]').forEach(function (el) {
      var to = +el.dataset.count; if (reduce) { el.textContent = to; return; }
      var t0 = performance.now(); (function st(t) { var k = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(st); })(t0);
    });
    var h = hooks[s.dataset.id]; if (h && h.enter) h.enter(dir);
    // precarga la siguiente lámina embebida
    var nx = slides[i + 1]; if (nx && nx.classList.contains('ref')) setTimeout(function () { loadRef(nx.dataset.id); }, 700);
  }
  function next() { var h = hooks[slides[current].dataset.id]; if (h && h.next && h.next()) return; go(current + 1); }
  function prev() { var h = hooks[slides[current].dataset.id]; if (h && h.prev && h.prev()) return; go(current - 1); }
  $('homeBtn').addEventListener('click', function () { go(0); });
  $('wPrev').addEventListener('click', prev);
  $('wNext').addEventListener('click', next);
  $('wClose').addEventListener('click', function () { var f = firstOf(slides[current].dataset.sec); if (f === current && current > 0) f = byId.ganar; go(f); });
  $('pPrev').addEventListener('click', prev);
  $('pNext').addEventListener('click', next);
  function handleKey(k) {
    if (k === 'ArrowRight' || k === 'PageDown' || k === ' ' || k === 'Enter') next();
    else if (k === 'ArrowLeft' || k === 'PageUp') prev();
    else if (k === 'Home') go(0);
    else if (k === 'n' || k === 'N') notesPanel.hidden = !notesPanel.hidden;
    else if (k === 'o' || k === 'O') { buildOverview(); overview.hidden = !overview.hidden; if (!overview.hidden) scaleMinis(); }
    else if (k === 'f' || k === 'F') { try { if (document.fullscreenElement) document.exitFullscreen(); else { var p = document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(function () {}); } } catch (err) {} }
    else if (k === 'Escape') { overview.hidden = true; notesPanel.hidden = true; }
    else return false;
    return true;
  }
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var t = e.target, tag = t && t.tagName, k = e.key;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || (t && t.isContentEditable)) return;
    if (document.documentElement.classList.contains('modo-editor')) return;
    if ((k === ' ' || k === 'Enter') && (tag === 'BUTTON' || tag === 'A' || (t.getAttribute && t.getAttribute('role') === 'button'))) return;
    if (k === 'Enter') return;
    if (['ArrowRight', 'ArrowLeft', 'PageDown', 'PageUp', ' ', 'Home'].indexOf(k) >= 0) e.preventDefault();
    handleKey(k);
  });
  var tx = null, ty = null;
  stage.addEventListener('touchstart', function (e) { if (e.target.closest('[data-nodrag]')) { tx = null; return; } tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener('touchend', function (e) {
    if (tx === null) return;
    var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { if (dx < 0) next(); else prev(); }
    tx = null;
  });
  window.addEventListener('hashchange', function () { var id = location.hash.slice(1); if (id in byId && byId[id] !== current) go(byId[id]); });
  window.addEventListener('resize', scaleMinis);

  var started = false;
  function start() { if (started) return; started = true; drawGlobe(HOME, 0); var id = location.hash.slice(1); go(id in byId ? byId[id] : 0); }
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(start); setTimeout(start, 1500); } else start();
  window.__deck = { go: go, next: next, prev: prev, byId: byId, actual: function () { return current; }, ids: slides.map(function (s) { return s.dataset.id; }), secs: SECS };
})();
