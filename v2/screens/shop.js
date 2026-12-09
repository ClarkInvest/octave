/* La boutique de Léonard (2.21) : des personnages et des couleurs de l'appli à acheter avec les pièces.
   Trop cher : « Encore N pièces », pas de bouton grisé. Acheter : confirmation, puis la révélation du personnage.
   Les légendaires ne s'achètent jamais (ils se gagnent en jouant, voir l'album). */
import { h, esc, ICON, confirmSheet, closeConfirms } from '../ui/dom.js';
import { characterById, portrait, RARITY } from '../rewards/collection.js';
import { ACCENTS, shelf, accentOf } from '../rewards/shop.js';
import { reveal, closeReveal } from '../ui/reveal.js';

const plural = (n, w) => n + ' ' + w + (n > 1 ? 's' : '');
const price = (n) => '<span class="price"><i class="coin"></i>' + n + '</span>';

/* la ligne du bas d'un article : prix puis bouton, ou « Encore N pièces » */
function buyRow(it, coins) {
  if (it.owned) return '';
  return '<div class="buy-row">' + price(it.price) + (coins >= it.price
    ? '<button class="btn" data-buy="' + it.id + '">Acheter</button>'
    : '<span class="need">Encore ' + plural(it.price - coins, 'pièce') + '</span>') + '</div>';
}

function persoCard(it, coins) {
  const c = characterById(it.id), r = RARITY[c.rarity];
  return '<div class="scard r-' + c.rarity + (it.owned ? ' have' : '') + '" data-item="' + c.id + '" style="--rar:' + r.color + '">' +
    '<span class="pic">' + portrait(c) + '</span><b class="nm display">' + esc(c.name) + '</b><span class="tag">' + esc(r.label) + '</span>' +
    (it.owned ? '<small class="have-txt">Dans ta collection</small>' : '<small class="ln">' + esc(c.line) + '</small>') + buyRow(it, coins) + '</div>';
}

function accentCard(a, it, coins, current) {
  const state = !it.owned ? buyRow(it, coins)
    : a.id === current ? '<span class="cur">En cours</span>'
      : '<button class="btn quiet" data-pick="' + a.id + '">Choisir</button>';
  return '<div class="scard swatch' + (it.owned ? ' have' : '') + (a.id === current ? ' now' : '') + '" data-item="' + a.id + '" style="--rar:' + a.uv + '">' +
    '<span class="sw" style="--a:' + a.uv + ';--b:' + a.ice + '"></span><b class="nm display">' + esc(a.name) + '</b>' + state + '</div>';
}

export function render(root, ctx) {
  const store = ctx.store, ask = ctx.confirm || confirmSheet, show = ctx.reveal || reveal;
  let busy = false;

  function draw() {
    const sh = shelf(store), coins = store.current()?.coins || 0, current = store.collection().accent;
    const persos = [...sh.characters].sort((a, b) => a.owned - b.owned);
    /* magenta est la couleur de départ : toujours à toi, en tête du rayon */
    const colors = [{ id: 'magenta', owned: true }, ...sh.accents];
    h(root, '<div class="col-head"><h1 class="display">Boutique</h1><span class="coins" aria-label="' + plural(coins, 'pièce') + '"><i></i>' + coins + '</span></div>' +
      '<a class="back" href="#collection">' + ICON.back + '<span>Collection</span></a>' +
      '<section class="shelf persos"><h2 class="group"><span>Personnages</span><small>' + persos.filter((p) => !p.owned).length + ' à prendre</small></h2>' +
        '<div class="cgrid">' + persos.map((it) => persoCard(it, coins)).join('') + '</div></section>' +
      '<section class="shelf couleurs"><h2 class="group"><span>Couleurs de l’appli</span></h2>' +
        '<div class="sgrid">' + colors.map((it) => accentCard(ACCENTS.find((a) => a.id === it.id), it, coins, current)).join('') + '</div></section>' +
      '<section class="shelf jeux"><h2 class="group"><span>Mini-jeux</span><small>bientôt</small></h2>' +
        '<p class="muted soon-line">Des jeux à débloquer avec tes pièces arrivent bientôt.</p></section>');
  }

  /* la couleur change tout de suite, sur place : un ctx.refresh() re-router et remonterait la page (le rayon des couleurs est en bas) */
  function applyAccent() {
    document.documentElement.dataset.accent = accentOf(store);
    draw();
  }

  async function buy(id) {
    if (busy) return;
    busy = true;
    const sh = shelf(store), perso = sh.characters.find((x) => x.id === id), it = perso || sh.accents.find((x) => x.id === id);
    try {
      if (!it || it.owned) return;
      const yes = await ask({ title: 'Acheter ' + it.name + ' pour ' + plural(it.price, 'pièce') + ' ?', yes: 'Acheter', no: 'Pas maintenant' });
      if (!yes || !store.buy(id, it.price)) return;
      /* vu dès l'ouverture : si l'enfant part pendant la révélation, l'album n'en rouvre pas une seconde */
      if (perso) { store.markSeen(id); draw(); await show([id], { title: 'Il est à toi !' }); }
      else { store.setAccent(id); applyAccent(); }
    } finally { busy = false; draw(); }
  }

  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-buy]'), p = e.target.closest('[data-pick]');
    if (b) buy(b.dataset.buy);
    else if (p && store.setAccent(p.dataset.pick)) applyAccent();
  });
  draw();
  /* en partant (retour Android…), on ferme la confirmation et la révélation ouvertes */
  return () => { closeConfirms(); closeReveal(); };
}
