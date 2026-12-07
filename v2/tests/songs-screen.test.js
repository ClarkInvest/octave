import { test, eq, ok, fakeStorage } from './harness.js';
import * as songs from '../screens/songs.js';
import { allSongs } from '../songs/index.js';
import { createStore } from '../store.js';

function setup(kind = 'adulte', date = new Date(2026, 11, 7), prep = () => {}) {
  const store = createStore(fakeStorage());
  store.addProfile(kind === 'enfant' ? 'Léonard' : 'Axel', kind);
  prep(store);
  const root = document.createElement('div');
  document.body.appendChild(root);
  songs.render(root, { store, kid: () => kind === 'enfant', now: () => date, go() {}, say() {} });
  const card = (id) => root.querySelector('a.song[href="#morceau-' + id + '"]');
  return { root, card, end: () => root.remove() };
}

test('morceaux : en décembre, Noël en tête, tous les morceaux listés', () => {
  const s = setup();
  eq([...s.root.querySelectorAll('h2')].map((x) => x.textContent), ['Noël', 'Tous les morceaux']);
  eq(s.root.querySelectorAll('a.song').length, allSongs().length);
  ok(s.card('sapin'), 'lien vers le morceau'); s.end();
});
test('morceaux : en mars, Noël à la fin', () => {
  const s = setup('adulte', new Date(2027, 2, 1));
  eq([...s.root.querySelectorAll('h2')].map((x) => x.textContent), ['Tous les morceaux', 'Noël']); s.end();
});
test('morceaux : carte commencée, conseil', () => {
  const s = setup('adulte', undefined, (st) => st.setSongProgress('sapin', { stage: 1 }));
  ok(/Étape 2 sur 4/.test(s.card('sapin').textContent), 'étape');
  ok(/Conseillé après le chapitre 2/.test(s.card('doucenuit').textContent), 'conseil');
  ok(!/Étape/.test(s.card('wish').textContent), 'pas commencé = pas d’étape'); s.end();
});
test('morceaux : maîtrisé (adulte, dernière étape, 95 %)', () => {
  const s = setup('adulte', undefined, (st) => { st.setSongProgress('wish', { stage: 4 }); st.recordSong('wish', { stars: 3, best: 0.96 }); });
  ok(/Maîtrisé/.test(s.card('wish').textContent), 'maîtrisé');
  eq(s.card('wish').querySelectorAll('svg.on').length, 3); s.end();
});
test('morceaux : fini sans 95 % = pas maîtrisé, enfant jamais', () => {
  const a = setup('adulte', undefined, (st) => { st.setSongProgress('wish', { stage: 4 }); st.recordSong('wish', { stars: 2, best: 0.9 }); });
  ok(!/Maîtrisé|Étape/.test(a.card('wish').textContent), 'ni maîtrisé ni étape'); a.end();
  const k = setup('enfant', undefined, (st) => { st.setSongProgress('wish', { stage: 2, passes: 2 }); st.recordSong('wish', { stars: 3, best: 0.97 }); });
  ok(!/Maîtrisé|Étape/.test(k.card('wish').textContent), 'enfant : les étoiles suffisent'); k.end();
});
