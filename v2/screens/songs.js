/* Onglet Morceaux : « Mes morceaux », la liste du profil (2.12). Depuis 2.15 : tris avec libellé (genre, difficulté, auteur,
   A à Z, progression ; enfant : genre et progression), vue Cartes ou Liste compacte, pochettes ; le choix est gardé par profil.
   Une carte ouvre la page du morceau (#morceau-ID) ; le bouton Catalogue ouvre #catalogue.
   Les morceaux de la liste pas encore téléchargés sont annoncés, avec un bouton pour les télécharger. */
import { h, esc, ICON } from '../ui/dom.js';
import { allSongs, advice } from '../songs/index.js';
import { library } from '../songs/library.js';
import { missingIds, syncMissing, levelName } from '../songs/catalog.js';
import { SORTS, sortsFor, groupList, withMeta } from '../songs/sort.js';
import { songStagesFor } from '../lessons/stages.js';
import { cover, glowOf } from '../ui/cover.js';

const starRow = (n) => '<span class="s-stars" aria-label="' + n + ' étoile' + (n > 1 ? 's' : '') + ' sur 3">' +
  [1, 2, 3].map((k) => ICON.star.replace('<svg', '<svg class="' + (k <= n ? 'on' : '') + '"')).join('') + '</span>';
export const levelDots = (n) => '<span class="lvl" aria-label="' + levelName(n) + '">' + [1, 2, 3, 4].map((k) => '<i class="' + (k <= n ? 'on' : '') + '"></i>').join('') + '</span>';

/** L'état d'un morceau pour la carte : étoiles, et « Étape N sur M » ou « Maîtrisé ». */
export function songStatus(prog, kind) {
  const count = songStagesFor(kind).length;
  const done = prog.stage >= count;
  const started = prog.stage > 0 || prog.tries.length > 0;
  const label = !done && started ? 'Étape ' + (prog.stage + 1) + ' sur ' + count
    : done && kind === 'adulte' && prog.best >= 0.95 ? 'Maîtrisé' : '';
  return { stars: prog.stars, label, mastered: label === 'Maîtrisé', done, started };
}

/** les boutons de tri (avec le libellé « Trier ») et de vue, communs à Mes morceaux et au catalogue */
export const sortBar = (keys, cur) => '<div class="sortbar" role="group" aria-label="Trier"><span>Trier</span>' +
  keys.map((k) => '<button class="chip" data-sort="' + k + '" aria-pressed="' + (k === cur) + '">' + SORTS.find((s) => s[0] === k)[1] + '</button>').join('') + '</div>';
export const viewBar = (count, view) => '<div class="viewbar"><span>' + count + (count > 1 ? ' morceaux' : ' morceau') + '</span><span class="views">' +
  '<button data-view="cards" aria-label="Cartes" aria-pressed="' + (view === 'cards') + '">' + ICON.grid + '</button>' +
  '<button data-view="compact" aria-label="Liste compacte" aria-pressed="' + (view === 'compact') + '">' + ICON.list + '</button></span></div>';
/* un groupe : le titre est un bouton qui replie ou déplie le contenu juste en dessous (clé « tri:titre », gardée par profil) */
export const groupKey = (sort, g) => sort + ':' + g.title;
export const groupHead = (g, key, open = true) => '<h2 class="group"><button class="g-toggle" data-g="' + esc(key) + '" aria-expanded="' + open + '">' +
  '<span>' + esc(g.title) + '</span><small>' + g.items.length + '</small>' + ICON.chevron + '</button></h2>';
/** replie ou déplie un groupe (le contenu est l'élément qui suit le titre) et garde le choix */
export function toggleGroup(btn, store, where) {
  const open = btn.getAttribute('aria-expanded') !== 'true', key = btn.dataset.g;
  btn.setAttribute('aria-expanded', String(open));
  btn.closest('h2').nextElementSibling.hidden = !open;
  const closed = store.listPrefs(where).closed.filter((k) => k !== key);
  store.setListPrefs(where, { closed: open ? closed : [...closed, key] });
}

