/* Les pièces du mannequin, par emplacement. Chaque pièce : (opts, { mood, skin, hat }) => SVG.
   Les couleurs arrivent par opts, avec des valeurs par défaut. Un haut peut décrire ses manches
   (fn.arms → { color, short, bare, cuff, stripe, pad, glove }) et son col (fn.collar, dessiné sur le cou). */
import { INK, SKIN, WHITE, shade, box, slab, poly, path, rect, line, star, tx, band, torso, torsoOutline, LEG, FOOT } from './parts-kit.js';
import * as H from './parts-heads.js';
import * as C from './parts-hats.js';
import * as G from './parts-gear.js';
import * as T from './parts-tops.js';
import * as P from './parts-props.js';

const NIGHT = '#1B1830', GOLD = '#FFB547', IVORY0 = '#E9E4D4';
const crew = (c) => line('M51 66.4q6 4.2 12 0', shade(c, -0.25), 2.4) + line('M50.6 66q6.4 5.4 12.8 0', INK, 0.9);
const vline = (x0, x1, y0, y1, c, w = 1) => line('M' + x0 + ' ' + y0 + 'L' + x1 + ' ' + y1, c, w);

/* ——— Hauts ——— */
function tee(o = {}) { return torso(o.color || '#4B4F6E') + band(116, 120, shade(o.color || '#4B4F6E', -0.15)); }
tee.arms = (o) => ({ color: o.color || '#4B4F6E', short: !o.long });
tee.collar = (o) => crew(o.color || '#4B4F6E');

function sweat(o = {}) {
  const c = o.color || '#7B5CFF', k = shade(c, -0.14);
  return torso(c) + band(113, 120, shade(c, -0.2)) +
    path('M47.4 98h19.2l2.2 13.4H45.2z', k, 1.2) + line('M48.6 100.4l-1.6 9M65.4 100.4l1.6 9', shade(c, -0.4), 1) +
    vline(57, 57, 76, 112, shade(c, -0.25), 0.8);
}
sweat.arms = (o) => ({ color: o.color || '#7B5CFF', cuff: shade(o.color || '#7B5CFF', -0.2) });
sweat.collar = (o) => {
  const c = o.color || '#7B5CFF', a = o.accent || '#EDEAFF';
  return path('M46 66.4Q57 76 68 66.4L66.6 60.6Q57 67.6 47.4 60.6Z', shade(c, -0.12), 1.4) +
    line('M54 70.4v9.6M60 70.4v9.6', a, 1.3) + rect(53.2, 79.6, 1.6, 2.4, a, 0.6) + rect(59.2, 79.6, 1.6, 2.4, a, 0.6);
};

function veste(o = {}) {
  const c = o.color || '#2B2640', i = o.inner || '#EDEAFF';
  return torso(c) + poly([[51, 66], [63, 66], [61.6, 120], [52.4, 120]], i) + band(115, 120, shade(c, -0.2)) +
    poly([[51, 66], [46.4, 67], [50.6, 86], [53.6, 93]], shade(c, 0.12)) + poly([[63, 66], [67.6, 67], [63.4, 86], [60.4, 93]], shade(c, -0.1)) +
    line('M44.4 104h5.6M64 104h5.6', shade(c, 0.3), 1.2) + (o.badge ? rect(64.6, 76, 4, 4, o.badge, 0.9) : '');
}
veste.arms = (o) => ({ color: o.color || '#2B2640', cuff: shade(o.color || '#2B2640', -0.25) });
veste.collar = (o) => {
  const k = shade(o.color || '#2B2640', 0.12);
  return poly([[47, 61.4], [52.6, 66.6], [50.2, 71], [45.4, 66.2]], k, 1.3) + poly([[67, 61.4], [61.4, 66.6], [63.8, 71], [68.6, 66.2]], k, 1.3);
};

function mariniere(o = {}) {
  const c = o.color || WHITE, s = o.stripe || '#24366E';
  let out = torso(c);
  for (let y = 72; y <= 114; y += 7) out += band(y, y + 3, s);
  return out;
}
mariniere.arms = (o) => ({ color: o.color || WHITE, short: true, stripe: o.stripe || '#24366E' });
mariniere.collar = (o) => line('M49.6 66.4q7.4 3 14.8 0', shade(o.color || WHITE, -0.3), 1.6);

