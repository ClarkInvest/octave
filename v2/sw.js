/* Service worker d'Octave 2 (portée : v2/). Les fichiers de l'appli : réseau d'abord, cache si hors ligne,
   pour que chaque mise à jour arrive tout de suite. Les sons et les polices : cache d'abord. */
importScripts('version.js');
const CACHE = 'octave2-' + self.OCTAVE_VERSION;
const SOUNDS = 'octave-sons-v1'; /* partagé avec l'ancienne appli */
const FILES = ['./', './index.html', './version.js', './engine.js', './music.js', './main.js', './store.js', './input.js', './voice.js',
  './styles.css', './play.css', './kid.css', './practice.css', './manifest.webmanifest', './teacher.js',
  './lessons/index.js', './lessons/runner.js', './lessons/score.js', './lessons/stages.js', './lessons/kit.js',
  './lessons/ch1/L1.js', './lessons/ch1/L2.js', './lessons/ch1/L3.js', './lessons/ch1/L4.js', './lessons/ch1/L5.js', './lessons/ch1/L6.js', './lessons/ch1/L7.js',
  './lessons/ch2/L8.js', './lessons/ch2/L9.js', './lessons/ch2/L10.js', './lessons/ch2/L11.js', './lessons/ch2/L12.js', './lessons/ch2/L13.js',
  './lessons/ch3/L14.js', './lessons/ch3/L15.js', './lessons/ch3/L16.js', './lessons/ch3/L17.js', './lessons/ch3/L18.js', './lessons/ch3/L19.js',
  './play/timeline.js', './play/judge.js', './play/metronome.js', './play/fall.js', './play/score-view.js', './play/view.js', './play/loop.js', './play/recorder.js', './play/latency.js', './play/dojo-score.js', './play/dojo-fall.js',
  './ui/keyboard.js', './ui/lights.js', './ui/dom.js', './ui/step-views.js', './ui/kid.js', './ui/characters.js', './ui/tour.js', './ui/boss.js', './ui/progress-chart.js', './ui/pause.js',
  './screens/welcome.js', './screens/home.js', './screens/lesson.js', './screens/play.js',
  './screens/result.js', './screens/me.js', './screens/soon.js', './screens/cable.js', './screens/latency.js', './screens/dojo.js', './screens/song-play.js', './screens/songs.js', './screens/loop.js', './screens/song-tools.js', './screens/song-page.js', './screens/free.js', './songs/index.js', './songs/simplify.js', './songs/parts.js',
  './songs/library.js', './songs/catalog.js', './screens/catalogue.js', './catalogue/index.json',
  './signal/journal.js', './signal/snapshot.js', './signal/reports.js', './ui/report.js', './screens/parcours.js',
  './theme.css', './dojo.css', './ui/cover.js', './songs/sort.js', './songs/full.js', './songs/full-builtin.js',
  './play/sheet.js', './screens/partition.js', './ui/sheet-settings.js',
  './store-collect.js', './store-avatar.js', './ui/rig.js', './ui/avatar.js', './ui/parts.js', './ui/parts-kit.js', './ui/parts-heads.js', './ui/parts-hats.js', './ui/parts-gear.js', './ui/parts-tops.js', './ui/parts-props.js',
  './rewards/collection.js', './rewards/earn.js', './rewards/wardrobe.js', './rewards/shop.js', './ui/reveal.js', './screens/collection.js', './screens/shop.js', './collection.css',
  './screens/atelier.js', './ui/wardrobe-tiles.js', './atelier.css',
  '../icons/icon.svg', '../icons/icon-192.png', '../icons/icon-512.png'];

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
