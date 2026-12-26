// 인터넷이 없어도 열리게. 새 판이 있으면 새 판을, 없으면 저장해 둔 것을 쓴다.
const NAME = 'letter-town-12';
const FILES = ['./', 'index.html', 'css/style.css', 'js/family.js', 'js/hangul.js', 'js/symbols.js', 'js/words.js', 'js/store.js', 'js/level.js', 'js/voice.js', 'js/deco.js', 'js/art.js', 'js/trace.js', 'js/gallery.js', 'js/play.js', 'js/games.js', 'js/parent.js', 'js/main.js', 'levels.json', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(NAME).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith('http')) return;
  e.respondWith((async () => {
    const c = await caches.open(NAME);
    const font = /fonts\.(googleapis|gstatic)\.com/.test(e.request.url);
    if (font) { const hit = await c.match(e.request); if (hit) return hit; }
    try {
      const r = await fetch(e.request, font ? {} : { cache: 'no-cache' });
      if (r.ok || r.type === 'opaque') c.put(e.request, r.clone());
      return r;
    } catch (err) {
      const hit = await c.match(e.request, { ignoreSearch: true });
      if (hit) return hit;
      throw err;
    }
  })());
});
