import { test, eq, ok, fakeStorage } from './harness.js';
import * as home from '../screens/home.js';
import { createStore } from '../store.js';

function show(kind = 'adulte', prep = () => {}) {
  const store = createStore(fakeStorage());
  store.addProfile(kind === 'enfant' ? 'Léonard' : 'Axel', kind);
  prep(store);
  const ctx = { store, kid: () => kind === 'enfant', say() {}, voice: { hush() {} }, refresh() {},
    input: { source: () => 'ecran', label: () => 'Clavier à l’écran' } };
  const root = document.createElement('div');
  sessionStorage.setItem('octave2.greeted', '1');
  const cleanup = home.render(root, ctx);
  const text = root.textContent;
  cleanup?.();
  return { root, text };
}
const pass = (store, ...ids) => ids.forEach((id) => store.recordLesson(id, { stars: 2, best: 0.9 }));

test('accueil : profil neuf → carte de la leçon 1', () => {
  const { root, text } = show();
  ok(/Leçon 1/.test(text) && /Le Do/.test(text), 'leçon 1');
  ok(root.querySelector('a[href="#lecon-L1"]'), 'bouton vers L1');
  ok(/8 minutes/.test(text), 'durée adulte'); ok(/Ensuite : leçon 2, Do, Ré, Mi/.test(text), 'ensuite');
  ok(!/Reprendre/.test(text), 'pas de reprise');
});
test('accueil : L1 et L2 réussies → carte L3, ensuite leçon 4', () => {
  const { root, text } = show('adulte', (s) => pass(s, 'L1', 'L2'));
  ok(root.querySelector('a[href="#lecon-L3"]'), 'L3'); ok(/Fa et Sol/.test(text), 'titre');
  ok(/La position de Do et la blanche/.test(text), 'notion'); ok(/Ensuite : leçon 4, La mesure/.test(text), 'ensuite');
  ok(/2 leçons réussies sur 7/.test(text), 'compte');
  eq(root.querySelectorAll('.mini-kbd .w.on').length, 5);
});
test('accueil : leçon commencée → Reprendre', () => {
  const { text } = show('adulte', (s) => { pass(s, 'L1', 'L2'); s.setProgress('L3', { stage: 1 }); });
  ok(/Reprendre/.test(text), 'reprendre');
});
test('accueil : enfant → pièces et durée enfant', () => {
  const { root, text } = show('enfant', (s) => s.addCoins(7));
  ok(/7/.test(root.querySelector('.coins')?.textContent || ''), 'pièces'); ok(/6 minutes/.test(text), 'durée enfant');
});
test('accueil enfant : Boule et la tournée', () => {
  const { root } = show('enfant');
  ok(root.querySelector('.scene .boule.m-calme'), 'Boule'); ok(root.querySelector('.tour'), 'tournée');
  ok(!root.querySelector('.steps'), 'pas de pastilles');
  eq(root.querySelector('.tour .stop.now')?.dataset.id, 'L1');
});
test('accueil enfant : la scène suit la tournée dans le chapitre (tablette : côte à côte)', () => {
  const { root } = show('enfant');
  ok(root.querySelector('.chapter.kid > .tour + .scene'), 'scène juste après la tournée');
});
test('accueil enfant : Kaze après une leçon réussie', () => {
  ok(!show('enfant').root.querySelector('.kaze'), 'profil neuf : pas de Kaze');
  ok(show('enfant', (s) => pass(s, 'L1')).root.querySelector('.scene .kaze'), 'après L1 réussie');
  ok(!show('enfant', (s) => s.recordLesson('L1', { stars: 1, best: 0.6 })).root.querySelector('.kaze'), '1 étoile ne suffit pas');
});
test('accueil adulte : inchangé', () => {
  const { root } = show('adulte', (s) => pass(s, 'L1'));
  ok(!root.querySelector('.char'), 'pas de personnage'); ok(!root.querySelector('.tour'), 'pas de tournée');
  ok(root.querySelector('.steps'), 'pastilles');
});
test('accueil : tout réussi → chapitre terminé, rejouer le concert', () => {
  const { root, text } = show('adulte', (s) => pass(s, 'L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7'));
  ok(/Chapitre 1 terminé/.test(text), 'terminé'); ok(root.querySelector('a[href="#jeu-L7"]'), 'concert');
});
