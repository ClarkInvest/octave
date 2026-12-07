import { test, eq, ok } from './harness.js';
import { tourMap } from '../ui/tour.js';
import { CHAPTERS, chapterLessons } from '../lessons/index.js';

const LESSONS = chapterLessons(CHAPTERS[0]);

const parse = (svg) => { const d = document.createElement('div'); d.innerHTML = svg; return d.firstElementChild; };
const state = (l) => (['L1', 'L2'].includes(l.id) ? 'done' : l.id === 'L3' ? 'now' : 'next');

test('tournée : 7 dates, états', () => {
  const s = parse(tourMap(LESSONS, state));
  ok(s.classList.contains('tour'), 'classe tour');
  eq(s.querySelectorAll('.stop').length, 7);
  eq(s.querySelectorAll('.stop.done').length, 2);
  eq(s.querySelector('.stop.now')?.dataset.id, 'L3');
  eq(s.getAttribute('aria-label'), 'Tournée : 2 dates jouées sur 7');
});

test('tournée : la dernière date est le concert', () => {
  const stops = parse(tourMap(LESSONS, state)).querySelectorAll('.stop');
  const last = stops[stops.length - 1];
  ok(last.classList.contains('concert'), 'classe concert');
  ok(/Concert/.test(last.textContent), 'mot Concert');
  ok(!stops[0].classList.contains('concert'), 'seule la dernière');
});

test('tournée : une seule date jouée → au singulier', () => {
  const s = parse(tourMap(LESSONS, (l) => (l.id === 'L1' ? 'done' : l.id === 'L2' ? 'now' : 'next')));
  eq(s.getAttribute('aria-label'), 'Tournée : 1 date jouée sur 7');
});
