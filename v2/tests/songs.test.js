import { test, eq, ok } from './harness.js';
import { allSongs, songById, advice } from '../songs/index.js';
import { createLibrary } from '../songs/library.js';
import { STAGES, songStagesFor, firstOfBars, helped } from '../lessons/stages.js';
import { buildTimeline } from '../play/timeline.js';

const M = window.Music;
const lib = createLibrary({ getItem: () => null, setItem() {} });

test('morceaux de l’appli : music.js, ids uniques, chaque partition se lit', () => {
  const all = allSongs(lib);
  eq(all.length, 12);
  eq(new Set(all.map((s) => s.id)).size, 12);
  eq(songById('jingle', lib).title, 'Jingle Bells');
  eq(songById('rien', lib), null);
  all.forEach((s) => { ok(M.parse(s.rh).notes.length > 0, s.id); if (s.lh) ok(M.parse(s.lh).notes.length > 0, s.id + ' gauche'); });
  ok(!all.some((s) => /papa Noël|renne/i.test(s.title)), 'aucun chant protégé');
});
test('catalogue : conseil de niveau, jamais de verrou', () => {
  eq(advice({ level: 1 }), '');
  eq(advice({ level: 2 }), 'Conseillé après le chapitre 1');
  eq(advice({ level: 3 }), 'Conseillé après le chapitre 2');
});
test('étapes d’un morceau : les lumières s’éteignent, les notes tombent toujours', () => {
  eq(songStagesFor('adulte').map((s) => s.id), ['attente', 'r70', 'r85', 'first85', 'lecture']);
  eq(songStagesFor('enfant').map((s) => s.id), ['attente', 'r85']);
  const f = STAGES.first85, l = STAGES.lecture;
  eq([f.mode, f.factor, f.lights, f.fingers], ['rythme', 0.85, 'first', false]);
  eq([l.mode, l.factor, l.lights, l.names, l.fingers], ['rythme', 1, 'none', true, false]);
  ok(l.fall !== false, 'l’étape 4 garde les notes qui tombent'); eq(l.label, 'en rythme, sans lumières');
  ok(Object.values(STAGES).every((s) => s.names), 'les noms des notes restent à toutes les étapes (2.13.1)');
  eq(STAGES.r85.lights || 'all', 'all');
});
test('aides en plus que l’étape : lumières ou noms', () => {
  const l = STAGES.lecture, f = STAGES.first85, r = STAGES.r85;
  eq(helped(l, { lights: 'none', names: false }), false);
  eq(helped(l, { lights: 'first', names: false }), true, 'une lumière par mesure, c’est plus que rien');
  eq(helped(f, { lights: 'all', names: true }), true, 'toutes les lumières, c’est plus qu’une par mesure');
  eq(helped(l, { lights: 'none', names: true }), false, 'les noms ne sont plus une aide en plus');
  eq(helped(r, { lights: 'none', names: false }), false, 'moins d’aides : jamais bloquant');
  eq(helped(r, { lights: 'all', names: true }), false);
});
test('première note de chaque mesure : simple, accord, levée', () => {
  const ids = (song) => [...firstOfBars(buildTimeline(song))].sort((a, b) => a - b);
  /* Do Ré Mi Fa | Sol : notes 0 et 4 */
  eq(ids({ rh: 'C4 D4 E4 F4 G4:4', tempo: 80 }), [0, 4]);
  /* accord au début de la mesure 2, et la main gauche avec la droite : toutes les notes du premier temps */
  const tl = buildTimeline({ rh: 'C4:4 E4 F4 G4 A4', lh: 'C3:4 C3+G3:4', tempo: 80 });
  const firsts = [...firstOfBars(tl)].map((i) => tl.notes[i]);
  eq(firsts.map((n) => n.t), [0, 0, 4, 4, 4]);
  /* levée d'un temps : la levée compte comme une mesure */
  eq(ids({ rh: 'G3 C4 D4 E4 F4', tempo: 80, pickup: 1 }), [0, 1]);
});
