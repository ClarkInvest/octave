/* Parcours (#parcours) : tous les chapitres, passés, en cours et à venir, et chaque leçon avec ses étoiles.
   Une leçon réussie se refait depuis le début (les étoiles et l'étape restent) ; son morceau se rejoue.
   Enfant : « Ta tournée », une carte par chapitre dont les dates jouées se touchent. */
import { h, esc, ICON } from '../ui/dom.js';
import { LESSONS, CHAPTERS, chapterLessons } from '../lessons/index.js';
import { tourMap } from '../ui/tour.js';

const plural = (n, w) => n + ' ' + w + (n > 1 ? 's' : '');
const starsRow = (n) => '<div class="stars-mini" aria-label="' + n + ' étoiles sur 3">' + [1, 2, 3].map((k) => ICON.star.replace('<svg', '<svg class="' + (k <= n ? 'on' : '') + '"')).join('') + '</div>';

/** Refaire une leçon réussie : on repart du début (part = 0), étoiles et étape gardées. */
export function redo(ctx, id) {
  ctx.store.setProgress(id, { part: 0 });
  ctx.go('#lecon-' + id);
}

/** L'état de chaque leçon : réussie (2 étoiles), à faire (la première pas réussie), à venir. */
export function lessonStates(store) {
  const passed = (l) => store.lesson(l.id).stars >= 2;
  const todo = LESSONS.find((l) => !passed(l)) || null;
  return { todo, state: (l) => (passed(l) ? 'done' : l === todo ? 'now' : 'next') };
}

/** Les arrêts de la carte de tournée se touchent : refaire une date jouée, commencer celle du jour. */
export function tourClicks(root, ctx) {
  root.querySelectorAll('.tour').forEach((svg) => svg.addEventListener('click', (e) => {
    const stop = e.target.closest('.stop');
    if (!stop) return;
    if (stop.classList.contains('done')) redo(ctx, stop.dataset.id);
    else if (stop.classList.contains('now')) ctx.go('#lecon-' + stop.dataset.id);
  }));
}

function lessonRow(L, s, prog, kid) {
  const info = '<span class="pc-n">' + L.n + '</span><div class="pc-txt"><b>' + esc(L.title) + '</b>' +
    (kid ? '' : '<small>' + esc(L.notion) + '</small>') + (s === 'done' ? starsRow(prog.stars) : '') + '</div>';
  const started = prog.part > 0 || prog.stage > 0;
  const act = s === 'done'
    ? '<div class="pc-act"><button class="pick" data-redo="' + L.id + '">Refaire</button>' +
      '<a class="pc-song" href="#jeu-' + L.id + '" aria-label="Jouer le morceau : ' + esc(L.song.title) + '">' + ICON.play + '</a></div>'
    : s === 'now' ? '<div class="pc-act"><a class="pick go" href="#lecon-' + L.id + '">' + (started ? 'Reprendre' : 'Commencer') + '</a></div>'
      : '<span class="pc-soon">À venir</span>';
  return '<li class="pc-l ' + s + '" data-id="' + L.id + '">' + info + act + '</li>';
}

export function render(root, ctx) {
  const kid = ctx.kid(), store = ctx.store;
  const { state } = lessonStates(store);
  const doneAll = LESSONS.filter((l) => state(l) === 'done').length;
  const starsAll = LESSONS.reduce((n, l) => n + store.lesson(l.id).stars, 0);

  const chapters = CHAPTERS.map((ch) => {
    const ls = chapterLessons(ch), states = ls.map(state);
    const done = states.filter((s) => s === 'done').length;
    const cs = done === ls.length ? 'done' : states.includes('now') ? 'now' : 'next';
    const stars = ls.reduce((n, l) => n + store.lesson(l.id).stars, 0);
    const label = cs === 'done' ? 'Terminé · ' + stars + ' étoiles sur ' + ls.length * 3
      : cs === 'now' ? 'En cours · ' + plural(done, 'leçon') + ' réussie' + (done > 1 ? 's' : '') + ' sur ' + ls.length : 'À venir';
    return '<section class="pc-ch ' + cs + '" data-ch="' + ch.n + '"><div class="kicker">Chapitre ' + ch.n + '</div>' +
      '<h2 class="display">' + esc(kid ? ch.kid : ch.title) + '</h2><p class="pc-state">' + label + '</p>' +
      (kid ? tourMap(ls, state) : '') +
      '<ol class="pc-list">' + ls.map((l, i) => lessonRow(l, states[i], store.lesson(l.id), kid)).join('') + '</ol></section>';
  }).join('');

  h(root, '<div class="parcours' + (kid ? ' kid' : '') + '">' +
    '<a class="pc-back" href="#accueil">' + ICON.back + 'Cours</a>' +
    '<h1 class="display">' + (kid ? 'Ta tournée' : 'Parcours') + '</h1>' +
    '<p class="muted pc-total">' + plural(doneAll, 'leçon') + ' réussie' + (doneAll > 1 ? 's' : '') + ' sur ' + LESSONS.length + ' · ' + plural(starsAll, 'étoile') + '</p>' +
    chapters + '<p class="muted pc-more">Chapitre ' + (CHAPTERS.length + 1) + ' en préparation.</p></div>');

  root.querySelectorAll('[data-redo]').forEach((b) => b.addEventListener('click', () => redo(ctx, b.dataset.redo)));
  tourClicks(root, ctx);
}
