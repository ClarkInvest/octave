/* Sauvegarde d'Octave 2 : localStorage, clé « octave2 », avec un numéro de schéma.
   Une sauvegarde illisible (ou venue d'une version plus récente) n'est jamais écrasée en silence :
   son texte brut est copié sous « octave2.corrupt » et l'appli repart à neuf en le signalant. */
export const KEY = 'octave2';
export const SCHEMA = 1;

const defaultInput = () => ({ source: 'auto', channel: 4, leftChannel: 3, lights: true, volume: 0.6, mic: false });
const fresh = () => ({ schema: SCHEMA, current: null, profiles: {}, input: defaultInput() });

/** Passe une sauvegarde d'un schéma au suivant, jusqu'au schéma actuel. */
export function migrate(data) {
  if (!data || typeof data !== 'object' || typeof data.schema !== 'number') throw new Error('schema-inconnu');
  if (data.schema > SCHEMA) throw new Error('schema-futur');
  /* schéma 1 : rien à faire. Les prochaines migrations s'ajouteront ici, une par numéro. */
  return data;
}

/**
 * @typedef {{ id:string, name:string, kind:'adulte'|'enfant', createdAt:number, voice:boolean,
 *             lessons: Object<string, {stars:number, best:number, at:number}> }} Profile
 */
export function createStore(storage = localStorage) {
  let notice = null;
  let data;
  const raw = storage.getItem(KEY);
  if (raw === null) data = fresh();
  else {
    try {
      data = migrate(JSON.parse(raw));
      data.input = { ...defaultInput(), ...(data.input || {}) };
      data.profiles = data.profiles || {};
    } catch (e) {
      storage.setItem(KEY + '.corrupt', raw);
      data = fresh();
      notice = 'corrupt';
    }
  }

  const store = {
    data,
    get notice() { return notice; },
    clearNotice() { notice = null; },
    save() { storage.setItem(KEY, JSON.stringify(data)); },
    /** @returns {Profile|null} */
    current() { return (data.current && data.profiles[data.current]) || null; },
    /** @returns {Profile} */
    addProfile(name, kind) {
      const id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const p = { id, name: String(name).trim() || 'Pianiste', kind: kind === 'enfant' ? 'enfant' : 'adulte', createdAt: Date.now(), voice: true, lessons: {} };
      data.profiles[id] = p;
      data.current = id;
      store.save();
      return p;
    },
    recordLesson(lessonId, { stars, best }) {
      const p = store.current(); if (!p) return;
      const old = p.lessons[lessonId] || { stars: 0, best: 0, at: 0 };
      p.lessons[lessonId] = { stars: Math.max(old.stars, stars), best: Math.max(old.best, best), at: Date.now() };
      store.save();
    },
    setVoice(on) { const p = store.current(); if (p) { p.voice = !!on; store.save(); } },
    resetProfile() {
      const p = store.current(); if (!p) return;
      data.profiles[p.id] = { id: p.id, name: p.name, kind: p.kind, createdAt: p.createdAt, voice: p.voice, lessons: {} };
      store.save();
    },
    setInput(patch) { Object.assign(data.input, patch); store.save(); }
  };
  return store;
}