function item(e, ctx, kind, view) {
  const st = songStatus(ctx.store.song(e.id), kind), tip = advice(e.song);
  const side = (st.stars ? starRow(st.stars) : '') + (st.label ? '<small class="s-state">' + st.label + '</small>' : '');
  const href = '#morceau-' + esc(e.id), cls = st.mastered ? ' mastered' : '';
  if (view === 'compact') {
    return '<a class="song line' + cls + '" href="' + href + '"><span class="art">' + cover(e) + '</span>' +
      '<span class="s-text"><b>' + esc(e.title) + '</b><small>' + esc(e.by || e.author) + '</small>' +
      (tip ? '<small class="s-tip">' + esc(tip) + '</small>' : '') + '</span><span class="s-side">' + side + '</span></a>';
  }
  return '<a class="song card' + cls + '" href="' + href + '"><span class="art" style="--glow:' + glowOf(e) + '">' + cover(e) + '</span>' +
    '<b>' + esc(e.title) + '</b><small>' + esc(e.by || e.author) + '</small>' +
    '<span class="s-foot">' + (st.stars ? starRow(st.stars) : levelDots(e.level)) + '</span>' +
    (st.label ? '<small class="s-state">' + st.label + '</small>' : '') + '</a>';
}

export function render(root, ctx) {
  const kid = ctx.kid(), kind = kid ? 'enfant' : 'adulte';
  const lib = ctx.library || library(), mine = ctx.store.mine();
  const list = withMeta(allSongs(lib).filter((s) => mine.includes(s.id)));
  const missing = missingIds(mine, lib), keys = sortsFor('mine', kid);
  const progress = (id) => { const st = songStatus(ctx.store.song(id), kind); return st.done ? 'done' : st.started ? 'now' : 'new'; };

  function draw() {
    const pref = ctx.store.listPrefs('mine'), sort = keys.includes(pref.sort) ? pref.sort : 'genre';
    const groups = groupList(list, sort, { date: ctx.now?.() || new Date(), progress });
    h(root, '<div class="songs' + (kid ? ' kid' : '') + '"><div class="songs-head"><h1 class="display">Mes morceaux</h1>' +
        '<a class="btn quiet cat-btn" id="catalog" href="#catalogue">Catalogue</a></div>' +
      (missing.length ? '<div class="s-missing"><p>' + missing.length + (missing.length > 1 ? ' morceaux' : ' morceau') + ' à télécharger</p>' +
        '<button class="btn quiet" id="fetch-missing">Télécharger</button></div>' : '') +
      (list.length ? sortBar(keys, sort) + viewBar(list.length, pref.view) + groups.map((g) => {
        const key = groupKey(sort, g), open = !pref.closed.includes(key);
        return '<section>' + groupHead(g, key, open) +
        '<div class="' + (pref.view === 'compact' ? 'compact' : 'cards') + '"' + (open ? '' : ' hidden') + '>' + g.items.map((e) => item(e, ctx, kind, pref.view)).join('') + '</div></section>'; }).join('')
        : (missing.length ? '' : '<p class="s-empty">Ta liste est vide. <a href="#catalogue">Ouvre le catalogue</a> pour ajouter des morceaux.</p>')) +
      '</div>');
  }

  root.addEventListener('click', async (ev) => {
    const tg = ev.target.closest('button.g-toggle');
    if (tg) { toggleGroup(tg, ctx.store, 'mine'); return; }
    const s = ev.target.closest('button[data-sort]'), v = ev.target.closest('button[data-view]');
    if (s || v) { ctx.store.setListPrefs('mine', s ? { sort: s.dataset.sort } : { view: v.dataset.view }); draw(); return; }
    const btn = ev.target.closest('#fetch-missing');
    if (!btn) return;
    btn.disabled = true; btn.textContent = 'Téléchargement…';
    const r = await syncMissing(mine, { lib, fetchFn: ctx.fetch || ((...a) => fetch(...a)) });
    if (r.got.length) { ctx.refresh(); return; }
    btn.disabled = false; btn.textContent = 'Réessayer';
    root.querySelector('.s-missing p').textContent = r.failed ? 'Pas de réseau : réessaie quand tu es connecté.'
      : 'Ces morceaux ne sont plus dans le catalogue.';
  });
  draw();
}
