import { test, eq, ok } from './harness.js';
import { cover, glowOf } from '../ui/cover.js';

const S = (id, genre) => ({ id, genre, title: id });
const plain = (svg) => svg.replace(/cv\d+/g, 'cv');

test('pochette : un SVG, toujours le même pour un morceau', () => {
  const a = cover(S('neon', 'Électro')), b = cover(S('neon', 'Électro'));
  ok(a.startsWith('<svg') && /class="cov"/.test(a), 'svg'); eq(plain(a), plain(b), 'stable');
  ok(plain(cover(S('pulsar', 'Électro'))) !== plain(a), 'un autre morceau, une autre pochette');
});
test('pochette : un motif par genre, une pochette même sans genre connu', () => {
  const g = ['Électro', 'Classique', 'Traditionnel', 'Groove pop', 'Noël', 'Exercices'].map((x) => plain(cover(S('lune', x))));
  eq(new Set(g).size, 6, 'six motifs');
  ok(/<rect/.test(cover(S('xx', undefined))), 'repli');
  ok(/oklch/.test(glowOf(S('lune', 'Classique'))) && /oklch/.test(glowOf({ id: 'z' })), 'halo');
});
test('pochette : des id de dégradé uniques (le même morceau deux fois sur l’écran)', () => {
  const id = (svg) => svg.match(/id="(cv\d+)"/)[1];
  ok(id(cover(S('neon', 'Électro'))) !== id(cover(S('neon', 'Électro'))), 'ids différents');
  const svg = cover(S('neon', 'Électro')), gid = id(svg);
  ok(svg.includes('url(#' + gid + ')'), 'le fond utilise son dégradé');
});
