import { test, eq, ok } from './harness.js';
import { simplify, versions, versionLabel } from '../songs/simplify.js';
import { buildTimeline } from '../play/timeline.js';

const notes = (song, h) => buildTimeline(song).notes.filter((n) => !h || n.h === h).map((n) => [n.m, n.t, n.d]);
const S = (o) => ({ id: 'S', title: 'Essai', by: 'Moi', tempo: 90, level: 3, ...o });

test('simplifier : Facile, une note par temps à droite (la note qui commence)', () => {
  const s = simplify(S({ rh: 'C4:0.5 D4:0.5 E4 F4:0.5 G4:0.5 A4' }), 1);
  eq(notes(s, 'd'), [[60, 0, 1], [64, 1, 1], [65, 2, 1], [69, 3, 1]]);
});
test('simplifier : Facile, la note tenue est prolongée', () => {
  eq(notes(simplify(S({ rh: 'C4:3 D4' }), 1)), [[60, 0, 3], [62, 3, 1]]);
});
test('simplifier : Facile, la plus haute d’un accord à droite, une basse par mesure à gauche', () => {
  const s = simplify(S({ rh: 'C4+E4+G4:4', lh: 'C3+G3:2 E3:2' }), 1);
  eq(notes(s, 'd'), [[67, 0, 4]]);
  eq(notes(s, 'g'), [[48, 0, 4]]);
});
test('simplifier : Très facile, une main, deux notes par mesure en 4/4', () => {
  const s = simplify(S({ rh: 'C4 D4 E4 F4 G4 A4 B4 C5', lh: 'C3:4 G3:4' }), 2);
  eq(notes(s), [[60, 0, 2], [64, 2, 2], [67, 4, 2], [71, 6, 2]]);
  ok(!s.lh, 'la main gauche disparaît');
});
test('simplifier : Très facile en 3/4 avec levée, une note par mesure', () => {
  const s = simplify(S({ rh: 'G4 C5 D5 E5 F5 G5 A5', bar: 3, pickup: 1 }), 2);
  eq(notes(s), [[67, 0, 1], [72, 1, 3], [77, 4, 3]]);
  eq(s.pickup, 1); eq(s.bar, 3);
});
test('simplifier : les silences gardent le temps', () => {
  eq(notes(simplify(S({ rh: 'C4 r:2 D4' }), 1)), [[60, 0, 1], [62, 3, 1]]);
});
test('simplifier : le bémol reste un bémol', () => {
  eq(buildTimeline(simplify(S({ rh: 'Bb4:2 C5:2' }), 1)).notes[0].name, 'Si♭');
});
test('simplifier : id, morceau de base, titre, niveau plus bas, sans doigtés', () => {
  const s = simplify(S({ rh: 'C4 D4', fing: '1 2', fingers: { 60: 1 } }), 1);
  eq([s.id, s.base, s.simple, s.title, s.by, s.tempo, s.level], ['S~f1', 'S', 1, 'Essai', 'Moi', 90, 2]);
  ok(!s.fing && !s.fingers, 'pas de doigtés écrits');
});
test('versions : seulement celles qui enlèvent au moins 15 % des notes', () => {
  const v = versions(S({ rh: 'C4 D4 E4 F4 G4 A4 B4 C5' }));
  eq(v.map((x) => x.lvl), [0, 2], 'Facile identique : pas proposée');
  eq(v[0].song.id, 'S'); eq(v[1].song.id, 'S~f2');
  eq(versions(S({ rh: 'C4:4' })).map((x) => x.lvl), [0], 'rien à simplifier');
});
test('versions : les noms, adulte et enfant', () => {
  eq([0, 1, 2].map((l) => versionLabel(l)), ['Original', 'Facile', 'Très facile']);
  eq(versionLabel(0, true), 'Normal');
});
