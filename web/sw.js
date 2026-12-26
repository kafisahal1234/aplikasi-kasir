// Simpan berkas aplikasi supaya tetap jalan tanpa sinyal.
const CACHE = 'catatlaris-v1';
const BERKAS = ['./', 'index.html', 'css/app.css', 'js/main.js', 'js/app.js', 'js/store.js', 'js/logic.js', 'js/icons.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BERKAS)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
// Jaringan dulu supaya pembaruan cepat masuk; kalau tidak ada sinyal pakai simpanan.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const s = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, s)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
