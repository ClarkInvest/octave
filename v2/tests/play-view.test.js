import { test, eq, ok } from './harness.js';
import { mountPlayView } from '../play/view.js';
import { buildTimeline } from '../play/timeline.js';

const E = window.Engine;
const tap = (m) => { E.screen.down(m); E.screen.up(m); };

/* horloge, images, document et métronome factices : l'essai se joue sans attendre */
function rig(mode, extra = {}) {
  E.sound.enabled = false;
  let T = 0, hid = false;
  const frames = new Map(); let fid = 0;
  const doc = new EventTarget();
  const el = document.createElement('div');
  el.style.cssText = 'position:absolute;left:-9999px;width:412px;height:700px';
  document.body.appendChild(el);
  const out = { done: null, aborted: null, notes: [], cleared: 0, cancelled: 0, metro: 0 };
  const lights = { show() {}, clear() { out.cleared++; } };
  const metronome = { start() { out.metro++; }, stop() {}, beatAt: () => ({ beat: 0, inBar: 1 }) };
  const v = mountPlayView(el, {
    tl: buildTimeline({ rh: 'C4 D4 E4:2', tempo: 60 }), mode, factor: 1, lights, metronome, doc,
    now: () => T, raf: (f) => { frames.set(++fid, f); return fid; }, caf: (id) => { out.cancelled++; frames.delete(id); },
    hidden: () => hid, onDone: (r) => { out.done = r; }, onAbort: (r) => { out.aborted = r; }, onNote: (x) => out.notes.push(x), ...extra
  });
  const at = (t) => { T = t; const fs = [...frames.values()]; frames.clear(); fs.forEach((f) => f()); };
  return { v, el, out, at, doc, setT: (t) => { T = t; }, hide: () => { hid = true; doc.dispatchEvent(new Event('visibilitychange')); },
    end: () => { v.stop(); el.remove(); } };
}

test('vue : essai en rythme parfait', () => {
  const r = rig('rythme'); r.v.start(); eq(r.out.metro, 1);
  r.at(2000); r.setT(4000); tap(60); r.at(4100);
  r.setT(5000); tap(62);
  r.setT(6000); E.screen.down(64); r.at(7000); r.setT(7900); E.screen.up(64);
  eq(r.out.done, null); r.at(8400);
  ok(r.out.done, 'essai fini'); eq(r.out.done.accuracy, 1); eq(r.out.notes, ['hit', 'hit', 'hit']);
  eq(r.v.running(), false); r.end();
});
test('vue : en rythme, une note oubliée', () => {
  const r = rig('rythme'); r.v.start();
  r.setT(4000); tap(60); r.setT(6000); E.screen.down(64); r.setT(8000); E.screen.up(64); r.at(8400);
  eq(r.out.done.notes[1].grade, 'miss'); ok(Math.abs(r.out.done.accuracy - 2 / 3) < 1e-9, 'précision 2/3'); r.end();
});
test('vue : essai en attente', () => {
  const r = rig('attente'); r.v.start(); r.at(500);
  tap(62); tap(60); tap(62); tap(64);
  ok(r.out.done, 'essai fini'); ok(Math.abs(r.out.done.accuracy - 2 / 3) < 1e-9, 'précision 2/3');
  eq(r.out.notes, ['wrong', 'hit', 'hit', 'hit']); r.end();
});
test('vue : la partition et les notes qui tombent sont dessinées', () => {
  const r = rig('rythme', { lights: undefined, lightsOn: () => false }); r.v.start(); r.at(3000);
  ok(r.el.querySelector('.score-box svg'), 'partition'); ok(r.el.querySelector('.score-cursor'), 'curseur');
  eq(r.el.querySelectorAll('.beats i').length, 4); ok(r.el.querySelector('canvas'), 'canvas');
  ok(r.el.querySelector('.key.lit'), 'la première note s’allume un temps avant'); r.end();
});
test('vue : plus lent jusqu’au plancher', () => {
  const r = rig('rythme', { factor: 0.7 });
  eq(r.v.slower(), 0.6); eq(r.v.slower(), 0.5); eq(r.v.slower(), 0.5); eq(r.v.factor(), 0.5);
  r.v.start(); eq(r.v.slower(), 0.5); eq(r.out.metro, 1, 'au plancher, l’essai ne repart pas'); r.end();
});
test('vue : plus lent pendant un essai = nouvel essai', () => {
  const r = rig('rythme'); r.v.start(); r.setT(4000); tap(60);
  r.v.slower(); eq(r.out.metro, 2); eq(r.out.done, null); r.end();
});
test('vue : appli en arrière-plan = essai annulé', () => {
  const r = rig('rythme'); r.v.start(); r.at(4500); r.hide();
  eq(r.out.aborted, 'hidden'); r.at(9000); eq(r.out.done, null); eq(r.v.running(), false); r.end();
});
test('vue : stop éteint tout', () => {
  const r = rig('rythme'); r.v.start(); r.at(4500);
  const before = r.out.cleared; r.v.stop();
  ok(r.out.cleared > before, 'lumières éteintes'); ok(r.out.cancelled >= 1, 'image annulée');
  tap(60); eq(r.out.notes, [], 'plus d’écoute du clavier'); r.el.remove();
});
