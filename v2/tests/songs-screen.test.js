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

const groups = (root) => [...root.querySelectorAll('h2.group')].map((x) => x.querySelector('span').textContent);
test('mes morceaux : titre, bouton Catalogue, par genre avec Noël en tête en décembre', () => {
  const s = setup();
  eq(s.root.querySelector('h1').textContent, 'Mes morceaux');
  eq(s.root.querySelector('a#catalog').getAttribute('href'), '#catalogue');
  eq(groups(s.root), ['Noël', 'Classique', 'Traditionnel', 'Électro', 'Groove pop', 'Exercices']);
  eq([...s.root.querySelectorAll('h2.group small')].map((x) => x.textContent), ['4', '3', '3', '1', '2', '2'], 'nombre par groupe');
  eq(s.root.querySelectorAll('a.song').length, 15, 'les 12 de l’appli et les 3 chants rangés');
  ok(s.card('sapin'), 'lien vers le morceau'); ok(s.card('sapin').querySelector('svg.cov'), 'pochette'); s.end();
});
test('mes morceaux : en mars, Noël à la fin', () => {
  const s = setup('adulte', new Date(2027, 2, 1));
  eq(groups(s.root).at(-1), 'Noël'); s.end();
});
test('mes morceaux : trier, avec libellé, et le choix est gardé', () => {
  const s = setup();
  ok(/Trier/.test(s.root.querySelector('.sortbar').textContent), 'libellé');
  eq([...s.root.querySelectorAll('.sortbar button')].map((b) => b.textContent), ['par genre', 'par difficulté', 'par auteur', 'de A à Z', 'par progression']);
  s.root.querySelector('button[data-sort="level"]').click();
  eq(groups(s.root), ['Débutant', 'Intermédiaire', 'Avancé']);
  eq(s.root.querySelector('button[data-sort="level"]').getAttribute('aria-pressed'), 'true');
  eq(s.store.listPrefs('mine').sort, 'level', 'gardé');
  s.root.querySelector('button[data-sort="az"]').click(); eq(groups(s.root), ['De A à Z']); s.end();
});
test('mes morceaux : par progression', () => {
  const s = setup('adulte', undefined, (st) => { st.setSongProgress('sapin', { stage: 1 }); st.setSongProgress('wish', { stage: 4 }); st.setListPrefs('mine', { sort: 'prog' }); });
  eq(groups(s.root), ['En cours', 'Pas encore commencés', 'Finis']);
  ok(s.root.querySelector('.cards').contains(s.card('sapin')), 'sapin en cours'); s.end();
});
test('mes morceaux : vues cartes et compacte', () => {
  const s = setup();
  ok(s.root.querySelector('.cards') && !s.root.querySelector('.compact'), 'cartes par défaut');
  s.root.querySelector('button[data-view="compact"]').click();
  ok(s.root.querySelector('.compact') && !s.root.querySelector('.cards'), 'compacte');
  eq(s.root.querySelector('button[data-view="compact"]').getAttribute('aria-pressed'), 'true');
  eq(s.store.listPrefs('mine').view, 'compact'); ok(s.card('sapin').querySelector('svg.cov'), 'petite pochette'); s.end();
});
test('mes morceaux : un groupe se replie et se déplie, et le reste', () => {
  const s = setup();
  const head = () => s.root.querySelector('h2.group button'), body = () => s.root.querySelector('h2.group').nextElementSibling;
  eq(head().getAttribute('aria-expanded'), 'true'); ok(!body().hidden, 'ouvert au départ');
  head().click();
  eq(head().getAttribute('aria-expanded'), 'false'); ok(body().hidden, 'replié');
  eq(s.store.listPrefs('mine').closed, ['genre:Noël'], 'gardé');
  s.end();
  const t = setup('adulte', undefined, (st) => st.setListPrefs('mine', { closed: ['genre:Noël'] }));
  ok(t.root.querySelector('h2.group').nextElementSibling.hidden, 'toujours replié');
  t.root.querySelector('h2.group button').click();
  ok(!t.root.querySelector('h2.group').nextElementSibling.hidden, 'déplié'); eq(t.store.listPrefs('mine').closed, []); t.end();
});
test('mes morceaux : enfant, par genre et par progression seulement', () => {
  const s = setup('enfant', undefined, (st) => st.setListPrefs('mine', { sort: 'author' }));
  eq([...s.root.querySelectorAll('.sortbar button')].map((b) => b.dataset.sort), ['genre', 'prog']);
  eq(groups(s.root)[0], 'Noël', 'un tri non permis revient à par genre'); s.end();
});
test('mes morceaux : seulement la liste du profil', () => {
  const s = setup('adulte', undefined, (st) => { st.removeMine('lune'); st.removeMine('sapin'); });
  ok(!s.card('lune') && !s.card('sapin'), 'retirés'); ok(s.card('wish'), 'gardé'); s.end();
});
test('mes morceaux : carte commencée, conseil', () => {
  const s = setup('adulte', undefined, (st) => { st.setSongProgress('sapin', { stage: 1 }); st.setListPrefs('mine', { view: 'compact' }); });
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
test('groupes repliés : vraiment cachés avec les feuilles de style (cartes, liste, rangée)', async () => {
  const frame = document.createElement('iframe');
  frame.style.cssText = 'position:absolute;left:-9999px;width:400px;height:300px';
  document.body.appendChild(frame);
  const d = frame.contentDocument;
  const css = await Promise.all(['styles.css', 'theme.css', 'practice.css', 'dojo.css'].map((f) => fetch(new URL('../' + f, import.meta.url)).then((r) => { if (!r.ok) throw new Error(f + ' introuvable'); return r.text(); })));
  ok(css[1].includes('.cards'), 'theme.css chargé');
  d.open(); d.write('<style>' + css.join('\n') + '</style><div class="songs"><div class="cards" hidden>a</div><div class="compact" hidden>b</div><div class="rail" hidden>c</div></div>'); d.close();
  ['cards', 'compact', 'rail'].forEach((c) => eq(frame.contentWindow.getComputedStyle(d.querySelector('.' + c)).display, 'none', c));
  frame.remove();
});
