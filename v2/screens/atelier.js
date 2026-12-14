/* L'atelier de l'avatar (2.22, #atelier, enfant seulement) : maquette A, « la cabine ».
   L'avatar en grand sur son halo, sept onglets qui passent à la ligne, puis le plateau de l'onglet ouvert.
   Chaque toucher enregistre tout de suite (setAvatar) : pas de bouton « Enregistrer ». Rien ne s'achète ici. */
import { h, esc, ICON } from '../ui/dom.js';
import { avatarFigure } from '../ui/avatar.js';
import { wardrobe, pieceByKey, colorable, STARTER } from '../rewards/wardrobe.js';
import { characterById } from '../rewards/collection.js';
import { howToGet } from '../rewards/earn.js';
import { pieceTile, noneTile, faceTray, colorRow } from '../ui/wardrobe-tiles.js';

const TABS = [['visage', 'Visage'], ['hat', 'Coiffe'], ['top', 'Haut'], ['legs', 'Bas'], ['shoes', 'Chaussures'], ['back', 'Dos'], ['hand', 'Objet']];
/* les emplacements qu'on peut laisser vides */
const EMPTY = ['hat', 'back', 'hand'];
/* l'attribut qui retrouve un bouton après un nouveau dessin (pour lui rendre le focus) */
const ATTRS = ['tab', 'key', 'none', 'skin', 'hair', 'hc', 'eyes', 'glasses', 'color'];

/** La pièce que l'avatar montre vraiment : la sienne si elle est possédée, sinon celle de départ (ou rien). */
function shown(avatar, mine, slot) {
  const w = avatar.wear[slot];
  if (w && mine.some((p) => p.key === w.key)) return pieceByKey(w.key);
  return (STARTER[slot] || [])[0] || null;
}

/** La phrase « comment l'avoir » d'une pièce à gagner : de préférence un prêteur qui s'achète. */
function howLine(p) {
  const all = p.lenders.map(characterById).filter(Boolean);
  const c = all.find((x) => howToGet(x).price !== null) || all[0];
  if (!c) return '';
  const { text, price } = howToGet(c);
  return price !== null
    ? 'Cette pièce est à ' + esc(c.name) + ', en vente à la boutique : ' + price + ' pièces. <a href="#boutique">Voir la boutique</a>'
    : 'Cette pièce est à ???. ' + esc(text) + '.';
}

export function render(root, ctx) {
  const store = ctx.store, owns = (id) => store.owns(id);
  let tab = store.avatar().made ? 'top' : 'visage';

  h(root, '<div class="atelier"><header class="at-head">' +
    '<a class="icon-btn" href="#collection" aria-label="Retour à la collection">' + ICON.back + '</a>' +
    '<h1 class="display">Mon avatar</h1></header>' +
    '<div class="at-fig"></div>' +
    '<div class="at-tabs" role="tablist" aria-label="Ce que tu changes">' + TABS.map(([id, label]) =>
      '<button role="tab" data-tab="' + id + '" aria-controls="at-tray">' + label + '</button>').join('') + '</div>' +
    '<div class="at-tray" id="at-tray" role="tabpanel"></div>' +
    '<p class="at-how" id="at-how" aria-live="polite"></p></div>');
  const fig = root.querySelector('.at-fig'), tray = root.querySelector('.at-tray'), how = root.querySelector('#at-how');

  function slotTray(avatar, slot) {
    const { mine, toWin } = wardrobe(owns)[slot];
    const cur = shown(avatar, mine, slot), w = avatar.wear[slot];
    const color = cur && w ? w.color : undefined; /* une pièce perdue retombe sur celle de départ, qui garde la couleur */
    /* par la clé : les pièces prêtées de `mine` sont des copies (`from` = le prêteur possédé) */
    const tint = (p) => (cur && p.key === cur.key && color && colorable(slot, p.part) ? { ...p.opts, color } : p.opts);
    return '<h3>À toi</h3><div class="at-grid">' + (EMPTY.includes(slot) ? noneTile(!cur) : '') +
        mine.map((p) => pieceTile(avatar, p, { worn: !!cur && p.key === cur.key, opts: tint(p) })).join('') + '</div>' +
      (cur && colorable(slot, cur.part) ? '<h3>Couleur</h3>' + colorRow(color) : '') +
      (toWin.length ? '<h3>À gagner <small>Touche une pièce pour savoir comment l’avoir</small></h3><div class="at-grid">' +
        toWin.map((p) => pieceTile(avatar, p, { locked: true })).join('') + '</div>' : '');
  }

  function draw() {
    const avatar = store.avatar();
    fig.innerHTML = avatarFigure(store);
    root.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === tab ? 'true' : 'false'));
    tray.innerHTML = tab === 'visage' ? faceTray(avatar) : slotTray(avatar, tab);
  }

  /* le patch de setAvatar pour un bouton du plateau (null : rien à enregistrer) */
  function patchFor(d) {
    if (d.skin) return { skin: d.skin };
    if (d.hair) return { hair: d.hair };
    if (d.hc) return { hairColor: d.hc };
    if (d.eyes) return { eyes: d.eyes };
    if ('glasses' in d) return { glasses: d.glasses || null };
    if ('none' in d) return { wear: { [tab]: null } };
    const avatar = store.avatar();
    if (d.key) {
      const p = pieceByKey(d.key); if (!p) return null;
      /* la couleur choisie suit si la nouvelle pièce l'accepte */
      const color = avatar.wear[tab]?.color;
      return { wear: { [tab]: color && colorable(tab, p.part) ? { key: p.key, color } : { key: p.key } } };
    }
    if ('color' in d) {
      const cur = shown(avatar, wardrobe(owns)[tab].mine, tab); if (!cur) return null;
      return { wear: { [tab]: d.color ? { key: cur.key, color: d.color } : { key: cur.key } } };
    }
    return null;
  }

  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || !root.contains(b)) return;
    const d = b.dataset;
    if (b.classList.contains('lock')) { how.innerHTML = howLine(pieceByKey(d.key) || { lenders: [] }); return; }
    if (d.tab) tab = d.tab;
    else { const patch = patchFor(d); if (!patch || !store.setAvatar(patch)) return; }
    how.textContent = '';
    const focused = document.activeElement === b, attr = ATTRS.find((a) => a in d);
    draw();
    if (focused && attr) root.querySelector('[data-' + attr + '="' + CSS.escape(d[attr]) + '"]')?.focus({ preventScroll: true });
  });
  draw();
  return () => {};
}
