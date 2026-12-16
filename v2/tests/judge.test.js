import { test, eq } from './harness.js';
import { grade, noteScore, createRhythmJudge, createWaitJudge, WINDOWS } from '../play/judge.js';
import { buildTimeline } from '../play/timeline.js';
import { starsFor } from '../lessons/score.js';

const tl = () => buildTimeline({ rh: 'C4 D4 E4:2', tempo: 60 });
const rj = (src) => createRhythmJudge(tl(), { beatMs: 1000, src });

test('juge : fenêtres', () => {
  eq(WINDOWS, { good: 150, near: 300, mic: 100, kid: { good: 200, near: 350 } });
  eq(grade(-150, 'midi'), 'good'); eq(grade(-151, 'midi'), 'early'); eq(grade(300, 'midi'), 'late'); eq(grade(301, 'midi'), 'miss');
});
test('juge : micro élargi de 100 ms', () => { eq(grade(250, 'micro'), 'good'); eq(grade(400, 'micro'), 'late'); eq(grade(401, 'micro'), 'miss'); });
test('juge : note partielle', () => {
  eq(noteScore({ hit: true, grade: 'good', held: 1 }), 1); eq(noteScore({ hit: true, grade: 'late', held: 1 }), 0.5);
  eq(noteScore({ hit: true, grade: 'good', held: 0.5 }), 0.5); eq(noteScore({ hit: true, grade: 'good', held: null }), 1);
  eq(noteScore({ hit: false }), 0);
});
test('juge rythme : tout juste = précision 1', () => {
  const j = rj();
  eq(j.press(60, 0), 'hit'); j.release(60, 900); eq(j.press(62, 1000), 'hit'); j.release(62, 1950);
  eq(j.press(64, 2000), 'hit'); j.release(64, 3900);
  eq(j.done(3500), false); j.close(4400); eq(j.done(4400), true);
  eq(j.result().accuracy, 1); eq(j.result().mode, 'rythme');
});
test('juge rythme : fausse note puis bonne note dans la fenêtre', () => {
  const j = rj();
  j.press(60, 0); eq(j.press(61, 990), 'wrong'); eq(j.press(62, 1010), 'hit');
  eq(j.result().notes[1].wrong, [61]); eq(j.result().notes[1].grade, 'good');
});
test('juge rythme : note oubliée = ratée à la fermeture', () => {
  const j = rj(); j.press(60, 0); j.close(1400);
  eq(j.result().notes[1].grade, 'miss'); eq(j.result().notes[1].hit, false); eq(j.result().notes[2].grade, undefined);
});
test('juge rythme : rebond de touche compté une fois', () => {
  const j = rj(); eq(j.press(60, 0), 'hit'); eq(j.press(60, 35), 'extra');
  eq(j.result().notes[0].wrong, []); eq(j.result().extras, 1);
});
test('juge rythme : en avance et en retard', () => {
  const j = rj(); j.press(60, -200); j.press(62, 1250);
  eq(j.result().notes[0].grade, 'early'); eq(j.result().notes[0].delta, -200); eq(j.result().notes[1].grade, 'late');
});
test('juge rythme : blanche écourtée = 0,5', () => {
  const j = rj(); j.press(64, 2000); j.release(64, 2900);
  eq(noteScore(j.result().notes[2]), 0.5);
});
test('juge rythme : une noire lâchée tôt reste juste', () => {
  const j = rj(); j.press(60, 0); j.release(60, 80);
  eq(j.result().notes[0].held, null); eq(noteScore(j.result().notes[0]), 1);
});
test('juge rythme : micro, durée non jugée', () => {
  const j = rj('micro'); j.press(64, 2000); j.release(64, 2100);
  eq(j.result().notes[2].held, null); eq(noteScore(j.result().notes[2]), 1);
});
test('juge rythme : note hors de toute fenêtre = extra', () => {
  const j = rj(); eq(j.press(70, 500), 'extra');
});
test('juge attente : premier coup', () => {
  const w = createWaitJudge(tl());
  eq(w.expected().map((n) => n.m), [60]);
  eq(w.press(62), 'wrong'); eq(w.press(60), 'ok'); eq(w.press(62), 'ok'); eq(w.done(), false); eq(w.press(64), 'ok');
  eq(w.done(), true); eq(w.result().accuracy, 2 / 3); eq(w.result().notes[0].firstTry, false); eq(w.result().notes[0].wrong, [62]);
  eq(w.press(60), 'ignored');
});
test('juge attente : accord = toutes les notes du groupe', () => {
  const w = createWaitJudge(buildTimeline({ rh: 'C4+E4 G4', tempo: 60 }));
  eq(w.expected().length, 2); eq(w.press(64), 'ok'); eq(w.expected().map((n) => n.m), [60]); eq(w.press(64), 'ignored');
});
test('étoiles par précision', () => { eq(starsFor(0.79), 1); eq(starsFor(0.8), 2); eq(starsFor(0.95), 3); });

/* 2.23 : le morceau t'attend */
const tl5 = () => buildTimeline({ rh: 'C4 D4 E4 F4 G4:2', tempo: 60 });
test('juge : deux notes ratées de suite', () => {
  const j = createRhythmJudge(tl5(), { beatMs: 1000 });
  j.press(60, 0); j.close(1400);
  eq(j.missRun(), { n: 1, t: 1, bar: 1 }); j.close(2400);
  eq(j.missRun(), { n: 2, t: 2, bar: 1 });
  eq(j.upcoming().map((n) => n.m), [65]);
});
test('juge : une réussite entre deux ratés remet le compteur à zéro', () => {
  const j = createRhythmJudge(tl5(), { beatMs: 1000 });
  j.press(60, 0); j.close(1400); j.press(64, 2000); j.close(3400);
  eq(j.missRun().n, 1);
});
test('juge : missRun ne compte que ce qui suit « since »', () => {
  const j = createRhythmJudge(tl5(), { beatMs: 1000 });
  j.close(2400);                                  /* Do, Ré, Mi ratés */
  eq(j.missRun().n, 3); eq(j.missRun(1).n, 1);    /* après le temps 1 : seul Mi */
  eq(j.missRun(2), { n: 0, t: 2, bar: 0 });
});
test('juge : un accord raté d’un coup compte pour un seul groupe', () => {
  const j = createRhythmJudge(buildTimeline({ rh: 'C4+E4+G4 D4 E4:2', tempo: 60 }), { beatMs: 1000 });
  j.close(400);
  eq(j.missRun().n, 1); eq(j.upcoming().map((n) => n.m), [62]);
});
test('juge : plus de note à venir à la fin', () => {
  const j = createRhythmJudge(buildTimeline({ rh: 'C4 D4', tempo: 60 }), { beatMs: 1000 });
  j.close(2400);
  eq(j.missRun().n, 2); eq(j.upcoming(), []);
});
