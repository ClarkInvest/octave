/* Réglage du décalage (2.18.1) : la mesure, le réglage par source, la correction du juge et l'écran #decalage. */
import { test, eq, ok, fakeStorage } from './harness.js';
import { measureOffset, LAT_MAX } from '../play/latency.js';
import { createStore } from '../store.js';
import { mountPlayView } from '../play/view.js';
import { buildTimeline } from '../play/timeline.js';
import * as screen from '../screens/latency.js';

const E = window.Engine;
const tap = (m) => { E.screen.down(m); E.screen.up(m); };

test('décalage : la médiane, sans les notes ratées', () => {
  eq(measureOffset([80, 90, 70, 85, 75, 600, 80, -500]), { offset: 80, spread: 5, n: 6 });
  eq(measureOffset([-40, -50, -45, -60, -30]).offset, -45);
  eq(measureOffset([10, 20, 30, 999]), null, 'moins de 5 notes utilisables');
  eq(measureOffset([]), null);
  eq(measureOffset([340, 340, 340, 340, 340]).offset, LAT_MAX, 'borné');
  eq(LAT_MAX, 250);
});

test('décalage : un réglage par source, 0 par défaut', () => {
  const s = createStore(fakeStorage());
  eq([s.latency('midi'), s.latency('ecran'), s.latency('micro')], [0, 0, 0]);
  s.setLatency('midi', 81.6); s.setLatency('ecran', -900);
  eq([s.latency('midi'), s.latency('ecran'), s.latency('micro')], [82, -250, 0]);
  s.setLatency('midi', 0); eq(s.data.input.latency, { ecran: -250 }, '0 efface');
  s.data.input.latency = { midi: 'abîmé' }; eq(s.latency('midi'), 0);
  s.data.input.latency = null; eq(s.latency('midi'), 0);
});

test('décalage : une sauvegarde sans réglage le reçoit vide', () => {
  const st = fakeStorage();
  st.setItem('octave2', JSON.stringify({ schema: 8, current: null, profiles: {}, input: { source: 'auto' } }));
  eq(createStore(st).data.input.latency, {});
});

test('vue : avec un décalage de 100 ms, une note jouée 100 ms après compte juste', () => {
  E.sound.enabled = false;
  let T = 0; const frames = new Map(); let fid = 0;
  const el = document.createElement('div'); el.style.cssText = 'position:absolute;left:-9999px;width:412px;height:700px'; document.body.appendChild(el);
  const out = {};
  const v = mountPlayView(el, { tl: buildTimeline({ rh: 'C4 D4 E4 F4', tempo: 60 }), mode: 'rythme', doc: new EventTarget(),
    lights: { show() {}, clear() {} }, metronome: { start() {}, stop() {}, beatAt: () => ({ beat: 0, inBar: 1 }) },
    now: () => T, raf: (f) => { frames.set(++fid, f); return fid; }, caf: (id) => frames.delete(id), hidden: () => false,
    src: () => 'midi', latency: (s) => (s === 'midi' ? 100 : 0), onDone: (r) => { out.r = r; } });
  const at = (t) => { T = t; const fs = [...frames.values()]; frames.clear(); fs.forEach((f) => f()); };
  v.start();
  /* t0 = 4000 ms ; chaque note jouée 250 ms après son instant : sans réglage, elle serait « en retard » */
  [0, 1, 2, 3].forEach((k) => { at(4000 + k * 1000 + 100); T = 4000 + k * 1000 + 250; tap([60, 62, 64, 65][k]); });
  at(8500); at(9000);
  ok(out.r, 'essai fini');
  eq(out.r.notes.map((n) => n.grade), ['good', 'good', 'good', 'good']); eq(out.r.notes.map((n) => n.delta), [150, 150, 150, 150]);
  eq(out.r.accuracy, 1);
  v.stop(); el.remove();
});

test('écran décalage : 8 notes, le réglage proposé, gardé puis remis à zéro', () => {
  E.sound.enabled = false;
  const store = createStore(fakeStorage()); store.addProfile('Axel', 'adulte');
  let T = 1000; const starts = [];
  const ctx = { store, kid: () => false, go() {}, now: () => T, input: { source: () => 'midi', label: () => 'Casio' },
    metronome: { start: (at, beat, per, o) => starts.push([at, beat, per, o.count]), stop() {} } };
  const root = document.createElement('div'); document.body.appendChild(root);
  let end = screen.render(root, ctx);
  ok(/Casio/.test(root.textContent), 'la source'); ok(/aucun/i.test(root.querySelector('#lat-now').textContent), 'pas encore de réglage');
  root.querySelector('#lat-start').click();
  eq(starts.length, 1); const [t0, beat, per, count] = starts[0];
  eq([beat, per, count], [750, 4, 1]);
  for (let k = 0; k < 8; k++) { T = t0 + k * beat + 80 + (k % 2 ? 6 : -6); tap(60); }
  const res = root.querySelector('#lat-result').textContent;
  ok(/80 ms/.test(res) && /en retard/.test(res), res);
  eq(store.latency('midi'), 0, 'rien n’est gardé sans le demander');
  root.querySelector('#lat-keep').click();
  eq(store.latency('midi'), 80);
  ok(/80 ms en retard/.test(root.querySelector('#lat-now').textContent), 'le réglage actuel');
  root.querySelector('#lat-reset').click();
  eq(store.latency('midi'), 0);
  end && end(); root.remove();
});

test('écran décalage : au clavier à l’écran, un pavé sert de touche', () => {
  const store = createStore(fakeStorage()); store.addProfile('Léo', 'enfant');
  const root = document.createElement('div'); document.body.appendChild(root);
  const end = screen.render(root, { store, kid: () => true, go() {}, input: { source: () => 'ecran', label: () => 'Clavier à l’écran' },
    metronome: { start() {}, stop() {} } });
  root.querySelector('#lat-start').click();
  ok(root.querySelector('#lat-pad'), 'le pavé');
  end && end(); root.remove();
});
