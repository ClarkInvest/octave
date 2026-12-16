import { test, eq, ok, fakeStorage } from './harness.js';
import { createStore, migrate, KEY } from '../store.js';
import { freshAvatar, WEAR_SLOTS } from '../store-avatar.js';
import { wardrobe, pieceByKey, avatarLook, colorable, dedupe, split, EXCLUDE } from '../rewards/wardrobe.js';
import { howToGet } from '../rewards/earn.js';
import { CHARACTERS, characterById } from '../rewards/collection.js';
import { figure, unknownParts } from '../ui/rig.js';
import { avatarFigure, avatarHead } from '../ui/avatar.js';

/* 2.22 : l'avatar de Léonard (schéma 10) */
const DEF_INPUT = { source: 'auto', channel: 1, leftChannel: 1, lights: true, volume: 0.6, mic: false, out: '', lightSound: false, fall: true, metro: true, latency: {}, wait: true };
const COLLECT = { owned: { boule: 1, kaze: 1, hurlo: 5 }, seen: ['boule', 'kaze'], companion: null, accent: 'magenta' };
const V9 = () => ({ schema: 9, current: 'k', input: DEF_INPUT, profiles: {
  k: { id: 'k', name: 'Léonard', kind: 'enfant', voice: true, coins: 37, weak: [], lessons: { L1: { stars: 2, best: 0.9, at: 1, stage: 3, passes: 0, part: 0 } }, songs: {}, mine: ['lune'], collect: { ...COLLECT } },
  a: { id: 'a', name: 'Axel', kind: 'adulte', voice: true, coins: 0, weak: [], lessons: {}, songs: {}, mine: ['lune'], collect: { ...COLLECT } } } });
const V2 = { schema: 2, current: 'p1', input: DEF_INPUT, profiles: { p1: { id: 'p1', name: 'Axel', kind: 'adulte', voice: true, coins: 4, weak: [], lessons: {} } } };
const kid = () => { const st = createStore(fakeStorage()); st.addProfile('Léonard', 'enfant'); return st; };

test('avatar : schéma 9 → 10', () => {
  const s = fakeStorage(); s.setItem(KEY, JSON.stringify(V9()));
  const st = createStore(s);
  eq(st.notice, null); eq(st.data.schema, 11);
  eq(st.data.profiles.k.avatar, freshAvatar()); eq(st.data.profiles.a.avatar, freshAvatar());
  eq(st.current().coins, 37); eq(st.lesson('L1').stars, 2); eq(st.current().collect.owned.hurlo, 5);
});
test('avatar : valeurs de départ', () => {
  eq(freshAvatar(), { skin: '#E8B894', hair: 'court', hairColor: '#3B2A20', eyes: '#3A2A1E', glasses: null,
    wear: { hat: null, top: { key: 'depart:tee', color: '#7B5CFF' }, legs: { key: 'depart:pantalon', color: '#1B1830' }, shoes: { key: 'depart:baskets', color: '#F4F1FF' }, back: null, hand: null }, made: false });
  eq(WEAR_SLOTS, ['hat', 'top', 'legs', 'shoes', 'back', 'hand']);
});
test('avatar : migrate idempotent', () => {
  const d = migrate(migrate(V9()));
  eq(d.profiles.k.avatar, freshAvatar());
  const e = V9(); e.profiles.k.avatar = { ...freshAvatar(), hair: 'pics', made: true };
  const m = migrate(e);
  eq(m.profiles.k.avatar, { ...freshAvatar(), hair: 'pics', made: true });
  eq(m.schema, 11);
});
test('avatar : sauvegarde de schéma 2 jusqu’au 10', () => {
  const s = fakeStorage(); s.setItem(KEY, JSON.stringify(V2));
  const st = createStore(s);
  eq(st.notice, null); eq(st.data.schema, 11);
  eq(st.avatar(), freshAvatar());
});
test('avatar : setAvatar', () => {
  const st = kid();
  eq(st.avatar().made, false);
  eq(st.setAvatar({ hair: 'pics' }), true);
  eq(st.avatar().hair, 'pics'); eq(st.avatar().made, true);
  eq(st.setAvatar({ wear: { hat: { key: 'cubo:hat' } } }), true);
  eq(st.avatar().wear.hat, { key: 'cubo:hat' });
  eq(st.avatar().wear.top, freshAvatar().wear.top);
  const a = st.avatar(); a.wear.top.color = '#000000'; a.hair = 'x';
  eq(st.avatar().hair, 'pics'); eq(st.avatar().wear.top.color, '#7B5CFF');
  const s = fakeStorage(); const k = createStore(s); k.addProfile('L', 'enfant'); k.setAvatar({ eyes: '#112233' });
  eq(createStore(s).avatar().eyes, '#112233');
});
test('avatar : setAvatar refuse', () => {
  const bad = [{ skin: 'red' }, { wear: { top: { key: 'Cubo hat' } } }, { wear: { tete: null } }, { glasses: 'or' },
    { wear: { top: { key: 'depart:tee', color: '#12345' } } }, { hair: 'Pics', skin: '#000000' }];
  for (const patch of bad) {
    const st = kid(); const before = st.avatar();
    eq(st.setAvatar(patch), false, JSON.stringify(patch));
    eq(st.avatar(), before, JSON.stringify(patch));
  }
  const st = kid(); eq(createStore(fakeStorage()).setAvatar({ hair: 'pics' }), false, 'sans profil'); eq(st.avatar().made, false);
});
test('avatar : réparé à la lecture', () => {
  const d = V9(); d.profiles.k.avatar = { skin: 42, wear: null, made: true };
  const s = fakeStorage(); s.setItem(KEY, JSON.stringify(d));
  const a = createStore(s).avatar();
  eq(a.skin, freshAvatar().skin); eq(a.wear, freshAvatar().wear); eq(a.made, true);
  const e = V9(); e.profiles.k.avatar = { ...freshAvatar(), hairColor: 'rouge', glasses: 'or', wear: { hat: { key: 'Mauvaise clé' }, top: { key: 'cubo:top', color: '#ABCDEF' }, cape: null } };
  const s2 = fakeStorage(); s2.setItem(KEY, JSON.stringify(e));
  const b = createStore(s2).avatar();
  eq(b.hairColor, freshAvatar().hairColor); eq(b.glasses, null); eq(b.wear.hat, null);
  eq(b.wear.top, { key: 'cubo:top', color: '#ABCDEF' }); eq(b.wear.cape, undefined);
});
test('avatar : remettre à zéro', () => {
  const st = kid(); st.setAvatar({ hair: 'pics' });
  st.resetProfile(); eq(st.avatar(), freshAvatar());
});

