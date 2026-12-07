import { test, eq, ok } from './harness.js';
import { allSongs, songById, advice, listSections } from '../songs/index.js';
import { NOEL } from '../songs/noel.js';
import { STAGES, songStagesFor, firstOfBars, helped } from '../lessons/stages.js';
import { buildTimeline } from '../play/timeline.js';

const M = window.Music;
const EPS = 1e-6;

test('catalogue : 18 morceaux, ids uniques', () => {
  const all = allSongs();
  eq(all.length, 18);
  eq(new Set(all.map((s) => s.id)).size, 18);
  eq(songById('jingle').title, 'Jingle Bells');
  eq(songById('ilestne').title, 'Il est né le divin enfant');
  eq(songById('rien'), null);
});
test('catalogue : chaque partition se lit', () => {
  allSongs().forEach((s) => { ok(M.parse(s.rh).notes.length > 0, s.id); if (s.lh) ok(M.parse(s.lh).notes.length > 0, s.id + ' gauche'); });
});
/* music.js n'est pas modifié (sa « gamme » finit sur une mesure incomplète) : on vérifie les nouveaux chants */
test('catalogue : les chants de Noël ont des mesures pleines', () => {
  NOEL.forEach((s) => {
    const r = M.parse(s.rh), l = s.lh ? M.parse(s.lh) : null;
    const len = Math.max(r.length, l ? l.length : 0), bar = s.bar || 4, pick = s.pickup || 0;
    /* dernière mesure complète, ou qui complète la levée */
    const full = Math.abs(((len - pick) % bar)) < EPS || Math.abs(len % bar) < EPS;
    ok(full, s.id + ' : ' + len + ' temps pour des mesures de ' + bar);
    if (l) ok(Math.abs(l.length - r.length) < EPS, s.id + ' : les deux mains finissent ensemble');
  });
});
test('catalogue : Noël, du domaine public, main droite entre 55 et 76', () => {
  eq(NOEL.length, 6);
  NOEL.forEach((s) => {
    eq(s.season, 'noel');
    ok(s.by && !/Octave/.test(s.by), s.id + ' : auteur du domaine public');
    const ms = M.parse(s.rh).notes.map((n) => n.m);
    ok(Math.min(...ms) >= 55 && Math.max(...ms) <= 76, s.id + ' : tessiture ' + Math.min(...ms) + '–' + Math.max(...ms));
  });
  ok(!allSongs().some((s) => /papa Noël|renne/i.test(s.title)), 'aucun chant protégé');
});
test('catalogue : conseil de niveau, jamais de verrou', () => {
  eq(advice({ level: 1 }), '');
  eq(advice({ level: 2 }), 'Conseillé après le chapitre 1');
  eq(advice({ level: 3 }), 'Conseillé après le chapitre 2');
});
test('catalogue : Noël en tête en décembre, à la fin en mars', () => {
  const dec = listSections(new Date(2026, 11, 7));
  eq(dec[0].title, 'Noël');
  ok(dec[0].songs.some((s) => s.id === 'jingle'), 'Jingle Bells est dans Noël');
  eq(dec.reduce((n, s) => n + s.songs.length, 0), 18);
  const levels = dec[1].songs.map((s) => s.level);
  eq(levels, [...levels].sort((a, b) => a - b));
  const mar = listSections(new Date(2027, 2, 1));
  eq(mar[mar.length - 1].title, 'Noël');
  eq(listSections(new Date(2027, 0, 6))[0].title, 'Noël');
  eq(listSections(new Date(2027, 0, 7)).at(-1).title, 'Noël');
});
test('étapes d’un morceau : les lumières s’éteignent, les notes tombent toujours', () => {
  eq(songStagesFor('adulte').map((s) => s.id), ['attente', 'r85', 'first85', 'lecture']);
  eq(songStagesFor('enfant').map((s) => s.id), ['attente', 'r85']);
  const f = STAGES.first85, l = STAGES.lecture;
  eq([f.mode, f.factor, f.lights, f.fingers], ['rythme', 0.85, 'first', false]);
  eq([l.mode, l.factor, l.lights, l.names, l.fingers], ['rythme', 1, 'none', false, false]);
  ok(l.fall !== false, 'l’étape 4 garde les notes qui tombent'); eq(l.label, 'en rythme, sans aides');
  eq(STAGES.r85.lights || 'all', 'all');
});
test('aides en plus que l’étape : lumières ou noms', () => {
  const l = STAGES.lecture, f = STAGES.first85, r = STAGES.r85;
  eq(helped(l, { lights: 'none', names: false }), false);
  eq(helped(l, { lights: 'first', names: false }), true, 'une lumière par mesure, c’est plus que rien');
  eq(helped(f, { lights: 'all', names: true }), true, 'toutes les lumières, c’est plus qu’une par mesure');
  eq(helped(l, { lights: 'none', names: true }), true, 'les noms');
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
