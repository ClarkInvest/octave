/* Les têtes du mannequin : humaine (coiffures, visage selon l'humeur), loup, robot cube, golem de pierre.
   Chaque pièce : (opts, { mood, skin, hat }) => SVG. La tête fait 24 × 27 (face), un sixième de la figure. */
import { INK, SKIN, WHITE, MOUTH, shade, box, poly, path, rect, line, HEAD } from './parts-kit.js';

const HAIR = '#3B2A20';
const { x: HX, y: HY, w: HW, h: HH, d: HD } = HEAD; /* 45, 33, 24, 27, 6 */
const R = HX + HW; /* 69 : bord droit de la face */

/* ——— Visage humain ——— */
const BROWS = {
  calme: ['M48.6 41.4L54.4 41', 'M59.6 41L65.4 41.4'],
  content: ['M48.6 40.2Q51.5 38.2 54.4 39.4', 'M59.6 39.4Q62.5 38.2 65.4 40.2'],
  salut: ['M48.6 39.8Q51.5 37.6 54.4 39', 'M59.6 38.4L65.4 39.6']
};

function eye(x, mood, iris) {
  const h = mood === 'content' ? 2.5 : mood === 'salut' ? 3.8 : 3.3, y = 47 - h;
  let s = rect(x, y, 5.4, h, WHITE, 0) + rect(x + 1.5, y, 2.7, h, iris, 0) + rect(x + 1.6, y + 0.3, 1.1, 1.1, '#FFFFFF', 0) +
    line('M' + (x - 0.4) + ' ' + y + 'h6.2', INK, 1.4, 'butt');
  if (mood === 'content') s += line('M' + x + ' 47.6q2.7 -1.2 5.4 0', INK, 0.8);
  return s;
}

const MOUTHS = {
  calme: (sk) => line('M53.9 55.4q3.1 .9 6.2 0', shade(sk, -0.55), 1.5),
  content: () => path('M52.6 54.2h8.8q-.6 3.8-4.4 3.8t-4.4-3.8z', MOUTH, 1) + rect(53.4, 54.2, 7.2, 1.2, '#FFFFFF', 0),
  salut: () => path('M52.3 53.8h9.4q-.7 5-4.7 5t-4.7-5z', MOUTH, 1) + rect(53.1, 53.8, 7.8, 1.3, '#FFFFFF', 0) +
    path('M54.9 57.6q2.1-1.5 4.2 0q-2.1 1.2-4.2 0z', '#E0607A', 0)
};

function face(mood, o, sk) {
  const hair = o.color || HAIR, brow = o.brow || shade(hair, -0.2), iris = o.eyes || '#3A2618';
  let s = rect(HX, 57, HW, 3, shade(sk, -0.1), 0) + /* ombre du menton */
    line(BROWS[mood][0], brow, 2.3, 'square') + line(BROWS[mood][1], brow, 2.3, 'square') +
    eye(49, mood, iris) + eye(59.6, mood, iris) +
    rect(56.1, 46.4, 2.4, 5.2, shade(sk, -0.14), 0) + rect(55.3, 51, 3.9, 1.3, shade(sk, -0.34), 0);
  if (o.beard) {
    s += path('M45 49h2.6v3.4q9.4 6.2 18.8 0V49H69v11H45z', o.beard, 1.2) +
      poly([[R, 49], [R + HD, 43], [R + HD, 54], [R, 60]], shade(o.beard, -0.32), 1.2);
  }
  if (o.beard || o.moustache) s += path('M52.4 53.6q4.6-2.8 9.2 0l-.5 1.3q-4.1-1.6-8.2 0z', o.moustache || shade(o.beard, -0.15), 0.8);
  s += MOUTHS[mood](sk);
  if (o.glasses) {
    s += '<path d="M48.3 42.5h7.2v5.6h-7.2zM58.9 42.5h7.2v5.6h-7.2zM55.5 44.4h3.4M48.3 44h-3.3M66.1 44l3.3-.6" fill="none" stroke="' +
      o.glasses + '" stroke-width="1.3" stroke-linejoin="round"/>';
  }
  if (o.shades) {
    s += path('M47.2 42.2H66.8V46.2L62.6 48.4H59.4L57 46.2L54.6 48.4H51.4L47.2 46.2Z', o.shades, 1.2) +
      line('M49 43.6l3.4 3M60.6 43.6l3.4 3', '#FFFFFF', 0.8).replace('/>', ' opacity=".6"/>');
  }
  if (o.patch) s += line('M45 40.6L59 43M66 43.6L69 44.6l6-6', '#1B1830', 1.2) + rect(58.8, 42.3, 7.2, 6, '#1B1830', 1);
  return s;
}

