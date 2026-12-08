/* Écran Catalogue (#catalogue, 2.12) : tous les morceaux, ceux de l'appli tout de suite, ceux du site ensuite.
   Depuis 2.15 : une recherche (sans accents), des tris avec libellé (adulte : genre, difficulté, auteur, A à Z ; enfant : genre,
   difficulté), « À découvrir » (un morceau hors de ta liste, un nouveau chaque jour), vue Cartes (une rangée par groupe)
   ou Liste compacte. « Ajouter » met le morceau dans « Mes morceaux », après l'avoir téléchargé s'il le faut. */
import { h, esc, ICON } from '../ui/dom.js';
import { library } from '../songs/library.js';
import { builtinEntries, fetchIndex, download, entries, levelName } from '../songs/catalog.js';
import { sortsFor, groupList, searchEntries, featured } from '../songs/sort.js';
import { cover, glowOf } from '../ui/cover.js';
import { sortBar, viewBar, groupHead, groupKey, toggleGroup, levelDots } from './songs.js';

export function render(root, ctx) {
  const kid = ctx.kid(), lib = ctx.library || library(), fetchFn = ctx.fetch || ((...a) => fetch(...a));
  const builtins = builtinEntries(), keys = sortsFor('cat', kid), date = ctx.now?.() || new Date();
  const busy = new Set(), errors = new Set();
  let remote = [], status = 'loading', alive = true, query = '';

  h(root, '<div class="catalogue' + (kid ? ' kid' : '') + '"><div class="cat-head">' +
    '<a class="icon-btn" id="back" href="#morceaux" aria-label="Retour à mes morceaux">' + ICON.back + '</a>' +
    '<h1 class="display">Catalogue</h1></div>' +
    '<label class="search">' + ICON.search + '<input class="cat-search" type="search" placeholder="' + (kid ? 'Un titre…' : 'Un titre, un auteur…') +
      '" aria-label="Rechercher un morceau" autocomplete="off"></label>' +
    '<label class="tick"><input type="checkbox" id="hide-mine"' + (ctx.store.listPrefs('cat').hideMine ? ' checked' : '') + '><span>Cacher les morceaux de ma liste</span></label>' +
    '<div class="cat-tools"></div><p class="cat-status muted"></p><div class="cat-feat"></div><div class="cat-list"></div></div>');
  const $ = (s) => root.querySelector(s);

  function action(e) {
    if (ctx.store.mine().includes(e.id)) return '<a class="in-mine" href="#morceau-' + esc(e.id) + '">Dans mes morceaux</a>';
    return '<button class="btn add"' + (busy.has(e.id) ? ' disabled>Téléchargement…' : '>Ajouter') + '</button>' +
      (errors.has(e.id) ? '<small class="cat-err">Pas de réseau, réessaie</small>' : '');
  }
  const meta = (e) => esc(e.genre) + ' · ' + esc(levelName(e.level)) + ' · ' + (e.hands === 2 ? 'deux mains' : 'une main');
  const line = (e) => '<article class="cat-card line" data-id="' + esc(e.id) + '"><span class="art">' + cover(e) + '</span>' +
    '<div class="cat-text"><b>' + esc(e.title) + '</b><small>' + esc(e.by || e.author) + '</small><small class="cat-meta">' + meta(e) + '</small>' +
    (kid ? '' : '<small class="cat-lic">' + esc(e.licence) + (e.arrangement ? ' · arrangement ' + esc(e.arrangement) : '') + '</small>') +
    '</div><div class="cat-act">' + action(e) + '</div></article>';
  const card = (e) => '<article class="cat-card card" data-id="' + esc(e.id) + '"><span class="art" style="--glow:' + glowOf(e) + '">' + cover(e) + '</span>' +
    '<b>' + esc(e.title) + '</b><small>' + esc(e.by || e.author) + '</small><span class="s-foot">' + levelDots(e.level) + '</span>' +
    '<div class="cat-act">' + action(e) + '</div></article>';
  const feature = (e) => '<article class="glass cat-feature" data-id="' + esc(e.id) + '" style="--glow:' + glowOf(e) + '"><span class="art">' + cover(e) + '</span>' +
    '<div><div class="kicker">À découvrir · ' + esc(e.genre) + '</div><h3>' + esc(e.title) + '</h3><small>' + esc(e.by || e.author) + ' · ' + esc(levelName(e.level)) + '</small>' +
    '<div class="cat-act">' + action(e) + '</div></div></article>';

  function draw() {
    if (!alive) return;
    const all = entries(builtins, remote), pref = ctx.store.listPrefs('cat');
    const sort = keys.includes(pref.sort) ? pref.sort : 'genre', compact = pref.view === 'compact';
    const mine = ctx.store.mine(), list = searchEntries(pref.hideMine ? all.filter((e) => !mine.includes(e.id)) : all, query), feat = query ? null : featured(all, ctx.store.mine(), date);
    $('.cat-tools').innerHTML = sortBar(keys, sort) + viewBar(list.length, pref.view);
    $('.cat-feat').innerHTML = feat ? feature(feat) : '';
    $('.cat-list').innerHTML = list.length ? groupList(list, sort, { date }).map((g) => {
      /* pendant une recherche, tout est ouvert : aucun résultat n'est caché */
      const key = groupKey(sort, g), open = !!query || !pref.closed.includes(key), hid = open ? '' : ' hidden';
      return '<section>' + groupHead(g, key, open) + (compact ? '<div class="compact"' + hid + '>' + g.items.map(line).join('') + '</div>'
        : '<div class="rail"' + hid + '>' + g.items.map(card).join('') + '</div>') + '</section>';
    }).join('')
      : '<p class="muted">Aucun morceau ne correspond à ta recherche.</p>';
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
    const tg = ev.target.closest('button.g-toggle');
    if (tg) { if (!query) toggleGroup(tg, ctx.store, 'cat'); else { const b = tg.closest('h2').nextElementSibling; b.hidden = !b.hidden; tg.setAttribute('aria-expanded', String(!b.hidden)); } return; }
    const s = ev.target.closest('button[data-sort]'), v = ev.target.closest('button[data-view]');
    if (s || v) { ctx.store.setListPrefs('cat', s ? { sort: s.dataset.sort } : { view: v.dataset.view }); draw(); return; }
    const btn = ev.target.closest('button.add');
    if (btn) add(btn.closest('[data-id]').dataset.id);
  });
  $('#hide-mine').addEventListener('change', (ev) => { ctx.store.setListPrefs('cat', { hideMine: ev.target.checked }); draw(); });
  $('.cat-search').addEventListener('input', (ev) => { query = ev.target.value; draw(); });

  draw();
  fetchIndex({ fetchFn }).then((list) => { remote = list; status = 'ready'; draw(); }, () => { status = 'offline'; draw(); });
  return () => { alive = false; };
}
