/* 2.21 : la boutique (articles à vendre, couleurs de l'appli) et les pièces du dojo. */
import { test, eq, ok, fakeStorage } from './harness.js';
import { createStore } from '../store.js';
import { PRICE, CHARACTERS } from '../rewards/collection.js';
import { ACCENTS, shelf, priceOf, dojoCoins, dojoReward } from '../rewards/shop.js';
import * as dojo from '../screens/dojo.js';
import { checkEarned } from '../rewards/earn.js';

const kidStore = () => { const st = createStore(fakeStorage()); st.addProfile('Léo', 'enfant'); return st; };
/* luminance relative WCAG et contraste sur le fond de l'appli */
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

test('boutique : ids des couleurs distincts des personnages', () => {
  eq(ACCENTS.map((a) => a.id), ['magenta', 'lave', 'glacier', 'jungle', 'or']);
  eq([ACCENTS[0].uv, ACCENTS[0].ice, ACCENTS[0].price], ['#FF3DCB', '#3DF2FF', 0]);
  ok(ACCENTS.slice(1).every((a) => a.price === 40 && a.name), 'quatre couleurs à 40');
  const ids = new Set(CHARACTERS.map((c) => c.id));
  ok(ACCENTS.every((a) => !ids.has(a.id)), 'pas de collision avec un personnage');
  eq(new Set(ACCENTS.map((a) => a.uv)).size, ACCENTS.length, 'couleurs distinctes');
});

test('boutique : couleurs lisibles', () => {
  for (const a of ACCENTS) {
    ok(contrast(a.uv, '#05040A') >= 4.5, a.id + ' uv ' + contrast(a.uv, '#05040A').toFixed(2));
    ok(contrast(a.ice, '#05040A') >= 4.5, a.id + ' ice');
  }
});

test('boutique : shelf', () => {
  const st = kidStore(), s = shelf(st);
  ok(s.characters.length > 0 && s.accents.length === 4, 'rien de gratuit côté couleurs');
  ok(s.characters.every((x) => x.kind === 'perso' && (x.price === PRICE.commune || x.price === PRICE.rare)), 'communes et rares');
  ok(s.characters.every((x) => { const c = CHARACTERS.find((k) => k.id === x.id); return c.rarity !== 'legendaire' && !c.get.soon && c.get.buy; }), 'ni légendaire ni « soon »');
  ok(s.accents.every((x) => x.kind === 'couleur' && x.price === 40 && x.owned === false));
  eq(s.characters.map((x) => x.id), CHARACTERS.filter((c) => c.get.buy).map((c) => c.id), 'ordre de CHARACTERS');
  const id = s.characters[0].id;
  eq(s.characters[0].owned, false);
  st.grant(id); st.grant('lave');
  eq([shelf(st).characters[0].owned, shelf(st).accents[0].owned, shelf(st).accents[1].owned], [true, true, false]);
  eq([priceOf(id), priceOf('lave'), priceOf('boule'), priceOf('inconnu'), priceOf('magenta')], [priceOf(id), 40, null, null, null]);
});

test('boutique : dojoCoins (Combat)', () => {
  const R = 'rythme';
  eq([dojoCoins(0, false, R), dojoCoins(4300, false, R), dojoCoins(25000, false, R), dojoCoins(25000, true, R), dojoCoins(0, true, R)], [0, 4, 10, 15, 5]);
  eq([dojoCoins(999, false, R), dojoCoins(1000, false, R)], [0, 1], 'une pièce par tranche entière de 1000');
});

test('boutique : dojoCoins (Entraînement) = 3 pièces au plus, jamais la prime', () => {
  const A = 'attente';
  eq([dojoCoins(0, true, A), dojoCoins(999, false, A), dojoCoins(2500, false, A), dojoCoins(25000, false, A), dojoCoins(25000, true, A)], [0, 0, 2, 3, 3]);
});