function etoiles(o = {}, ctx = {}) {
  const c = o.color || '#7B5CFF', s = o.star || GOLD;
  return torso(c) + poly([[52, 66], [62, 66], [57, 73.4]], ctx.skin || SKIN, 1.2) + band(108, 112, s) +
    star(48.6, 80, 3.6, s) + star(64, 87, 4.4, s) + star(52, 97, 3, s) + star(61.8, 102, 2.6, s) + star(47.4, 116, 2.4, s);
}
etoiles.arms = (o) => ({ bare: true, cuff: o.star || GOLD });

function damier(o = {}) {
  const a = o.color || IVORY0, b = o.color2 || NIGHT;
  let s = torso(a);
  const rows = 6, cols = 4, y0 = 66, y1 = 120, h = (y1 - y0) / rows;
  for (let r = 0; r < rows; r++) {
    const ya = y0 + r * h, yb = ya + h, [la, ra] = tx(ya), [lb, rb] = tx(yb), wa = (ra - la) / cols, wb = (rb - lb) / cols;
    for (let k = (r % 2); k < cols; k += 2) {
      s += poly([[la + k * wa, ya], [la + (k + 1) * wa, ya], [lb + (k + 1) * wb, yb], [lb + k * wb, yb]], b, 0);
    }
  }
  return s + torsoOutline();
}
damier.arms = (o) => ({ color: o.color2 || NIGHT, cuff: o.color || IVORY0 });
damier.collar = (o) => crew(o.color2 || NIGHT);

function tablier(o = {}) {
  const c = o.color || '#C94F4F', a = o.apron || WHITE;
  return torso(c) + line('M50 74L53 66M64 74L61 66', shade(a, -0.2), 1.6) +
    path('M49 74H65L67.4 150H46.6Z', a, 1.4) + rect(46, 98, 22.6, 3, shade(a, -0.18), 1) +
    rect(52.6, 108, 9, 8, shade(a, -0.08), 1) + line('M50 125v22M64.6 125v22', shade(a, -0.12), 0.9);
}
tablier.arms = (o) => ({ color: o.color || '#C94F4F', short: true });
tablier.collar = (o) => crew(o.color || '#C94F4F');

function dj(o = {}) {
  const v = o.color || NIGHT, g = o.glow || '#62E6E8', t = o.tee || '#3A3360';
  const glowLine = (d) => line(d, g, 4.2).replace('/>', ' opacity=".3"/>') + line(d, g, 1.4);
  return torso(t) + poly([[37.5, 66], [51.4, 66], [53.4, 120], [42, 120]], v) + poly([[62.6, 66], [76.5, 66], [72, 120], [60.6, 120]], v) +
    poly([[76.5, 66], [82.5, 60], [78, 114], [72, 120]], shade(v, -0.3)) +
    glowLine('M51.4 67L53.2 119') + glowLine('M62.6 67L60.8 119') +
    line('M45 84h3l1.4-3 1.4 6 1.4-3', g, 1) + rect(64, 102, 6, 2, g, 0);
}
dj.arms = (o) => ({ color: o.tee || '#3A3360', short: true });
dj.collar = (o) => crew(o.tee || '#3A3360');

function armure(o = {}) {
  const c = o.color || '#B9C0D4', a = o.accent || GOLD, e = o.emblem || '#E2554B';
  return torso(c) + line('M57 68v38', shade(c, 0.5), 1.6) + line('M46 92q11 5 22 0M47 100q10 4.4 20 0', shade(c, -0.3), 1.1) +
    band(108, 113.6, shade(a, -0.15), 1.2) + rect(54, 107.4, 6, 7, a, 1.2) +
    poly([[57, 74], [61.6, 79], [57, 84], [52.4, 79]], e, 1.2);
}
armure.arms = (o) => ({ color: shade(o.color || '#B9C0D4', -0.08), pad: o.color || '#B9C0D4', glove: shade(o.color || '#B9C0D4', -0.3) });
armure.collar = (o) => box(50, 62.6, 14, 5.6, shade(o.color || '#B9C0D4', 0.1), 3);

