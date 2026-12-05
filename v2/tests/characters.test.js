import { test, eq, ok } from './harness.js';
import { boule, kaze, KAZE } from '../ui/characters.js';

const parse = (svg) => { const d = document.createElement('div'); d.innerHTML = svg; return d.firstElementChild; };
const ids = (svg) => [...parse(svg).querySelectorAll('[id]')].map((e) => e.id);

test('personnages : Boule, trois humeurs', () => {
  for (const m of ['calme', 'contente', 'oups']) {
    const s = parse(boule(m));
    ok(s.classList.contains('char') && s.classList.contains('boule') && s.classList.contains('m-' + m), 'classes ' + m);
    eq(s.getAttribute('aria-label'), 'Boule');
  }
});

test('personnages : humeur inconnue → calme', () => {
  ok(parse(boule('xyz')).classList.contains('m-calme'), 'boule');
  ok(parse(kaze()).classList.contains('m-calme'), 'kaze par défaut');
  ok(parse(kaze('xyz')).classList.contains('m-calme'), 'kaze inconnu');
});

test('personnages : Kaze, ses signes à lui', () => {
  eq(KAZE, 'Kaze');
  for (const m of ['calme', 'defi', 'salut']) {
    const s = parse(kaze(m));
    ok(s.classList.contains('kaze') && s.classList.contains('m-' + m), 'classes ' + m);
    eq(s.getAttribute('aria-label'), 'Kaze, le chat sabreur');
    eq(s.querySelector('.meche')?.getAttribute('fill'), '#F2F0FF', 'mèche argent');
    ok(s.querySelector('.cicatrice'), 'cicatrice');
    eq(s.querySelectorAll('.katana').length, 1, 'un seul katana');
    ok(!s.querySelector('.bandeau'), 'pas de bandeau');
  }
});

test('personnages : deux Boule à l’écran, ids distincts', () => {
  const a = ids(boule()), b = ids(boule());
  ok(a.every((x) => !b.includes(x)), 'ids partagés : ' + a.filter((x) => b.includes(x)).join(', '));
});

test('personnages : mouvement réduit coupe les animations', async () => {
  const css = await (await fetch('kid.css', { cache: 'no-store' })).text();
  const block = css.split('prefers-reduced-motion')[1] || '';
  ok(/animation:\s*none/.test(block), 'bloc mouvement réduit');
});
