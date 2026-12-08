/* Les notes qui tombent : une barre par note, dans le couloir de sa touche, qui atteint la ligne de frappe
   (en bas) au moment où il faut la jouer. Hauteur proportionnelle à la durée. Dessin sur canvas. */

/* 2.15 : des faisceaux de lumière, ambre pour la main droite, cyan glacier pour la gauche */
const COLORS = { d: '#FFB648', g: '#62E6E8', miss: '#FF8F7A', line: 'rgba(245, 238, 226, 0.08)', text: '#05040A' };
/* 2.19 : la ligne de frappe est remontée au-dessus du clavier (18 % de la chute, au moins 36 px) ;
   une note non jouée continue dans cette marge en s'effaçant */
export const lineOf = (H) => H - Math.max(36, Math.round(H * 0.18));
const alpha = (hex, a) => 'rgba(' + [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ') + ', ' + a + ')';

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{ lane:(m:number)=>({left:number,width:number}|null), ahead?:number, bar?:number, names?:boolean }} opts
 */
export function createFall(canvas, { lane, ahead = 4, bar = 4, names = false }) {
  const g = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1, L = 0;
  /** y du bas d'une note au temps t (en temps), au temps actuel tBeats */
  const yOf = (t, tBeats) => L - ((t - tBeats) / ahead) * L;

  function resize() {
    dpr = window.devicePixelRatio || 1;
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); L = lineOf(H);
  }

  function roundRect(x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + rr, y); g.arcTo(x + w, y, x + w, y + h, rr); g.arcTo(x + w, y + h, x, y + h, rr);
    g.arcTo(x, y + h, x, y, rr); g.arcTo(x, y, x + w, y, rr); g.closePath();
  }

  function barLines(tBeats) {
    g.fillStyle = COLORS.line;
    const first = Math.ceil(tBeats / bar) * bar;
    for (let b = first; b <= tBeats + ahead; b += bar) g.fillRect(0, yOf(b, tBeats), W, 1);
  }

  function noteBar(n, st, tBeats) {
    const ln = lane(n.m); if (!ln) return;
    const yEnd = yOf(n.t, tBeats), h = Math.max(10, (n.d / ahead) * L - 4);
    if (yEnd < 0 || yEnd - h > H) return;
    const x = (ln.left / 100) * W + 2, w = (ln.width / 100) * W - 4;
    /* sous la ligne, la note s'efface en descendant dans la marge */
    const fade = yEnd > L ? Math.max(0, 1 - (yEnd - L) / Math.max(1, H - L)) : 1;
    g.globalAlpha = (st?.hit ? 0.22 : 1) * fade;
    const c = st?.grade === 'miss' ? COLORS.miss : COLORS[n.h] || COLORS.d, beam = g.createLinearGradient(0, yEnd - h, 0, yEnd);
    beam.addColorStop(0, alpha(c, 0.28)); beam.addColorStop(1, c);
    g.fillStyle = beam; g.shadowColor = c; g.shadowBlur = st?.hit ? 0 : 14;
    roundRect(x, yEnd - h, w, h, 7); g.fill(); g.shadowBlur = 0;
    if (names && !st?.hit && w > 18 && h > 22) {
      g.fillStyle = COLORS.text; g.font = '600 ' + Math.min(13, w * 0.42) + 'px Figtree, system-ui, sans-serif';
      g.textAlign = 'center'; g.fillText(n.name, x + w / 2, yEnd - 8);
    }
    g.globalAlpha = 1;
  }

  return {
    resize,
    /** @param {number} tBeats temps actuel @param {import('./timeline.js').TNote[]} notes @param {Object[]} states résultats du juge, par i */
    draw(tBeats, notes, states) {
      if (!W) resize();
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      barLines(tBeats);
      notes.forEach((n) => noteBar(n, states && states[n.i], tBeats));
      /* ligne de frappe */
      g.fillStyle = 'rgba(255, 182, 72, 0.75)'; g.shadowColor = '#FFB648'; g.shadowBlur = 10;
      g.fillRect(0, L - 1, W, 2); g.shadowBlur = 0;
    },
    lineY: () => L,
    yOf
  };
}
