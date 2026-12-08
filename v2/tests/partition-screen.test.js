import { test, eq, ok, fakeStorage } from './harness.js';
import * as partition from '../screens/partition.js';
import * as page from '../screens/song-page.js';
import { createStore } from '../store.js';

const LONG = { id: 'LG', title: 'Longue marche', by: 'Création Octave', tempo: 90, bar: 4, level: 2,
  rh: Array(22).fill('C4 D4 E4 F4').join(' ') };

function setup(prep, vp = { w: 412, h: 915 }) {
  const store = createStore(fakeStorage());
  store.addProfile('Axel', 'adulte');
  prep?.(store);
  let T = 0; const frames = [], calls = [], went = [];
  const metronome = { start: (...a) => calls.push(['start', ...a]), stop: () => calls.push(['stop']) };
  const ctx = { store, kid: () => false, go: (h) => went.push(h), songById: (x) => (x === 'LG' ? LONG : null), viewport: () => vp,
    now: () => T, raf: (f) => { frames.push(f); return frames.length; }, caf() {}, metronome };
  const root = document.createElement('div');
  document.body.appendChild(root);
  const cleanup = partition.render(root, ctx, 'LG');
  const $ = (s) => root.querySelector(s);
  const tick = (ms) => { T += ms; const f = frames.splice(0); f.forEach((x) => x(T)); };
  const key = (k) => document.dispatchEvent(new KeyboardEvent('keydown', { key: k }));
  return { store, root, $, went, calls, tick, key, end: () => { cleanup?.(); root.remove(); document.querySelector('.sheet')?.remove(); } };
}
const pageNo = (s) => s.$('#s-page').textContent;

