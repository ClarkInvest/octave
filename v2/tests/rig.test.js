import { test, eq, ok } from './harness.js';
import { INK, shade, box, SLOTS, figure, unknownParts } from '../ui/rig.js';
import { PARTS } from '../ui/parts.js';

const SKIN = '#C68B62';
const LOOK = {
  skin: SKIN, head: ['humain', { hair: 'houppe', color: '#2B1D14' }], hat: ['casquette', {}],
  top: ['sweat', {}], legs: ['pantalon', {}], shoes: ['baskets', {}], back: ['cape', {}], hand: ['guitare', {}]
};
const parse = (svg) => new DOMParser().parseFromString(svg, 'image/svg+xml');
const wellFormed = (svg) => !parse(svg).querySelector('parsererror');

test('rig : shade', () => {
  eq(shade('#808080', 1), '#ffffff');
  eq(shade('#808080', -1), '#000000');
  eq(shade('#808080', 0), '#808080');
});

test('rig : box', () => {
  eq(INK, '#17132B');
  const s = box(10, 10, 20, 30, '#808080');
  eq((s.match(/<(path|rect|polygon)\b/g) || []).length, 3, 'trois formes');
  ok(s.includes('#17132B'), 'contour');
  ok(s.includes(shade('#808080', 0.28)) && s.includes(shade('#808080', -0.32)), 'dessus clair, côté sombre');
});

test('rig : figure sans id', () => {
  const s = figure(LOOK);
  ok(!s.includes(' id='), 'pas d\'id');
  ok(s.startsWith('<svg class="fig m-calme"'), s.slice(0, 40));
  ok(s.includes('viewBox="0 0 120 220"') && s.includes('role="img"'), 'viewBox et rôle');
  ok(wellFormed(s), 'SVG bien formé');
});

test('rig : humeurs, groupes animables', () => {
  for (const mood of ['calme', 'content', 'salut']) {
    const s = figure(LOOK, { mood, label: 'Essai' });
    ok(s.startsWith('<svg class="fig m-' + mood + '"'), mood);
    const doc = parse(s);
    ok(!doc.querySelector('parsererror'), 'bien formé ' + mood);
    for (const g of ['corps', 'tete', 'bras-avant']) ok(doc.querySelector('.' + g), g + ' ' + mood);
    eq(doc.documentElement.getAttribute('aria-label'), 'Essai');
  }
  ok(figure(LOOK, { mood: 'salut' }) !== figure(LOOK), 'le salut lève le bras');
  ok(figure(LOOK, { mood: 'content' }) !== figure(LOOK), 'content sourit');
});

test('rig : humeur inconnue', () => {
  ok(figure(LOOK, { mood: 'zz' }).startsWith('<svg class="fig m-calme"'));
});

test('rig : silhouette', () => {
  const s = figure(LOOK, { locked: true });
  ok(s.startsWith('<svg class="fig m-calme locked"'), s.slice(0, 40));
  ok(s.includes('#2A2545'), 'couleur de silhouette');
  ok(!s.toLowerCase().includes(SKIN.toLowerCase()), 'pas de peau');
  ok(!s.includes('#2B1D14'), 'pas de cheveux');
  ok(wellFormed(s), 'bien formé');
});

test('rig : pièces inconnues', () => {
  eq(unknownParts({ head: ['zz', {}], top: ['sweat', {}] }), ['head:zz']);
  eq(unknownParts(LOOK), []);
  eq(unknownParts({ skin: '#000000', hand: ['nope', {}], back: ['cape', {}] }), ['hand:nope']);
});

test('rig : look incomplet ou pièce inconnue ne plantent pas', () => {
  for (const look of [{}, { head: ['zz', {}] }, { skin: '#E0AE86', hand: ['nope'] }]) {
    const s = figure(look);
    ok(s.startsWith('<svg class="fig m-calme"') && wellFormed(s), JSON.stringify(look));
  }
});

test('rig : emplacements et pièces attendues', () => {
  eq(SLOTS, ['head', 'hat', 'top', 'legs', 'shoes', 'back', 'hand']);
  const NEED = {
    head: ['humain', 'loup', 'robot', 'golem'],
    hat: ['casquette', 'tricorne', 'chapeau', 'chignon', 'couronne', 'couronne-croix', 'tour', 'mitre', 'cheval', 'pion', 'bandana', 'casque'],
    top: ['sweat', 'veste', 'mariniere', 'etoiles', 'damier', 'tablier', 'dj', 'armure'],
    back: ['cape', 'queue'],
    hand: ['guitare', 'baton', 'epee', 'sceptre', 'baguettes', 'platine', 'longue-vue', 'pioche', 'quilles', 'fouet']
  };
  for (const [slot, names] of Object.entries(NEED)) for (const n of names) ok(typeof PARTS[slot]?.[n] === 'function', slot + ':' + n);
  ok(Object.keys(PARTS.legs).length >= 2 && Object.keys(PARTS.shoes).length >= 2, 'bas et chaussures');
});

test('rig : chaque pièce rend du SVG', () => {
  for (const slot of SLOTS) {
    ok(PARTS[slot] && Object.keys(PARTS[slot]).length, slot);
    for (const [name, fn] of Object.entries(PARTS[slot])) {
      const s = fn({});
      ok(typeof s === 'string' && s.length > 0, slot + ':' + name + ' vide');
      ok(!s.includes('id='), slot + ':' + name + ' a un id');
      ok(wellFormed('<svg xmlns="http://www.w3.org/2000/svg">' + s + '</svg>'), slot + ':' + name + ' mal formé');
      for (const mood of ['content', 'salut']) ok(fn({}, { mood, skin: SKIN, hat: true }).length > 0, slot + ':' + name + ' ' + mood);
    }
  }
});

test('rig : chaque cheveu et chaque pièce sur une figure', () => {
  for (const hair of ['court', 'ras', 'houppe', 'long', 'queue', 'boucles', 'pics', 'aucun']) {
    ok(wellFormed(figure({ head: ['humain', { hair }] })), 'cheveux ' + hair);
  }
  for (const slot of SLOTS) for (const name of Object.keys(PARTS[slot])) {
    const s = figure({ ...LOOK, [slot]: [name, {}] }, { mood: 'salut' });
    ok(wellFormed(s) && !s.includes(' id='), slot + ':' + name);
  }
});

test('rig : une silhouette ne dit jamais le nom', () => {
  const s = figure(LOOK, { locked: true, label: 'Hurlo' });
  ok(!s.includes('Hurlo'), 'nom caché');
  eq(parse(s).documentElement.getAttribute('aria-label'), 'Personnage à découvrir');
});

test('rig : noms hérités inconnus', () => {
  eq(unknownParts({ head: ['constructor', {}], hand: ['toString', {}] }), ['head:constructor', 'hand:toString']);
  const s = figure({ head: ['constructor', {}], top: ['hasOwnProperty', {}] });
  ok(s.startsWith('<svg class="fig m-calme"') && wellFormed(s), 'pièce par défaut');
});

test('rig : silhouette sans autre couleur', () => {
  const s = figure(LOOK, { locked: true });
  const vals = [...s.matchAll(/(?:fill|stroke)="([^"]*)"/g)].map((m) => m[1].toLowerCase());
  eq([...new Set(vals.filter((v) => !['#2a2545', '#17132b', 'none'].includes(v)))], []);
});
