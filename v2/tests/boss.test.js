import { test, eq, ok } from './harness.js';
import { bossBar, setLife } from '../ui/boss.js';

const el = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; };

test('boss : portrait fixe de Kaze, barre de vie pleine, deux manches', () => {
  const b = el(bossBar(12, { wins: 0, need: 2 }));
  ok(b.classList.contains('boss'), 'bandeau'); ok(b.querySelector('svg'), 'Kaze');
  eq(b.querySelector('.boss-life i').style.width, '100%');
  eq(b.querySelectorAll('.boss-wins i').length, 2); eq(b.querySelectorAll('.boss-wins i.on').length, 0);
  ok(/vie de Kaze/i.test(b.querySelector('.boss-life').getAttribute('aria-label')), 'accessible');
});
test('boss : une manche déjà gagnée est cochée', () => {
  eq(el(bossBar(12, { wins: 1, need: 2 })).querySelectorAll('.boss-wins i.on').length, 1);
});
test('boss : chaque bonne note retire un cran, sans descendre sous zéro', () => {
  const b = el(bossBar(4, { wins: 0, need: 2 }));
  setLife(b, 1, 4); eq(b.querySelector('.boss-life i').style.width, '75%');
  setLife(b, 4, 4); eq(b.querySelector('.boss-life i').style.width, '0%');
  setLife(b, 9, 4); eq(b.querySelector('.boss-life i').style.width, '0%');
  setLife(null, 1, 4); ok(true, 'sans bandeau, rien ne plante');
});
test('boss : moi, l’avatar avant Kaze ; sans moi la sortie est inchangée', () => {
  const b = el(bossBar(10, { me: '<svg class="x"></svg>' }));
  ok(b.querySelector('.boss-me svg.x'), 'avatar');
  ok(b.firstElementChild.classList.contains('boss-me'), 'en premier');
  ok(b.querySelector('.boss-me').nextElementSibling.matches('svg'), 'puis Kaze');
  ok(!bossBar(10).includes('boss-me'), 'sans moi : rien');
});
