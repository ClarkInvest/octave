/* Onglet Morceaux : « Mes morceaux », la liste du profil (2.12), par sections (Noël en tête pendant les fêtes),
   chaque morceau avec son état. Une carte ouvre la page du morceau (#morceau-ID) ; le bouton Catalogue ouvre #catalogue.
   Les morceaux de la liste pas encore téléchargés sont annoncés, avec un bouton pour les télécharger. */
import { h, esc, ICON } from '../ui/dom.js';
import { listSections, advice } from '../songs/index.js';
import { library } from '../songs/library.js';
import { missingIds, syncMissing } from '../songs/catalog.js';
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
  const lib = ctx.library || library(), mine = ctx.store.mine();
  const sections = listSections(ctx.now?.() || new Date(), mine, lib);
  const missing = missingIds(mine, lib);
  h(root, '<div class="songs"><div class="songs-head"><h1 class="display">Mes morceaux</h1>' +
      '<a class="btn quiet cat-btn" id="catalog" href="#catalogue">Catalogue</a></div>' +
    (missing.length ? '<div class="s-missing"><p>' + missing.length + (missing.length > 1 ? ' morceaux' : ' morceau') + ' à télécharger</p>' +
      '<button class="btn quiet" id="fetch-missing">Télécharger</button></div>' : '') +
    (sections.length ? sections.map((s) => '<section><h2>' + esc(s.title) + '</h2><div class="song-list">' +
      s.songs.map((song) => card(song, ctx, kind)).join('') + '</div></section>').join('')
      : (missing.length ? '' : '<p class="s-empty">Ta liste est vide. <a href="#catalogue">Ouvre le catalogue</a> pour ajouter des morceaux.</p>')) +
    '</div>');

  const btn = root.querySelector('#fetch-missing');
  btn?.addEventListener('click', async () => {
    btn.disabled = true; btn.textContent = 'Téléchargement…';
    const r = await syncMissing(mine, { lib, fetchFn: ctx.fetch || ((...a) => fetch(...a)) });
    if (r.got.length) { ctx.refresh(); return; }
    btn.disabled = false; btn.textContent = 'Réessayer';
    root.querySelector('.s-missing p').textContent = r.failed ? 'Pas de réseau : réessaie quand tu es connecté.'
      : 'Ces morceaux ne sont plus dans le catalogue.';
  });
}
