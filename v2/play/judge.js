/* Le juge : note chaque note d'un essai, en mode « attente » (l'appli attend la bonne note)
   ou « en rythme » (le temps avance, on compare l'instant joué à l'instant prévu). Logique pure. */

/**
 * @typedef {{ i:number, m:number, bar:number, hit:boolean, grade?:string, delta?:number, held?:number|null,
 *             firstTry?:boolean, wrong:number[] }} NoteResult
 * @typedef {{ mode:'attente'|'rythme', notes:NoteResult[], extras:number, accuracy:number }} JudgeResult
 */

/* fenêtres en millisecondes ; au micro, la détection est plus lente : on élargit les deux */
/* 2.19 : l'enfant a des fenêtres plus larges (notation douce) */
export const WINDOWS = { good: 150, near: 300, mic: 100, kid: { good: 200, near: 350 } };
const win = (kid) => (kid ? WINDOWS.kid : WINDOWS);

/** @returns {'good'|'early'|'late'|'miss'} */
export function grade(deltaMs, src, kid = false) {
  const extra = src === 'micro' ? WINDOWS.mic : 0, w = win(kid);
  const a = Math.abs(deltaMs);
  if (a <= w.good + extra) return 'good';
  if (a <= w.near + extra) return deltaMs < 0 ? 'early' : 'late';
  return 'miss';
}

/** 1 = juste et à temps ; 0,5 = juste mais décalée ou écourtée ; 0 = fausse ou ratée. L'enfant n'est pas jugé sur la durée tenue. */
export function noteScore(r, kid = false) {
  if (!r.hit) return 0;
  if (r.grade === 'good' && (kid || r.held == null || r.held >= 0.6)) return 1;
  return 0.5;
}

const fresh = (n) => ({ i: n.i, m: n.m, bar: n.bar, hit: false, wrong: [] });
const copy = (rs) => rs.map((r) => ({ ...r, wrong: r.wrong.slice() }));

export function createRhythmJudge(tl, { beatMs, src = 'midi', kid = false }) {
  const near = win(kid).near + (src === 'micro' ? WINDOWS.mic : 0);
  const res = tl.notes.map(fresh);
  const at = (n) => n.t * beatMs;
  const hitAt = new Map();
  const end = Math.max(0, ...tl.notes.map((n) => (n.t + n.d) * beatMs));
  let extras = 0;
  const open = (n) => !res[n.i].hit && res[n.i].grade !== 'miss';
  const nearest = (list, ms) => list.reduce((b, n) => (!b || Math.abs(ms - at(n)) < Math.abs(ms - at(b)) ? n : b), null);
  /* 2.23 : les groupes de notes (même temps), dans l'ordre du temps */
  const groups = [];
  tl.notes.slice().sort((a, b) => a.t - b.t).forEach((n) => {
    const g = groups.at(-1);
    if (g && Math.abs(g[0].t - n.t) < 1e-6) g.push(n); else groups.push([n]);
  });

  return {
    /** 2.23 : groupes entièrement ratés de suite, après le temps `since`, jusqu'au premier groupe encore ouvert.
     *  @returns {{ n:number, t:number, bar:number }} */
    missRun(since = -Infinity) {
      let n = 0, t = since, bar = 0;
      for (const g of groups) {
        if (g[0].t <= since + 1e-6) continue;
        if (g.some(open)) break;
        if (g.every((x) => res[x.i].grade === 'miss')) { n++; t = g[0].t; bar = g[0].bar; } else { n = 0; t = since; bar = 0; }
      }
      return { n, t, bar };
    },
    /** 2.23 : les notes encore ouvertes du premier groupe qui en a. */
    upcoming() {
      const g = groups.find((x) => x.some(open));
      return g ? g.filter(open) : [];
    },
    /** @returns {'hit'|'wrong'|'extra'} */
    press(midi, ms) {
      const cands = tl.notes.filter((n) => open(n) && Math.abs(ms - at(n)) <= near);
      const same = nearest(cands.filter((n) => n.m === midi), ms);
      if (same) {
        const r = res[same.i], delta = Math.round(ms - at(same));
        Object.assign(r, { hit: true, delta, grade: grade(delta, src, kid), held: src === 'micro' ? null : undefined });
        hitAt.set(same.i, ms);
        return 'hit';
      }
      if (cands.length) { res[nearest(cands, ms).i].wrong.push(midi); return 'wrong'; }
      extras++;
      return 'extra';
    },
    release(midi, ms) {
      if (src === 'micro') return;
      const n = tl.notes.filter((x) => x.m === midi && res[x.i].hit && res[x.i].held === undefined).pop();
      /* la durée tenue n'est jugée que pour les notes longues (blanche et plus) : une noire peut être détachée */
      if (n) res[n.i].held = n.d >= 2 ? (ms - hitAt.get(n.i)) / (n.d * beatMs) : null;
    },
    close(ms) {
      tl.notes.forEach((n) => { if (open(n) && ms > at(n) + near) Object.assign(res[n.i], { hit: false, grade: 'miss' }); });
    },
    done(ms) { return tl.notes.every((n) => !open(n)) && ms >= end; },
    /** @returns {JudgeResult} */
    result() {
      const notes = copy(res);
      const accuracy = notes.length ? notes.reduce((s, r) => s + noteScore(r, kid), 0) / notes.length : 1;
      return { mode: 'rythme', notes, extras, accuracy };
    }
  };
}

export function createWaitJudge(tl) {
  const res = tl.notes.map(fresh);
  const pending = () => tl.notes.filter((n) => !res[n.i].hit);
  const group = () => { const p = pending(); return p.length ? tl.notes.filter((n) => Math.abs(n.t - p[0].t) < 1e-6) : []; };
  return {
    expected() { return group().filter((n) => !res[n.i].hit); },
    /** @returns {'ok'|'wrong'|'ignored'} */
    press(midi) {
      const g = group();
      if (!g.length) return 'ignored';
      const want = g.find((n) => !res[n.i].hit && n.m === midi);
      if (want) { const r = res[want.i]; r.hit = true; r.firstTry = r.wrong.length === 0; return 'ok'; }
      if (g.some((n) => n.m === midi)) return 'ignored';
      res[g.find((n) => !res[n.i].hit).i].wrong.push(midi);
      return 'wrong';
    },
    done() { return pending().length === 0; },
    /** @returns {JudgeResult} */
    result() {
      const notes = copy(res);
      const ok = notes.filter((r) => r.hit && r.firstTry).length;
      return { mode: 'attente', notes, extras: 0, accuracy: notes.length ? ok / notes.length : 1 };
    }
  };
}
