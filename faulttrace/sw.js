// FaultTrace service worker: önce önbellek, internetsiz çalışır
const CACHE = 'faulttrace-v4';
const ASSETS = [
  './', 'index.html', 'manifest.json', 'css/app.css',
  'js/app.js', 'js/calc.js', 'js/game.js', 'js/util.js', 'js/data/devices.js', 'js/data/content.js', 'js/data/trees.js', 'js/data/boards.js', 'js/data/boards2.js', 'js/data/codes.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png',
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => {
      if (res.ok && new URL(e.request.url).origin === location.origin) {
        const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match('index.html')))
  );
});
