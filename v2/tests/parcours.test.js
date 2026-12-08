import { test, eq, ok, fakeStorage } from './harness.js';
import * as parcours from '../screens/parcours.js';
import * as home from '../screens/home.js';
import { createStore } from '../store.js';

const CH1 = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7'];
const pass = (store, ...ids) => ids.forEach((id) => store.recordLesson(id, { stars: 2, best: 0.9 }));

function show(kind = 'adulte', prep = () => {}, screen = parcours) {
  const store = createStore(fakeStorage());
  store.addProfile(kind === 'enfant' ? 'Léonard' : 'Axel', kind);
  prep(store);
  const went = [];
  const ctx = { store, kid: () => kind === 'enfant', go: (h) => went.push(h), refresh() {}, say() {}, voice: { hush() {} },
    input: { source: () => 'ecran', label: () => 'Clavier à l’écran' } };
  const root = document.createElement('div');
  sessionStorage.setItem('octave2.greeted', '1');
  screen.render(root, ctx);
  return { root, text: root.textContent, went, store };
}
const tap = (el) => el.dispatchEvent(new MouseEvent('click', { bubbles: true }));

test('parcours : profil neuf → chapitre 1 en cours, chapitre 2 à venir', () => {
  const { root, text } = show();
  ok(/Parcours/.test(root.querySelector('h1').textContent), 'titre');
  ok(/0 leçon réussie sur 19/.test(text), 'total');
  eq([...root.querySelectorAll('.pc-ch')].map((s) => s.className.replace('pc-ch ', '')), ['now', 'next', 'next']);
  ok(/Premiers pas/.test(text) && /Lire et compter/.test(text) && /Deux mains/.test(text), 'les trois chapitres');
  const now = root.querySelector('.pc-l.now');
  eq(now.dataset.id, 'L1'); ok(/Commencer/.test(now.querySelector('a[href="#lecon-L1"]').textContent), 'commencer');
  const next = root.querySelector('.pc-l[data-id="L2"]');
  ok(next.classList.contains('next') && !next.querySelector('a, button'), 'à venir : sans bouton');
  ok(/Chapitre 4 en préparation/.test(text), 'la suite');
});
test('parcours : chapitre 1 fini, chapitre 2 commencé', () => {
  const { root } = show('adulte', (s) => pass(s, ...CH1, 'L8'));
  const [c1, c2] = root.querySelectorAll('.pc-ch');
  ok(c1.classList.contains('done') && /Terminé · 14 étoiles sur 21/.test(c1.textContent), 'chapitre 1 terminé');
  ok(c2.classList.contains('now') && /En cours · 1 leçon réussie sur 6/.test(c2.textContent), 'chapitre 2 en cours');
  const l8 = root.querySelector('.pc-l[data-id="L8"]');
  ok(l8.classList.contains('done') && l8.querySelector('[data-redo="L8"]') && l8.querySelector('a[href="#jeu-L8"]'), 'refaire, morceau');
  eq(l8.querySelectorAll('.stars-mini svg.on').length, 2);
  eq(root.querySelector('.pc-l.now').dataset.id, 'L9');
});
test('parcours : leçon commencée → Reprendre', () => {
  const { root } = show('adulte', (s) => s.setProgress('L1', { stage: 1 }));
  ok(/Reprendre/.test(root.querySelector('.pc-l.now').textContent), 'reprendre');
});
test('parcours : Refaire remet la leçon au début, garde les étoiles et l’étape', () => {
  const { root, went, store } = show('adulte', (s) => { pass(s, 'L1', 'L2', 'L3'); s.recordLesson('L3', { stars: 3, best: 0.97 }); s.setProgress('L3', { part: 4, stage: 3 }); });
  root.querySelector('[data-redo="L3"]').click();
  const l = store.lesson('L3');
  eq([l.part, l.stage, l.stars], [0, 3, 3]); eq(went, ['#lecon-L3']);
});
test('parcours enfant : ta tournée, les noms enfant, les arrêts qui se touchent', () => {
  const { root, went, store } = show('enfant', (s) => { pass(s, 'L1'); s.setProgress('L1', { part: 9 }); });
  ok(/Ta tournée/.test(root.querySelector('h1').textContent), 'titre'); ok(/Le garage/.test(root.textContent) && /La salle des fêtes/.test(root.textContent), 'noms');
  eq(root.querySelectorAll('.tour').length, 3); ok(/Le festival/.test(root.textContent), 'chapitre 3');
  tap(root.querySelector('.tour .stop[data-id="L3"]')); eq(went, [], 'date à venir : rien');
  tap(root.querySelector('.tour .stop[data-id="L2"]')); eq(went, ['#lecon-L2']);
  tap(root.querySelector('.tour .stop[data-id="L1"]')); eq(went, ['#lecon-L2', '#lecon-L1']); eq(store.lesson('L1').part, 0, 'refaire');
});

test('accueil : lien « Tout le parcours »', () => {
  const { root } = show('adulte', () => {}, home);
  const a = root.querySelector('.chapter a.to-path[href="#parcours"]');
  ok(a && a.classList.contains('btn'), 'un vrai bouton'); ok(/Voir tout le parcours/.test(a.textContent), a?.textContent);
});
test('accueil enfant : toucher une date jouée de la tournée refait la leçon', () => {
  const { root, went, store } = show('enfant', (s) => { pass(s, 'L1'); s.setProgress('L1', { part: 9 }); }, home);
  tap(root.querySelector('.tour .stop[data-id="L1"]'));
  eq(went, ['#lecon-L1']); eq(store.lesson('L1').part, 0);
});
