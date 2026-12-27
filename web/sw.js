// Simpan berkas aplikasi supaya tetap jalan tanpa sinyal.
const CACHE = 'kasirpay-v3';
const SDK = 'https://www.gstatic.com/firebasejs/13.5.1';
const BERKAS = ['./', 'index.html', 'css/app.css', 'js/main.js', 'js/app.js', 'js/store.js', 'js/logic.js', 'js/icons.js', 'js/awan.js', 'js/sinkron.js', 'js/versi.js', 'firebase-config.json', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
// Hanya ada saat dipasang di Firebase Hosting; kegagalan di sini tidak boleh menggagalkan pemasangan.
const TAMBAHAN = ['/__/firebase/init.json', `${SDK}/firebase-app.js`, `${SDK}/firebase-auth.js`, `${SDK}/firebase-firestore.js`];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BERKAS).then(() => Promise.allSettled(TAMBAHAN.map((u) => c.add(u))))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
// Jaringan dulu supaya pembaruan cepat masuk; kalau tidak ada sinyal pakai simpanan.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  const milikKita = url.origin === location.origin && (!url.pathname.startsWith('/__/') || url.pathname === '/__/firebase/init.json');
  if (e.request.method !== 'GET' || !(milikKita || e.request.url.startsWith(SDK))) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const s = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, s)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