test('économie : une semaine', () => {
  const total = 3 * 2 * 5 + 5 + dojoCoins(4000, true, 'rythme') + 2 * dojoCoins(4000, false, 'rythme');
  eq(total, 52);
  ok(total >= PRICE.commune, 'de quoi acheter une commune');
  ok(total < shelf(kidStore()).characters.reduce((n, x) => n + x.price, 0), 'sans tout vider la boutique');
});

test('dojo : prime une seule fois (dojoReward, Combat)', () => {
  const st = kidStore(), won = { points: 4000, combo: 5, won: true }, lost = { points: 2000, combo: 2, won: false }, R = 'rythme';
  eq(dojoReward(st, 'a', lost, true, R), 2);
  eq(dojoReward(st, 'a', won, true, R), 4 + 5, 'première victoire');
  st.recordDojo('a', { ...won, mode: R });
  eq(dojoReward(st, 'a', won, true, R), 4, 'sans la prime');
  eq(dojoReward(st, 'b', won, true, R), 9, 'autre morceau');
  eq(dojoReward(st, 'a', won, false, R), 0, 'adulte : rien');
  eq(st.current().coins, 2 + 9 + 4 + 9);
});

test('dojo : l’Entraînement gagné ne rapporte ni prime ni Alpha, et ne « grille » pas la prime du Combat', () => {
  const st = kidStore(), won = { points: 25000, combo: 60, won: true };
  eq(dojoReward(st, 'a', won, true, 'attente'), 3, 'Entraînement : 3 pièces au plus');
  st.recordDojo('a', { ...won, mode: 'attente' });
  eq(dojoReward(st, 'a', won, true, 'attente'), 3, 'toujours 3, jamais la prime');
  eq(checkEarned(st), [], 'ni Alpha ni Lumen');
  /* le premier Combat gagné touche encore la prime, puis une seule fois */
  eq(dojoReward(st, 'a', { points: 4000, combo: 5, won: true }, true, 'rythme'), 4 + 5, 'prime du Combat');
  st.recordDojo('a', { points: 4000, combo: 5, won: true, mode: 'rythme' });
  eq(dojoReward(st, 'a', { points: 4000, combo: 5, won: true }, true, 'rythme'), 4, 'plus de prime');
  eq(checkEarned(st), ['alpha'], 'Alpha seulement après le Combat');
  eq(dojoReward(st, 'a', { points: 4000, combo: 5, won: true }, false, 'rythme'), 0, 'adulte : rien');
});

test('dojo : l’écran verse la prime une seule fois et l’affiche', () => {
  const store = kidStore();
  const SONG = { id: 'ferme', title: 'Ferme', by: 'T', tempo: 100, rh: 'G4 G4 G4 D4 G4 G4 G4 D4 G4 G4 G4 D4', lh: 'G2:4 G2:4 G2:4', cues: [] };
  const log = [];
  const view = (el, opts) => {
    const canvas = document.createElement('canvas'); canvas.style.cssText = 'width:300px;height:400px'; el.appendChild(canvas);
    const fall = opts.makeFall(canvas, { lane: () => ({ left: 0, width: 10 }), bar: opts.tl.bar, names: true, mode: opts.mode });
    const v = { opts, fall, start() {}, stop() {}, pause: () => true, resume() {}, running: () => true }; log.push(v); return v;
  };
  const ctx = { store, kid: () => true, go() {}, say() {}, songById: () => SONG, input: { source: () => 'ecran' }, playView: view, later: (fn) => { fn(); return 0; }, engine: { sound: { enabled: false } } };
  const root = document.createElement('div'); document.body.appendChild(root);
  const end = dojo.render(root, ctx, 'ferme');
  /* une partie : toutes les cibles touchées (victoire) ou aucune (défaite) */
  const play = (hit) => {
    root.querySelector('#dj-go').click(); const v = log[log.length - 1];
    const notes = v.opts.tl.notes, st = notes.map(() => ({ hit: false }));
    if (hit) notes.forEach((n, i) => { st[i] = { hit: true, grade: 'good' }; v.fall.draw(n.t + 0.1, notes, st); });
    v.opts.onDone({});
  };
  play(false); eq(store.current().coins || 0, 0); ok(!root.querySelector('.dj-coins'), 'défaite : rien');
  root.querySelector('#dj-setup').click();
  play(true); const first = store.current().coins; ok(first >= 5, 'première victoire : prime (' + first + ')');
  ok(/pièces?/.test(root.querySelector('.dj-coins').textContent), 'ligne affichée');
  eq(root.querySelector('.dj-coins').textContent, '+' + first + ' pièces');
  root.querySelector('#dj-setup').click();
  play(true); const second = store.current().coins - first; ok(second >= 1 && second < 5, 'sans la prime (' + second + ')');
  eq(root.querySelector('.dj-coins').textContent, '+' + second + (second === 1 ? ' pièce' : ' pièces'));
  end(); root.remove();
});

