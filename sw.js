// Guarda la app para que abra rápido y sin internet. Los datos los maneja Firebase (también sin internet).
const CACHE = 'mis-finanzas-v13';
const SHELL = ['./', 'index.html', 'styles.css', 'app.js', 'store.js', 'recibo.js', 'ocr.js', 'firebase-config.js', 'manifest.webmanifest', 'icons/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const own = u.origin === location.origin;
  const lib = /gstatic\.com\/firebasejs|fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net/.test(u.href);
  if (!own && !lib) return;
  // Primero la red (para recibir mejoras); si no hay internet, lo guardado.
  e.respondWith(fetch(own ? new Request(e.request, { cache: 'no-cache' }) : e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request)));
});
