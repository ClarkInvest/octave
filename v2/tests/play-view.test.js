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
  const out = { done: null, aborted: null, notes: [], cleared: 0, cancelled: 0, metro: 0, stall: null, ends: 0 };
  const lights = { show() {}, clear() { out.cleared++; } };
  const metronome = { start() { out.metro++; }, stop() {}, beatAt: () => ({ beat: 0, inBar: 1 }) };
  const v = mountPlayView(el, {
    tl: buildTimeline({ rh: 'C4 D4 E4:2', tempo: 60 }), mode, factor: 1, lights, metronome, doc,
    now: () => T, raf: (f) => { frames.set(++fid, f); return fid; }, caf: (id) => { out.cancelled++; frames.delete(id); },
    hidden: () => hid, onDone: (r) => { out.done = r; }, onPause: (r) => { out.paused = r; }, onNote: (x) => out.notes.push(x),
    onStall: (i) => { out.stall = i; }, onStallEnd: () => { out.ends++; }, ...extra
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
  ok(r.el.querySelector('.key.soon'), 'un temps avant, la première note clignote');
  ok(!r.el.querySelector('.key.lit'), 'pas encore allumée'); r.end();
});
/* lumières factices : ce qu'on demande d'allumer (now), de faire clignoter (soon), et la phase */
const spy = (log) => ({ show(now, hand, soon = [], blink = true) { log.push({ now: now.slice(), soon: soon.slice(), blink }); }, clear() {} });
const lastLit = (log) => log.at(-1) || { now: [], soon: [] };

