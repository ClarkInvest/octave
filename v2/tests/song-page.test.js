import { test, eq, ok, fakeStorage } from './harness.js';
import * as page from '../screens/song-page.js';
import { learnState } from '../screens/song-page.js';
import { createStore } from '../store.js';

const ST = { id: 'ST', title: 'Petit chant', by: 'Traditionnel', rh: 'C4 D4 E4 F4 G4 F4 E4 D4 C4 D4 E4 F4', tempo: 80, level: 2 };

function setup(kind = 'adulte', prep) {
  const store = createStore(fakeStorage());
  store.addProfile(kind === 'enfant' ? 'Léonard' : 'Axel', kind);
  prep?.(store);
  const went = [];
  const ctx = { store, kid: () => kind === 'enfant', say() {}, voice: { hush() {} }, go: (h) => went.push(h), songById: (x) => (x === 'ST' ? ST : null) };
  const root = document.createElement('div');
  document.body.appendChild(root);
  const cleanup = page.render(root, ctx, 'ST');
  return { store, went, root, click: (x) => root.querySelector('#' + x).click(), end: () => { cleanup?.(); root.remove(); document.querySelector('.sheet')?.remove(); } };
}

test('page du morceau : titre, Apprendre et Jouer', () => {
  const s = setup();
  ok(/Petit chant/.test(s.root.textContent) && /Traditionnel/.test(s.root.textContent), 'titre et auteur');
  ok(/4 étapes/.test(s.root.querySelector('#learn').textContent), 'pas commencé : le nombre d’étapes');
  s.click('learn'); s.click('play');
  eq(s.went, ['#apprendre-ST', '#jouer-ST']); s.end();
});
test('page du morceau : l’état d’Apprendre', () => {
  const a = setup('adulte', (st) => st.setSongProgress('ST', { stage: 2 }));
  ok(/Étape 3 sur 4/.test(a.root.querySelector('#learn').textContent)); a.end();
  const b = setup('adulte', (st) => { st.setSongProgress('ST', { stage: 4 }); st.recordSong('ST', { stars: 3, best: 0.97 }); });
  ok(/Maîtrisé/.test(b.root.querySelector('#learn').textContent)); eq(b.root.querySelectorAll('.page-stars svg.on').length, 3); b.end();
  const c = setup('enfant', (st) => st.setSongProgress('ST', { stage: 2, passes: 2 }));
  ok(/Terminé/.test(c.root.querySelector('#learn').textContent), 'enfant : terminé'); c.end();
});
test('page du morceau : l’état d’Apprendre avec des parties', () => {
  const plan = { count: 4, skip: 1, steps: [{ group: 'p1' }, { group: 'p1' }, { group: 'p2' }, { group: 'p2' }, { group: 'p2' }], whole: [{}, {}, {}, {}] };
  const P = (patch) => ({ stage: 0, passes: 0, stars: 0, best: 0, part: 0, tries: [], ...patch });
  eq(learnState(P({}), 'adulte', plan), '4 parties, puis 3 étapes');
  eq(learnState(P({ part: 2 }), 'adulte', plan), 'Partie 2 sur 4');
  eq(learnState(P({ part: 5, stage: 1 }), 'adulte', plan), 'Étape 1 sur 3');
  eq(learnState(P({ part: 99, stage: 4 }), 'adulte', plan), 'Terminé');
});
test('page du morceau : les records du jeu libre par version', () => {
  const s = setup('adulte', (st) => st.recordSong('ST~f2', { stars: 3, best: 0.96 }));
  ok(/Très facile : 96 %/.test(s.root.querySelector('.free-records').textContent));
  s.end();
  const t = setup();
  ok(!t.root.querySelector('.free-records'), 'rien tant qu’on n’a pas joué'); t.end();
});
test('page du morceau : Travailler et la croix', () => {
  const s = setup();
  s.click('tools'); ok(/Travailler/.test(document.querySelector('.sheet').textContent), 'la feuille');
  document.querySelector('.sheet').remove();
  s.click('close'); eq(s.went, ['#morceaux']); s.end();
});
test('page du morceau : retirer de mes morceaux, ou l’ajouter', () => {
  const s = setup('adulte', (st) => { st.addMine('ST'); st.setSongProgress('ST', { stage: 2 }); });
  ok(/Retirer de mes morceaux/.test(s.root.querySelector('#remove').textContent));
  s.click('remove');
  ok(!s.store.mine().includes('ST'), 'retiré'); eq(s.store.song('ST').stage, 2, 'progression gardée');
  eq(s.went, ['#morceaux']); s.end();
  const t = setup();
  eq(t.root.querySelector('#remove'), null);
  t.click('add'); ok(t.store.mine().includes('ST'), 'ajouté');
  ok(t.root.querySelector('#remove'), 'le lien devient « Retirer »'); t.end();
});
test('page du morceau : inconnu = retour aux morceaux', () => {
  const store = createStore(fakeStorage()); store.addProfile('Axel', 'adulte');
  const went = [];
  page.render(document.createElement('div'), { store, kid: () => false, go: (h) => went.push(h), songById: () => null }, 'zzz');
  eq(went, ['#morceaux']);
});
