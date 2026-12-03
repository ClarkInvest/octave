import { test, eq, ok } from './harness.js';
import { createRunner } from '../lessons/runner.js';
import lesson1 from '../lessons/lesson1.js';
import { LESSONS, lessonById } from '../lessons/index.js';

const mini = () => ({
  id: 'T', title: 'Test', minutes: 1, next: null,
  parts: [
    { kind: 'decouvrir', steps: [{ text: 'a', expect: [60], light: [60] }] },
    { kind: 'essayer', steps: [{ text: 'b', expect: [36, 48, 72], light: [36, 48, 72], distinct: 2 }, { text: 'c', expect: [62], light: [62] }] },
    { kind: 'jouer', song: { title: 'S', rh: 'C4 D4 E4 C4', tempo: 80 } }
  ]
});

const playAll = (r, notes) => notes.map((n) => r.press(n));

test('déroulé : les parties s’enchaînent jusqu’à la fin', () => {
  const r = createRunner(mini());
  eq(r.state().kind, 'decouvrir');
  r.press(60);
  eq(r.state().kind, 'essayer');
  playAll(r, [36, 48, 62]);
  eq(r.state().kind, 'jouer');
  eq(r.state().partTotal, 4);
  playAll(r, [60, 62, 64, 60]);
  eq(r.state().done, true);
});

test('déroulé : une mauvaise note ne fait pas avancer', () => {
  const r = createRunner(mini());
  eq(r.press(61), 'wrong');
  eq(r.state().kind, 'decouvrir');
  eq(r.press(60), 'ok');
});

test('déroulé : « distinct » demande des notes différentes', () => {
  const r = createRunner(mini());
  r.press(60);
  eq(r.press(36), 'ok');
  eq(r.press(36), 'ignored');
  eq(r.state().partStep, 0);
  eq(r.press(48), 'ok');
  eq(r.state().partStep, 1);
});

test('déroulé : comptage du premier coup dans « jouer »', () => {
  const r = createRunner(mini());
  playAll(r, [60, 36, 48, 62]);
  playAll(r, [60, 65, 62, 64, 60]);
  eq(r.result(), { finished: true, firstTry: 3, total: 4 });
});

test('déroulé : les erreurs hors « jouer » ne comptent pas', () => {
  const r = createRunner(mini());
  playAll(r, [61, 60, 40, 36, 48, 63, 62]);
  playAll(r, [60, 62, 64, 60]);
  eq(r.result(), { finished: true, firstTry: 4, total: 4 });
});

test('déroulé : appuis après la fin ignorés', () => {
  const r = createRunner(mini());
  playAll(r, [60, 36, 48, 62, 60, 62, 64, 60]);
  eq(r.press(60), 'ignored');
});

test('leçon 1 : 3 parties, 16 notes sur Do Ré Mi', () => {
  eq(lesson1.parts.map((p) => p.kind), ['decouvrir', 'essayer', 'jouer']);
  const r = createRunner(lesson1);
  const n = window.Music.parse(lesson1.parts[2].song.rh).notes;
  eq(n.length, 16);
  ok(n.every((x) => [60, 62, 64].includes(x.m)), 'que Do, Ré, Mi');
  ok(r.state().step.say.length > 20, 'Découvrir a une phrase dite');
});

test('leçons : liste et recherche', () => {
  eq(LESSONS.length, 1);
  eq(lessonById('L1').title, 'Do, Ré, Mi');
  eq(lessonById('L9'), null);
});
