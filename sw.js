/* Cinta Digital · funciona sin conexión e instalable (The DOM Studio Web)
   Las páginas y el código propios se piden primero a la red (así siempre llega lo último) y, sin conexión, salen
   de lo guardado. Las librerías de afuera (three.js, Leaflet, fuentes) se guardan la primera vez y se usan de ahí. */
const VERSION = 'cinta-v4';
const PROPIOS = ['./', 'index.html', '3d.html', 'mapa.html', 'informe.html', 'pc.css', 'pc.js', 'manifest.webmanifest',
  'interior/', 'interior/index.html', 'interior/plano.js', 'interior/trazar.js', 'interior/conjunto.js', 'interior/a3d.js', 'interior/dxf.js', 'interior/contar.js', 'interior/ejemplo-contar.jpg',
  'icons/icono-192.png', 'icons/icono-512.png', 'icons/icono-maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-48.png'];
const AFUERA = /^https:\/\/(cdn\.jsdelivr\.net|unpkg\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;

self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(PROPIOS)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (AFUERA.test(r.url)) { // librerías: lo guardado primero
    e.respondWith(caches.match(r).then((g) => g || fetch(r).then((res) => { if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(VERSION).then((k) => k.put(r, c)); } return res; })));
    return;
  }
  if (u.origin !== location.origin || !u.pathname.startsWith(new URL('./', self.registration.scope).pathname)) return; // mapas y otras apps: sin tocar
  // no-cache: siempre se pregunta al servidor si hay versión nueva (si no cambió, responde enseguida sin bajar nada).
  // Sin esto el celular podía usar un archivo viejo hasta 10 minutos y mezclar código nuevo con viejo.
  e.respondWith(fetch(new Request(r.url, { cache: 'no-cache', credentials: 'same-origin' })).then((res) => { if (res.ok) { const c = res.clone(); caches.open(VERSION).then((k) => k.put(r, c)); } return res; })
    .catch(() => caches.match(r, { ignoreSearch: true }).then((g) => g || (r.mode === 'navigate' ? caches.match(u.pathname.includes('/interior/') ? 'interior/index.html' : 'index.html') : undefined)).then((g) => g || Response.error())));
});