/* Oreilles : à gauche sur le bord, à droite sur le côté de la tête. */
const ears = (sk) => rect(43.4, 44, 1.8, 7, shade(sk, -0.12), 1) +
  poly([[R + 1.6, 45.6], [R + 4.4, 42.8], [R + 4.4, 49.6], [R + 1.6, 52.4]], shade(sk, -0.16), 1);

/* ——— Coiffures ——— */
function cap(c, low) {
  return poly([[44, 34], [50.5, 26.4], [76.2, 26.4], [70, 34]], shade(c, 0.22)) +
    poly([[70, 34], [76.2, 26.4], [76.2, low - 6.6], [70, low]], shade(c, -0.3));
}
const FRINGE = {
  court: 'M44 34H70V38.6H66.4L63.6 36.8L60.4 38.8H51.6L49.2 37.4L47.2 39V45H44Z',
  ras: 'M44.4 33.6H69.6V35.8H47V39.6H44.4Z',
  long: 'M44 34H70V38.4H62.4L58.6 36.4L55 38.4H48.4L47.4 50L48.4 59.6L44 61Z'
};
function behind(style, c) {
  if (style === 'long') {
    const k = shade(c, -0.1);
    return poly([[71.4, 31], [77.4, 25], [77.4, 60], [71.4, 66]], shade(k, -0.32)) + poly([[42.6, 31], [48.6, 25], [77.4, 25], [71.4, 31]], shade(k, 0.28)) +
      poly([[42.6, 31], [71.4, 31], [71.4, 66], [68, 62.6], [65, 67], [50, 67], [46.4, 62.6], [42.6, 66.4]], k);
  }
  if (style === 'queue') return box(72.4, 33, 6, 26, shade(c, -0.08), 4) + rect(72.4, 36, 6, 2.6, '#FF3DCB', 1);
  if (style === 'boucles') return box(41.6, 30, 30.8, 25, shade(c, -0.08), 7);
  return '';
}
function front(style, c, hat) {
  if (style === 'aucun') return '';
  if (style === 'ras') return cap(c, 38) + path(FRINGE.ras, c, 1.2);
  if (style === 'long') {
    return cap(c, 60) + path(FRINGE.long, c) + poly([[R, 34], [R + 3.2, 31], [R + 3.2, 55], [R, 58]], shade(c, -0.12));
  }
  let s = cap(c, 45) + path(FRINGE.court, c);
  if (hat) return s;
  if (style === 'houppe') {
    s = cap(c, 45) + poly([[47.6, 25], [53.6, 19.6], [70.6, 19.4], [76.2, 22.6], [70, 25.6], [64, 22], [55, 22.2]], shade(c, 0.22)) +
      poly([[70, 25.6], [76.2, 22.6], [76.2, 27.4], [70, 34]], shade(c, -0.3)) +
      path('M44 45V30L47.6 25L55 22.2L64 22L70 25.6V38.6H66.4L63.6 36.8L60.4 38.8H51.6L49.2 37.4L47.2 39V45Z', c) +
      line('M47.6 30.6L53 25.4L61 24.4M50 34.4L56.6 28.6L66 28', shade(c, 0.32), 0.9);
  } else if (style === 'boucles') {
    s += box(43, 25, 28, 9, c, 7);
    let sc = 'M43 34';
    for (let x = 43; x < 71; x += 4) sc += 'q2 4.2 4 0';
    s += path(sc + 'z', c, 1.2) + line('M47 28q2-2 4 0M56 27q2-2 4 0M64 29q2-2 4 0', shade(c, 0.3), 0.9);
  } else if (style === 'pics') {
    s += path('M44 34L44.6 26L48.4 29.4L50.6 20.8L55 27.6L58.6 18.6L62 27L66.8 20.4L68.4 28.6L72.6 25.6L70 34Z', c) +
      line('M50.6 22.4l1.2 4.2M58.6 20.6l1 4.6', shade(c, 0.35), 0.9);
  }
  return s;
}

