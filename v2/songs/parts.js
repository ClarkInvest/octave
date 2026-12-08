/* Apprendre un morceau par parties : le découpage en parties et le plan d'« Apprendre ».
   Adulte : chaque partie lente puis à 85 %, les enchaînements 1 à N, puis le morceau entier (sans l'attente).
   Enfant : chaque partie lente (un défi court), puis le morceau entier : attente et Kaze. */
import { buildTimeline } from '../play/timeline.js';
import { STAGES, songStagesFor } from '../lessons/stages.js';

const SIZE = 4, MIN_BARS = 7;

/**
 * Les parties d'un morceau, en mesures. starts : mesures de début écrites à la main (song.parts).
 * @returns {{from:number, to:number}[]} vide pour un morceau de 6 mesures ou moins
 */
export function partsOf(tl, starts) {
  const n = tl.bars;
  if (n < MIN_BARS && !starts) return [];
  let s = starts ? starts.filter((b) => b >= 1 && b <= n) : Array.from({ length: Math.ceil(n / SIZE) }, (_, i) => 1 + i * SIZE);
  /* une dernière partie d'une seule mesure rejoint la précédente */
  if (!starts && s.length > 1 && n - s[s.length - 1] + 1 < 2) s = s.slice(0, -1);
  if (s.length < 2) return [];
  return s.map((b, i) => ({ from: i === 0 && tl.pickup ? 0 : b, to: i < s.length - 1 ? s[i + 1] - 1 : n }));
}

const step = (base, label, from, to, group) => ({ ...base, label: label + ' · ' + base.label, part: true, from, to, group });

/** Le plan d'« Apprendre » : les pas des parties, puis les étapes du morceau entier (skip : étapes sautées au début). */
export function learnPlan(song, kind) {
  /* la Complète (songs/full.js) apporte ses parties : une par section à sa première apparition */
  const tl = buildTimeline(song), whole = songStagesFor(kind);
  const parts = song.spans?.length >= 2 ? song.spans.map((s) => ({ ...s })) : partsOf(tl, song.parts);
  const P = parts.length, steps = [];
  parts.forEach(({ from, to }, i) => {
    const name = 'Partie ' + (i + 1) + ' sur ' + P, g = 'p' + (i + 1);
    steps.push(step(STAGES.attente, name, from, to, g));
    if (kind === 'enfant') return;
    steps.push(step(STAGES.r85, name, from, to, g));
    if (i >= 1 && i < P - 1) steps.push(step(STAGES.r85, 'Parties 1 à ' + (i + 1), parts[0].from, to, g));
  });
  const skip = P && kind === 'adulte' ? 1 : 0;
  return { count: P, steps, whole, skip, stages: [...steps, ...whole.slice(skip)] };
}

/** Indice de l'écran (dans plan.stages) d'après la sauvegarde { part, stage }. */
export function planIndex(plan, prog) {
  const n = plan.steps.length;
  return (prog.part || 0) < n ? prog.part || 0 : n + Math.max(0, prog.stage - plan.skip);
}

/** Ce qu'il faut sauver quand l'indice k est atteint. */
export function planProgress(plan, k) {
  const n = plan.steps.length;
  if (k < n) return { part: k };
  if (k === n && n) return { part: k, stage: plan.skip };
  return { stage: k - n + plan.skip };
}