test('pupitre : pages, comme une partition papier', () => {
  const s = setup();
  eq(s.$('h1, .ph-text b').textContent, 'Longue marche');
  ok(s.$('.score-page.mode-pages'), 'mode Pages par défaut');
  const total = +pageNo(s).match(/sur (\d+)/)[1];
  ok(total >= 2, pageNo(s)); ok(/Page 1 sur/.test(pageNo(s)));
  ok(s.root.querySelectorAll('.sl').length >= 1 && s.root.querySelectorAll('.sl').length < 8, 'une page, pas toute la partition');
  ok(s.$('#s-prev').disabled, 'pas de page avant la première');
  s.$('#s-next').click(); ok(/Page 2 sur/.test(pageNo(s)), 'page suivante');
  s.$('#s-prev').click(); ok(/Page 1 sur/.test(pageNo(s)), 'page précédente');
  s.end();
});
test('pupitre : tourner les pages au clavier (pédale tourne-page) et au bord de la page', () => {
  const s = setup();
  s.key('ArrowRight'); ok(/Page 2/.test(pageNo(s)), 'flèche'); s.key('PageUp'); ok(/Page 1/.test(pageNo(s)), 'page précédente');
  s.key('PageDown'); ok(/Page 2/.test(pageNo(s)), 'page suivante'); s.key('ArrowLeft');
  for (let i = 0; i < 20; i++) s.key(' ');
  const [, n, total] = pageNo(s).match(/Page (\d+) sur (\d+)/); eq(n, total, 'on s’arrête à la dernière'); ok(s.$('#s-next').disabled);
  s.key('Home'); ok(/Page 1/.test(pageNo(s)), 'début');
  const paper = s.$('#paper'), r = paper.getBoundingClientRect();
  paper.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.right - 3, clientY: r.top + 10 }));
  ok(/Page 2/.test(pageNo(s)), 'bord droit = page suivante');
  paper.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + 3, clientY: r.top + 10 }));
  ok(/Page 1/.test(pageNo(s)), 'bord gauche = page précédente');
  s.end();
  s.key('ArrowRight'); /* après la fermeture, plus rien n’écoute */
});
test('pupitre : métronome libre en mode Pages', () => {
  const s = setup((st) => st.setSheetPrefs({ count: 2, volume: 0.4 }));
  s.$('#s-metro').click();
  const st = s.calls.find((c) => c[0] === 'start');
  ok(st, 'démarre'); eq(st[2], 60000 / 90, 'au tempo du morceau'); eq(st[3], 4); eq(st[4].count, 0, 'pas de décompte en lecture libre'); eq(st[4].volume, 0.4);
  eq(s.$('#s-metro').getAttribute('aria-pressed'), 'true');
  s.$('#s-metro').click(); eq(s.calls.at(-1), ['stop']); s.end();
});
test('pupitre : défilement, lecture, curseur et pause', () => {
  const s = setup((st) => st.setSheetPrefs({ mode: 'scroll', count: 1 }));
  ok(s.$('.score-page.mode-scroll'), 'mode Défilement'); eq(s.root.querySelectorAll('.sl').length, 8, 'toute la partition, 3 mesures par ligne sur le téléphone');
  const last = s.root.querySelectorAll('.sl')[7], first = s.root.querySelectorAll('.sl')[0];
  ok(parseFloat(last.style.width) < 50, '2.20.1 : la dernière ligne (1 mesure sur 3) est plus courte : ' + last.style.width);
  ok(!first.style.width || first.style.width === '100%', 'les autres prennent toute la largeur');
  s.$('#s-play').click();
  const st = s.calls.find((c) => c[0] === 'start'); ok(st, 'métronome'); eq(st[4].count, 1); eq(st[4].accent, true);
  eq(s.$('#s-play').getAttribute('aria-label'), 'Pause');
  const beat = 60000 / 90;
  s.tick(4 * beat + 13 * beat); /* décompte d’une mesure, puis 13 temps : mesure 4, ligne 2 */
  ok(s.root.querySelector('.sl[data-line="1"] .s-cursor:not([hidden])'), 'le curseur est sur la 2e ligne');
  s.$('#s-play').click(); eq(s.calls.at(-1), ['stop'], 'pause'); eq(s.$('#s-play').getAttribute('aria-label'), 'Lecture');
  s.$('#s-restart').click(); ok(s.root.querySelector('.sl[data-line="0"] .s-cursor:not([hidden])'), 'recommencer = début'); s.end();
});
test('pupitre : la fin du morceau arrête la lecture', () => {
  const s = setup((st) => st.setSheetPrefs({ mode: 'scroll', metro: false, count: 0 }));
  s.$('#s-play').click(); eq(s.calls.length, 0, 'métronome éteint');
  s.tick(92 * 60000 / 90); /* 22 mesures = 88 temps */
  eq(s.$('#s-play').getAttribute('aria-label'), 'Lecture', 'fini'); s.end();
});
test('pupitre : réglages gardés (mode, tempo, décompte, accent, volume, noms, version)', () => {
  const s = setup();
  s.$('#s-set').click();
  const sh = () => document.querySelector('.sheet.score-set');
  ok(sh(), 'la feuille'); ok(/90 BPM/.test(sh().textContent), 'tempo du morceau');
  sh().querySelector('#ss-faster').click(); ok(/91 BPM/.test(sh().textContent)); eq(s.store.sheetPrefs().bpm.LG, 91, 'tempo du morceau gardé');
  sh().querySelector('[data-count="2"]').click(); eq(s.store.sheetPrefs().count, 2);
  sh().querySelector('[data-accent="0"]').click(); eq(s.store.sheetPrefs().accent, false);
  sh().querySelector('[data-names="0"]').click(); eq(s.store.sheetPrefs().names, false);
  sh().querySelector('[data-zoom="1.25"]').click(); eq(s.store.sheetPrefs().zoom, 1.25, 'taille');
  sh().querySelector('[data-lvl="2"]').click(); eq(s.store.sheetPrefs().lvl, 2, 'Très facile');
  const vol = sh().querySelector('#ss-volume'); vol.value = '30'; vol.dispatchEvent(new Event('input', { bubbles: true })); eq(s.store.sheetPrefs().volume, 0.3);
  sh().querySelector('#ss-reset').click(); eq(s.store.sheetPrefs().bpm.LG, undefined, 'retour au tempo du morceau');
  sh().querySelector('[data-mode="scroll"]').click(); eq(s.store.sheetPrefs().mode, 'scroll');
  ok(s.$('.score-page.mode-scroll') && s.$('#s-play'), 'l’écran suit');
  s.end();
});
test('pupitre : fermer revient à la page du morceau ; morceau inconnu = Mes morceaux', () => {
  const s = setup(); s.$('#close').click(); eq(s.went, ['#morceau-LG']); s.end();
  const went = []; const r = document.createElement('div');
  partition.render(r, { store: createStore(fakeStorage()), kid: () => false, go: (h) => went.push(h), songById: () => null }, 'zz');
  eq(went, ['#morceaux']);
});
test('page du morceau : « Partition » pour l’adulte, pas pour l’enfant', () => {
  const mk = (kind) => {
    const store = createStore(fakeStorage()); store.addProfile('P', kind);
    const went = [], root = document.createElement('div');
    page.render(root, { store, kid: () => kind === 'enfant', go: (h) => went.push(h), songById: () => LONG }, 'LG');
    return { root, went };
  };
  const a = mk('adulte'); ok(a.root.querySelector('#score'), 'bouton'); a.root.querySelector('#score').click(); eq(a.went, ['#partition-LG']);
  ok(!mk('enfant').root.querySelector('#score'), 'pas pour l’enfant');
});