/** Tête humaine. opts : hair (court, ras, houppe, long, queue, boucles, pics, aucun), color, eyes, brow,
 *  beard, moustache, glasses, shades (lunettes noires), patch. */
export function humain(o = {}, c = {}) {
  const sk = c.skin || SKIN, hair = o.color || HAIR, style = o.hair || 'court', mood = c.mood || 'calme';
  return behind(style, hair) + box(HX, HY, HW, HH, sk, HD) + ears(sk) + face(BROWS[mood] ? mood : 'calme', o, sk) +
    front(style, hair, c.hat);
}

/* ——— Loup ——— */
/** Tête de loup. opts : fur, muzzle, eyes. */
export function loup(o = {}, c = {}) {
  const fur = o.fur || '#6E6A86', muz = o.muzzle || '#C9C2DE', eye = o.eyes || '#FFC23D', mood = c.mood || 'calme';
  const dark = shade(fur, -0.45), open = mood !== 'calme';
  let s = poly([[46, 33], [48, 18.5], [56, 33]], fur) + poly([[48.6, 30.6], [49.4, 23.4], [53.4, 30.6]], '#8E6A7E', 0) +
    poly([[67, 18], [72.6, 15.4], [72.6, 28], [69.6, 31]], shade(fur, -0.32)) + poly([[60, 33], [67, 18], [69.6, 31]], fur) +
    poly([[R + HD, 45], [79, 47.4], [76.6, 49.6], [79.4, 52.6], [R + HD - 0.6, 54]], shade(fur, -0.32)) +
    box(HX, HY, HW, HH, fur, HD) +
    poly([[45, 47], [41, 50.4], [43.6, 51.6], [40.6, 55.4], [45, 57]], fur) +
    poly([[52.8, 33], [61.2, 33], [57, 41.6]], shade(fur, -0.18), 0);
  /* sourcils, yeux en amande */
  const b = mood === 'calme' ? ['M48 41L54.6 39.6', 'M59.4 39.6L66 41'] : ['M48 39.8L54.6 38', 'M59.4 38L66 39.8'];
  s += line(b[0], dark, 2.4, 'square') + line(b[1], dark, 2.4, 'square');
  const eh = mood === 'content' ? 2 : 3, ey = 45.6;
  s += poly([[48.4, ey - eh + 0.8], [54.2, ey - eh], [54.2, ey], [49, ey]], eye, 1) + poly([[59.8, ey - eh], [65.6, ey - eh + 0.8], [65, ey], [59.8, ey]], eye, 1) +
    rect(51.4, ey - eh, 1.3, eh, INK, 0) + rect(61.6, ey - eh, 1.3, eh, INK, 0) + rect(51.6, ey - eh + 0.2, 0.7, 0.7, '#FFFFFF', 0) + rect(61.8, ey - eh + 0.2, 0.7, 0.7, '#FFFFFF', 0);
  /* museau en avant, truffe, gueule */
  s += box(51.2, 50, 11.6, 8, muz, 3) + box(54.4, 49.4, 5.4, 3, '#1B1830', 2) + rect(55.1, 49.9, 1.6, 0.9, '#8C88A8', 0) +
    line('M57.1 52.4v1.6', INK, 1);
  s += open ? path('M53 54h8.4l-1.2 4.4h-6z', MOUTH, 1) + poly([[53.8, 54], [55.2, 54], [54.5, 56.4]], '#FFFFFF', 0.5) +
      poly([[58.8, 54], [60.2, 54], [59.5, 56.4]], '#FFFFFF', 0.5)
    : line('M53.2 55q1.9 1.4 3.9 0q2 1.4 3.9 0', INK, 1.1);
  return s;
}
loup.neck = (o) => o.fur || '#6E6A86';

