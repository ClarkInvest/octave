import { test, eq, ok, fakeStorage } from './harness.js';
import { SORTS, sortsFor, groupList, searchEntries, featured, fold, inSeason } from '../songs/sort.js';
import { createStore } from '../store.js';

const E = (id, title, genre, level, author = 'Traditionnel') => ({ id, title, genre, level, author, by: author });
const LIST = [
  E('lune', 'Au clair de la lune', 'Traditionnel', 1), E('elise', 'Lettre à Élise', 'Classique', 3, 'Beethoven'),
  E('joie', 'Hymne à la joie', 'Classique', 1, 'Beethoven'), E('sapin', 'Mon beau sapin', 'Noël', 2),
  E('neon', 'Néon', 'Électro', 2, 'Création Octave'), E('gamme', 'La gamme', 'Exercices', 1, 'Création Octave')
];
const DEC = new Date(2026, 11, 7), MAR = new Date(2027, 2, 1);
const titles = (g) => g.map((x) => x.title);
const ids = (g, i) => g[i].items.map((x) => x.id);

test('tris : cinq tris écrits, ceux permis selon l’écran et le profil', () => {
  eq(SORTS.map((s) => s[1]), ['par genre', 'par difficulté', 'par auteur', 'de A à Z', 'par progression']);
  eq(sortsFor('mine', false), ['genre', 'level', 'author', 'az', 'prog']);
  eq(sortsFor('mine', true), ['genre', 'prog']);
  eq(sortsFor('cat', false), ['genre', 'level', 'author', 'az']);
  eq(sortsFor('cat', true), ['genre', 'level']);
});
test('tris : par genre, Noël en tête en décembre, à la fin en mars', () => {
  eq(titles(groupList(LIST, 'genre', { date: DEC })), ['Noël', 'Classique', 'Traditionnel', 'Électro', 'Exercices']);
  eq(titles(groupList(LIST, 'genre', { date: MAR })), ['Classique', 'Traditionnel', 'Électro', 'Exercices', 'Noël']);
  eq(ids(groupList(LIST, 'genre', { date: MAR }), 0), ['joie', 'elise'], 'par difficulté dans le groupe');
  ok(inSeason(new Date(2027, 0, 6)) && !inSeason(new Date(2027, 0, 7)) && inSeason(new Date(2026, 10, 1)), 'saison');
});
test('tris : par difficulté, par auteur, de A à Z', () => {
  const lv = groupList(LIST, 'level');
  eq(titles(lv), ['Débutant', 'Intermédiaire', 'Avancé']); eq(ids(lv, 0), ['lune', 'joie', 'gamme'], 'par titre');
  eq(titles(groupList(LIST, 'author')), ['Beethoven', 'Création Octave', 'Traditionnel']);
  const az = groupList(LIST, 'az');
  eq(titles(az), ['De A à Z']); eq(ids(az, 0), ['lune', 'joie', 'gamme', 'elise', 'sapin', 'neon']);
});
test('tris : par progression (en cours, pas encore commencés, finis), un groupe vide est caché', () => {
  const state = { lune: 'done', elise: 'now' };
  const g = groupList(LIST, 'prog', { progress: (id) => state[id] || 'new' });
  eq(titles(g), ['En cours', 'Pas encore commencés', 'Finis']);
  eq(ids(g, 0), ['elise']); eq(ids(g, 2), ['lune']);
  eq(titles(groupList(LIST, 'prog', { progress: () => 'new' })), ['Pas encore commencés']);
  eq(titles(groupList(LIST, 'inconnu')), titles(groupList(LIST, 'genre')), 'tri inconnu = par genre');
});
test('tris : recherche sans accents (titre, auteur, genre)', () => {
  eq(fold('Élise Noël'), 'elise noel');
  eq(searchEntries(LIST, 'elise').map((e) => e.id), ['elise']);
  eq(searchEntries(LIST, 'BEETHOVEN').map((e) => e.id), ['elise', 'joie']);
  eq(searchEntries(LIST, 'electro').map((e) => e.id), ['neon']);
  eq(searchEntries(LIST, '  ').length, LIST.length, 'vide = tous');
});
test('tris : À découvrir, jamais un morceau de la liste, le même toute la journée', () => {
  const a = featured(LIST, ['lune', 'elise'], new Date(2026, 11, 7, 9)), b = featured(LIST, ['lune', 'elise'], new Date(2026, 11, 7, 22));
  ok(a && !['lune', 'elise'].includes(a.id), a?.id); eq(a.id, b.id, 'stable');
  const days = new Set([...Array(12)].map((_, i) => featured(LIST, [], new Date(2026, 11, 1 + i)).id));
  ok(days.size > 1, 'change d’un jour à l’autre');
  eq(featured(LIST, LIST.map((e) => e.id), DEC), null, 'tout est dans la liste');
});
test('store : réglages des listes par profil, sans migration', () => {
  const s = createStore(fakeStorage());
  s.addProfile('Axel', 'adulte');
  eq(s.listPrefs('mine'), { sort: 'genre', view: 'cards', closed: [], hideMine: false });
  s.setListPrefs('mine', { sort: 'prog', view: 'compact' });
  eq(s.listPrefs('mine').sort, 'prog'); eq(s.listPrefs('mine').view, 'compact'); eq(s.listPrefs('cat').sort, 'genre', 'chaque liste à part');
  s.setListPrefs('cat', { sort: 'nimporte', view: 'mur', closed: 'x', hideMine: 'oui' });
  eq(s.listPrefs('cat'), { sort: 'genre', view: 'cards', closed: [], hideMine: false }, 'valeur inconnue refusée');
  s.setListPrefs('cat', { closed: ['genre:Noël', 3, 'level:Expert'], hideMine: true });
  eq(s.listPrefs('cat').closed, ['genre:Noël', 'level:Expert']); eq(s.listPrefs('cat').hideMine, true);
  s.addProfile('Léonard', 'enfant');
  eq(s.listPrefs('mine').sort, 'genre', 'par profil');
});
