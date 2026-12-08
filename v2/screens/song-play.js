/* « Apprendre » un morceau de l'onglet Morceaux (#apprendre-ID), ouvert depuis sa page (#morceau-ID).
   Un morceau long commence par ses parties (songs/parts.js), puis le morceau entier :
   Adulte : en rythme à 85 %, une lumière par mesure, puis sans lumières, les noms restent (lent en attente d'abord s'il n'a pas de parties).
   Enfant : lent en attente, puis le boss en rythme (deux fois) ; défi bonus : une lumière par mesure.
   « Travailler » : boucle sur un passage, réécoute, progression (screens/song-tools.js, screens/loop.js). */
import { renderPiece, takeBonus } from './play.js';
import { songById as lookup, songPage } from '../songs/index.js';
import { STAGES } from '../lessons/stages.js';
import { learnPlan, planIndex, planProgress } from '../songs/parts.js';
import { openTools, recordingsOf } from './song-tools.js';

export function render(root, ctx, id) {
  const song = (ctx.songById || lookup)(id);
  if (!song) { ctx.go('#morceaux'); return null; }
  const kind = ctx.kid() ? 'enfant' : 'adulte', store = ctx.store, bonus = takeBonus();
  const plan = learnPlan(song, kind);
  return renderPiece(root, ctx, {
    id, song, bonus, stages: bonus ? [STAGES.first85] : plan.stages, need: 2,
    progress: () => { const p = store.song(id); return { ...p, stage: planIndex(plan, p) }; },
    setProgress: ({ stage, passes }) => store.setSongProgress(id, { ...planProgress(plan, stage), passes }),
    weakKey: 'morceau:' + id,
    /* la courbe ne garde que les essais du morceau entier (stage : son étape, comme avant les parties) */
    onTry: (acc, k, f) => { if (k >= plan.steps.length) store.addTry(id, { acc, stage: k - plan.steps.length + plan.skip, f }); }, exit: songPage(id), backTo: 'au morceau',
    finish(stars, accuracy) {
      store.recordSong(id, { stars, best: accuracy });
      sessionStorage.setItem('octave2.last', JSON.stringify({ id, song: true, stars, accuracy }));
    },
    skipParts: plan.steps.length ? () => {
      store.setSongProgress(id, { part: plan.steps.length, stage: plan.skip });
      if (ctx.refresh) ctx.refresh(); else ctx.go('#apprendre-' + id);
    } : null,
    tools: {
      open: () => openTools(ctx, id),
      record: (rec) => recordingsOf(ctx).keep(store.current()?.id || '', id, rec),
      replay: () => ctx.go('#ecoute-' + id)
    }
  });
}
