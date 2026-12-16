/* Le professeur : après chaque essai, une seule remarque, la plus utile, et précise
   (une note, une mesure, un geste). Il propose aussi la mesure à retravailler. Logique pure. */

export const FINGER = { 1: 'ton pouce', 2: 'ton index', 3: 'ton majeur', 4: 'ton annulaire', 5: 'ton petit doigt' };
const nameOf = (m) => window.Music.natName(m);
const isErr = (r) => !r.hit || (r.grade && r.grade !== 'good') || r.wrong.length > 0;

/** Mesures avec au moins 2 erreurs, de la plus ratée à la moins ratée. */
export function weakBars(tl, res) {
  const count = new Map();
  res.notes.forEach((r) => { if (isErr(r)) count.set(r.bar, (count.get(r.bar) || 0) + 1); });
  return [...count].filter(([, n]) => n >= 2).map(([bar, misses]) => ({ bar, misses }))
    .sort((a, b) => b.misses - a.misses || a.bar - b.bar);
}

export function drillSteps(tl, bar) {
  return [
    { from: bar, to: bar, factor: 0.7, goal: 2, max: 5 },
    { from: Math.max(1, bar - 1), to: Math.min(tl.bars, bar + 1), factor: 0.7, goal: 1, max: 3 }
  ];
}

/* 1. la même note fausse, sur cet essai et le précédent */
function wrongNote(tl, res, prev, kid) {
  if (!prev) return null;
  const r = res.notes.find((x) => x.wrong.length && prev.notes[x.i]?.wrong.length);
  if (!r) return null;
  const n = tl.notes[r.i], f = n.f, good = n.name, bad = nameOf(r.wrong[r.wrong.length - 1]);
  const text = kid
    ? 'Défi : en mesure ' + n.bar + ', c’est ' + good + '.' + (f ? ' Joue-le avec ' + FINGER[f] + ' !' : ' Regarde bien la touche allumée !')
    : 'En mesure ' + n.bar + ', c’est ' + good + ', pas ' + bad + (f ? ' : ' + FINGER[f] + ', doigt ' + f + '.' : '.');
  return { kind: 'wrongNote', text, bar: n.bar };
}

/** 2.23 : les mesures où le morceau a attendu l'élève au moins `min` fois, triées. */
export function stalledBars(res, min = 2) {
  const count = new Map();
  (res.stalls || []).forEach((s) => count.set(s.bar, (count.get(s.bar) || 0) + 1));
  return [...count].filter(([, n]) => n >= min).map(([bar]) => bar).sort((a, b) => a - b);
}

/* 1 bis (2.23). le morceau a attendu l'élève : la mesure où il s'est perdu le plus souvent */
function stalled(tl, res, kid) {
  if (!res.stalls?.length) return null;
  const count = new Map();
  res.stalls.forEach((s) => count.set(s.bar, (count.get(s.bar) || 0) + 1));
  const [bar] = [...count].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0];
  const text = kid ? 'Défi : la mesure ' + bar + ' t’a fait trébucher, on la refait !'
    : 'Tu t’es perdu en mesure ' + bar + ' : reprends-la plus lentement, puis rejoue le morceau.';
  return { kind: 'stalled', bar, slower: true, text };
}

/* 2. une tendance : en avance ou en retard */
function tendency(tl, res, kid) {
  if (res.mode !== 'rythme') return null;
  const early = res.notes.filter((r) => r.hit && r.grade === 'early'), late = res.notes.filter((r) => r.hit && r.grade === 'late');
  if (early.length >= 3 && early.length >= 2 * late.length) {
    const afterLong = early.filter((r) => r.i > 0 && tl.notes[r.i - 1].d >= 2).length;
    const text = kid ? 'Défi : attends le métronome avant chaque note !'
      : afterLong * 2 >= early.length ? 'Tu pars trop tôt après les blanches : compte 1, 2 jusqu’au bout.'
        : 'Tu joues en avance : écoute le métronome et compte les temps.';
    return { kind: 'rushing', text };
  }
  if (late.length >= 3 && late.length >= 2 * early.length) {
    return { kind: 'dragging', text: kid ? 'Défi : prépare ton doigt pendant que tu tiens la note !'
      : 'Tu joues en retard : prépare le doigt suivant pendant que tu tiens la note.' };
  }
  return null;
}

/* 3. des notes longues écourtées (câble et écran seulement : held n'existe pas au micro) */
function shortNotes(tl, res, kid) {
  const short = res.notes.filter((r) => r.hit && typeof r.held === 'number' && r.held < 0.6 && tl.notes[r.i].d >= 2);
  if (short.length < 2) return null;
  const ronde = short.every((r) => tl.notes[r.i].d >= 4);
  const text = kid ? 'Défi : tiens les notes longues jusqu’au bout, compte dans ta tête !'
    : ronde ? 'Tiens la ronde quatre temps entiers.' : 'Tiens les blanches deux temps entiers : compte 1, 2 avant de lever le doigt.';
  return { kind: 'short', text };
}

/* 4. des notes ratées en série, ou beaucoup de notes ratées */
function missed(tl, res, kid) {
  let run = 0, best = 0, total = 0;
  res.notes.forEach((r) => { if (!r.hit) { run++; total++; best = Math.max(best, run); } else run = 0; });
  if (best < 3 && total < res.notes.length * 0.25) return null;
  return { kind: 'missed', slower: true, text: kid ? 'Défi : on ralentit un peu pour attraper toutes les notes ?'
    : 'Plusieurs notes sont passées sans être jouées. On ralentit un peu ?' };
}

/* 5. ce qui est réussi, chiffré */
function praise(tl, res, kid) {
  const n = res.notes.length, rythme = res.mode === 'rythme';
  const justes = res.notes.filter((r) => r.hit && (rythme || r.firstTry)).length;
  const good = res.notes.filter((r) => r.hit && r.grade === 'good').length;
  if (rythme && good === n) return { kind: 'praise', text: kid ? 'Pile dans le rythme, du début à la fin !' : 'Rythme régulier sur tout le morceau.' };
  return { kind: 'praise', text: justes + ' notes justes sur ' + n + (rythme ? ', dont ' + good + ' pile à temps' : '') + (kid ? ' !' : '.') };
}

/** @returns {{kind:string, text:string, bar:number|null, slower:boolean}} */
export function analyse(tl, res, prev, { kid = false } = {}) {
  const found = wrongNote(tl, res, prev, kid) || stalled(tl, res, kid) || tendency(tl, res, kid) || shortNotes(tl, res, kid) || missed(tl, res, kid) || praise(tl, res, kid);
  const bar = found.bar ?? weakBars(tl, res)[0]?.bar ?? null;
  return { kind: found.kind, text: found.text, bar, slower: !!found.slower };
}
