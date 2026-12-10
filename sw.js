// Manga Log service worker: offline app shell + cached cover art.
// Cache names are mangalog-* on purpose. Anime Log lives on the same origin
// (julianleal72.github.io) and uses animelog-* caches. Only Manga Log caches
// are created or deleted here, so the two apps do not wipe each other.
const SHELL = 'mangalog-shell-v4';
const ART = 'mangalog-art-v1';
const SHELL_FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(SHELL_FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k.startsWith('mangalog-') && ![SHELL, ART].includes(k)).map(k => caches.delete(k))
  )).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Gist sync: never cache api.github.com or the raw gist file. The token and library must not sit in the Cache API.
  if (url.hostname === 'api.github.com' || url.hostname === 'gist.githubusercontent.com') return;
  // Catalogue APIs: always network (search needs to be live).
  if (/tenrai\.org|anilist\.co$/.test(url.hostname) && !req.destination.includes('image')) return;
  // Cover images: cache-first so your library looks right offline.
  if (req.destination === 'image' && url.origin !== location.origin) {
    e.respondWith(caches.open(ART).then(async c => {
      const hit = await c.match(req);
      if (hit) return hit;
      try { const res = await fetch(req); if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }
      catch (err) { return hit || Response.error(); }
    }));
    return;
  }
  // App shell: network-first (to pick up updates), fall back to cache offline.
  if (url.origin === location.origin) {
    e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(SHELL).then(c => c.put(req, copy)); return res; })
      .catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
  }
});
