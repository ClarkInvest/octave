import { test, eq, ok, fakeStorage } from './harness.js';
import * as songs from '../screens/songs.js';
import { createStore } from '../store.js';
import { createLibrary } from '../songs/library.js';
import { checkSong } from '../songs/catalog.js';

const NOEL = (id, title, level, bar = 4) => checkSong({ id, title, by: 'Traditionnel', author: 'Traditionnel', genre: 'Noël', season: 'noel', level, bar, tempo: 90,
  rh: 'C4 D4 E4 F4 G4:4', source: 'Mélodie traditionnelle', licence: 'Domaine public' }).song;
const FILE = { id: 'ilestne', title: 'Il est né le divin enfant', by: 'Traditionnel', author: 'Traditionnel', genre: 'Noël', season: 'noel', level: 2, tempo: 100,
  rh: 'C4 D4 E4 F4 G4:4', source: 'Mélodie traditionnelle', licence: 'Domaine public' };

function setup(kind = 'adulte', date = new Date(2026, 11, 7), prep = () => {}, fetchFn = null) {
  const store = createStore(fakeStorage());
  store.addProfile(kind === 'enfant' ? 'Léonard' : 'Axel', kind);
  const library = createLibrary(fakeStorage());
  [NOEL('sapin', 'Mon beau sapin', 2), NOEL('doucenuit', 'Douce nuit', 3), NOEL('wish', 'We Wish You', 2)].forEach((s) => library.put(s));
  prep(store);
  const root = document.createElement('div');
  document.body.appendChild(root);
  const refreshed = [];
  const ctx = { store, library, fetch: fetchFn, kid: () => kind === 'enfant', now: () => date, go() {}, say() {}, refresh: () => refreshed.push(1) };
  songs.render(root, ctx);
  const card = (id) => root.querySelector('a.song[href="#morceau-' + id + '"]');
  return { root, card, store, library, refreshed, end: () => root.remove() };
}

test('mes morceaux : titre, bouton Catalogue, Noël en tête en décembre', () => {
  const s = setup();
  eq(s.root.querySelector('h1').textContent, 'Mes morceaux');
  eq(s.root.querySelector('a#catalog').getAttribute('href'), '#catalogue');
  eq([...s.root.querySelectorAll('h2')].map((x) => x.textContent), ['Noël', 'Tous les morceaux']);
  eq(s.root.querySelectorAll('a.song').length, 15, 'les 12 de l’appli et les 3 chants rangés');
  ok(s.card('sapin'), 'lien vers le morceau'); s.end();
});
test('mes morceaux : en mars, Noël à la fin', () => {
  const s = setup('adulte', new Date(2027, 2, 1));
  eq([...s.root.querySelectorAll('h2')].map((x) => x.textContent), ['Tous les morceaux', 'Noël']); s.end();
});
test('mes morceaux : seulement la liste du profil', () => {
  const s = setup('adulte', undefined, (st) => { st.removeMine('lune'); st.removeMine('sapin'); });
  ok(!s.card('lune') && !s.card('sapin'), 'retirés'); ok(s.card('wish'), 'gardé'); s.end();
});
test('mes morceaux : carte commencée, conseil', () => {
  const s = setup('adulte', undefined, (st) => st.setSongProgress('sapin', { stage: 1 }));
  ok(/Étape 2 sur 4/.test(s.card('sapin').textContent), 'étape');
  ok(/Conseillé après le chapitre 2/.test(s.card('doucenuit').textContent), 'conseil');
  ok(!/Étape/.test(s.card('wish').textContent), 'pas commencé = pas d’étape'); s.end();
});
test('mes morceaux : maîtrisé (adulte, dernière étape, 95 %)', () => {
  const s = setup('adulte', undefined, (st) => { st.setSongProgress('wish', { stage: 4 }); st.recordSong('wish', { stars: 3, best: 0.96 }); });
  ok(/Maîtrisé/.test(s.card('wish').textContent), 'maîtrisé');
  eq(s.card('wish').querySelectorAll('svg.on').length, 3); s.end();
});
test('mes morceaux : fini sans 95 % = pas maîtrisé, enfant jamais', () => {
  const a = setup('adulte', undefined, (st) => { st.setSongProgress('wish', { stage: 4 }); st.recordSong('wish', { stars: 2, best: 0.9 }); });
  ok(!/Maîtrisé|Étape/.test(a.card('wish').textContent), 'ni maîtrisé ni étape'); a.end();
  const k = setup('enfant', undefined, (st) => { st.setSongProgress('wish', { stage: 2, passes: 2 }); st.recordSong('wish', { stars: 3, best: 0.97 }); });
  ok(!/Maîtrisé|Étape/.test(k.card('wish').textContent), 'enfant : les étoiles suffisent'); k.end();
});
test('mes morceaux : morceaux à télécharger, puis rangés', async () => {
  const f = async (url) => ({ ok: true, json: async () => (url.endsWith('index.json')
    ? { version: 1, songs: [{ id: 'ilestne', title: FILE.title, by: 'Traditionnel', author: 'Traditionnel', genre: 'Noël', level: 2, hands: 1, file: 'ilestne.json', source: FILE.source, licence: FILE.licence }] }
    : url.endsWith('ilestne.json') ? FILE : null) });
  const s = setup('adulte', undefined, () => {}, f);
  ok(/3 morceaux à télécharger/.test(s.root.querySelector('.s-missing').textContent), 'ilestne, anges, doucenuit2');
  s.root.querySelector('#fetch-missing').click();
  for (let i = 0; i < 20 && !s.refreshed.length; i++) await new Promise((r) => setTimeout(r, 5));
  ok(s.library.has('ilestne'), 'rangé'); eq(s.refreshed.length, 1, 'la liste se rafraîchit'); s.end();
});
test('mes morceaux : hors ligne, le message le dit', async () => {
  const s = setup('adulte', undefined, () => {}, async () => { throw new TypeError('offline'); });
  s.root.querySelector('#fetch-missing').click();
  const msg = () => s.root.querySelector('.s-missing').textContent;
  for (let i = 0; i < 20 && !/réseau/.test(msg()); i++) await new Promise((r) => setTimeout(r, 5));
  ok(/Pas de réseau/.test(msg()), msg()); eq(s.refreshed.length, 0); s.end();
});
test('mes morceaux : tout est rangé = pas de bandeau ; liste vide = lien vers le catalogue', () => {
  const s = setup('adulte', undefined, (st) => ['ilestne', 'anges', 'doucenuit2'].forEach((x) => st.removeMine(x)));
  eq(s.root.querySelector('.s-missing'), null); s.end();
  const e = setup('adulte', undefined, (st) => st.mine().forEach((x) => st.removeMine(x)));
  ok(/Ta liste est vide/.test(e.root.textContent), 'message'); eq(e.root.querySelectorAll('a.song').length, 0);
  ok(e.root.querySelector('a[href="#catalogue"]'), 'lien'); e.end();
});
