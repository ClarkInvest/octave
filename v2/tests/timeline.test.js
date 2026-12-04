import { test, eq } from './harness.js';
import { buildTimeline, slice, beatMs } from '../play/timeline.js';

const TROIS = { title: 'Trois notes', by: 'Création Octave', rh: 'C4 D4 E4 C4 E4 D4 C4:2 D4 E4 D4 C4 E4 E4 D4 D4 C4:2', tempo: 80 };

test('timeline : notes, temps et mesures', () => {
  const tl = buildTimeline(TROIS);
  eq(tl.notes.length, 16); eq(tl.beats, 18); eq(tl.bars, 5); eq(tl.bar, 4);
  eq([tl.notes[0].m, tl.notes[0].t, tl.notes[0].bar], [60, 0, 1]);
  eq([tl.notes[6].m, tl.notes[6].t, tl.notes[6].d, tl.notes[6].bar], [60, 6, 2, 2]);
  eq(tl.notes[1].name, 'Ré'); eq(tl.hasLeft, false); eq(tl.tempo, 80);
});
test('timeline : doigtés donnés par le morceau', () => {
  const tl = buildTimeline({ ...TROIS, fingers: { 60: 1, 62: 2, 64: 3 } });
  eq(tl.notes.slice(0, 3).map((n) => n.f), [1, 2, 3]);
});
test('timeline : doigtés calculés sinon', () => {
  const tl = buildTimeline({ rh: 'C4 D4 E4 F4 G4', tempo: 80 });
  eq(tl.notes.map((n) => n.f), [1, 2, 3, 4, 5]);
});
test('timeline : deux mains triées, filtre par main', () => {
  const s = { rh: 'E4 F4 G4:2', lh: 'C3:4', tempo: 90 };
  eq(buildTimeline(s).notes.map((n) => n.h), ['g', 'd', 'd', 'd']);
  eq(buildTimeline(s, { hands: 'd' }).notes.length, 3);
  eq(buildTimeline(s).hasLeft, true);
  eq(buildTimeline(s).notes.map((n) => n.i), [0, 1, 2, 3]);
});
test('timeline : slice des mesures 2 à 3', () => {
  const sl = slice(buildTimeline(TROIS), 2, 3);
  eq(sl.notes[0].t, 0); eq(sl.notes[0].orig, 4); eq(sl.notes[0].i, 0); eq(sl.bars, 2);
  eq(sl.notes.length, 7); eq(sl.notes[0].bar, 1); eq(sl.beats, 8);
});
test('timeline : durée d’un temps', () => eq(beatMs(60, 0.5), 2000));