/* ——— Robot cube ——— */
/** Tête de robot cube. opts : color, visor, glow, accent. */
export function robot(o = {}, c = {}) {
  const m = o.color || '#9AA7C2', glow = o.glow || '#62E6E8', acc = o.accent || '#FF8A3D', vis = o.visor || '#1B2238';
  const mood = c.mood || 'calme';
  let s = line('M62 28L63.4 17', INK, 2.6) + line('M62 28L63.4 17', shade(m, -0.2), 1.2) + box(61.4, 13, 4, 4, acc, 2) +
    box(44, 31, 26, 29, m, 6) + rect(42, 43, 2.2, 7, acc, 1) +
    poly([[72, 42], [74.4, 39.6], [74.4, 46.6], [72, 49]], acc, 1) + rect(47, 38.4, 20, 11.4, vis, 1.2) +
    line('M44.6 54h3M66.4 54h3', shade(m, -0.35), 1) + rect(46.4, 33.4, 1.6, 1.6, shade(m, -0.3), 0) + rect(66, 33.4, 1.6, 1.6, shade(m, -0.3), 0);
  if (mood === 'calme') s += rect(50, 42, 5, 4.4, glow, 0) + rect(59, 42, 5, 4.4, glow, 0);
  else if (mood === 'content') s += line('M50 46.4l2.5-3.2 2.5 3.2M59 46.4l2.5-3.2 2.5 3.2', glow, 1.9, 'square');
  else s += rect(50, 41.4, 5, 5, glow, 0) + line('M59 44.6h5', glow, 1.9, 'square');
  s += rect(50.4, 42.4, 1.2, 1.2, '#FFFFFF', 0);
  s += mood === 'calme' ? rect(51, 53, 12, 3, shade(m, -0.5), 1) + line('M54 53v3M57 53v3M60 53v3', shade(m, -0.15), 0.8)
    : path('M50.6 52.6h12.8l-1.6 4h-9.6z', vis, 1) + line('M52.6 54.4h8.8', glow, 1.4);
  return s;
}
robot.neck = (o) => shade(o.color || '#9AA7C2', -0.35);

/* ——— Golem de pierre ——— */
/** Tête de golem. opts : stone, moss, glow. */
export function golem(o = {}, c = {}) {
  const st = o.stone || '#8C8478', moss = o.moss || '#5FA65A', glow = o.glow || '#FFB547', mood = c.mood || 'calme';
  const crack = shade(st, -0.42);
  let s = box(43.5, 31, 27, 29, st, 7) +
    path('M43.5 31L50.5 24H62L58 27.6L54 26.4L49 31Z', moss, 1.2) + path('M43.5 31H52V34.6L49.6 33.4L47.8 36.4L45.6 33.6L43.5 34.4Z', moss, 1.2) +
    box(43.5, 38.4, 27, 4.4, shade(st, 0.1), 3.4) +
    line('M47 33.6l2.4 3M65.6 47.6l-3 3 .8 4.2M46.6 50l2.6 2.2M70.5 36l3.6-2.4', crack, 1.1);
  const eh = mood === 'content' ? 2 : mood === 'salut' ? 3.4 : 2.8;
  s += rect(47.4, 43.6, 7, eh, glow, 0.9) + rect(59.6, 43.6, 7, eh, glow, 0.9);
  s += mood === 'calme' ? rect(51.6, 53, 11, 2.6, crack, 0.9)
    : path('M50.4 52.4h13.2l-2 4h-9.2z', '#2A2230', 1) + rect(52.6, 52.4, 8.8, 1.2, glow, 0);
  return s;
}
golem.neck = (o) => shade(o.stone || '#8C8478', -0.2);

