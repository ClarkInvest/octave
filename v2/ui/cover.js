/* Pochettes générées (2.15) : un motif par genre, couleurs et formes tirées de l'id, donc toujours la même pochette
   pour un morceau. Chaque appel a son propre id de dégradé (le même morceau peut paraître deux fois sur l'écran). */

const HUES = { 'Électro': [285, 195], 'Classique': [55, 330], 'Traditionnel': [165, 70], 'Groove pop': [335, 45], 'Noël': [15, 150], 'Exercices': [95, 250] };
const hues = (s) => HUES[s.genre] || HUES.Exercices;
let n = 0;

export function hash(str) { let h = 2166136261; for (const c of String(str)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }

/** la couleur du halo d'une pochette */
export const glowOf = (s) => 'oklch(0.6 0.22 ' + hues(s)[1] + ')';

function art(s, h, c1) {
  const r = (k) => ((h >>> k) & 255) / 255, v = h % 3;
  let a = '';
  switch (s.genre) {
    case 'Électro':
      if (v === 1) for (let i = 0; i < 12; i++) a += '<path d="M' + (50 + (i - 5.5) * 4) + ' 46 L' + (50 + (i - 5.5) * 22) + ' 104" stroke="' + c1 + '" stroke-width=".7" opacity=".7"/><path d="M0 ' + (48 + i * i * 0.45).toFixed(1) + 'H100" stroke="' + c1 + '" stroke-width=".6" opacity="' + (0.25 + i * 0.05).toFixed(2) + '"/>';
      else if (v === 2) for (let i = 0; i < 5; i++) { let d = 'M0 ' + (30 + i * 11); for (let x = 0; x <= 100; x += 4) d += ' L' + x + ' ' + (30 + i * 11 + Math.sin(x / (5 + i + r(4) * 4) + i) * (3 + i * 1.6)).toFixed(1); a += '<path d="' + d + '" fill="none" stroke="' + (i === 2 ? '#fff' : c1) + '" stroke-width="' + (i === 2 ? 1.6 : 0.9) + '" opacity=".85"/>'; }
      else for (let i = 0; i < 7; i++) a += '<circle cx="' + (28 + r(3) * 44).toFixed(1) + '" cy="' + (30 + r(11) * 40).toFixed(1) + '" r="' + (6 + i * 9) + '" fill="none" stroke="' + c1 + '" stroke-width="' + (i % 2 ? 0.8 : 1.8) + '" opacity="' + (1 - i * 0.12).toFixed(2) + '"/>';
      break;
    case 'Classique':
      for (let i = 0; i < 6; i++) { const y = 26 + i * 10, k = 6 + r(i * 3) * 12; a += '<path d="M-5 ' + y + ' C 25 ' + (y - k).toFixed(1) + ', 45 ' + (y + k).toFixed(1) + ', 105 ' + (y - k / 2).toFixed(1) + '" fill="none" stroke="' + (i % 2 ? c1 : '#fff') + '" stroke-width="' + (i === 2 ? 2.2 : 0.9) + '" opacity="' + (0.35 + i * 0.1).toFixed(2) + '"/>'; }
      break;
    case 'Groove pop':
      for (let i = 0; i < 9; i++) { const hg = 18 + ((h >>> (i * 3)) % 60); a += '<rect x="' + (8 + i * 9.6).toFixed(1) + '" y="' + (90 - hg) + '" width="6" height="' + hg + '" rx="3" fill="' + (i % 3 ? c1 : '#fff') + '" opacity="' + (0.55 + (i % 3) * 0.2).toFixed(2) + '"/>'; }
      break;
    case 'Traditionnel':
      for (let i = 0; i < 5; i++) a += '<ellipse cx="' + (20 + i * 15 + r(i) * 10).toFixed(1) + '" cy="' + (100 + i * 3) + '" rx="' + (40 - i * 3) + '" ry="' + (44 - i * 6) + '" fill="' + c1 + '" opacity="' + (0.14 + i * 0.12).toFixed(2) + '"/>';
      break;
    case 'Noël':
      for (let i = 0; i < 18; i++) a += '<circle cx="' + ((h >>> (i % 24)) % 100) + '" cy="' + ((i * 37 + (h % 50)) % 100) + '" r="' + (i % 5 ? 0.9 : 2.2) + '" fill="#fff" opacity="' + (i % 5 ? 0.6 : 1) + '"/>';
      break;
    default: /* Exercices et genre inconnu : des touches en perspective, quelques-unes allumées */
      for (let i = 0; i < 8; i++) a += '<rect x="' + (6 + i * 11.2).toFixed(1) + '" y="58" width="10" height="36" rx="1.5" fill="' + ((h >>> i) & 1 ? c1 : '#fff') + '" opacity="' + ((h >>> i) & 1 ? 0.9 : 0.16) + '"/>';
  }
  return a;
}

/** @returns {string} le SVG de la pochette (classe cov) */
export function cover(s) {
  const h = hash(s.id), r = (k) => ((h >>> k) & 255) / 255, [a, b] = hues(s), id = 'cv' + (++n);
    const deep = s.genre === 'Noël' && (h & 4) ? a : b; /* Noël : rouge ou vert */
  const c1 = 'oklch(0.80 0.17 ' + (a + r(0) * 90 - 30).toFixed(1) + ')', c2 = 'oklch(0.55 0.22 ' + (deep + r(8) * 90 - 30).toFixed(1) + ')';
  return '<svg class="cov" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="' + id + '" cx="' + (25 + r(16) * 50).toFixed(1) + '%" cy="28%" r="95%">' +
    '<stop offset="0" stop-color="' + c2 + '"/><stop offset="1" stop-color="#06050c"/></radialGradient></defs>' +
    '<rect width="100" height="100" fill="url(#' + id + ')"/>' + art(s, h, c1) + '</svg>';
}
