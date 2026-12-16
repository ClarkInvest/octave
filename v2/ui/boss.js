/* Le boss du mode enfant : un petit bandeau en haut de l'écran pendant le duel contre Kaze.
   Portrait fixe, barre de vie qui perd un cran à chaque note juste (sans animation : règle TDAH),
   et une marque par manche à gagner. Rien ne bouge, rien n'apparaît au-dessus du clavier. */
import { kaze, KAZE } from './characters.js';

/** @param {number} total nombre de notes de la manche @param {{wins:number, need:number, me?:string}} manches (me : l'avatar de l'enfant, en miroir face à Kaze) */
export function bossBar(total, { wins = 0, need = 2, me = '' } = {}) {
  const marks = Array.from({ length: need }, (_, i) => '<i class="' + (i < wins ? 'on' : '') + '"></i>').join('');
  return '<div class="boss" data-total="' + total + '">' + (me ? '<span class="boss-me">' + me + '</span>' : '') + kaze('defi') +
    '<div class="boss-body"><div class="boss-life" role="img" aria-label="Vie de ' + KAZE + '"><i style="width:100%"></i></div>' +
    '<div class="boss-wins" aria-label="Manches gagnées : ' + wins + ' sur ' + need + '">' + marks + '</div></div></div>';
}

/** Règle la barre de vie : hits notes justes sur total. */
export function setLife(el, hits, total) {
  const bar = el?.querySelector('.boss-life i'); if (!bar) return;
  const left = total > 0 ? Math.max(0, 100 - (hits / total) * 100) : 0;
  bar.style.width = +left.toFixed(2) + '%';
}
