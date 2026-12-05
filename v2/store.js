/* Sauvegarde d'Octave 2 : localStorage, clé « octave2 », avec un numéro de schéma.
   Une sauvegarde illisible (ou venue d'une version plus récente) n'est jamais écrasée en silence :
   son texte brut est copié sous « octave2.corrupt » et l'appli repart à neuf en le signalant. */
export const KEY = 'octave2';
export const SCHEMA = 2;

const defaultInput = () => ({ source: 'auto', channel: 4, leftChannel: 3, lights: true, volume: 0.6, mic: false, out: '' });
const fresh = () => ({ schema: SCHEMA, current: null, profiles: {}, input: defaultInput() });
const LESSON = { stars: 0, best: 0, at: 0, stage: 0, passes: 0, part: 0 };
const WEAK_MAX = 50;

/* schéma 1 → 2 : pièces, mesures ratées, et l'avancement dans chaque leçon (étape du morceau, réussites, partie) */
function to2(data) {
  Object.values(data.profiles || {}).forEach((p) => {
    if (typeof p.coins !== 'number') p.coins = 0;
    if (!Array.isArray(p.weak)) p.weak = [];
    p.lessons = p.lessons || {};
    Object.keys(p.lessons).forEach((id) => { p.lessons[id] = { ...LESSON, ...p.lessons[id] }; });
  });
  data.schema = 2;
  return data;
}

/** Passe une sauvegarde d'un schéma au suivant, jusqu'au schéma actuel. */
export function migrate(data) {
  if (!data || typeof data !== 'object' || typeof data.schema !== 'number') throw new Error('schema-inconnu');
  if (data.schema > SCHEMA) throw new Error('schema-futur');
  if (data.schema < 2) data = to2(data);
  return data;
}

/**
 * @typedef {{stars:number, best:number, at:number, stage:number, passes:number, part:number}} LessonProgress
 * @typedef {{ id:string, name:string, kind:'adulte'|'enfant', createdAt:number, voice:boolean, coins:number,
 *             weak:{lesson:string, bar:number, misses:number, at:number}[], lessons: Object<string, LessonProgress> }} Profile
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
  const blank = (p) => ({ id: p.id, name: p.name, kind: p.kind, createdAt: p.createdAt, voice: p.voice, coins: 0, weak: [], lessons: {} });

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
      const p = blank({ id, name: String(name).trim() || 'Pianiste', kind: kind === 'enfant' ? 'enfant' : 'adulte', createdAt: Date.now(), voice: true });
      data.profiles[id] = p;
      data.current = id;
      store.save();
      return p;
    },
    /** change de profil ; un id inconnu ne change rien. @returns {boolean} */
    switchProfile(id) {
      if (!data.profiles[id]) return false;
      data.current = id;
      store.save();
      return true;
    },
    /** @returns {LessonProgress} */
    lesson(id) { return { ...LESSON, ...(store.current()?.lessons[id] || {}) }; },
    recordLesson(lessonId, { stars, best }) {
      const p = store.current(); if (!p) return;
      const old = store.lesson(lessonId);
      p.lessons[lessonId] = { ...old, stars: Math.max(old.stars, stars), best: Math.max(old.best, best), at: Date.now() };
      store.save();
    },
    /** stage garde le maximum ; passes et part sont remplacés */
    setProgress(lessonId, { stage, passes, part }) {
      const p = store.current(); if (!p) return;
      const l = store.lesson(lessonId);
      if (typeof stage === 'number') l.stage = Math.max(l.stage, stage);
      if (typeof passes === 'number') l.passes = passes;
      if (typeof part === 'number') l.part = part;
      p.lessons[lessonId] = l;
      store.save();
    },
    addWeak({ lesson, bar, misses }) {
      const p = store.current(); if (!p) return;
      p.weak = [{ lesson, bar, misses, at: Date.now() }, ...p.weak.filter((w) => !(w.lesson === lesson && w.bar === bar))].slice(0, WEAK_MAX);
      store.save();
    },
    addCoins(n) { const p = store.current(); if (p) { p.coins = (p.coins || 0) + n; store.save(); } },
    setVoice(on) { const p = store.current(); if (p) { p.voice = !!on; store.save(); } },
    resetProfile() {
      const p = store.current(); if (!p) return;
      data.profiles[p.id] = blank(p);
      store.save();
    },
    setInput(patch) { Object.assign(data.input, patch); store.save(); }
  };
  return store;
}
