import { test, eq, ok, fakeStorage } from './harness.js';
import { layout, perLineFor, beatUnits, lineSvg, lineBox, lineWidth, paginate, linesPerPage, cursorAt } from '../play/sheet.js';
import { buildTimeline } from '../play/timeline.js';
import { createMetronome } from '../play/metronome.js';
import { createStore } from '../store.js';

const SONG = (bars, pickup = 0, lh = false) => ({ id: 'x', title: 'X', tempo: 90, bar: 4, pickup,
  rh: (pickup ? 'G4:' + pickup + ' ' : '') + Array(bars).fill('C4 D4 E4 F4').join(' '), ...(lh ? { lh: Array(bars).fill('C3:4').join(' ') } : {}) });
const near = (a, b) => Math.abs(a - b) < 1e-6;

test('pupitre : mesures par ligne selon la largeur', () => {
  const tl = buildTimeline(SONG(8));
  eq(perLineFor(388, tl), 3, 'téléphone'); eq(perLineFor(776, tl), 4, 'tablette en portrait'); eq(perLineFor(1256, tl), 7, 'en paysage');
  eq(perLineFor(776, tl, 1.25), 3, 'plus grand = moins de mesures'); eq(perLineFor(100, tl), 1, 'au moins une');
  eq(perLineFor(776, tl, 1, false), 5, 'sans les noms, plus de mesures');
  const fast = buildTimeline({ id: 'f', title: 'F', tempo: 90, bar: 3, rh: Array(4).fill('C4:0.25 D4:0.25 E4:0.5 F4:2').join(' ') });
  eq(beatUnits(tl), 26); eq(beatUnits(fast), 104, 'doubles croches : plus de place');
  eq(beatUnits(tl, false), 22); eq(beatUnits(fast, false), 64, 'sans les noms, moins de place');
  ok(perLineFor(388, fast) < perLineFor(388, tl), 'donc moins de mesures par ligne');
});
test('pupitre (2.20.1) : un nom de note tient entre deux notes', () => {
  const elise = buildTimeline(window.Music.song('elise'));
  ok(beatUnits(elise) * 0.5 >= 26, 'croches de Lettre à Élise : ' + beatUnits(elise) * 0.5 + ' unités');
  const l = layout(elise, perLineFor(388, elise));
  const xs = [...lineSvg(elise, l[0]).matchAll(/<text x="([\d.]+)"[^>]*font-weight="600"/g)].map((m) => +m[1]);
  ok(xs.length >= 4, 'des noms'); ok(xs.slice(1).every((x, i) => x - xs[i] >= 24), 'au moins 24 unités entre deux noms : ' + xs.map(Math.round));
});
test('pupitre : lignes, la levée va avec la première', () => {
  const l = layout(buildTimeline(SONG(9)), 4);
  eq(l.map((x) => [x.from, x.to]), [[1, 4], [5, 8], [9, 9]]);
  eq(l.map((x) => [x.s0, x.s1]), [[0, 16], [16, 32], [32, 36]], 'la dernière ligne s’arrête avec le morceau'); eq(l[2].end, 36);
  eq(l.map((x) => x.per), [4, 4, 1], '2.20.1 : pas de mesures vides sur la dernière ligne');
  ok(lineWidth(l[2]) < lineWidth(l[1]) && lineWidth(l[1]) === lineBox(buildTimeline(SONG(9)), 4).w, 'donc plus courte');
  const p = layout(buildTimeline(SONG(4, 1)), 2);
  eq(p.map((x) => [x.from, x.to]), [[0, 1], [2, 3], [4, 4]], 'levée = mesure 0, avec une mesure de moins (retrait)');
  eq([p[0].s0, p[0].s1, p[1].s0, p[1].s1], [0, 5, 5, 13]);
  ok(lineWidth(p[0]) < lineWidth(p[1]), 'la première ligne ne déborde pas');
  eq(layout(buildTimeline(SONG(4, 1)), 1)[0].to, 1, 'une mesure par ligne : la levée reste avec la mesure 1');
  eq(layout(buildTimeline(SONG(2, 1)), 4).map((x) => [x.per, x.s1]), [[2, 9]], 'une seule ligne courte, levée comprise');
});
test('pupitre : le SVG d’une ligne (clé, barres, numéros, une ou deux portées)', () => {
  const tl = buildTimeline(SONG(8)), l = layout(tl, 4);
  const svg = lineSvg(tl, l[1]);
  ok(svg.startsWith('<svg'), 'svg'); ok(/>6</.test(svg) && />8</.test(svg), 'numéros des mesures 6 à 8');
  eq((svg.match(/<line /g) || []).length >= 4, true, 'barres de mesure et de fin');
  ok(/aria-label="Partition, mesures 5 à 8"/.test(svg), 'libellé');
  const b1 = lineBox(tl, 4), b2 = lineBox(buildTimeline(SONG(8, 0, true)), 4);
  ok(b2.h > b1.h && b1.w === b2.w, 'deux portées = plus haut');
  ok(!/>Do</.test(lineSvg(tl, l[0], { names: false })) && />Do</.test(lineSvg(tl, l[0])), 'noms des notes au choix');
});
test('pupitre : pages et lignes par page', () => {
  eq(paginate([0, 1, 2, 3, 4], 2), [[0, 1], [2, 3], [4]]);
  eq(linesPerPage(600, 400, { w: 400, h: 100 }), 5, '600 / (100 + 20)');
  eq(linesPerPage(50, 400, { w: 400, h: 100 }), 1, 'toujours au moins une');
});
test('pupitre : curseur, ligne et position', () => {
  const tl = buildTimeline(SONG(8)), l = layout(tl, 4);
  eq(cursorAt(l, 0).line, 0); eq(cursorAt(l, 17).line, 1); eq(cursorAt(l, -3).line, 0); eq(cursorAt(l, 99).line, 1);
  const a = cursorAt(l, 16).frac, b = cursorAt(l, 24).frac, c = cursorAt(l, 32).frac;
  ok(a > 0.05 && a < 0.2, 'début de ligne, après la clé ' + a); ok(b > a && c > b && c < 1, 'avance');
  ok(near(cursorAt(l, -5).frac, cursorAt(l, 0).frac), 'avant le début = début');
});