test('dojo : l’écran en Entraînement — 3 pièces au plus, pas de prime, rien dans wonCombat', () => {
  const store = kidStore(); store.setDojoPrefs({ mode: 'attente' });
  const SONG = { id: 'ferme', title: 'Ferme', by: 'T', tempo: 100, rh: 'G4 G4 G4 D4 G4 G4 G4 D4 G4 G4 G4 D4', lh: 'G2:4 G2:4 G2:4', cues: [] };
  const log = [];
  const view = (el, opts) => {
    const canvas = document.createElement('canvas'); canvas.style.cssText = 'width:300px;height:400px'; el.appendChild(canvas);
    const fall = opts.makeFall(canvas, { lane: () => ({ left: 0, width: 10 }), bar: opts.tl.bar, names: true, mode: opts.mode });
    const v = { opts, fall, start() {}, stop() {}, pause: () => true, resume() {}, running: () => true }; log.push(v); return v;
  };
  const ctx = { store, kid: () => true, go() {}, say() {}, songById: () => SONG, input: { source: () => 'ecran' }, playView: view, later: (fn) => { fn(); return 0; }, engine: { sound: { enabled: false } } };
  const root = document.createElement('div'); document.body.appendChild(root);
  const end = dojo.render(root, ctx, 'ferme');
  root.querySelector('#dj-go').click(); const v = log[log.length - 1];
  const notes = v.opts.tl.notes, st = notes.map(() => ({ hit: false }));
  notes.forEach((n, i) => { st[i] = { hit: true, grade: 'good' }; v.fall.draw(n.t + 0.1, notes, st); });
  v.opts.onDone({});
  const coins = store.current().coins || 0;
  ok(coins <= 3, 'Entraînement : ' + coins + ' pièces, 3 au plus');
  const raw = store.current().dojo.best.ferme;
  eq([raw.won, raw.wonCombat || false, raw.comboCombat || 0], [true, false, 0], 'victoire notée, mais pas pour le Combat');
  eq(checkEarned(store), [], 'rien de légendaire');
  end(); root.remove();
});

test('boutique : CSS data-accent', async () => {
  const css = await fetch(new URL('../theme.css', import.meta.url)).then((r) => r.text());
  const frame = document.createElement('iframe');
  frame.style.cssText = 'position:absolute;left:-9999px;width:300px;height:200px';
  document.body.appendChild(frame);
  const d = frame.contentDocument, w = frame.contentWindow;
  d.open(); d.write('<style>' + css + '</style><body><p>x</p></body>'); d.close();
  const uv = () => w.getComputedStyle(d.body).getPropertyValue('--uv').trim().toUpperCase();
  const html = d.documentElement;
  eq(uv(), '#7B5CFF');
  html.setAttribute('data-accent', 'lave'); eq(uv(), '#7B5CFF', 'sans mode enfant, la couleur est ignorée');
  html.setAttribute('data-kind', 'enfant'); eq(uv(), ACCENTS.find((a) => a.id === 'lave').uv.toUpperCase());
  for (const a of ACCENTS) {
    html.setAttribute('data-accent', a.id);
    eq([uv(), w.getComputedStyle(d.body).getPropertyValue('--ice').trim().toUpperCase()], [a.uv.toUpperCase(), a.ice.toUpperCase()], a.id);
  }
  frame.remove();
});
