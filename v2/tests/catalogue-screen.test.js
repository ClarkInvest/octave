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
  const cleanup = cat.render(root, { store, library, fetch: fetchFn, kid: () => kind === 'enfant', now: () => new Date(2026, 11, 7), go() {}, say() {} });
  const card = (id) => root.querySelector('.cat-card[data-id="' + id + '"]');
  const ids = () => [...root.querySelectorAll('.cat-card')].map((c) => c.dataset.id);
  const sort = (k) => root.querySelector('.sortbar button[data-sort="' + k + '"]').click();
  const search = (q) => { const i = root.querySelector('input.cat-search'); i.value = q; i.dispatchEvent(new Event('input')); };
  const groups = () => [...root.querySelectorAll('h2.group span')].map((x) => x.textContent);
  return { store, library, root, card, ids, sort, search, groups, end: () => { cleanup?.(); root.remove(); } };
}

test('catalogue (écran) : les morceaux de l’appli tout de suite, ceux en ligne ensuite', async () => {
  const s = setup();
  eq(s.root.querySelector('h1').textContent, 'Catalogue');
  eq(s.root.querySelector('#back').getAttribute('href'), '#morceaux');
  ok(s.card('lune'), 'morceau de l’appli');
  await wait(() => s.card('gnoss'));
  ok(s.card('gnoss'), 'morceau en ligne');
  ok(s.root.querySelector('.rail .cat-card'), 'cartes en rangées par défaut');
  s.root.querySelector('button[data-view="compact"]').click();
  const t = s.card('gnoss').textContent;
  ok(/Gnossienne/.test(t) && /Erik Satie/.test(t) && /Classique/.test(t) && /Avancé/.test(t) && /Domaine public/.test(t), t);
  ok(s.card('gnoss').querySelector('svg.cov'), 'pochette'); eq(s.store.listPrefs('cat').view, 'compact', 'vue gardée'); s.end();
});
test('catalogue (écran) : trier, avec libellé', async () => {
  const s = setup();
  await wait(() => s.card('gnoss'));
  ok(/Trier/.test(s.root.querySelector('.sortbar').textContent), 'libellé');
  eq([...s.root.querySelectorAll('.sortbar button')].map((b) => b.textContent), ['par genre', 'par difficulté', 'par auteur', 'de A à Z']);
  eq(s.groups()[0], 'Noël', 'décembre : Noël en tête');
  s.sort('level'); eq(s.groups().slice(0, 3), ['Débutant', 'Intermédiaire', 'Avancé']);
  s.sort('author'); ok(s.groups().includes('Satie') && s.groups().includes('Beethoven'), 'auteurs');
  eq(s.store.listPrefs('cat').sort, 'author', 'gardé'); s.end();
});
test('catalogue (écran) : rechercher sans accents', async () => {
  const s = setup();
  await wait(() => s.card('gnoss'));
  s.search('satie'); eq(s.ids(), ['gnoss']);
  s.search('lettre a elise'); eq(s.ids(), ['elise']);
  s.search('zzz'); ok(/Aucun morceau/.test(s.root.textContent), 'rien trouvé');
  ok(!s.root.querySelector('.cat-feature'), 'À découvrir caché pendant la recherche');
  s.search(''); ok(s.ids().length >= 13, 'tous'); s.end();
});
test('catalogue (écran) : cacher les morceaux de ma liste', async () => {
  const s = setup();
  await wait(() => s.card('gnoss'));
  const box = s.root.querySelector('input#hide-mine');
  ok(box && !box.checked, 'coche, décochée au départ');
  box.checked = true; box.dispatchEvent(new Event('change'));
  eq(s.ids(), ['gnoss'], 'seulement ce qui n’est pas dans ma liste');
  eq(s.store.listPrefs('cat').hideMine, true, 'gardé');
  s.search('lune'); eq(s.ids(), [], 'aussi pendant la recherche'); s.end();
});
test('catalogue (écran) : groupes repliables, tout s’ouvre pendant une recherche', async () => {
  const s = setup('adulte', net(), (st) => st.setListPrefs('cat', { closed: ['genre:Classique'] }));
  await wait(() => s.card('gnoss'));
  const body = () => s.card('gnoss').parentElement;
  ok(body().hidden, 'Classique replié');
  s.search('satie'); ok(!body().hidden, 'ouvert pendant la recherche');
  s.search(''); ok(body().hidden, 'replié de nouveau'); s.end();
});
test('catalogue (écran) : À découvrir, un morceau pas encore dans la liste', async () => {
  const s = setup();
  await wait(() => s.root.querySelector('.cat-feature'));
  const f = s.root.querySelector('.cat-feature');
  eq(f.dataset.id, 'gnoss', 'le seul hors de la liste'); ok(/À découvrir/.test(f.textContent), 'titre');
  f.querySelector('button.add').click();
  await wait(() => s.library.has('gnoss'));
  ok(s.store.mine().includes('gnoss'), 'ajouté'); s.end();
});
test('catalogue (écran) : enfant, par genre et par difficulté', () => {
  const s = setup('enfant');
  eq([...s.root.querySelectorAll('.sortbar button')].map((b) => b.dataset.sort), ['genre', 'level']);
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
test('catalogue (2.20.1) : la carte montre l’auteur complet, comme Mes morceaux', async () => {
  const s = setup();
  ok(/J\. Pierpont \(1857\)/.test(s.card('jingle').textContent), 'Jingle Bells : ' + s.card('jingle').textContent);
  await wait(() => s.card('gnoss'));
  ok(/Erik Satie \(1890\)/.test(s.card('gnoss').textContent), 'morceau en ligne : by, pas author');
  s.end();
});
