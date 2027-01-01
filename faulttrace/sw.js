// FaultTrace service worker
// Strateji: önce ağ (her zaman son sürüm), ağ yoksa / yavaşsa önbellek (internetsiz çalışır)
const CACHE = 'faulttrace-v7';
const ASSETS = [
  './', 'index.html', 'manifest.json', 'css/app.css', 'css/fonts.css', 'fonts/barlow-400-latin-ext.woff2','fonts/barlow-400-latin.woff2','fonts/barlow-500-latin-ext.woff2','fonts/barlow-500-latin.woff2','fonts/barlow-600-latin-ext.woff2','fonts/barlow-600-latin.woff2','fonts/barlow-700-latin-ext.woff2','fonts/barlow-700-latin.woff2','fonts/barlow-semi-condensed-600-latin-ext.woff2','fonts/barlow-semi-condensed-600-latin.woff2','fonts/barlow-semi-condensed-700-latin-ext.woff2','fonts/barlow-semi-condensed-700-latin.woff2',
  'js/app.js', 'js/calc.js', 'js/game.js', 'js/util.js', 'js/visual.js',
  'js/data/devices.js', 'js/data/content.js', 'js/data/trees.js', 'js/data/boards.js', 'js/data/boards2.js', 'js/data/codes.js', 'js/data/methods.js', 'js/data/procedures.js', 'js/data/school.js', 'js/data/waves.js', 'js/data/tips.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png',
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const net = fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; });
    const timeout = new Promise((r) => setTimeout(r, 3000));
    try {
      const res = await Promise.race([net, timeout]);
      if (res) return res;
    } catch { /* ağ yok */ }
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try { return await net; } catch { return (await cache.match('index.html')) || Response.error(); }
  })());
});
