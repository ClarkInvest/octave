/* Collection de Léonard (2.21, schéma 9) : profile.collect = { owned, seen, companion, accent }.
   Ce module ne connaît pas le catalogue des personnages : il garde des ids, l'écran choisit ce qu'il montre. */

/* Boule et Kaze : possédés dès le départ, déjà à l'accueil, jamais compagnons */
export const FOUNDERS = ['boule', 'kaze'];
const ACCENT = 'magenta';

export const freshCollect = (now = Date.now()) => ({ owned: { boule: now, kaze: now }, seen: ['boule', 'kaze'], companion: null, accent: ACCENT });

/* collect du profil, complété s'il manque ou s'il est abîmé (sans sauvegarder) */
function collectOf(p) {
  const c = p.collect && typeof p.collect === 'object' ? p.collect : {};
  const base = freshCollect();
  p.collect = {
    owned: c.owned && typeof c.owned === 'object' ? c.owned : base.owned,
    seen: Array.isArray(c.seen) ? c.seen : base.seen,
    companion: typeof c.companion === 'string' ? c.companion : null,
    accent: typeof c.accent === 'string' ? c.accent : ACCENT
  };
  return p.collect;
}

/** Méthodes ajoutées au magasin (Object.assign(store, collectApi(store))). */
export function collectApi(store) {
  const own = (c, id) => Object.prototype.hasOwnProperty.call(c.owned, id);
  return {
    /** une copie de la collection du profil */
    collection() {
      const p = store.current(); if (!p) return freshCollect();
      const c = collectOf(p);
      return { ...c, owned: { ...c.owned }, seen: c.seen.slice() };
    },
    owns(id) { const p = store.current(); return !!p && own(collectOf(p), id); },
    /** retire les pièces et ajoute l'objet, en une seule sauvegarde. @returns {boolean} */
    buy(id, price) {
      const p = store.current(); if (!p) return false;
      if (!Number.isInteger(price) || price <= 0) return false;
      const c = collectOf(p);
      if (own(c, id) || !Number.isFinite(p.coins) || p.coins < price) return false;
      p.coins = (p.coins || 0) - price;
      c.owned[id] = Date.now();
      store.save();
      return true;
    },
    /** donne l'objet sans le payer. @returns {boolean} vrai s'il est nouveau */
    grant(id) {
      const p = store.current(); if (!p) return false;
      const c = collectOf(p);
      if (own(c, id)) return false;
      c.owned[id] = Date.now(); store.save();
      return true;
    },
    /** la révélation de cet objet a été montrée */
    markSeen(id) {
      const p = store.current(); if (!p) return;
      const c = collectOf(p);
      if (!c.seen.includes(id)) { c.seen.push(id); store.save(); }
    },
    /** un objet possédé, hors Boule et Kaze ; null retire le compagnon. @returns {boolean} */
    setCompanion(id) {
      const p = store.current(); if (!p) return false;
      const c = collectOf(p);
      if (id !== null && (FOUNDERS.includes(id) || !own(c, id))) return false;
      c.companion = id; store.save();
      return true;
    },
    /** magenta, ou une couleur possédée. @returns {boolean} */
    setAccent(id) {
      const p = store.current(); if (!p) return false;
      const c = collectOf(p);
      if (id !== ACCENT && !own(c, id)) return false;
      c.accent = id; store.save();
      return true;
    }
  };
}
