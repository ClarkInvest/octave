import { test, eq, ok } from './harness.js';
import { LESSONS, CHAPTERS, nextLesson } from '../lessons/index.js';
import { createRunner } from '../lessons/runner.js';

const BY = ['Création Octave', 'Chanson traditionnelle', 'Exercice', 'Beethoven (domaine public)'];
const steps = (parts) => parts.flatMap((p) => p.steps);
const words = (parts) => steps(parts).flatMap((s) => [s.say, s.text, s.question, s.explain, ...(s.choices || [])]).concat(parts.map((p) => p.label)).filter(Boolean).join(' ').toLowerCase();
const songNotes = (rh = '', lh = '') => [rh, lh].filter(Boolean).flatMap((x) => window.Music.parse(x).notes.map((n) => n.m));

test('chapitre 1 : 7 leçons L1 à L7', () => {
  eq(LESSONS.map((l) => l.id), ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7']);
  eq(LESSONS.map((l) => l.n), [1, 2, 3, 4, 5, 6, 7]); eq(CHAPTERS[0].size, 7);
});
test('contenu : deux versions et un morceau', () => LESSONS.forEach((l) => {
  ok(l.title && l.notion && l.keys?.length && l.terms?.length, l.id + ' : titre, notion, touches, termes');
  ok(l.adulte.parts.length && l.enfant.parts.length && l.enfant.mission, l.id + ' : deux versions');
  ok(l.song.rh && l.song.tempo && l.song.title, l.id + ' : morceau');
  ok(l.adulte.stages.length && l.enfant.stages.length && l.adulte.minutes && l.enfant.minutes, l.id + ' : étapes et durée');
}));
test('contenu : blocs adulte', () => LESSONS.forEach((l) => {
  const kinds = l.adulte.parts.map((p) => p.kind);
  const need = l.id === 'L1' ? ['decouvrir', 'technique', 'lecture', 'theorie'] : ['decouvrir', 'technique', 'lecture', 'rythme', 'theorie'];
  eq(kinds, need);
  ok(l.adulte.parts.every((p) => p.kind === 'decouvrir' || p.label), l.id + ' : libellés des blocs');
  eq(l.id === 'L1' ? l.adulte.stages : l.adulte.stages.length, l.id === 'L1' ? ['attente'] : 3);
}));
test('contenu : défis enfant courts', () => LESSONS.forEach((l) => {
  ok(l.enfant.parts.length >= 3, l.id + ' : 3 défis au moins');
  l.enfant.parts.forEach((p) => {
    ok(p.kind === 'defi' && p.label, l.id + ' : défi avec un nom');
    ok(p.steps.length <= 12, l.id + ' ' + p.label + ' : 12 pas au plus');
    p.steps.forEach((s) => ok((s.say || '').length <= 120 && (s.text || '').length <= 120, l.id + ' : phrase courte « ' + (s.say || s.text) + ' »'));
  });
}));
test('contenu : vrais termes dans les deux versions', () => LESSONS.forEach((l) => {
  const a = words(l.adulte.parts), k = words(l.enfant.parts) + ' ' + l.enfant.mission.toLowerCase();
  l.terms.forEach((t) => { ok(a.includes(t.toLowerCase()), l.id + ' adulte : « ' + t + ' »'); ok(k.includes(t.toLowerCase()), l.id + ' enfant : « ' + t + ' »'); });
}));
test('contenu : droit d’auteur', () => LESSONS.forEach((l) => ok(BY.includes(l.song.by), l.id + ' : ' + l.song.by)));
test('contenu : jouable sur le clavier du téléphone', () => LESSONS.forEach((l) => {
  const all = songNotes(l.song.rh, l.song.lh);
  [...l.adulte.parts, ...l.enfant.parts].forEach((p) => p.steps.forEach((s) => all.push(...(s.expect || []), ...(s.demo || []), ...songNotes(s.rh, s.lh))));
  ok(all.every((m) => m >= 48 && m <= 72), l.id + ' : ' + all.filter((m) => m < 48 || m > 72).join(','));
}));
test('contenu : quiz valides', () => LESSONS.forEach((l) => steps([...l.adulte.parts, ...l.enfant.parts]).filter((s) => s.type === 'quiz')
  .forEach((s) => ok(s.answer >= 0 && s.answer < s.choices.length && s.explain, l.id + ' : ' + s.question))));
test('contenu : un robot finit chaque leçon, adulte et enfant', () => LESSONS.forEach((l) => ['adulte', 'enfant'].forEach((v) => {
  const r = createRunner(l[v].parts);
  for (let guard = 0; guard < 500 && !r.state().done; guard++) {
    const s = r.state().step, t = s.type || 'note';
    if (t === 'quiz') r.answer(s.answer);
    else if (t === 'play') r.complete({ accuracy: 1 });
    else if (t === 'hold') { r.press(s.expect[0]); r.release(s.expect[0], s.ms + 10); }
    else if (s.distinct) s.expect.slice(0, s.distinct).forEach((m) => r.press(m));
    else r.press(s.expect[0]);
  }
  ok(r.state().done, l.id + ' ' + v + ' : fini');
})));
test('contenu : 3 nouvelles notes au plus par leçon (enfant)', () => {
  const seen = new Set();
  LESSONS.forEach((l) => {
    const mine = new Set(steps(l.enfant.parts).flatMap((s) => s.expect || []).filter((m) => m % 12 !== 0));
    const fresh = [...mine].filter((m) => !seen.has(m));
    ok(fresh.length <= 3, l.id + ' : ' + fresh.join(','));
    mine.forEach((m) => seen.add(m));
  });
});
test('contenu : nextLesson', () => { eq(nextLesson('L1').id, 'L2'); eq(nextLesson('L7'), null); });
