/** @typedef {{skin:string, hair:string, hairColor:string, eyes:string, glasses:null|string, wear:Object<string, {key:string, color?:string}|null>, made:boolean}} Avatar */
/* Avatar de Léonard (2.22, schéma 10) : profile.avatar = la recette (visage, puis une clé et une couleur par emplacement).
   Ce module ne connaît pas les personnages : il ne contrôle que la forme, la garde-robe vérifie la possession. */

export const WEAR_SLOTS = ['hat', 'top', 'legs', 'shoes', 'back', 'hand'];
const GLASSES = [null, 'lunettes', 'soleil'];
const COLOR = /^#[0-9A-Fa-f]{6}$/;
const HAIR = /^[a-z]+$/;
const KEY = /^[a-z0-9]+:[a-z0-9-]+$/;

export const freshAvatar = () => ({
  skin: '#E8B894', hair: 'court', hairColor: '#3B2A20', eyes: '#3A2A1E', glasses: null,
  wear: {
    hat: null,
    top: { key: 'depart:tee', color: '#7B5CFF' },
    legs: { key: 'depart:pantalon', color: '#1B1830' },
    shoes: { key: 'depart:baskets', color: '#F4F1FF' },
    back: null, hand: null
  },
  made: false
});

const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const okColor = (v) => typeof v === 'string' && COLOR.test(v);
const okPiece = (v) => v === null || (isObj(v) && typeof v.key === 'string' && KEY.test(v.key) && (v.color === undefined || okColor(v.color)));
const piece = (v) => (v === null ? null : v.color === undefined ? { key: v.key } : { key: v.key, color: v.color });

/* contrôle de forme, champ par champ : renvoie les champs du visage valides, et le moyen de savoir lesquels ne le sont pas */
const FACE = {
  skin: okColor, hairColor: okColor, eyes: okColor,
  hair: (v) => typeof v === 'string' && HAIR.test(v),
  glasses: (v) => GLASSES.includes(v)
};

/* avatar du profil, réparé s'il est abîmé : chaque valeur mal formée est remplacée par celle de départ (sans sauvegarder) */
export function avatarOf(p) {
  const base = freshAvatar();
  const a = isObj(p.avatar) ? p.avatar : {};
  const w = isObj(a.wear) ? a.wear : null;
  const out = { ...base, made: a.made === true };
  for (const k of Object.keys(FACE)) if (FACE[k](a[k])) out[k] = a[k];
  if (w) {
    out.wear = {};
    for (const s of WEAR_SLOTS) out.wear[s] = s in w ? (okPiece(w[s]) ? piece(w[s]) : base.wear[s]) : base.wear[s];
  }
  p.avatar = out;
  return out;
}

const copy = (a) => ({ ...a, wear: Object.fromEntries(WEAR_SLOTS.map((s) => [s, a.wear[s] && { ...a.wear[s] }])) });

/** Méthodes ajoutées au magasin (Object.assign(store, avatarApi(store))). */
export function avatarApi(store) {
  return {
    /** une copie de l'avatar du profil */
    avatar() {
      const p = store.current(); if (!p) return freshAvatar();
      return copy(avatarOf(p));
    },
    /** fusionne le patch (les emplacements un par un), puis made = true. Refuse tout si une valeur est mal formée. @returns {boolean} */
    setAvatar(patch) {
      const p = store.current(); if (!p || !isObj(patch)) return false;
      const a = avatarOf(p);
      const next = copy(a);
      for (const k of Object.keys(patch)) {
        if (k === 'wear') {
          if (!isObj(patch.wear)) return false;
          for (const s of Object.keys(patch.wear)) {
            if (!WEAR_SLOTS.includes(s) || !okPiece(patch.wear[s])) return false;
            next.wear[s] = piece(patch.wear[s]);
          }
        } else if (FACE[k]) {
          if (!FACE[k](patch[k])) return false;
          next[k] = patch[k];
        } else return false;
      }
      next.made = true;
      p.avatar = next; store.save();
      return true;
    }
  };
}
