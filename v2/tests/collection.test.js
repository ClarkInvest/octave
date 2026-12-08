import { test, eq, ok } from './harness.js';
import { PRICE, RARITY, SERIES, CHARACTERS, characterById, charactersOf, portrait } from '../rewards/collection.js';
import { figure, unknownParts } from '../ui/rig.js';

const EARN = ['depart', 'kaze-dojo', 'chapitre-1', 'chapitre-2', 'chapitre-3', 'boss-5', 'etoiles-30', 'serie-dojo', 'echecs'];
const seriesIds = SERIES.map((s) => s.id);
const drawn = CHARACTERS.filter((c) => c.look);
const parse = (svg) => new DOMParser().parseFromString(svg, 'image/svg+xml');

test('collection : constantes', () => {
  eq(PRICE, { commune: 25, rare: 60 });
  eq(Object.keys(RARITY), ['commune', 'rare', 'legendaire']);
  eq(RARITY.legendaire, { label: 'Légendaire', color: '#FFB547' });
  eq(seriesIds, ['fondateurs', 'noctambules', 'equipage', 'chapiteau', 'batisseurs', 'dancefloor', 'echecs']);
  ok(SERIES.every((s) => s.name), 'noms des séries');
});

test('collection : ids uniques en [a-z0-9]', () => {
  const ids = CHARACTERS.map((c) => c.id);
  eq(new Set(ids).size, ids.length, 'doublon');
  for (const id of ids) ok(/^[a-z0-9]+$/.test(id), id);
});

test('collection : chaque personnage complet', () => {
  for (const c of CHARACTERS) {
    ok(seriesIds.includes(c.series), c.id + ' série');
    ok(RARITY[c.rarity], c.id + ' rareté');
    ok(typeof c.name === 'string' && c.name.trim(), c.id + ' nom');
    ok(typeof c.line === 'string' && c.line.trim(), c.id + ' réplique');
    ok(c.get && (typeof c.get.buy === 'number' || typeof c.get.earn === 'string'), c.id + ' get');
    ok(c.look || c.special, c.id + ' dessin');
  }
});

test('collection : les fondateurs', () => {
  for (const id of ['boule', 'kaze']) {
    const c = characterById(id);
    eq([c.series, c.rarity, c.look, c.special, c.get], ['fondateurs', 'legendaire', null, id, { earn: 'depart' }]);
  }
  eq(charactersOf('fondateurs').map((c) => c.id), ['boule', 'kaze']);
});

test('collection : aucun légendaire à acheter', () => {
  for (const c of CHARACTERS) if (c.rarity === 'legendaire') ok(!('buy' in c.get), c.id);
});

test('collection : prix = PRICE[rareté]', () => {
  for (const c of CHARACTERS) if ('buy' in c.get) eq(c.get.buy, PRICE[c.rarity], c.id);
});

test('collection : répartition fixée', () => {
  const T = {
    voyante: 'b', chasseur: 'b', hurlo: 'b', alpha: 'kaze-dojo',
    capitaine: 'b', vigie: 'b', cuistot: 'b', amirale: 'chapitre-2', corsaire: 'chapitre-3',
    vira: 'b', jongleur: 'b', dompteur: 'b', fakir: 'etoiles-30',
    cubo: 'b', mineuse: 'b', architecte: 'b', golem: 'chapitre-1',
    dj: 'b', beatbox: 'b', swing: 'b', etoile: 'serie-dojo', groove: 'boss-5'
  };
  const R = { hurlo: 'rare', cuistot: 'rare', dompteur: 'rare', architecte: 'rare', swing: 'rare', groove: 'rare', corsaire: 'rare',
    alpha: 'legendaire', amirale: 'legendaire', fakir: 'legendaire', golem: 'legendaire', etoile: 'legendaire' };
  for (const [id, g] of Object.entries(T)) {
    const c = characterById(id);
    ok(c, id);
    eq(c.rarity, R[id] || 'commune', id + ' rareté');
    eq(c.get, g === 'b' ? { buy: PRICE[c.rarity] } : { earn: g }, id + ' get');
  }
});

test('collection : chaque série (sauf échecs et fondateurs) a un personnage à gagner', () => {
  for (const s of seriesIds) {
    if (s === 'echecs' || s === 'fondateurs') continue;
    ok(charactersOf(s).some((c) => c.get.earn), s);
  }
});

test('collection : échecs = 12, tous bientôt', () => {
  const e = charactersOf('echecs');
  eq(e.length, 12);
  for (const c of e) eq(c.get, { earn: 'echecs', soon: true }, c.id);
  eq(e.filter((c) => c.rarity === 'legendaire').map((c) => c.id).sort(), ['reineb', 'reinen', 'roib', 'roin']);
  eq(e.filter((c) => c.rarity === 'commune').map((c) => c.id).sort(), ['pionb', 'pionn']);
});

test('collection : looks valides', () => {
  for (const c of drawn) {
    eq(unknownParts(c.look), [], c.id);
    for (const mood of ['calme', 'content', 'salut']) {
      const s = figure(c.look, { mood });
      ok(!s.includes('id='), c.id + ' id ' + mood);
      ok(!parse(s).querySelector('parsererror'), c.id + ' mal formé ' + mood);
    }
  }
});

test('collection : silhouettes sans couleur ni nom', () => {
  const allowed = ['#2a2545', '#17132b', 'none'];
  for (const c of drawn) {
    const s = portrait(c, { locked: true });
    const vals = [...s.matchAll(/(?:fill|stroke)="([^"]*)"/g)].map((m) => m[1].toLowerCase());
    const bad = vals.filter((v) => !allowed.includes(v));
    eq([...new Set(bad)], [], c.id);
    ok(!s.includes(c.name), c.id + ' nom visible');
  }
});

test('collection : conditions connues', () => {
  for (const c of CHARACTERS) if (c.get.earn) ok(EARN.includes(c.get.earn), c.id + ' ' + c.get.earn);
});

test('collection : total', () => {
  eq(CHARACTERS.length, 36);
  eq(SERIES.reduce((n, s) => n + charactersOf(s.id).length, 0), 36);
});

test('collection : portrait', () => {
  const h = characterById('hurlo');
  const s = portrait(h, { mood: 'salut' });
  ok(s.startsWith('<svg class="fig m-salut"'), s.slice(0, 30));
  eq(parse(s).documentElement.getAttribute('aria-label'), h.name);
  ok(portrait(characterById('boule')).includes('class="char boule'), 'boule');
  ok(portrait(characterById('kaze'), { mood: 'content' }).includes('class="char kaze'), 'kaze');
  eq(characterById('zz'), undefined);
  eq(charactersOf('zz'), []);
});
