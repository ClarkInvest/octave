/* Petits éléments de la version enfant : barre des défis, série de notes justes, pièce gagnée.
   Sobres (pas d'animation autour du clavier pendant le jeu) : ils apparaissent en haut de l'écran. */
import { esc } from './dom.js';

/** Une pastille par défi, puis le Boss. @param {{label:string}[]} parts @param {number} now index du défi en cours */
export function defiBar(parts, now) {
  const dots = parts.map((p, i) => '<span class="' + (i < now ? 'past' : i === now ? 'now' : '') + '">' + esc(p.label) + '</span>').join('');
  return '<div class="defis" aria-label="Défi ' + (now + 1) + ' sur ' + parts.length + ', puis le boss">' + dots + '<span class="boss">Boss</span></div>';
}

/** Badge « 5 de suite ! » à 5, 10, 15… notes justes d'affilée. */
export function streakBadge(host, n) {
  if (!host || n < 5 || n % 5 !== 0) return false;
  const b = document.createElement('div');
  b.className = 'streak'; b.setAttribute('role', 'status');
  b.textContent = n + ' de suite !';
  host.appendChild(b);
  setTimeout(() => b.remove(), 1400);
  return true;
}

/** « +1 » qui monte depuis le compteur de pièces. */
export function coinPop(host, n) {
  if (!host) return;
  const c = document.createElement('div');
  c.className = 'coin-pop'; c.textContent = '+' + n;
  host.appendChild(c);
  setTimeout(() => c.remove(), 1100);
}
