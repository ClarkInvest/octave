/* Résultat d'une leçon : 1 à 3 étoiles, la même règle partout.
   Après deux essais d'affilée sous 2 étoiles, une seule proposition : réessayer plus doucement. */
import { h, esc, ICON } from '../ui/dom.js';
import { lessonById } from '../lessons/index.js';

export function render(root, ctx, id) {
  let last = null;
  try { last = JSON.parse(sessionStorage.getItem('octave2.last') || 'null'); } catch (e) { last = null; }
  const L = lessonById(id);
  if (!L || !last || last.id !== id) { ctx.go('#accueil'); return null; }

  /* compteur d'essais ratés, compté une seule fois par résultat affiché */
  if (!last.counted) {
    const fails = last.stars < 2 ? +(sessionStorage.getItem('octave2.fails') || 0) + 1 : 0;
    sessionStorage.setItem('octave2.fails', String(fails));
    if (last.stars >= 2) sessionStorage.removeItem('octave2.doux');
    last.counted = true; sessionStorage.setItem('octave2.last', JSON.stringify(last));
  }
  const fails = +(sessionStorage.getItem('octave2.fails') || 0);
  const ok = last.stars >= 2;
  const starsHtml = [1, 2, 3].map((n) => ICON.star.replace('<svg', '<svg class="' + (n <= last.stars ? 'on' : '') + '"')).join('');
  const title = last.stars === 3 ? 'Parfait' : ok ? 'Leçon réussie' : 'Leçon finie';
  const hint = last.stars === 3 ? (ctx.kid() ? 'Bravo, tu as les trois étoiles !' : 'Les trois étoiles. Bravo.')
    : last.stars === 2 ? 'La 3e étoile, c’est à partir de 95 % de notes justes.'
    : 'La 2e étoile, c’est à partir de 80 % de notes justes.';

  const offer = !ok && fails >= 2
    ? '<div class="offer"><span class="display">On réessaie plus doucement ?</span><p class="muted">La voix te dira chaque note avant de la jouer.</p>' +
      '<button class="btn" id="doux">Oui, plus doucement</button><button class="btn quiet" id="same">Rejouer pareil</button>' +
      '<a class="link" href="#accueil" style="text-align:center">Plus tard</a></div>'
    : '';
  const actions = offer ? '' : '<div class="actions"><a class="btn" href="#accueil">Continuer</a><button class="link" id="again">Rejouer</button></div>';

  h(root, '<main class="page result"><div class="res-body">' +
    '<div class="big-stars" role="img" aria-label="' + last.stars + ' étoile' + (last.stars > 1 ? 's' : '') + ' sur 3">' + starsHtml + '</div>' +
    '<h1 class="display">' + title + '</h1>' +
    '<p class="score"><b>' + last.firstTry + '</b> notes justes sur ' + last.total + ' du premier coup</p>' +
    '<p class="muted">' + esc(hint) + '</p>' + offer + '</div>' + actions + '</main>');

  ctx.say(title + '. ' + (ok ? '' : 'Tu peux réessayer.'));
  const replay = (soft) => { sessionStorage.setItem('octave2.doux', soft ? '1' : '0'); ctx.go('#lecon-' + id); };
  root.querySelector('#doux')?.addEventListener('click', () => replay(true));
  root.querySelector('#same')?.addEventListener('click', () => replay(false));
  root.querySelector('#again')?.addEventListener('click', () => replay(sessionStorage.getItem('octave2.doux') === '1'));
  return () => ctx.voice.hush();
}
