/* L'album de Léonard (2.21) : les 36 personnages en 7 séries, les cases « ??? » avec leur façon de les obtenir,
   et le choix du compagnon de l'accueil. Les nouveaux personnages sont révélés à l'ouverture (jamais pendant un essai). */
import { h, esc, ICON } from '../ui/dom.js';
import { figure } from '../ui/rig.js';
import { SERIES, CHARACTERS, RARITY, charactersOf, characterById, portrait } from '../rewards/collection.js';
import { howToGet } from '../rewards/earn.js';
import { FOUNDERS } from '../store-collect.js';
import { avatarHead } from '../ui/avatar.js';
import { revealNew, closeReveal } from '../ui/reveal.js';

const plural = (n, w) => n + ' ' + w + (n > 1 ? 's' : '');

const tag = (c) => '<span class="tag">' + esc(RARITY[c.rarity].label) + '</span>';
const rar = (c) => ' style="--rar:' + RARITY[c.rarity].color + '"';
/* une silhouette ; les Fondateurs (dessinés à la main) en ont une générique */
const shade = (c) => (c.special ? figure({}, { locked: true }) : portrait(c, { locked: true }));

function ownedCard(c, companion) {
  return '<button class="ccard own r-' + c.rarity + (companion === c.id ? ' here' : '') + '" data-id="' + c.id + '"' + rar(c) + '>' +
    '<span class="pic">' + portrait(c) + '</span><b class="nm display">' + esc(c.name) + '</b>' + tag(c) +
    '<small class="ln">' + esc(c.line) + '</small>' + (companion === c.id ? '<em class="on-home">Sur l’accueil</em>' : '') + '</button>';
}

function lockedCard(c) {
  const { text: how, price } = howToGet(c), buy = price !== null;
  const inner = '<span class="pic">' + shade(c) + '</span><b class="nm display">' + (buy ? esc(c.name) : '???') + '</b>' + tag(c) +
    '<small class="how">' + (buy ? '<i class="coin"></i>' : '') + esc(how) + '</small>';
  /* un personnage à acheter mène à la boutique ; un trophée à gagner n'est pas cliquable */
  return buy ? '<a class="ccard lock buy r-' + c.rarity + '" data-id="' + c.id + '" href="#boutique"' + rar(c) + '>' + inner + '</a>'
    : '<div class="ccard lock r-' + c.rarity + '" data-id="' + c.id + '"' + rar(c) + '>' + inner + '</div>';
}

export function render(root, ctx) {
  const store = ctx.store;
  let sheet = null;
  const closeSheet = () => { sheet?.remove(); sheet = null; };

  function draw() {
    const col = store.collection(), has = (id) => Object.prototype.hasOwnProperty.call(col.owned, id);
    const total = CHARACTERS.length, mine = CHARACTERS.filter((c) => has(c.id)).length;
    const coins = store.current()?.coins || 0;
    h(root, '<div class="col-head"><h1 class="display">Collection</h1><span class="coins" aria-label="' + plural(coins, 'pièce') + '"><i></i>' + coins + '</span></div>' +
      '<div class="col-sum"><div class="col-count"><span><b>' + mine + '</b> sur ' + total + '</span><div class="bar" aria-hidden="true"><i style="width:' + Math.round(mine * 100 / total) + '%"></i></div></div>' +
        '<a class="btn" href="#boutique">Boutique</a></div>' +
      '<a class="toi-card" href="#atelier">' + avatarHead(store) + '<div><small>Toi</small><b>Mon avatar</b><span>Change ta tenue</span></div>' + ICON.arrow + '</a>' +
      SERIES.map((s) => {
        const list = charactersOf(s.id), n = list.filter((c) => has(c.id)).length;
        return '<section class="serie' + (n === list.length ? ' full' : '') + '"><h2 class="group"><span>' + esc(s.name) + '</span><small>' + n + ' sur ' + list.length + '</small></h2>' +
          '<div class="cgrid">' + list.map((c) => (has(c.id) ? ownedCard(c, col.companion) : lockedCard(c))).join('') + '</div></section>';
      }).join(''));
  }

  /* la feuille d'un personnage possédé : grand portrait qui salue, et le compagnon de l'accueil */
  function openSheet(id) {
    const c = characterById(id); if (!c) return;
    closeSheet();
    const isCompanion = store.collection().companion === id;
    sheet = document.createElement('div');
    sheet.className = 'sheet perso';
    sheet.innerHTML = '<div role="dialog" aria-modal="true" aria-labelledby="pe-t"' + rar(c) + '><div class="pe-pic">' + portrait(c, { mood: 'salut' }) + '</div>' +
      '<h3 class="display" id="pe-t">' + esc(c.name) + '</h3>' + tag(c) + '<p>' + esc(c.line) + '</p>' +
      (FOUNDERS.includes(id) ? '' : '<button class="btn" data-a="companion">' + (isCompanion ? 'Retirer de l’accueil' : 'Mettre sur l’accueil') + '</button>') +
      '<button class="btn quiet" data-a="close">Fermer</button></div>';
    sheet.addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'companion') { store.setCompanion(isCompanion ? null : id); closeSheet(); draw(); }
      else if (a === 'close' || e.target === sheet) closeSheet();
    });
    document.body.appendChild(sheet);
    sheet.querySelector('[data-a="close"]').focus();
  }

  root.addEventListener('click', (e) => {
    const c = e.target.closest('button.ccard.own');
    if (c) openSheet(c.dataset.id);
  });
  draw();
  revealNew(ctx).catch((e) => console.error(e));
  return () => { closeSheet(); closeReveal(); };
}
