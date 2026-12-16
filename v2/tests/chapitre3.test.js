/* Chapitre 3 « Deux mains » (2.18) : les étapes main droite / main gauche, et le contenu des leçons L14 à L19. */
import { test, eq, ok, fakeStorage } from './harness.js';
import { STAGES, stagesFor } from '../lessons/stages.js';
import { LESSONS, CHAPTERS, chapterLessons, chapterOf, nextLesson } from '../lessons/index.js';
import * as play from '../screens/play.js';
import { createStore } from '../store.js';
import { advice } from '../songs/index.js';

const M = window.Music;
const steps = (parts) => parts.flatMap((p) => p.steps);
const full = (str, bar, pickup) => { const len = M.parse(str).length; return Math.abs((len - pickup) / bar - Math.round((len - pickup) / bar)) < 1e-6; };

test('étapes : main droite seule, main gauche seule', () => {
  eq(STAGES.md, { id: 'md', label: 'main droite seule, lent', mode: 'attente', factor: 0.7, names: true, fingers: true, hands: 'd' });
  eq(STAGES.mg, { id: 'mg', label: 'main gauche seule, lent', mode: 'attente', factor: 0.7, names: true, fingers: true, hands: 'g' });
});

test('chapitre 3 : Deux mains, Le festival, L14 à L19', () => {
  const c = CHAPTERS[2];
  eq([c.n, c.title, c.kid, c.size], [3, 'Deux mains', 'Le festival', 6]);
  eq(chapterLessons(c).map((l) => [l.id, l.n]), [['L14', 14], ['L15', 15], ['L16', 16], ['L17', 17], ['L18', 18], ['L19', 19]]);
  eq(chapterLessons(c).map((l) => l.title), ['La clé de fa', 'Les mains se répondent', 'Une note tenue', 'La basse', 'Les croches', 'Le concert']);
  eq(chapterOf('L19').n, 3); eq(nextLesson('L13').id, 'L14'); eq(nextLesson('L19'), null);
  eq(LESSONS.length, 19);
});

test('chapitre 3 : main droite, main gauche, puis les deux (L16 à L19)', () => chapterLessons(CHAPTERS[2]).forEach((l) => {
  const together = ['L16', 'L17', 'L18', 'L19'].includes(l.id);
  eq(stagesFor(l, 'adulte').map((s) => s.id), together ? ['md', 'mg', 'attente', 'r70', 'r85', 'r100'] : ['attente', 'r85', 'r100'], l.id + ' adulte');
  eq(stagesFor(l, 'enfant').map((s) => s.id), together ? ['mg', 'attente', 'r85'] : ['attente', 'r85'], l.id + ' enfant');
  ok(l.song.rh && l.song.lh, l.id + ' : deux mains');
  if (together) {
    /* au moins une note de chaque main sonne en même temps qu'une note de l'autre */
    const r = M.parse(l.song.rh).notes, g = M.parse(l.song.lh).notes;
    ok(r.some((a) => g.some((b) => a.t < b.t + b.d - 1e-6 && b.t < a.t + a.d - 1e-6)), l.id + ' : les mains jouent ensemble');
  }
}));

test('chapitre 3 : mesures pleines, mains de même longueur', () => chapterLessons(CHAPTERS[2]).forEach((l) => {
  const s = l.song;
  [s.rh, s.lh].forEach((x) => ok(full(x, s.bar || 4, s.pickup || 0), l.id + ' morceau : ' + x));
  eq(M.parse(s.rh).length, M.parse(s.lh).length, l.id + ' : mains de même longueur');
  steps([...l.adulte.parts, ...l.enfant.parts]).filter((st) => st.type === 'play').forEach((st) => {
    [st.rh, st.lh].filter(Boolean).forEach((x) => ok(full(x, st.bar || 4, st.pickup || 0), l.id + ' exercice : ' + x));
    if (st.rh && st.lh) eq(M.parse(st.rh).length, M.parse(st.lh).length, l.id + ' exercice : mains de même longueur');
  });
}));

test('chapitre 3 : la clé de fa se lit, et la croche apparaît', () => {
  const l14 = LESSONS.find((l) => l.id === 'L14');
  ok(steps(l14.adulte.parts).filter((s) => s.staff?.clef === 'fa').length >= 5, 'L14 : lectures en clé de fa');
  const l18 = LESSONS.find((l) => l.id === 'L18');
  ok(M.parse(l18.song.rh).notes.some((n) => Math.abs(n.d - 0.5) < 1e-6), 'L18 : des croches');
  eq(advice({ level: 4 }), 'Conseillé après le chapitre 3');
});

test('jeu : l’étape « main gauche seule » ne monte que la main gauche', () => {
  const LT = { id: 'LT', n: 99, title: 'T', notion: 't',
    song: { title: 'Deux', by: 'Création Octave', rh: 'C4 D4 E4 F4', lh: 'C3:4', tempo: 80 },
    adulte: { stages: ['md', 'mg', 'attente'], parts: [] }, enfant: { stages: ['attente', 'r85'], parts: [] } };
  const store = createStore(fakeStorage());
  store.addProfile('Axel', 'adulte');
  store.setProgress('LT', { stage: 1 });
  const views = [];
  const playView = (el, opts) => { const v = { opts, start() {}, stop() {}, running: () => false, paused: () => false, kb: { setLit() {} } }; views.push(v); return v; };
  const ctx = { store, kid: () => false, say() {}, voice: { hush() {} }, go() {}, input: { source: () => 'ecran' },
    lessonById: (id) => (id === 'LT' ? LT : null), nextLesson: () => null, playView };
  const root = document.createElement('div');
  document.body.appendChild(root);
  const end = play.render(root, ctx, 'LT');
  const v = views[views.length - 1];
  eq(v.opts.tl.notes.map((n) => n.h), ['g']); eq(v.opts.mode, 'attente');
  ok(/main gauche seule/.test(root.querySelector('#sub').textContent), 'l’en-tête le dit');
  end(); root.remove();
});
