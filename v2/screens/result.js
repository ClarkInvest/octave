/* Résultat d'une leçon : les étoiles (même règle partout) et la suite du cours.
   La leçon n'est finie qu'avec le morceau réussi : ici, on fête et on enchaîne. */
import { h, esc, ICON } from '../ui/dom.js';
import { lessonById, nextLesson } from '../lessons/index.js';
import { songById } from '../songs/index.js';
import { boule, kaze, KAZE } from '../ui/characters.js';
import { avatarFigure } from '../ui/avatar.js';
import { revealNew, closeReveal } from '../ui/reveal.js';

const COLORS = 4;
/* la fête de l'enfant : confettis, Boule ravie, Kaze qui s'incline */
function party(store) {
  const bits = Array.from({ length: 14 }, (_, i) => '<i class="confetti c' + (i % COLORS) + '" style="left:' + ((i * 37) % 100) +
    '%;animation-delay:' + ((i % 7) * 0.18).toFixed(2) + 's"></i>').join('');
  return '<div class="party">' + bits + '<div class="party-cast">' + boule('contente') + avatarFigure(store, { mood: 'salut' }) + kaze('salut') + '</div>' +
    '<p class="party-line">' + KAZE + ' s’incline.</p></div>';
}

export function render(root, ctx, id) {
  let last = null;
  try { last = JSON.parse(sessionStorage.getItem('octave2.last') || 'null'); } catch (e) { last = null; }
  /* un morceau de l'onglet Morceaux et une leçon ne se confondent pas : last.song les sépare */
  const isSong = !!last?.song;
  const found = isSong ? (ctx.songById || songById)(id) : (ctx.lessonById || lessonById)(id);
  if (!found || !last || last.id !== id) { ctx.go(isSong ? '#morceaux' : '#accueil'); return null; }
  const kid = ctx.kid(), next = isSong ? null : (ctx.nextLesson || nextLesson)(id), p = ctx.store.current();
  const starsHtml = [1, 2, 3].map((n) => ICON.star.replace('<svg', '<svg class="' + (n <= last.stars ? 'on' : '') + '"')).join('');
  const title = last.stars === 3 ? 'Parfait' : isSong ? 'Morceau réussi' : last.stars >= 2 ? 'Leçon réussie' : 'Leçon finie';
  const replay = isSong ? '#apprendre-' + id : '#jeu-' + id;
  const hint = last.stars === 3 ? (kid ? 'Bravo, tu as les trois étoiles !' : 'Les trois étoiles. Bravo.')
    : last.stars === 2 ? 'La 3e étoile, c’est à partir de 95 % de précision.' : 'La 2e étoile, c’est à partir de 80 % de précision.';
  const coins = kid ? '<p class="coins-line">' + (p.coins || 0) + ' pièces</p>' : '';

  h(root, '<main class="page result' + (kid ? ' kid' : '') + '"><div class="res-body">' + (kid ? party(ctx.store) : '') +
    '<div class="big-stars" role="img" aria-label="' + last.stars + ' étoile' + (last.stars > 1 ? 's' : '') + ' sur 3">' + starsHtml + '</div>' +
    '<h1 class="display">' + title + '</h1>' +
    '<p class="score">Précision <b>' + Math.round(last.accuracy * 100) + ' %</b></p>' +
    '<p class="muted">' + esc(hint) + '</p>' + coins + '</div>' +
    '<div class="actions">' +
      (isSong ? '<a class="btn" href="#morceaux">Retour aux morceaux</a>'
        : next ? '<a class="btn" href="#lecon-' + next.id + '">Leçon suivante : ' + esc(next.title) + '</a>' : '<a class="btn" href="#accueil">Retour à l’accueil</a>') +
      '<a class="link" href="' + replay + '">Rejouer le morceau</a>' +
      (kid ? '<button class="link" id="bonus">Défi bonus : ' + (isSong ? 'lumières éteintes' : 'à 100 %') + '</button>' : '') +
    '</div></main>');

  ctx.say(title + '.' + (kid ? ' ' + KAZE + ' s’incline.' : ''));
  root.querySelector('#bonus')?.addEventListener('click', () => { sessionStorage.setItem('octave2.bonus', '1'); ctx.go(replay); });
  /* un personnage gagné par ce résultat est révélé au tick suivant, par-dessus la fête */
  const reveal = kid ? setTimeout(() => revealNew(ctx).catch(() => {}), 0) : 0;
  return () => { clearTimeout(reveal); closeReveal(); ctx.voice.hush(); };
}
