import { test, eq, ok, fakeStorage } from './harness.js';
import * as cat from '../screens/catalogue.js';
import { createStore } from '../store.js';
import { createLibrary } from '../songs/library.js';

const ENTRY = { id: 'gnoss', title: 'Gnossienne', by: 'Erik Satie (1890)', author: 'Satie', genre: 'Classique', level: 3, hands: 1,
  file: 'gnoss.json', source: 'Mutopia', licence: 'Domaine public', arrangement: 'Octave' };
const SONG = { ...ENTRY, tempo: 60, rh: 'A4 B4 C5 B4:4' };
delete SONG.file; delete SONG.hands;

const net = ({ index = true, file = true } = {}) => async (url) => {
  if (url.endsWith('index.json')) { if (!index) throw new TypeError('offline'); return { ok: true, json: async () => ({ version: 1, songs: [ENTRY] }) }; }
  if (!file) throw new TypeError('offline');
  return { ok: true, json: async () => ({ ...SONG }) };
};
const wait = async (cond) => { for (let i = 0; i < 40 && !cond(); i++) await new Promise((r) => setTimeout(r, 5)); };

function setup(kind = 'adulte', fetchFn = net(), prep = () => {}) {
  const store = createStore(fakeStorage());
  store.addProfile(kind === 'enfant' ? 'Léonard' : 'Axel', kind);
  prep(store);
  const library = createLibrary(fakeStorage());
  const root = document.createElement('div');
  document.body.appendChild(root);
  const cleanup = cat.render(root, { store, library, fetch: fetchFn, kid: () => kind === 'enfant', go() {}, say() {} });
  const card = (id) => root.querySelector('.cat-card[data-id="' + id + '"]');
  const ids = () => [...root.querySelectorAll('.cat-card')].map((c) => c.dataset.id);
  const pick = (f, v) => root.querySelector('.chips[data-f="' + f + '"] button[data-v="' + v + '"]').click();
  return { store, library, root, card, ids, pick, end: () => { cleanup?.(); root.remove(); } };
}

test('catalogue (écran) : les morceaux de l’appli tout de suite, ceux en ligne ensuite', async () => {
  const s = setup();
  eq(s.root.querySelector('h1').textContent, 'Catalogue');
  eq(s.root.querySelector('#back').getAttribute('href'), '#morceaux');
  ok(s.card('lune'), 'morceau de l’appli');
  await wait(() => s.card('gnoss'));
  ok(s.card('gnoss'), 'morceau en ligne');
  const t = s.card('gnoss').textContent;
  ok(/Gnossienne/.test(t) && /Erik Satie/.test(t) && /Classique/.test(t) && /Avancé/.test(t) && /Domaine public/.test(t), t);
  eq(s.root.querySelectorAll('.chips').length, 3, 'genre, difficulté, auteur'); s.end();
});
test('catalogue (écran) : filtres', async () => {
  const s = setup();
  await wait(() => s.card('gnoss'));
  s.pick('genre', 'Classique');
  eq(s.ids().sort(), ['elise', 'gnoss', 'joie', 'joie2']);
  eq(s.root.querySelector('.chips[data-f="genre"] button[aria-pressed="true"]').dataset.v, 'Classique');
  s.pick('level', '3');
  eq(s.ids().sort(), ['elise', 'gnoss', 'joie2']);
  s.pick('author', 'Satie'); eq(s.ids(), ['gnoss']);
  s.pick('genre', ''); s.pick('level', ''); s.pick('author', '');
  ok(s.ids().length >= 13, 'Tous'); s.end();
});
test('catalogue (écran) : enfant, le filtre Genre seulement', () => {
  const s = setup('enfant');
  eq([...s.root.querySelectorAll('.chips')].map((c) => c.dataset.f), ['genre']);
  ok(s.root.querySelector('.catalogue.kid'), 'cartes plus grandes'); s.end();
});
test('catalogue (écran) : ajouter un morceau de l’appli', () => {
  const s = setup('adulte', net(), (st) => st.removeMine('lune'));
  ok(s.card('elise').querySelector('a.in-mine[href="#morceau-elise"]'), 'déjà dans la liste');
  s.card('lune').querySelector('button.add').click();
  ok(s.store.mine().includes('lune'), 'ajouté');
  ok(s.card('lune').querySelector('a.in-mine'), 'Dans mes morceaux'); s.end();
});
test('catalogue (écran) : ajouter un morceau en ligne le télécharge', async () => {
  const s = setup();
  await wait(() => s.card('gnoss'));
  s.card('gnoss').querySelector('button.add').click();
  await wait(() => s.card('gnoss').querySelector('a.in-mine'));
  ok(s.library.has('gnoss'), 'rangé dans le téléphone');
  eq(s.store.mine().at(-1), 'gnoss'); s.end();
});
test('catalogue (écran) : réseau coupé', async () => {
  const s = setup('adulte', net({ index: false }));
  await wait(() => /Connecte-toi/.test(s.root.textContent));
  ok(/Connecte-toi pour voir tout le catalogue/.test(s.root.textContent), 'message');
  ok(s.card('lune'), 'les morceaux de l’appli restent'); s.end();
  const t = setup('adulte', net({ file: false }));
  await wait(() => t.card('gnoss'));
  t.card('gnoss').querySelector('button.add').click();
  await wait(() => /réessaie/.test(t.card('gnoss').textContent));
  ok(/Pas de réseau, réessaie/.test(t.card('gnoss').textContent), 'message sur la carte');
  ok(!t.store.mine().includes('gnoss') && !t.library.has('gnoss'), 'rien ajouté'); t.end();
});