test('vue : en rythme, la touche s’allume au moment de la note, pas un temps avant', () => {
  const log = [];
  const r = rig('rythme', { lights: spy(log) }); r.v.start();
  r.at(2500); /* 1,5 temps avant la première note (t0 = 4000) */
  eq(lastLit(log).now, [], 'rien d’allumé'); eq(lastLit(log).soon, [60], 'Do clignote');
  r.at(3800); /* un quart de temps avant */
  eq(lastLit(log).now, [60], 'Do allumé'); eq(lastLit(log).soon, [62], 'Ré clignote');
  r.end();
});
test('vue : en rythme, la touche reste allumée tant que la note dure', () => {
  const log = [];
  const r = rig('rythme', { lights: spy(log) }); r.v.start();
  r.setT(4000); tap(60); r.setT(5000); tap(62);
  r.setT(6000); E.screen.down(64); r.at(7500); /* Mi dure 2 temps : de 6000 à 8000 */
  eq(lastLit(log).now, [64], 'Mi encore allumé');
  E.screen.up(64); r.end();
});
test('vue : en attente, la note clignote en tombant, puis s’allume sur la ligne', () => {
  const log = [];
  const r = rig('attente', { lights: spy(log) }); r.v.start();
  r.at(100);
  eq(lastLit(log).now, [], 'pas encore sur la ligne'); eq(lastLit(log).soon, [60], 'Do clignote');
  r.at(2100); /* la note a atteint la ligne et attend */
  eq(lastLit(log).now, [60], 'Do allumé'); eq(lastLit(log).soon, [62], 'puis Ré clignote');
  r.end();
});
test('vue : le clignotement alterne sur le Casio', () => {
  const log = [];
  const r = rig('attente', { lights: spy(log) }); r.v.start();
  r.at(100); const a = lastLit(log).blink; r.at(400); const b = lastLit(log).blink;
  ok(a !== b, 'allumé puis éteint'); r.end();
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
test('vue : appli en arrière-plan = essai en pause', () => {
  const r = rig('rythme'); r.v.start(); r.at(4500); r.hide();
  eq(r.out.paused, 'hidden'); ok(r.v.paused(), 'en pause'); r.at(9000); eq(r.out.done, null); eq(r.v.running(), false); r.end();
});
test('vue : pause puis reprise, en attente', () => {
  const r = rig('attente'); r.v.start(); r.at(500); tap(60);
  ok(r.v.pause(), 'mise en pause'); ok(r.v.paused() && !r.v.running(), 'figée');
  tap(62); eq(r.out.notes, ['hit'], 'touches ignorées pendant la pause');
  r.v.resume(); ok(r.v.running() && !r.v.paused(), 'reprise'); r.at(600);
  tap(62); tap(64);
  ok(r.out.done, 'essai fini'); eq(r.out.done.accuracy, 1); r.end();
});
test('vue : pas de pause sans essai en cours', () => {
  const r = rig('rythme'); eq(r.v.pause(), false); eq(r.v.paused(), false); r.end();
});
test('vue : en rythme, la reprise repart une mesure avant, sans rejuger les notes jouées', () => {
  const log = [];
  const r = rig('rythme', { lights: spy(log) }); r.v.start();
  r.setT(4000); tap(60); r.at(4600); /* pause au temps 0,6 (premier temps à 4000, 1 s par temps) */
  r.v.pause(); r.at(15000); eq(r.out.done, null, 'le temps ne passe pas pendant la pause');
  r.setT(20000); r.v.resume(); eq(r.out.metro, 2, 'décompte au métronome');
  /* on repart au temps −4 : le temps 0 tombe à 24000 */
  r.at(24100);
  ok(!lastLit(log).now.includes(60), 'le Do déjà joué ne se rallume pas'); eq(lastLit(log).soon, [62], 'Ré clignote');
  r.setT(24000); tap(60);
  r.setT(25000); tap(62); r.setT(26000); E.screen.down(64); r.setT(27900); E.screen.up(64); r.at(28400);
  ok(r.out.done, 'essai fini'); eq(r.out.done.accuracy, 1, 'précision juste');
  eq(r.out.notes, ['hit', 'extra', 'hit', 'hit'], 'le Do rejoué ne compte pas deux fois'); r.end();
});
test('vue : métronome coupé', () => {
  const r = rig('rythme', { metroOn: () => false }); r.v.start(); eq(r.out.metro, 0);
  r.at(4500); r.v.pause(); r.v.resume(); eq(r.out.metro, 0); r.end();
});
/* lumières factices qui retiennent ce qui a été allumé */
const spyLights = (log) => ({ show(notes, hand, soon = []) { log.push([...notes, ...soon]); }, clear() {} });

test('vue : une lumière par mesure (première note seulement)', () => {
  const log = [];
  /* 2 mesures de 2 temps : Do Ré | Mi Fa */
  const r = rig('attente', { tl: buildTimeline({ rh: 'C4 D4 E4 F4', tempo: 60, bar: 2 }), lights: spyLights(log), lightsMode: 'first' });
  r.v.start(); r.at(100);
  tap(60); r.at(200); tap(62); r.at(300); tap(64); r.at(400); tap(65);
  ok(r.out.done, 'essai fini');
  const lit = log.filter((x) => x.length).map((x) => x[0]);
  eq(lit, [60, 64]);
  r.end();
});
test('vue : aucune lumière', () => {
  const log = [];
  const r = rig('attente', { lights: spyLights(log), lightsMode: 'none' });
  r.v.start(); r.at(100); tap(60); r.at(200); tap(62); r.at(300); tap(64);
  ok(r.out.done, 'essai fini'); eq(log.filter((x) => x.length).length, 0);
  ok(!r.el.querySelector('.key.lit'), 'aucune touche allumée à l’écran'); r.end();
});
test('vue : partition seule, sans notes qui tombent', () => {
  const r = rig('rythme', { fall: false });
  ok(!r.el.querySelector('canvas') && !r.el.querySelector('.fall-box'), 'pas de chute');
  ok(r.el.querySelector('.play.no-fall .score-box svg'), 'partition');
  r.v.start(); r.setT(4000); tap(60); r.setT(5000); tap(62); r.setT(6000); E.screen.down(64); r.setT(7900); E.screen.up(64); r.at(8400);
  ok(r.out.done, 'essai fini'); eq(r.out.done.accuracy, 1); r.end();
});

test('vue : partition seule, la mesure suivante est toujours visible', () => {
  /* trois mesures de 4 temps ; au milieu de la mesure 2, la mesure 3 doit déjà se lire */
  const r = rig('rythme', { fall: false, tl: buildTimeline({ rh: 'C4 D4 E4 F4 G4 A4 B4 C5 D5 E5 F5 G5', tempo: 60 }) });
  r.v.start(); r.at(8500);
  ok(r.el.querySelector('.sn[data-gi="8"]'), 'première note de la mesure 3 affichée');
  r.end();
});
test('vue : partition seule, la levée est affichée', () => {
  const r = rig('rythme', { fall: false, tl: buildTimeline({ rh: 'G3 C4 D4 E4 F4', tempo: 60, pickup: 1 }) });
  ok(r.el.querySelector('.sn[data-gi="0"]'), 'la note de la levée'); ok(r.el.querySelector('.sn[data-gi="1"]'), 'la mesure 1');
  /* la fenêtre commence au début du morceau : la levée est à gauche, pas au milieu */
  const x0 = +r.el.querySelector('.sn[data-gi="0"] ellipse').getAttribute('cx');
  ok(x0 < 120, 'levée à gauche de la portée (x = ' + x0 + ')');
  r.end();
});

test('vue : stop éteint tout', () => {
  const r = rig('rythme'); r.v.start(); r.at(4500);
  const before = r.out.cleared; r.v.stop();
  ok(r.out.cleared > before, 'lumières éteintes'); ok(r.out.cancelled >= 1, 'image annulée');
  tap(60); eq(r.out.notes, [], 'plus d’écoute du clavier'); r.el.remove();
});

/* 2.23 : le morceau t'attend */
const T4 = () => buildTimeline({ rh: 'C4 D4 E4 F4', tempo: 60 });
test('vue : deux notes ratées de suite figent l’essai', () => {
  const r = rig('rythme', { tl: T4(), waitOn: () => true });
  r.v.start(); r.at(5400);                       /* Do et Ré ratés */
  eq(r.v.paused(), true); eq(r.v.running(), false);
  eq(r.out.stall.names, ['Mi']); eq(r.out.stall.bar, 1); r.end();
});
test('vue : la bonne note reprend au début de la mesure, les notes jugées restent jugées', () => {
  const r = rig('rythme', { tl: T4(), waitOn: () => true });
  r.v.start(); r.at(5400); tap(64);              /* Mi : reprise */
  eq(r.out.ends, 1); eq(r.v.paused(), false); eq(r.v.running(), true); eq(r.v.beats(), -4); eq(r.out.metro, 2);
  r.setT(11400); tap(64); r.setT(12400); tap(65); r.at(13500);   /* t0 = 9400 */
  eq(r.out.done.notes.map((n) => n.grade), ['miss', 'miss', 'good', 'good']);
  eq(r.out.done.stalls, [{ bar: 1 }]); ok(Math.abs(r.out.done.accuracy - 0.5) < 1e-9); r.end();
});
test('vue : pas de gel sans le réglage', () => {
  const r = rig('rythme', { tl: T4(), waitOn: () => false });
  r.v.start(); r.at(5400); eq(r.v.paused(), false); eq(r.out.stall, null); r.end();
});
test('vue : pas de gel en attente', () => {
  const r = rig('attente', { tl: T4(), waitOn: () => true });
  r.v.start(); r.at(5400); eq(r.v.paused(), false); eq(r.out.stall, null); r.end();
});
test('vue : fin de morceau sans note à venir, l’essai se termine', () => {
  const r = rig('rythme', { tl: buildTimeline({ rh: 'C4 D4', tempo: 60 }), waitOn: () => true });
  r.v.start(); r.at(7400);
  eq(r.out.stall, null); ok(r.out.done, 'essai fini'); eq(r.out.done.stalls, []); r.end();
});
test('vue : « Reprendre » de la feuille Pause ferme le gel sans le relancer', () => {
  const r = rig('rythme', { tl: T4(), waitOn: () => true });
  r.v.start(); r.at(5400); r.v.resume();
  eq(r.out.ends, 1); eq(r.v.paused(), false);
  r.at(5400); eq(r.v.paused(), false, 'les mêmes ratés ne regèlent pas'); r.end();
});
test('vue : pendant le gel, une fausse note ou la moitié d’un accord ne reprend pas', () => {
  const r = rig('rythme', { tl: buildTimeline({ rh: 'C4 D4 E4+G4 F4', tempo: 60 }), waitOn: () => true });
  r.v.start(); r.at(5400);
  eq(r.out.stall.names, ['Mi', 'Sol']);
  tap(60); eq(r.v.paused(), true, 'fausse note'); tap(64); eq(r.v.paused(), true, 'accord incomplet');
  tap(67); eq(r.v.paused(), false, 'accord complet'); r.end();
});
test('vue : arrêter la vue pendant le gel ne rappelle rien', () => {
  const r = rig('rythme', { tl: T4(), waitOn: () => true });
  r.v.start(); r.at(5400); r.v.stop(); tap(64);
  eq(r.out.ends, 0); r.end();
});
test('vue : les touches attendues s’allument pendant le gel', () => {
  const log = [];
  const r = rig('rythme', { tl: T4(), waitOn: () => true, lights: { show(now) { log.push(now.slice()); }, clear() {} } });
  r.v.start(); r.at(5400); eq(log.at(-1), [64]); r.end();
});
test('vue : « Plus lent » pendant le gel relance l’essai plus lentement', () => {
  const r = rig('rythme', { tl: T4(), waitOn: () => true });
  r.v.start(); r.at(5400); eq(r.v.slower(), 0.9);
  eq(r.out.ends, 1); eq(r.v.running(), true); eq(r.v.paused(), false); r.end();
});
