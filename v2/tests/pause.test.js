import { test, eq, ok } from './harness.js';
import { openPause } from '../ui/pause.js';
import { STAGES, helped } from '../lessons/stages.js';

/* ouvre la feuille et note les appels */
function show(extra = {}) {
  const log = [];
  const sheet = openPause({
    kid: false, playing: true, trial: { factor: 0.85, lights: 'all', names: true },
    prefs: { lights: true, fall: true, metro: true, wait: true }, helped: null,
    onResume: () => log.push(['resume']), onRestart: (t) => log.push(['restart', t]), onClose: (t) => log.push(['close', t]),
    onQuit: () => log.push(['quit']), onPref: (k, v) => log.push(['pref', k, v]), ...extra
  });
  const el = document.querySelector('.sheet.pause');
  const q = (s) => el.querySelector(s);
  const click = (s) => q(s).click();
  return { sheet, el, q, click, log, gone: () => !document.querySelector('.sheet.pause') };
}

test('pause : reprendre, recommencer, quitter', () => {
  const s = show();
  ok(/Pause/.test(s.q('h3').textContent), 'titre');
  ok(s.q('#p-resume') && s.q('#p-restart') && s.q('#p-quit'), 'les trois boutons');
  s.click('#p-resume'); eq(s.log, [['resume']]); ok(s.gone(), 'la feuille se ferme');
});
test('pause : changer la vitesse = recommencer avec ces réglages', () => {
  const s = show();
  eq(s.q('#p-speed').textContent, '85 %');
  s.click('#p-faster'); eq(s.q('#p-speed').textContent, '90 %');
  ok(!s.q('#p-resume'), 'plus de reprise : le réglage change l’essai');
  eq(s.q('#p-restart').textContent, 'Recommencer avec ces réglages');
  s.click('#p-restart'); eq(s.log, [['restart', { factor: 0.9, lights: 'all', names: true }]]); ok(s.gone());
});
test('pause : la vitesse reste entre 50 et 120 %', () => {
  const s = show({ trial: { factor: 0.5, lights: 'all', names: true } });
  ok(s.q('#p-slower').disabled, 'pas sous 50 %'); s.sheet.close();
  const t = show({ trial: { factor: 1.2, lights: 'all', names: true } });
  ok(t.q('#p-faster').disabled, 'pas au-dessus de 120 %'); t.sheet.close();
});
test('pause : lumières et noms de cet essai, avec l’avertissement des aides en plus', () => {
  const st = STAGES.lecture;
  const s = show({ trial: { factor: 1, lights: 'none', names: false }, helped: (t) => helped(st, t) });
  ok(!s.q('.p-helped'), 'pas d’avertissement aux aides de l’étape');
  s.click('[data-lights="first"]');
  ok(s.q('[data-lights="first"]').getAttribute('aria-pressed') === 'true', 'choix marqué');
  ok(/ne validera pas l’étape/.test(s.q('.p-helped').textContent), 'avertissement');
  s.click('[data-names="1"]'); s.click('#p-restart');
  eq(s.log.at(-1), ['restart', { factor: 1, lights: 'first', names: true }]);
});
test('pause : réglages toujours gardés', () => {
  const s = show();
  s.click('[data-pref="metro"]'); eq(s.log.at(-1), ['pref', 'metro', false]);
  ok(s.q('[data-pref="metro"]').getAttribute('aria-pressed') === 'false', 'interrupteur à jour');
  ok(!s.q('#p-resume'), 'le métronome change l’essai : on recommence');
  s.sheet.close();
  const t = show();
  t.click('[data-pref="lights"]'); eq(t.log.at(-1), ['pref', 'lights', false]);
  ok(t.q('#p-resume'), 'les lumières du Casio se coupent sans recommencer'); t.sheet.close();
});
test('pause : entre deux essais, « Réglages » sans reprise', () => {
  const s = show({ playing: false });
  ok(/Réglages/.test(s.q('h3').textContent), 'titre'); ok(!s.q('#p-resume') && !s.q('#p-restart'), 'pas d’essai');
  s.click('#p-faster'); s.click('#p-close');
  eq(s.log, [['close', { factor: 0.9, lights: 'all', names: true }]]); ok(s.gone());
});
test('pause enfant : peu de choix, de gros boutons', () => {
  const s = show({ kid: true });
  ok(s.q('#p-resume') && s.q('#p-restart') && s.q('#p-quit'), 'reprendre, recommencer, quitter');
  ok(/Plus lent/.test(s.q('#p-slower').textContent) && /Plus vite/.test(s.q('#p-faster').textContent), 'plus lent, plus vite');
  ok(!s.q('[data-lights]') && !s.q('[data-names]'), 'pas de choix d’aides');
  ok(s.q('[data-pref="lights"]') && !s.q('[data-pref="fall"]') && !s.q('[data-pref="metro"]'), 'seulement les lumières du Casio');
  s.sheet.close();
});
test('pause d’une leçon : pas de réglages de l’essai', () => {
  const s = show({ trial: null, quitLabel: 'Quitter la leçon' });
  ok(!s.q('#p-speed') && !s.q('[data-lights]'), 'rien sur l’essai');
  ok(s.q('[data-pref="fall"]'), 'les réglages toujours gardés'); eq(s.q('#p-quit').textContent, 'Quitter la leçon');
  s.click('#p-quit'); eq(s.log, [['quit']]);
});
test('pause : toucher le fond reprend l’essai', () => {
  const s = show();
  s.el.click(); eq(s.log, [['resume']]); ok(s.gone());
});

/* 2.23 : « M’attendre si je me trompe » */
test('pause : l’adulte règle l’attente sans recommencer', () => {
  const s = show();
  ok(/M’attendre si je me trompe/.test(s.q('[data-pref="wait"]').textContent), 'interrupteur');
  s.click('[data-pref="wait"]'); eq(s.log.at(-1), ['pref', 'wait', false]);
  ok(s.q('#p-resume'), 'Reprendre reste'); s.sheet.close();
  const k = show({ kid: true }); ok(!k.q('[data-pref="wait"]'), 'pas pour l’enfant'); k.sheet.close();
  const b = show({ prefs: { lights: true, fall: true, metro: true } }); ok(!b.q('[data-pref="wait"]'), 'absent sans prefs.wait'); b.sheet.close();
});
