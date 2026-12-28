// Offline support: keeps a copy of the app on the device.
// Online: tries the newest version first. If that takes over 4 s the saved copy opens, and the new one is kept for next time.
// Offline: opens the saved copy. Your data is never sent anywhere; it stays in the browser's storage.
const CACHE = 'rtw-app-v2';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const key = req.mode === 'navigate' ? './index.html' : req;
  const fresh = caches.open(CACHE).then(c => fetch(req, { cache: 'no-cache' }).then(r => { if (r && r.ok) c.put(key, r.clone()); return r; }));
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(Promise.race([fresh, new Promise((_, no) => setTimeout(() => no(new Error('slow')), 4000))])
    .catch(async () => { const c = await caches.open(CACHE); return (await c.match(key)) || (await c.match(req)) || fresh; }));
});
