/* Service worker d'Octave 2 (portée : v2/). Les fichiers de l'appli : réseau d'abord, cache si hors ligne,
   pour que chaque mise à jour arrive tout de suite. Les sons et les polices : cache d'abord. */
importScripts('version.js');
const CACHE = 'octave2-' + self.OCTAVE_VERSION;
const SOUNDS = 'octave-sons-v1'; /* partagé avec l'ancienne appli */
const FILES = ['./', './index.html', './version.js', './engine.js', './music.js', './main.js', './store.js', './input.js', './voice.js',
  './styles.css', './manifest.webmanifest', './lessons/index.js', './lessons/lesson1.js', './lessons/runner.js', './lessons/score.js',
  './ui/keyboard.js', './ui/lights.js', './ui/dom.js', './screens/welcome.js', './screens/home.js', './screens/lesson.js',
  './screens/result.js', './screens/me.js', './screens/soon.js', '../icons/icon.svg', '../icons/icon-192.png', '../icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('octave2-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = req.url;
  const sticky = url.includes('/sounds/') || url.includes('fonts.g');
  if (sticky) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(url.includes('/sounds/') ? SOUNDS : CACHE).then((c) => c.put(req, copy)); }
      return res;
    })));
    return;
  }
  if (!url.startsWith(self.location.origin)) return;
  e.respondWith(fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html'))));
});