function fakeEngine() {
  const made = [];
  const param = (rec) => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime(v) { rec?.push(v); } });
  const ctx = { currentTime: 0, destination: {},
    createOscillator: () => { const o = { frequency: param(), connect() {}, start() {}, stop() {} }; made.push(o); return o; },
    createGain: () => { const peaks = []; made.at(-1).peaks = peaks; return { gain: param(peaks), connect() {} }; } };
  return { made, audio: () => ctx, sound: { enabled: true } };
}
const metro = (fe, T = () => 0) => createMetronome({ engine: fe, now: T, setT: () => 1, clearT() {} });
test('métronome réglable : décompte de 0, 1 ou 2 mesures', () => {
  let fe = fakeEngine(), m = metro(fe); m.start(0, 1000, 4, { count: 0 }); eq(fe.made.length, 1, 'tout de suite le temps 0');
  fe = fakeEngine(); m = metro(fe); m.start(8000, 1000, 4, { count: 2 }); eq(fe.made.length, 1, 'premier clic à 0 ms = 8 temps avant');
  fe = fakeEngine(); m = metro(fe); m.start(8000, 1000, 4, { count: 1 }); eq(fe.made.length, 0, 'une mesure : premier clic à 4000 ms');
  fe = fakeEngine(); m = metro(fe); m.start(4000, 1000, 3); eq(fe.made.length, 0, 'défaut : une mesure (3 temps avant 4000)');
});
test('métronome réglable : accent et volume', () => {
  let fe = fakeEngine(); metro(fe).start(0, 1000, 4, { count: 0, accent: false });
  eq(fe.made[0].frequency.value, 1046, 'sans accent, le 1er temps comme les autres');
  fe = fakeEngine(); metro(fe).start(0, 1000, 4, { count: 0, volume: 0.5 });
  ok(near(fe.made[0].peaks[0], 0.175), 'volume moitié : ' + fe.made[0].peaks[0]);
  fe = fakeEngine(); metro(fe).start(0, 1000, 4, { count: 0, volume: 0 }); eq(fe.made.length, 0, 'muet');
});
test('store : réglages du pupitre, sans migration', () => {
  const s = createStore(fakeStorage());
  s.addProfile('Axel', 'adulte');
  eq(s.sheetPrefs(), { mode: 'pages', lvl: 0, metro: true, count: 1, accent: true, volume: 0.7, names: true, zoom: 1, bpm: {} });
  s.setSheetPrefs({ mode: 'scroll', count: 2, accent: false, volume: 0.3, names: false, lvl: 1, zoom: 1.25, bpm: { neon: 100 } });
  const p = s.sheetPrefs();
  eq([p.mode, p.count, p.accent, p.volume, p.names, p.lvl, p.zoom, p.bpm.neon], ['scroll', 2, false, 0.3, false, 1, 1.25, 100]);
  s.setSheetPrefs({ bpm: { lune: 60 } }); eq(s.sheetPrefs().bpm, { neon: 100, lune: 60 }, 'tempo par morceau');
  s.setSheetPrefs({ bpm: { neon: null } }); eq(s.sheetPrefs().bpm, { lune: 60 }, 'retour au tempo du morceau');
  s.setSheetPrefs({ mode: 'mur', count: 9, volume: 2, lvl: 5, metro: 'oui', zoom: 3, bpm: { lune: 900 } });
  const q = s.sheetPrefs(); eq([q.mode, q.count, q.volume, q.lvl, q.metro, q.zoom, q.bpm.lune], ['scroll', 2, 0.3, 1, true, 1.25, 60], 'hors limites refusé');
});
