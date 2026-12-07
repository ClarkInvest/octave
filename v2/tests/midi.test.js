import { test, eq, ok } from './harness.js';
import { parseMidi, toOctave } from '../songs/midi.js';
import { checkSong } from '../songs/catalog.js';

/* petit fabricant de fichiers MIDI pour les tests */
const u32 = (n) => [(n >>> 24) & 255, (n >> 16) & 255, (n >> 8) & 255, n & 255];
const vlq = (n) => { const b = [n & 0x7f]; while ((n >>= 7)) b.unshift((n & 0x7f) | 0x80); return b; };
const track = (events) => {
  const data = events.flatMap(([d, ...bytes]) => [...vlq(d), ...bytes]).concat([0, 0xff, 0x2f, 0]);
  return [0x4d, 0x54, 0x72, 0x6b, ...u32(data.length), ...data];
};
const smf = (tracks, ppq = 480) => new Uint8Array([0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, tracks.length > 1 ? 1 : 0, 0, tracks.length, ppq >> 8, ppq & 255, ...tracks.flat()]);
const on = (d, m, v = 80) => [d, 0x90, m, v];
const off = (d, m) => [d, 0x80, m, 0];
const tempo = (bpm) => { const us = Math.round(60e6 / bpm); return [0, 0xff, 0x51, 3, (us >> 16) & 255, (us >> 8) & 255, us & 255]; };
const sig = (n, pow) => [0, 0xff, 0x58, 4, n, pow, 24, 8];
const Q = 480;
const conv = (tracks, opts) => toOctave(parseMidi(smf(tracks)), opts);

test('midi : lire une piste de deux noires', () => {
  const m = parseMidi(smf([track([tempo(120), on(0, 60), off(Q, 60), on(0, 64), off(Q, 64)])]));
  eq([m.ppq, m.tempo, m.timeSig], [480, 120, [4, 4]]);
  eq(m.tracks[0].notes, [{ m: 60, on: 0, off: 1 }, { m: 64, on: 1, off: 2 }]);
  eq(toOctave(m), { rh: 'C4 E4 r:2', tempo: 120, bar: 4 });
});
test('midi : running status, note-on de vélocité 0', () => {
  const t = track([tempo(90), [0, 0x90, 60, 80], [Q, 60, 0], [0, 64, 80], [Q, 64, 0]]);
  eq(parseMidi(smf([t])).tracks[0].notes, [{ m: 60, on: 0, off: 1 }, { m: 64, on: 1, off: 2 }]);
});
test('midi : les débuts et les fins sont arrondis à la grille', () => {
  eq(conv([track([on(10, 60), off(460, 60), on(5, 64), off(485, 64)])]).rh, 'C4 E4 r:2');
});
test('midi : deux pistes = deux mains, accord à gauche', () => {
  const head = track([tempo(100), sig(4, 2)]);
  const rh = track([on(0, 72), off(Q, 72), on(0, 74), off(Q, 74), on(0, 76), off(Q, 76), on(0, 77), off(Q, 77)]);
  const lh = track([on(0, 48), on(0, 52), on(0, 55), off(4 * Q, 48), off(0, 52), off(0, 55)]);
  eq(conv([head, lh, rh]), { rh: 'C5 D5 E5 F5', lh: 'C3+E3+G3:4', tempo: 100, bar: 4 });
});
test('midi : une seule piste, coupée au Do du milieu', () => {
  const t = track([on(0, 48), on(0, 64), off(2 * Q, 64), on(0, 67), off(2 * Q, 67), off(0, 48)]);
  eq(conv([t]), { rh: 'E4:2 G4:2', lh: 'C3:4', tempo: 120, bar: 4 });
  eq(conv([t], { split: 40 }).lh, undefined, 'tout à droite');
});
test('midi : silences, trois temps et 6/8', () => {
  const t = (s) => track([sig(...s), on(0, 60), off(Q, 60), on(Q, 64), off(Q, 64)]);
  eq(conv([t([3, 2])]), { rh: 'C4 r E4', tempo: 120, bar: 3 });
  eq(conv([t([6, 3])]).bar, 3);
});
test('midi : une note tenue s’arrête au début de la suivante', () => {
  eq(conv([track([on(0, 60), on(Q, 64), off(Q, 60), off(0, 64)])]).rh, 'C4 E4 r:2');
});
test('midi : note du haut seulement, transposition', () => {
  const t = track([on(0, 60), on(0, 64), on(0, 67), off(4 * Q, 60), off(0, 64), off(0, 67)]);
  eq(conv([t]).rh, 'C4+E4+G4:4');
  eq(conv([t], { top: true }).rh, 'G4:4');
  eq(conv([t], { top: true, transpose: -12 }), { rh: 'G3:4', tempo: 120, bar: 4 }, 'une main vide : tout à droite');
});
test('midi : mesures vides au début enlevées, pas la levée', () => {
  eq(conv([track([on(4 * Q, 60), off(Q, 60)])]).rh, 'C4 r:3');
  eq(conv([track([on(3 * Q, 60), off(Q, 60)])]).rh, 'r:3 C4');
});
test('midi : fichier illisible ou sans notes', () => {
  let e1 = '', e2 = '';
  try { parseMidi(new Uint8Array([1, 2, 3, 4])); } catch (e) { e1 = e.message; }
  try { toOctave(parseMidi(smf([track([tempo(100)])]))); } catch (e) { e2 = e.message; }
  eq([e1, e2], ['midi', 'vide']);
});
test('midi : le résultat devient un morceau valable', () => {
  const t = track([on(0, 60), off(Q / 2, 60), on(0, 62), off(Q / 2, 62), on(0, 64), off(Q, 64), on(0, 48), off(2 * Q, 48)]);
  const r = conv([t]);
  const c = checkSong({ id: 'conv', title: 'Converti', genre: 'Classique', level: 2, source: 'Test', licence: 'Domaine public', ...r });
  ok(c.ok, c.error);
  eq(r.rh, 'C4:0.5 D4:0.5 E4 r:2');
  eq(r.lh, 'r:2 C3:2');
});