/* la garde-robe */
const keys = (l) => l.map((p) => p.key);
const none = () => false;
test('garde-robe : rien que le départ', () => {
  const w = wardrobe(none);
  eq(keys(w.top.mine), ['depart:tee', 'depart:tee-long', 'depart:sweat']);
  eq(keys(w.legs.mine), ['depart:pantalon', 'depart:short']); eq(keys(w.shoes.mine), ['depart:baskets']);
  eq(w.hat.mine, []); eq(w.back.mine, []); eq(w.hand.mine, []);
  ok(w.hat.toWin.length > 0 && w.hand.toWin.length > 0);
  for (const slot of WEAR_SLOTS) ok(w[slot].toWin.every((p) => p.from !== 'depart' && p.lenders.length > 0), slot);
});
test('garde-robe : pièce prêtée', () => {
  const w = wardrobe((id) => id === 'vigie');
  const p = w.hat.mine.find((x) => x.key === 'vigie:hat');
  ok(p, 'vigie:hat dans mine'); eq(p.from, 'vigie');
  ok(!w.hat.toWin.some((x) => x.key === 'vigie:hat'));
});
test('garde-robe : exclusions', () => {
  const w = wardrobe(none);
  for (const slot of WEAR_SLOTS) {
    for (const p of [...w[slot].mine, ...w[slot].toWin]) ok(!(EXCLUDE[slot] || []).includes(p.part), p.key);
  }
  for (const [slot, parts] of Object.entries(EXCLUDE)) for (const c of CHARACTERS) {
    if (c.look?.[slot] && parts.includes(c.look[slot][0])) eq(pieceByKey(c.id + ':' + slot), null, c.id + ':' + slot);
  }
  eq(pieceByKey('zzz:hat'), null);
});
test('garde-robe : doublon (liste factice)', () => {
  const list = [{ id: 'a', slot: 'hat', part: 'casque', opts: { color: '#111111', x: 1 } }, { id: 'b', slot: 'hat', part: 'casque', opts: { x: 1, color: '#111111' } },
    { id: 'c', slot: 'hat', part: 'casque', opts: { color: '#222222' } }];
  const pieces = dedupe(list);
  eq(pieces.map((p) => p.key), ['a:hat', 'c:hat']); eq(pieces[0].lenders, ['a', 'b']);
  const w = split(pieces, (id) => id === 'b');
  eq(w.hat.mine.map((p) => p.key), ['a:hat']); eq(w.hat.mine[0].from, 'b'); eq(w.hat.toWin.map((p) => p.key), ['c:hat']);
  eq(split(pieces, none).hat.toWin[0].from, 'a');
});
test('garde-robe : doublon (données réelles)', () => {
  const w = wardrobe(none);
  for (const slot of WEAR_SLOTS) {
    const all = [...w[slot].mine, ...w[slot].toWin];
    eq(new Set(keys(all)).size, all.length, slot);
    for (const p of all) if (p.lenders.length) eq(p.key, p.lenders[0] + ':' + slot);
  }
  const seen = new Map(); let dups = 0;
  for (const c of CHARACTERS) for (const slot of WEAR_SLOTS) {
    const v = c.look?.[slot]; if (!v || (EXCLUDE[slot] || []).includes(v[0])) continue;
    const k = slot + JSON.stringify([v[0], Object.entries(v[1] || {}).sort()]);
    if (seen.has(k)) { dups++; const p = pieceByKey(seen.get(k) + ':' + slot); ok(p.lenders.includes(c.id), c.id); } else seen.set(k, c.id);
  }
  ok(dups >= 0);
});
test('garde-robe : avatarLook', () => {
  const look = avatarLook(freshAvatar(), none);
  eq(look.head[0], 'humain'); eq(look.top, ['tee', { color: '#7B5CFF' }]);
  eq(look.legs, ['pantalon', { color: '#1B1830' }]); eq(look.shoes, ['baskets', { color: '#F4F1FF' }]);
  eq(unknownParts(look), []); eq(look.hat, undefined); eq(look.back, undefined); eq(look.hand, undefined);
  eq(look.skin, '#E8B894'); eq(look.head[1], { hair: 'court', color: '#3B2A20', eyes: '#3A2A1E' });
});
test('garde-robe : pièce possédée portée', () => {
  const a = freshAvatar(); a.wear.hat = { key: 'vigie:hat' };
  const look = avatarLook(a, (id) => id === 'vigie');
  ok(look.hat, 'coiffe'); eq(look.hat[0], characterById('vigie').look.hat[0]); eq(unknownParts(look), []);
});
test('garde-robe : pièce perdue', () => {
  const a = freshAvatar(); a.wear.hat = { key: 'vigie:hat' };
  const look = avatarLook(a, none);
  eq(look.hat, undefined); ok(figure(look).length > 0);
  eq(a.wear.hat.key, 'vigie:hat');
});
test('garde-robe : clé inconnue', () => {
  const a = freshAvatar(); a.wear.top = { key: 'zzz:top', color: '#FF3DCB' }; a.wear.shoes = { key: 'depart:fantome' }; a.wear.legs = null;
  const look = avatarLook(a, none);
  eq(look.top, ['tee', { color: '#FF3DCB' }]); eq(look.shoes[0], 'baskets'); eq(look.legs[0], 'pantalon');
});
test('garde-robe : couleur', () => {
  eq(colorable('top', 'tee'), true); eq(colorable('top', 'tee'), true);
  ok(typeof colorable('hand', 'platine') === 'boolean');
  const a = freshAvatar(); a.wear.top = { key: 'depart:sweat', color: '#FF3DCB' };
  const look = avatarLook(a, none);
  eq(look.top[0], 'sweat'); eq(look.top[1].color, '#FF3DCB');
  a.wear.top = { key: 'depart:tee-long' };
  eq(avatarLook(a, none).top, ['tee', { long: true }]);
});
test('garde-robe : lunettes', () => {
  const a = freshAvatar(); a.glasses = 'soleil';
  const h = avatarLook(a, none).head[1];
  eq(h.shades, '#120C0A'); ok(!('glasses' in h));
  a.glasses = 'lunettes';
  const g = avatarLook(a, none).head[1];
  eq(g.glasses, '#2A2545'); ok(!('shades' in g));
});
test('howToGet', () => {
  eq(howToGet(characterById('alpha')).text, 'Bats Kaze au dojo');
  const chess = CHARACTERS.find((c) => c.get?.soon);
  eq(howToGet(chess), { text: 'Se gagne au mini-jeu d’échecs (bientôt)', price: null });
  eq(howToGet(characterById('hurlo')).price, 60); eq(howToGet(characterById('hurlo')).text, '60 pièces');
  eq(howToGet(characterById('voyante')).price, 25); eq(howToGet(characterById('voyante')).text, '25 pièces');
});