/** Chemise. opts : color, sash (ceinture d'étoffe nouée). */
function chemise(o = {}) {
  const c = o.color || '#E8E1F5', b = shade(c, -0.4);
  return torso(c) + line('M57 70v48', shade(c, -0.25), 1) +
    [76, 86, 96, 106].map((y) => rect(57.6, y, 1.6, 1.6, b, 0)).join('') + rect(45, 76, 7, 6, shade(c, -0.08), 1) +
    (o.sash ? band(106, 114, o.sash, 1.1) + poly([[66, 112], [70, 112], [72.6, 128], [67.4, 126]], shade(o.sash, -0.15), 1.1) : '');
}
chemise.arms = (o) => ({ color: o.color || '#E8E1F5', cuff: shade(o.color || '#E8E1F5', -0.12) });
chemise.collar = (o) => {
  const c = shade(o.color || '#E8E1F5', 0.25);
  return poly([[50.6, 63], [57, 68.4], [52, 72.4]], c, 1.2) + poly([[63.4, 63], [57, 68.4], [62, 72.4]], c, 1.2);
};

function manteau(o = {}) {
  const c = o.color || '#5A1F2E', t = o.trim || GOLD, i = o.inner || WHITE;
  return poly([[42, 118], [57, 118], [56, 160], [39, 162]], shade(c, -0.12)) + poly([[57, 118], [72, 118], [77, 160], [58, 160]], shade(c, -0.05)) +
    poly([[72, 118], [78, 112], [83, 155], [77, 160]], shade(c, -0.38)) +
    line('M41 160.6l15-1.4M58 159h18', t, 1.6) + torso(c) + poly([[51.6, 66], [62.4, 66], [57, 94]], i) +
    line('M52.4 66L57 94L61.6 66M57 94v24', t, 1.3) + [99, 107, 115].map((y) => rect(52.6, y, 2, 2, t, 0.7) + rect(59.4, y, 2, 2, t, 0.7)).join('');
}
manteau.arms = (o) => ({ color: o.color || '#5A1F2E', cuff: o.trim || GOLD });
manteau.collar = (o) => {
  const k = shade(o.color || '#5A1F2E', 0.15);
  return poly([[46, 60.6], [52.4, 66.4], [49.6, 74], [44.4, 66.6]], k, 1.3) + poly([[68, 60.6], [61.6, 66.4], [64.4, 74], [69.6, 66.6]], k, 1.3);
};

/* ——— Bas ——— */
const legBox = (x, c) => box(x, LEG.y, LEG.w, LEG.h, c, LEG.d);
const crease = (c) => line('M50 126v68M64 126v68', shade(c, -0.18), 0.9);

/** Pantalon. opts : color, stripe (bande sur le côté). */
function pantalon(o = {}) {
  const c = o.color || '#262340';
  let s = legBox(LEG.l, c) + legBox(LEG.r, c) + crease(c);
  if (o.stripe) s += rect(43.6, 122, 2, 74, o.stripe, 0) + rect(68.4, 122, 2, 74, o.stripe, 0);
  return s;
}

/** Short. opts : color, socks. */
function short(o = {}, ctx = {}) {
  const c = o.color || '#3A6EA5', sk = ctx.skin || SKIN;
  let s = legBox(LEG.l, sk) + legBox(LEG.r, sk) + box(42.4, 114, 14.6, 36, c, 5) + box(57, 114, 14.6, 36, c, 5) +
    rect(49, 158, 2, 2.4, shade(sk, -0.2), 0) + rect(63, 158, 2, 2.4, shade(sk, -0.2), 0);
  if (o.socks) s += box(43, 184, 14, 13, o.socks, 5) + box(57, 184, 14, 13, o.socks, 5);
  return s;
}

/** Jupe longue évasée. opts : color, trim. */
function jupe(o = {}) {
  const c = o.color || '#C7B8F2', t = o.trim || GOLD;
  return slab(42, 72, 114, 35, 79, 197, c, 6) + line('M50 126L46 195M57 126v69M64 126L68 195', shade(c, -0.2), 1) +
    poly([[35.3, 192], [78.7, 192], [79, 197], [35, 197]], t, 1);
}

/** Pantalon bouffant serré aux chevilles. opts : color, band. */
function bouffant(o = {}) {
  const c = o.color || '#E2554B', b = o.band || GOLD;
  const leg = (x) => poly([[x, 114], [x + 14, 114], [x + 16, 176], [x + 13.6, 190], [x + 0.4, 190], [x - 2, 176]], c) +
    line('M' + (x + 3) + ' 130q-2 24 1 50M' + (x + 9.6) + ' 130q2 24-1 50', shade(c, -0.22), 1) + box(x + 0.4, 189, 13.2, 9, b, 4);
  return poly([[71, 114], [76, 109], [78.4, 172], [73, 176]], shade(c, -0.32)) + leg(LEG.l) + leg(LEG.r);
}

