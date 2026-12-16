import { test, eq, ok } from './harness.js';

const EXPECTED = ['./', './index.html', './version.js', './engine.js', './music.js', './main.js', './store.js', './input.js', './voice.js',
  './styles.css', './play.css', './kid.css', './practice.css', './manifest.webmanifest', './teacher.js',
  './lessons/index.js', './lessons/runner.js', './lessons/score.js', './lessons/stages.js', './lessons/kit.js',
  './lessons/ch1/L1.js', './lessons/ch1/L2.js', './lessons/ch1/L3.js', './lessons/ch1/L4.js', './lessons/ch1/L5.js', './lessons/ch1/L6.js', './lessons/ch1/L7.js',
  './play/timeline.js', './play/judge.js', './play/metronome.js', './play/fall.js', './play/score-view.js', './play/view.js', './play/loop.js', './play/recorder.js',
  './ui/keyboard.js', './ui/lights.js', './ui/dom.js', './ui/step-views.js', './ui/kid.js', './ui/characters.js', './ui/tour.js', './ui/boss.js', './ui/progress-chart.js', './ui/pause.js',
  './screens/welcome.js', './screens/home.js', './screens/lesson.js', './screens/play.js',
  './screens/result.js', './screens/me.js', './screens/soon.js', './screens/cable.js', './screens/song-play.js', './screens/songs.js', './screens/loop.js', './screens/song-tools.js', './screens/song-page.js', './screens/free.js', './songs/index.js', './songs/simplify.js', './songs/parts.js',
  './songs/library.js', './songs/catalog.js', './screens/catalogue.js', './catalogue/index.json',
  './signal/journal.js', './signal/snapshot.js', './signal/reports.js', './ui/report.js', './screens/parcours.js',
  './theme.css', './ui/cover.js', './songs/sort.js',
  './play/sheet.js', './screens/partition.js', './ui/sheet-settings.js',
  './store-collect.js', './ui/rig.js', './ui/parts.js', './ui/parts-kit.js', './ui/parts-heads.js', './ui/parts-hats.js', './ui/parts-gear.js', './ui/parts-tops.js', './ui/parts-props.js',
  './rewards/collection.js', './rewards/earn.js', './rewards/shop.js', './ui/reveal.js', './screens/collection.js', './screens/shop.js', './collection.css',
  './screens/atelier.js', './atelier.css'];

const swText = async () => (await fetch('sw.js', { cache: 'no-store' })).text();

test('hors ligne : sw.js liste tous les fichiers de l’appli', async () => {
  const txt = await swText();
  const missing = EXPECTED.filter((f) => !txt.includes("'" + f + "'"));
  ok(missing.length === 0, 'manquants : ' + missing.join(', '));
});

test('hors ligne : noel.js n’existe plus, les chants sont dans le catalogue', async () => {
  ok(!(await swText()).includes('noel.js'), 'retiré de sw.js');
});
test('hors ligne : chaque fichier listé existe (sinon l’installation échoue)', async () => {
  const list = (await swText()).match(/const FILES = \[([\s\S]*?)\];/)[1].match(/'[^']+'/g).map((s) => s.slice(1, -1));
  const bad = [];
  for (const f of list) { const r = await fetch(f, { cache: 'no-store' }); if (!r.ok) bad.push(f); }
  ok(bad.length === 0, 'introuvables : ' + bad.join(', '));
});

test('hors ligne : le cache porte le numéro de version', async () => {
  const txt = await swText();
  ok(/importScripts\('version\.js'\)/.test(txt) && /'octave2-' \+ self\.OCTAVE_VERSION/.test(txt), 'cache versionné');
});

test('installation : l’icône s’appelle « Octave 2 », distincte de l’ancienne appli', async () => {
  const m = await (await fetch('manifest.webmanifest', { cache: 'no-store' })).json();
  eq(m.short_name, 'Octave 2');
  eq(m.name, 'Octave 2');
});
