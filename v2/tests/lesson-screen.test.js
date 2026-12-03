import { test, eq, ok, fakeStorage } from './harness.js';
import * as lesson from '../screens/lesson.js';
import { createStore } from '../store.js';
import lesson1 from '../lessons/lesson1.js';

const E = window.Engine;
const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));

function setup() {
  const store = createStore(fakeStorage());
  store.addProfile('Axel', 'adulte');
  const said = [], went = [];
  let hushed = 0;
  const ctx = {
    store, skipListen: true, went,
    voice: { say: (t) => said.push(t), hush: () => hushed++, enabled: () => true, setEnabled() {} },
    kid: () => false,
    say: (t) => said.push(t),
    go: (h) => went.push(h),
    hushed: () => hushed
  };
  const root = document.createElement('div');
  root.style.cssText = 'position:absolute;left:-9999px;width:412px;height:915px';
  document.body.appendChild(root);
  E.sound.enabled = false;
  const cleanup = lesson.render(root, ctx, 'L1');
  return { ctx, root, cleanup, said };
}
const tap = (m) => { E.screen.down(m); E.screen.up(m); };
const essayerNotes = () => [48, 72, 60, 62, 64, 60, 62, 64, 64, 62, 60, 60, 62, 64, 64, 62, 60];
const melody = () => window.Music.parse(lesson1.parts[2].song.rh).notes.map((n) => n.m);

test('écran de leçon : leçon parfaite = 3 étoiles et résultat', async () => {
  const { ctx, root, cleanup } = setup();
  tap(60); essayerNotes().forEach(tap); await tick(); melody().forEach(tap);
  await tick(700);
  eq(ctx.went.at(-1), '#resultat-L1');
  eq(ctx.store.current().lessons.L1.stars, 3);
  cleanup(); root.remove();
});

test('écran de leçon : erreurs dans « essayer » sans effet sur les étoiles', async () => {
  const { ctx, root, cleanup } = setup();
  tap(60); tap(61); tap(40); essayerNotes().forEach(tap); await tick(); melody().forEach(tap);
  await tick(700);
  eq(ctx.store.current().lessons.L1.stars, 3);
  cleanup(); root.remove();
});

test('écran de leçon : un relâchement seul ne fait pas avancer', () => {
  const { root, cleanup } = setup();
  E.screen.up(60);
  ok(root.querySelector('[data-part="decouvrir"].now'), 'toujours dans Découvrir');
  cleanup(); root.remove();
});

test('écran de leçon : quitter éteint tout et coupe la voix', () => {
  const { ctx, root, cleanup } = setup();
  const saved = E.midi.allOff; let off = 0;
  E.midi.allOff = () => { off++; };
  cleanup();
  E.midi.allOff = saved;
  ok(off >= 1, 'allOff appelé');
  ok(ctx.hushed() >= 1, 'voix coupée');
  tap(60);
  eq(ctx.went.length, 0);
  root.remove();
});
