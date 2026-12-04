/* Résultat d'une leçon : les étoiles (même règle partout) et la suite du cours.
   La leçon n'est finie qu'avec le morceau réussi : ici, on fête et on enchaîne. */
import { h, esc, ICON } from '../ui/dom.js';
import { lessonById, nextLesson } from '../lessons/index.js';

export function render(root, ctx, id) {
  let last = null;
  try { last = JSON.parse(sessionStorage.getItem('octave2.last') || 'null'); } catch (e) { last = null; }
  const L = (ctx.lessonById || lessonById)(id);
  if (!L || !last || last.id !== id) { ctx.go('#accueil'); return null; }
  const kid = ctx.kid(), next = (ctx.nextLesson || nextLesson)(id), p = ctx.store.current();
  const starsHtml = [1, 2, 3].map((n) => ICON.star.replace('<svg', '<svg class="' + (n <= last.stars ? 'on' : '') + '"')).join('');
  const title = last.stars === 3 ? 'Parfait' : last.stars >= 2 ? 'Leçon réussie' : 'Leçon finie';
  const hint = last.stars === 3 ? (kid ? 'Bravo, tu as les trois étoiles !' : 'Les trois étoiles. Bravo.')
    : last.stars === 2 ? 'La 3e étoile, c’est à partir de 95 % de précision.' : 'La 2e étoile, c’est à partir de 80 % de précision.';
  const coins = kid ? '<p class="coins-line">' + (p.coins || 0) + ' pièces</p>' : '';

  h(root, '<main class="page result"><div class="res-body">' +
    '<div class="big-stars" role="img" aria-label="' + last.stars + ' étoile' + (last.stars > 1 ? 's' : '') + ' sur 3">' + starsHtml + '</div>' +
    '<h1 class="display">' + title + '</h1>' +
    '<p class="score">Précision <b>' + Math.round(last.accuracy * 100) + ' %</b></p>' +
    '<p class="muted">' + esc(hint) + '</p>' + coins + '</div>' +
    '<div class="actions">' +
      (next ? '<a class="btn" href="#lecon-' + next.id + '">Leçon suivante : ' + esc(next.title) + '</a>' : '<a class="btn" href="#accueil">Retour à l’accueil</a>') +
      '<a class="link" href="#jeu-' + id + '">Rejouer le morceau</a>' +
      (kid ? '<button class="link" id="bonus">Défi bonus : à 100 %</button>' : '') +
    '</div></main>');

  ctx.say(title + '.');
  root.querySelector('#bonus')?.addEventListener('click', () => { sessionStorage.setItem('octave2.bonus', '1'); ctx.go('#jeu-' + id); });
  return () => ctx.voice.hush();
}