/* ——— Chat (le clan de Kaze, pour les pièces noires) ——— */
/** Tête de chat. opts : fur, muzzle, eyes. Oreilles écartées : elles dépassent d'une couronne. */
export function chat(o = {}, c = {}) {
  const fur = o.fur || '#2E2A48', muz = o.muzzle || '#B9C0D4', eye = o.eyes || '#E2554B', mood = c.mood || 'calme';
  const dark = shade(fur, -0.45), light = shade(muz, 0.3), pink = '#C77A92';
  let s = poly([[44.6, 36], [40.6, 17.6], [54, 32]], fur) + poly([[45.8, 31.6], [43.2, 22.6], [50.6, 30.6]], pink, 0) +
    poly([[71.4, 17], [76.4, 20.6], [75.6, 30.6], [72.6, 34]], shade(fur, -0.32)) + poly([[60.4, 32], [71.4, 17], [72.6, 34]], fur) +
    poly([[63.6, 31.6], [70.2, 22.4], [70.4, 31]], pink, 0) +
    box(HX, HY, HW, HH, fur, HD) + poly([[45, 48], [40.6, 51.6], [43.8, 52.6], [41, 56.4], [45, 57.6]], fur) +
    line('M54 34.6v3.4M57 34.2v4.6M60 34.6v3.4', dark, 1.3);
  const b = mood === 'calme' ? ['M48.4 41.2L54.4 40', 'M59.6 40L65.6 41.2'] : ['M48.4 39.6L54.4 38.4', 'M59.6 38.4L65.6 39.6'];
  s += line(b[0], dark, 2.2, 'square') + line(b[1], dark, 2.2, 'square');
  if (mood === 'content') s += line('M48.8 45.4q2.8-2.8 5.6 0M59.6 45.4q2.8-2.8 5.6 0', eye, 1.8);
  else {
    const h = mood === 'salut' ? 4 : 3.4;
    s += poly([[48.6, 46], [49.6, 46 - h], [54.4, 46 - h], [54.4, 46]], eye, 1) + poly([[59.6, 46], [59.6, 46 - h], [64.4, 46 - h], [65.4, 46]], eye, 1) +
      rect(51.1, 46 - h, 1.3, h, INK, 0) + rect(61.6, 46 - h, 1.3, h, INK, 0) + rect(52.6, 46.4 - h, 0.8, 0.8, '#FFFFFF', 0) + rect(63.1, 46.4 - h, 0.8, 0.8, '#FFFFFF', 0);
  }
  s += box(51.6, 49, 11, 7, muz, 2.4) + poly([[55.2, 48.4], [58.8, 48.4], [57, 50.8]], pink, 0.8) +
    line('M51 51H40.6M51 53.2L41.6 55.6M63 51H74.4M63 53.2L73.4 55.6', light, 0.8);
  s += mood === 'calme' ? line('M54.2 52.6q1.4 1.3 2.8 0q1.4 1.3 2.8 0', INK, 1)
    : path('M54 52.4h6l-.8 3.2h-4.4z', MOUTH, 0.9) + poly([[54.6, 52.4], [55.8, 52.4], [55.2, 54.2]], '#FFFFFF', 0.4) +
      poly([[58.2, 52.4], [59.4, 52.4], [58.8, 54.2]], '#FFFFFF', 0.4);
  return s;
}
chat.neck = (o) => o.fur || '#2E2A48';
