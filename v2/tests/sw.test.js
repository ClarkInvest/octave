import { test, ok } from './harness.js';

const EXPECTED = ['./', './index.html', './version.js', './engine.js', './music.js', './main.js', './store.js', './input.js', './voice.js',
  './styles.css', './manifest.webmanifest', './lessons/index.js', './lessons/lesson1.js', './lessons/runner.js', './lessons/score.js',
  './ui/keyboard.js', './ui/lights.js', './ui/dom.js', './screens/welcome.js', './screens/home.js', './screens/lesson.js',
  './screens/result.js', './screens/me.js', './screens/soon.js'];

test('hors ligne : sw.js liste tous les fichiers de l’appli', async () => {
  const txt = await (await fetch('sw.js', { cache: 'no-store' })).text();
  const missing = EXPECTED.filter((f) => !txt.includes("'" + f + "'"));
  ok(missing.length === 0, 'manquants : ' + missing.join(', '));
});

test('hors ligne : le cache porte le numéro de version', async () => {
  const txt = await (await fetch('sw.js', { cache: 'no-store' })).text();
  ok(/importScripts\('version\.js'\)/.test(txt) && /'octave2-' \+ self\.OCTAVE_VERSION/.test(txt), 'cache versionné');
});
