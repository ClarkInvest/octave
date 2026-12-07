/* Écran Catalogue (#catalogue, 2.12) : tous les morceaux, ceux de l'appli tout de suite, ceux du site ensuite.
   Adulte : filtres Genre, Difficulté, Auteur ; enfant : Genre seulement. « Ajouter » met le morceau dans « Mes morceaux »
   du profil, après l'avoir téléchargé s'il n'est pas déjà dans le téléphone. */
import { h, esc, ICON } from '../ui/dom.js';
import { library } from '../songs/library.js';
import { builtinEntries, fetchIndex, download, entries, filterEntries, options, levelName } from '../songs/catalog.js';

const chips = (f, label, values, cur, name = (v) => v) => '<div class="chips" data-f="' + f + '" role="group" aria-label="' + label + '">' +
  [['', 'Tous'], ...values.map((v) => [String(v), name(v)])].map(([v, t]) =>
    '<button data-v="' + esc(v) + '" aria-pressed="' + (String(cur) === v) + '">' + esc(t) + '</button>').join('') + '</div>';

export function render(root, ctx) {
  const kid = ctx.kid(), lib = ctx.library || library(), fetchFn = ctx.fetch || ((...a) => fetch(...a));
  const builtins = builtinEntries();
  const state = { genre: '', level: '', author: '' };
  const busy = new Set(), errors = new Set();
  let remote = [], status = 'loading', alive = true;

  h(root, '<div class="catalogue' + (kid ? ' kid' : '') + '"><div class="cat-head">' +
    '<a class="icon-btn" id="back" href="#morceaux" aria-label="Retour à mes morceaux">' + ICON.back + '</a>' +
    '<h1 class="display">Catalogue</h1></div><div class="cat-filters"></div><p class="cat-status muted"></p><div class="cat-list"></div></div>');
  const $ = (s) => root.querySelector(s);

  function action(e) {
    if (ctx.store.mine().includes(e.id)) return '<a class="in-mine" href="#morceau-' + esc(e.id) + '">Dans mes morceaux</a>';
    return '<button class="btn add"' + (busy.has(e.id) ? ' disabled>Téléchargement…' : '>Ajouter') + '</button>' +
      (errors.has(e.id) ? '<small class="cat-err">Pas de réseau, réessaie</small>' : '');
  }
  const cardHtml = (e) => '<article class="cat-card" data-id="' + esc(e.id) + '"><div class="cat-text"><b>' + esc(e.title) + '</b>' +
    '<small>' + esc(e.by || e.author) + '</small>' +
    '<small class="cat-meta">' + esc(e.genre) + ' · ' + esc(levelName(e.level)) + ' · ' + (e.hands === 2 ? 'deux mains' : 'une main') + '</small>' +
    (kid ? '' : '<small class="cat-lic">' + esc(e.licence) + (e.arrangement ? ' · arrangement ' + esc(e.arrangement) : '') + '</small>') +
    '</div><div class="cat-act">' + action(e) + '</div></article>';

  function draw() {
    if (!alive) return;
    const all = entries(builtins, remote), o = options(all);
    $('.cat-filters').innerHTML = chips('genre', 'Genre', o.genres, state.genre) +
      (kid ? '' : chips('level', 'Difficulté', o.levels, state.level, levelName) + chips('author', 'Auteur', o.authors, state.author));
    const list = filterEntries(all, { genre: state.genre, level: +state.level || 0, author: state.author });
    $('.cat-list').innerHTML = list.length ? list.map(cardHtml).join('') : '<p class="muted">Aucun morceau avec ces filtres.</p>';
    $('.cat-status').textContent = status === 'loading' ? 'Chargement du catalogue…'
      : status === 'offline' ? 'Connecte-toi pour voir tout le catalogue ; tes morceaux marchent sans réseau.' : '';
  }

  async function add(id) {
    const e = entries(builtins, remote).find((x) => x.id === id);
    if (!e || busy.has(id)) return;
    errors.delete(id);
    if (e.builtin || lib.has(id)) { ctx.store.addMine(id); draw(); return; }
    busy.add(id); draw();
    try { await download(e, { lib, fetchFn }); ctx.store.addMine(id); } catch (err) { errors.add(id); }
    busy.delete(id); draw();
  }

  root.addEventListener('click', (ev) => {
    const chip = ev.target.closest('.chips button');
    if (chip) { state[chip.parentElement.dataset.f] = chip.dataset.v; draw(); return; }
    const btn = ev.target.closest('button.add');
    if (btn) add(btn.closest('.cat-card').dataset.id);
  });

  draw();
  fetchIndex({ fetchFn }).then((list) => { remote = list; status = 'ready'; draw(); }, () => { status = 'offline'; draw(); });
  return () => { alive = false; };
}
