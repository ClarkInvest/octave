/* Onglet Morceaux : le catalogue par sections (Noël en tête pendant les fêtes), chaque morceau avec son état.
   Une carte ouvre le morceau (#morceau-ID) à l'étape où on s'est arrêté. */
import { h, esc, ICON } from '../ui/dom.js';
import { listSections, advice } from '../songs/index.js';
import { songStagesFor } from '../lessons/stages.js';

const starRow = (n) => '<span class="s-stars" aria-label="' + n + ' étoile' + (n > 1 ? 's' : '') + ' sur 3">' +
  [1, 2, 3].map((k) => ICON.star.replace('<svg', '<svg class="' + (k <= n ? 'on' : '') + '"')).join('') + '</span>';

/** L'état d'un morceau pour la carte : étoiles, et « Étape N sur M » ou « Maîtrisé ». */
export function songStatus(prog, kind) {
  const count = songStagesFor(kind).length;
  const done = prog.stage >= count;
  const started = prog.stage > 0 || prog.tries.length > 0;
  const label = !done && started ? 'Étape ' + (prog.stage + 1) + ' sur ' + count
    : done && kind === 'adulte' && prog.best >= 0.95 ? 'Maîtrisé' : '';
  return { stars: prog.stars, label, mastered: label === 'Maîtrisé' };
}

function card(song, ctx, kind) {
  const st = songStatus(ctx.store.song(song.id), kind), tip = advice(song);
  return '<a class="song' + (st.mastered ? ' mastered' : '') + '" href="#morceau-' + esc(song.id) + '">' +
    '<span class="s-text"><b>' + esc(song.title) + '</b><small>' + esc(song.by || '') + '</small>' +
      (tip ? '<small class="s-tip">' + esc(tip) + '</small>' : '') + '</span>' +
    '<span class="s-side">' + (st.stars ? starRow(st.stars) : '') + (st.label ? '<small class="s-state">' + st.label + '</small>' : '') + '</span></a>';
}

export function render(root, ctx) {
  const kind = ctx.kid() ? 'enfant' : 'adulte';
  const sections = listSections(ctx.now?.() || new Date());
  h(root, '<div class="songs"><h1 class="display">Morceaux</h1>' +
    sections.map((s) => '<section><h2>' + esc(s.title) + '</h2><div class="song-list">' +
      s.songs.map((song) => card(song, ctx, kind)).join('') + '</div></section>').join('') + '</div>');
}
