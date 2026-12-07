/* « Apprendre » un morceau de l'onglet Morceaux (#apprendre-ID), ouvert depuis sa page (#morceau-ID).
   Adulte : lent en attente, en rythme à 85 %, une lumière par mesure, puis la partition seule.
   Enfant : lent en attente, puis le boss en rythme (deux fois) ; défi bonus : une lumière par mesure.
   « Travailler » : boucle sur un passage, réécoute, progression (screens/song-tools.js, screens/loop.js). */
import { renderPiece, takeBonus } from './play.js';
import { songById as lookup } from '../songs/index.js';
import { STAGES, songStagesFor } from '../lessons/stages.js';
import { openTools, recordingsOf } from './song-tools.js';

export function render(root, ctx, id) {
  const song = (ctx.songById || lookup)(id);
  if (!song) { ctx.go('#morceaux'); return null; }
  const kind = ctx.kid() ? 'enfant' : 'adulte', store = ctx.store, bonus = takeBonus();
  return renderPiece(root, ctx, {
    id, song, bonus, stages: bonus ? [STAGES.first85] : songStagesFor(kind), need: 2,
    progress: () => store.song(id), setProgress: (p) => store.setSongProgress(id, p), weakKey: 'morceau:' + id,
    onTry: (acc, stage, f) => store.addTry(id, { acc, stage, f }), exit: '#morceau-' + id, backTo: 'au morceau',
    finish(stars, accuracy) {
      store.recordSong(id, { stars, best: accuracy });
      sessionStorage.setItem('octave2.last', JSON.stringify({ id, song: true, stars, accuracy }));
    },
    tools: {
      open: () => openTools(ctx, id),
      record: (rec) => recordingsOf(ctx).keep(store.current()?.id || '', id, rec),
      replay: () => ctx.go('#ecoute-' + id)
    }
  });
}
