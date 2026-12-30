/* A30 Label - offline cache */
const CACHE = 'a30-label-v18';
const FILES = ['./', './index.html', './app.js', './wire.js', './qrcode.js', './fonts.css',
               './manifest.webmanifest', './icon-192.png', './icon-512.png',
               './fonts/caveat.woff2', './fonts/pacifico.woff2', './fonts/great-vibes.woff2',
               './fonts/dancing-script.woff2', './fonts/satisfy.woff2', './fonts/pinyon-script.woff2',
               './fonts/righteous.woff2', './fonts/anton.woff2', './fonts/bebas-neue.woff2',
               './fonts/playfair-display.woff2'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
