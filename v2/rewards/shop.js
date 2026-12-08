/* La boutique de Léonard (2.21) : ce qui s'achète avec les pièces, et les pièces gagnées au dojo.
   Les personnages à acheter viennent de collection.js ; les couleurs de l'appli sont ici (le CSS est dans theme.css).
   Les légendaires ne s'achètent jamais. */
import { CHARACTERS } from './collection.js';

/* uv = la couleur principale, ice = la couleur d'appoint. Toutes lisibles sur le fond de l'appli (#05040A, contraste 4,5 ou plus). */
export const ACCENTS = [
  { id: 'magenta', name: 'Magenta', uv: '#FF3DCB', ice: '#3DF2FF', price: 0 },
  { id: 'lave', name: 'Lave', uv: '#FF6B35', ice: '#FFC23D', price: 40 },
  { id: 'glacier', name: 'Glacier', uv: '#4DA8FF', ice: '#B4F0FF', price: 40 },
  { id: 'jungle', name: 'Jungle', uv: '#3DDC84', ice: '#C8F25B', price: 40 },
  { id: 'or', name: 'Or', uv: '#F2C037', ice: '#FFF0B3', price: 40 }
];

const sold = () => CHARACTERS.filter((c) => c.get && Number.isInteger(c.get.buy) && !c.get.soon && c.rarity !== 'legendaire');
const paid = () => ACCENTS.filter((a) => a.price > 0);

/** les articles à vendre : { id, kind: 'perso' | 'couleur', name, price, owned } */
export const shelf = (store) => ({
  characters: sold().map((c) => ({ id: c.id, kind: 'perso', name: c.name, price: c.get.buy, owned: store.owns(c.id) })),
  accents: paid().map((a) => ({ id: a.id, kind: 'couleur', name: a.name, price: a.price, owned: store.owns(a.id) }))
});

/** le prix d'un article, ou null s'il n'est pas à vendre */
export function priceOf(id) {
  const c = sold().find((x) => x.id === id) || paid().find((x) => x.id === id);
  return c ? (c.get ? c.get.buy : c.price) : null;
}

/** pièces d'une partie de dojo : 1 par tranche de 1000 points (10 au plus), plus 5 à la première victoire sur un morceau */
export const dojoCoins = (points, firstWin) => Math.min(10, Math.floor(points / 1000)) + (firstWin ? 5 : 0);

/** verse les pièces d'une partie (enfant seulement) ; à appeler AVANT recordDojo, qui note la victoire. @returns {number} pièces versées */
export function dojoReward(store, id, s, kid) {
  if (!kid) return 0;
  const c = dojoCoins(s.points, !!s.won && !store.dojoBest(id).won);
  if (c) store.addCoins(c);
  return c;
}
