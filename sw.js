/* Oportunidad DXN: guarda toda la presentación en el celular para usarla sin internet */
var VERSION = 'dxn-horizontal-v1';
var FILES = [
"./",
"./ajustes.json",
"./app.js",
"./apple-touch-icon.png",
"./datos/config.js",
"./datos/globo.js",
"./datos/peru.js",
"./fonts/bricolage-grotesque-latin-ext-standard-normal.woff2",
"./fonts/bricolage-grotesque-latin-standard-normal.woff2",
"./fonts/figtree-latin-400-normal.woff2",
"./fonts/figtree-latin-500-normal.woff2",
"./fonts/figtree-latin-600-normal.woff2",
"./fonts/figtree-latin-700-normal.woff2",
"./fonts/figtree-latin-ext-400-normal.woff2",
"./fonts/figtree-latin-ext-500-normal.woff2",
"./fonts/figtree-latin-ext-600-normal.woff2",
"./fonts/figtree-latin-ext-700-normal.woff2",
"./fonts/fonts.css",
"./horiz.css",
"./icon-192.png",
"./icon-512.png",
"./icon-maskable-512.png",
"./img/cafe-3en1-full.png",
"./img/cafe-3en1.webp",
"./img/cafe-black-full.png",
"./img/cafe-black.webp",
"./img/cafe-cocozhi-full.png",
"./img/cafe-cocozhi.webp",
"./img/cafe-vita-full.png",
"./img/cafe-vita.webp",
"./img/cafe-white-full.png",
"./img/cafe-white.webp",
"./img/comp-cuidado.jpg",
"./img/comp-nutricion.jpg",
"./img/gano-adulto.webp",
"./img/gano-joven.webp",
"./img/logo-dxn-claro.png",
"./img/logo.webp",
"./img/qr-registro-online-pass.png",
"./img/subidas/3-en-1-mx56ds2c.webp",
"./img/subidas/jeff-1-mx59rakq.jpg",
"./img/subidas/jeff-2-mx59rr7y.jpg",
"./img/th-arranque.jpg",
"./img/th-bonos.jpg",
"./img/th-casos.jpg",
"./img/th-equipo.jpg",
"./img/th-ioc.jpg",
"./img/th-paquetes.jpg",
"./img/th-venta.jpg",
"./index.html",
"./manifest.webmanifest",
"./motor-ajustes.js",
"./referencias/arranque.html",
"./referencias/bonos.html",
"./referencias/casos.html",
"./referencias/equipo.html",
"./referencias/ioc.html",
"./referencias/paquetes.html",
"./referencias/venta.html",
"./style.css"
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (r) {
    return r || fetch(e.request).then(function (resp) {
      if (resp && resp.ok && new URL(e.request.url).origin === location.origin) {
        var copy = resp.clone(); caches.open(VERSION).then(function (c) { c.put(e.request, copy); });
      }
      return resp;
    });
  }));
});
