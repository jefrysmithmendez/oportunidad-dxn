/* Motor de ajustes: aplica sobre la presentación los cambios hechos en el editor (ajustes.json).
   Cada elemento se identifica por su nombre (atributo data-n). No edites este archivo para cambiar
   el diseño: usa el editor o cambia directamente index.html / style.css. */
(function () {
  'use strict';
  var EDITOR = /[?&]editor=1/.test(location.search);
  if (EDITOR) document.documentElement.classList.add('modo-editor');

  var PROPS = ['translate', 'width', 'height', 'fontSize', 'color', 'fontWeight', 'opacity', 'textAlign', 'backgroundColor', 'borderRadius'];
  var originales = {};   // nombre -> estado original antes de ajustar
  var actuales = { elementos: {}, nuevos: [] };

  function porNombre(n) {
    var lista = document.querySelectorAll('[data-n="' + (window.CSS && CSS.escape ? CSS.escape(n) : n) + '"]');
    for (var i = 0; i < lista.length; i++) if (!lista[i].closest('.mini')) return lista[i];
    return null;
  }
  var PERMITIDAS = { EM: 1, B: 1, STRONG: 1, BR: 1, SPAN: 1, I: 1 };
  function limpiarHtml(html) {
    var t = document.createElement('template'); t.innerHTML = String(html || '');
    (function limpiar(nodo) {
      Array.prototype.slice.call(nodo.childNodes).forEach(function (c) {
        if (c.nodeType === 3) return;
        if (c.nodeType !== 1 || !PERMITIDAS[c.tagName]) { c.replaceWith(document.createTextNode(c.textContent || '')); return; }
        Array.prototype.slice.call(c.attributes).forEach(function (a) { if (!(c.tagName === 'SPAN' && a.name === 'class')) c.removeAttribute(a.name); });
        limpiar(c);
      });
    })(t.content);
    return t.innerHTML;
  }
  function guardarOriginal(n, el) {
    if (originales[n]) return originales[n];
    var o = { el: el, estilo: {}, html: el.innerHTML, src: el.tagName === 'IMG' ? el.getAttribute('src') : null };
    PROPS.forEach(function (p) { o.estilo[p] = el.style[p]; });
    originales[n] = o; return o;
  }
  function restaurarTodo() {
    Object.keys(originales).forEach(function (n) {
      var o = originales[n], el = o.el;
      PROPS.forEach(function (p) { el.style[p] = o.estilo[p]; });
      if (o.htmlCambiado) el.innerHTML = o.html;
      if (o.src !== null && el.getAttribute('src') !== o.src) el.setAttribute('src', o.src);
    });
    originales = {};
    document.querySelectorAll('[data-nuevo]').forEach(function (el) { el.remove(); });
  }
  function px(v) { return v == null || v === '' ? '' : v + 'px'; }
  function aplicarEstilo(el, a) {
    if (a.dx || a.dy) el.style.translate = (a.dx || 0) + 'px ' + (a.dy || 0) + 'px';
    if (a.w != null) el.style.width = px(a.w);
    if (a.h != null) el.style.height = px(a.h);
    if (a.size != null) el.style.fontSize = px(a.size);
    if (a.color) el.style.color = a.color;
    if (a.weight != null) el.style.fontWeight = a.weight;
    if (a.opacity != null) el.style.opacity = a.opacity;
    if (a.align) el.style.textAlign = a.align;
    if (a.fondo) el.style.backgroundColor = a.fondo;
    if (a.radio != null) el.style.borderRadius = px(a.radio);
  }
  function crearNuevo(d) {
    var lam = document.querySelector('#slides > .slide[data-id="' + d.lamina + '"]');
    if (!lam) return;
    var el;
    if (d.tipo === 'imagen') {
      el = document.createElement('img'); el.src = d.src || ''; el.alt = d.alt || '';
      el.style.objectFit = d.ajuste || 'contain';
    } else {
      el = document.createElement('div'); el.innerHTML = limpiarHtml(d.html || 'Texto nuevo');
      el.style.fontFamily = d.fuente === 'titulo' ? 'var(--display)' : 'var(--body)';
      el.style.lineHeight = '1.15';
    }
    el.className = 'ab nuevo';
    el.setAttribute('data-n', d.n); el.setAttribute('data-nuevo', '');
    el.style.left = px(d.x); el.style.top = px(d.y); el.style.width = px(d.w); el.style.height = px(d.h);
    el.style.zIndex = 4;
    aplicarEstilo(el, { size: d.size, color: d.color, weight: d.weight, opacity: d.opacity, align: d.align, fondo: d.fondo, radio: d.radio });
    var notas = lam.querySelector(':scope > aside.notes');
    lam.insertBefore(el, notas);
  }
  function aplicar(datos) {
    restaurarTodo();
    actuales = datos && typeof datos === 'object' ? datos : { elementos: {}, nuevos: [] };
    var faltan = [];
    var els = actuales.elementos || {};
    Object.keys(els).forEach(function (n) {
      var el = porNombre(n); if (!el) { faltan.push(n); return; }
      var a = els[n] || {}, o = guardarOriginal(n, el);
      aplicarEstilo(el, a);
      if (a.html != null && !el.hasAttribute('data-dyn')) { el.innerHTML = limpiarHtml(a.html); o.htmlCambiado = true; }
      if (a.src && el.tagName === 'IMG') el.setAttribute('src', a.src);
    });
    (actuales.nuevos || []).forEach(crearNuevo);
    if (faltan.length && window.console) console.warn('Ajustes sin elemento (nombre cambiado o eliminado):', faltan);
    return faltan;
  }
  window.__ajustes = { aplicar: aplicar, limpiarHtml: limpiarHtml, porNombre: porNombre, actuales: function () { return actuales; } };

  if (window.AJUSTES) { aplicar(window.AJUSTES); return; }
  if (EDITOR) return; // dentro del editor, el editor envía los ajustes
  if (location.protocol === 'http:' || location.protocol === 'https:') {
    fetch('ajustes.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { if (d) aplicar(d); }).catch(function () {});
  }
})();
