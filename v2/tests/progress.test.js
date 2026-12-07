import { test, eq, ok } from './harness.js';
import { progressSummary, progressChart } from '../ui/progress-chart.js';

/* les essais sont rangés du plus récent au plus ancien, comme dans la sauvegarde */
const T = (accs, f) => accs.map((acc, i) => ({ at: 1e12 - i * 1e6, acc, stage: 1, ...(f ? { f } : {}) }));
const parse = (s) => new DOMParser().parseFromString(s, 'image/svg+xml').documentElement;

test('progression : moins de deux essais = inviter à jouer', () => {
  ok(/deux fois/.test(progressSummary([], { kid: false }).text));
  ok(/deux fois/.test(progressSummary(T([0.8]), { kid: true }).text));
});
test('progression adulte : record et moyennes des 5 derniers contre les 5 d’avant', () => {
  const t = progressSummary(T([0.9, 0.85, 0.8, 0.84, 0.82, 0.7, 0.72, 0.68, 0.75, 0.7, 0.5]), { kid: false }).text;
  ok(/Ton record : 90 %/.test(t), t);
  ok(/5 derniers essais : 84 % en moyenne/.test(t), t); ok(/71 % pour les 5 d’avant/.test(t), t);
});
test('progression adulte : peu d’essais = une seule moyenne', () => {
  const t = progressSummary(T([0.9, 0.7, 0.8]), { kid: false }).text;
  ok(/3 derniers essais : 80 % en moyenne/.test(t), t); ok(!/d’avant/.test(t), t);
});
test('progression enfant : une phrase simple, sans moyenne', () => {
  const up = progressSummary(T([0.9, 0.85, 0.6, 0.5]), { kid: true }).text;
  ok(/de mieux en mieux/.test(up), up); ok(!/moyenne/.test(up), 'pas de moyenne');
  ok(/ça vient/.test(progressSummary(T([0.5, 0.6, 0.85, 0.9]), { kid: true }).text));
});
test('courbe : un point par essai, le plus ancien à gauche, repères 80 % et 95 %', () => {
  const svg = parse(progressChart(T([0.9, 0.5, 0.7], 0.75)));
  const dots = [...svg.querySelectorAll('circle')];
  eq(dots.length, 3);
  ok(+dots[0].getAttribute('cx') < +dots[2].getAttribute('cx'), 'de gauche à droite');
  eq(dots[2].querySelector('title').textContent, '90 % à 75 % du tempo', 'le plus récent à droite');
  ok(+dots[1].getAttribute('cy') > +dots[2].getAttribute('cy'), '50 % plus bas que 90 %');
  eq(svg.querySelectorAll('.ref').length, 2);
  ok(svg.getAttribute('role') === 'img' && /précision/i.test(svg.getAttribute('aria-label')), 'accessible');
});
test('courbe : l’échelle part de 50 % (ou plus bas si besoin), pour ne pas écraser la courbe en haut', () => {
  const svg = parse(progressChart(T([0.91, 0.6])));
  eq(svg.querySelector('.floor-label').textContent, '50');
  const low = svg.querySelectorAll('circle')[0]; /* le plus ancien, 60 % */
  ok(+low.getAttribute('cy') > 180 * 0.6, 'le point à 60 % est dans le bas du graphique');
  eq(parse(progressChart(T([0.9, 0.32]))).querySelector('.floor-label').textContent, '30');
});
test('courbe : sans vitesse connue, seulement la précision', () => {
  const svg = parse(progressChart(T([0.9, 0.6])));
  eq(svg.querySelectorAll('circle')[1].querySelector('title').textContent, '90 %');
});