/* ——— Chaussures ——— */
const pair = (fn) => fn(41.4) + fn(56.4);

/** Baskets. opts : color, sole, accent. */
function baskets(o = {}) {
  const c = o.color || '#EDEAFF', so = o.sole || WHITE, a = o.accent || '#7B5CFF';
  return pair((x) => box(x, FOOT.y, 16, FOOT.h, c, 6) + rect(x, FOOT.y + 7, 16, 3, so, 1.2) + line('M' + (x + 3) + ' ' + (FOOT.y + 4.2) + 'h7', a, 1.8) +
    line('M' + (x + 4) + ' ' + (FOOT.y - 2) + 'h4', shade(c, -0.35), 0.8));
}

/** Bottes hautes. opts : color, cuff. */
function bottes(o = {}) {
  const c = o.color || '#3A2A20', k = o.cuff || shade(c, 0.18);
  return pair((x) => box(x + 0.6, 170, 15, 28, c, 5) + box(x, 168, 16.2, 5.4, k, 5) + box(x, FOOT.y, 16, FOOT.h, c, 6) +
    rect(x, FOOT.y + 7.6, 16, 2.4, shade(c, -0.4), 1));
}

/** Souliers vernis. opts : color. */
function souliers(o = {}) {
  const c = o.color || '#1B1830';
  return pair((x) => box(x, FOOT.y + 1, 16, 9, c, 6) + rect(x + 2, FOOT.y + 2.8, 5, 1.4, shade(c, 0.5), 0));
}

/** Pattes à griffes. opts : fur, claw. */
function pattes(o = {}) {
  const f = o.fur || '#6E6A86', cl = o.claw || '#F4F1FF';
  return pair((x) => box(x, FOOT.y, 16, FOOT.h, f, 6) +
    [2.4, 6.8, 11.2].map((d) => poly([[x + d - 1.2, FOOT.y + FOOT.h], [x + d + 1.2, FOOT.y + FOOT.h], [x + d, FOOT.y + FOOT.h + 2.6]], cl, 0.7)).join('') +
    line('M' + (x + 5) + ' ' + (FOOT.y + 2) + 'v5M' + (x + 10) + ' ' + (FOOT.y + 2) + 'v5', shade(f, -0.4), 0.9));
}

export const PARTS = {
  head: { humain: H.humain, loup: H.loup, robot: H.robot, golem: H.golem, chat: H.chat },
  hat: {
    casquette: C.casquette, tricorne: C.tricorne, chapeau: C.chapeau, chignon: C.chignon, couronne: C.couronne,
    'couronne-croix': C.couronneCroix, tour: C.tour, mitre: C.mitre, cheval: C.cheval, pion: C.pion, bandana: C.bandana, casque: C.casque,
    foulard: C.foulard, capuche: C.capuche, feutre: C.feutre, toque: C.toque, haut: C.haut, turban: C.turban,
    chantier: C.chantier, cristaux: C.cristaux, bicorne: C.bicorne
  },
  top: {
    tee, sweat, veste, mariniere, etoiles, damier, tablier, dj, armure, chemise, manteau,
    uniforme: T.uniforme, gilet: T.gilet, secu: T.secu, salopette: T.salopette, roc: T.roc, scene: T.scene
  },
  legs: { pantalon, short, jupe, bouffant },
  shoes: { baskets, bottes, souliers, pattes },
  back: { cape: G.cape, queue: G.queue, tapis: P.tapis },
  hand: {
    guitare: G.guitare, baton: G.baton, epee: G.epee, sceptre: G.sceptre, baguettes: G.baguettes, platine: G.platine,
    'longue-vue': G.longueVue, pioche: G.pioche, quilles: G.quilles, fouet: G.fouet, micro: G.micro, metronome: G.metronome,
    filet: P.filet, keytar: P.keytar, sabre: P.sabre, cerceau: P.cerceau, bloc: P.bloc, plan: P.plan, marteau: P.marteau,
    canne: P.canne, radio: P.radio, bouclier: P.bouclier, lance: P.lance, crosse: P.crosse, torche: P.torche
  }
};