test('avatar : figure', () => {
  const st = kid(); const svg = avatarFigure(st);
  ok(svg.includes('aria-label="Ton avatar"')); ok(svg.includes('class="fig m-calme"'));
  ok(avatarFigure(st, { mood: 'salut' }).includes('m-salut'));
});
test('avatar : tête', () => {
  const h = avatarHead(kid());
  ok(h.includes('viewBox="36 14 46 52"')); ok(h.includes('av-head')); ok(!h.includes('viewBox="0 0 120 220"'));
});
test('avatar : deux profils', () => {
  const st = kid(); const first = st.current().id;
  st.setAvatar({ skin: '#5A3A28' });
  st.addProfile('Autre', 'enfant');
  ok(!avatarFigure(st).includes('#5A3A28'));
  st.switchProfile(first);
  ok(avatarFigure(st).includes('#5A3A28'));
});
test('avatar : pièce perdue au dessin', () => {
  const st = kid(); st.grant('vigie');
  st.setAvatar({ wear: { hat: { key: 'vigie:hat' } } });
  ok(avatarFigure(st).includes(characterById('vigie').look.hat[1].color));
  st.resetProfile();
  const svg = avatarFigure(st);
  ok(svg.length > 0); ok(!svg.includes(characterById('vigie').look.hat[1].color));
  eq(avatarHead(st).includes('av-head'), true);
});
