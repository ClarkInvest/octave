/* La chute du dojo de Kaze (2.19), même interface que createFall (resize, draw, lineY, yOf) :
   chaque note est une cible (lanterne ambre à droite, drone cyan à gauche) qui descend dans le couloir de sa touche.
   Une bonne note lance un shuriken depuis le bas (la marge sous la ligne de défense) qui fait éclater la cible ;
   tir doré : en rythme, note « juste » ; en attente, juste du premier coup. Une cible ratée passe en grisé.
   Pendant le décompte du métronome : « 3, 2, 1, Go ! » en grand. Les annonces (cues) sont signalées une fois. */
import { lineOf } from './fall.js';

const COL = { d: '#FFB648', g: '#62E6E8', gold: '#FFE27A', miss: 'rgba(160, 150, 170, 0.45)', line: '#FF3DCB', bar: 'rgba(245, 238, 226, 0.07)' };
const FLY = 140, BURST = 420;

/** « 3 », « 2 », « 1 », « Go ! » sur les derniers temps de la mesure de décompte ; '' sinon */
export function countLabel(tBeats, bar = 4) {
  if (tBeats >= 0 || tBeats < -bar) return '';
  const k = Math.ceil(-tBeats - 1e-9) - 1;
  return k === 0 ? 'Go !' : k <= 3 ? String(k) : '';
}

export function createDojoFall(canvas, { lane, ahead = 4, bar = 4, names = false, mode = 'rythme', now = () => performance.now(),
  reduced = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches, cues = [], onHit = () => {}, onMiss = () => {}, onCue = () => {} }) {
  const g = canvas.getContext('2d');
  let W = 0, H = 0, L = 0, dpr = 1;
  const seen = new Set(), missed = new Set(), said = new Set(), fx = [];
  const yOf = (t, tBeats) => L - ((t - tBeats) / ahead) * L;

  function resize() {
    dpr = window.devicePixelRatio || 1;
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); L = lineOf(H);
  }
  const laneX = (m) => { const ln = lane(m); return ln ? { x: (ln.left / 100) * W, w: (ln.width / 100) * W } : null; };

  /* repère les changements du juge : cibles touchées, ratées ; les annonces */
  function track(tBeats, notes, states) {
    cues.forEach((c, i) => { if (!said.has(i) && tBeats >= c.t) { said.add(i); onCue(c.text); } });
    notes.forEach((n) => {
      const s = states?.[n.i]; if (!s) return;
      if (s.hit && !seen.has(n.i)) {
        seen.add(n.i);
        const gold = mode === 'attente' ? !!s.firstTry : s.grade === 'good';
        const ln = laneX(n.m);
        if (ln) fx.push({ kind: 'shot', x: ln.x + ln.w / 2, w: ln.w, c: gold ? COL.gold : COL[n.h] || COL.d, gold, at: now() });
        onHit(n, gold);
      } else if (!s.hit && s.grade === 'miss' && !missed.has(n.i)) { missed.add(n.i); onMiss(n); }
    });
  }

  function target(x, y, w, c, dim) {
    const r = Math.max(7, Math.min(w * 0.38, 22));
    g.save(); g.translate(x, y - r);
    g.globalAlpha = dim ? 0.5 : 1;
    g.shadowColor = c; g.shadowBlur = dim ? 0 : 16; g.fillStyle = c;
    /* losange facetté, comme une lanterne de papier vue de face */
    g.beginPath(); g.moveTo(0, -r); g.lineTo(r * 0.8, 0); g.lineTo(0, r); g.lineTo(-r * 0.8, 0); g.closePath(); g.fill();
    g.shadowBlur = 0; g.fillStyle = 'rgba(5, 4, 10, 0.35)';
    g.beginPath(); g.moveTo(0, -r); g.lineTo(r * 0.8, 0); g.lineTo(0, 0); g.closePath(); g.fill();
    g.restore();
  }

  function shuriken(x, y, s, spin, c) {
    g.save(); g.translate(x, y); g.rotate(spin); g.fillStyle = c; g.shadowColor = c; g.shadowBlur = 10;
    g.beginPath();
    for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2; g.lineTo(Math.cos(a) * s, Math.sin(a) * s); g.lineTo(Math.cos(a + Math.PI / 4) * s * 0.32, Math.sin(a + Math.PI / 4) * s * 0.32); }
    g.closePath(); g.fill(); g.restore();
  }

  function effects() {
    const t = now();
    for (let i = fx.length - 1; i >= 0; i--) {
      const e = fx[i], age = t - e.at;
      if (age > FLY + BURST) { fx.splice(i, 1); continue; }
      if (age < FLY && !reduced) {
        const y = H - (H - L + 14) * (age / FLY);
        shuriken(e.x, y, Math.max(8, e.w * 0.32), age / 30, e.c);
      } else {
        const k = reduced ? 0.5 : Math.min(1, (age - FLY) / BURST);
        g.save(); g.globalAlpha = 1 - k; g.strokeStyle = e.c; g.fillStyle = e.c; g.shadowColor = e.c; g.shadowBlur = 18; g.lineWidth = 3;
        const R = Math.max(10, e.w * 0.4) * (1 + k * (e.gold ? 1.8 : 1.2));
        g.beginPath(); g.arc(e.x, L - 12, R, 0, Math.PI * 2); g.stroke();
        if (!reduced) for (let p = 0; p < (e.gold ? 10 : 6); p++) {
          const a = (p / (e.gold ? 10 : 6)) * Math.PI * 2;
          g.fillRect(e.x + Math.cos(a) * R * 1.2 - 2, L - 12 + Math.sin(a) * R * 1.2 - 2, 4, 4);
        }
        g.restore();
      }
    }
  }

  return {
    resize,
    draw(tBeats, notes, states) {
      if (!W) resize();
      track(tBeats, notes, states);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      g.fillStyle = COL.bar;
      for (let b = Math.ceil(tBeats / bar) * bar; b <= tBeats + ahead; b += bar) g.fillRect(0, yOf(b, tBeats), W, 1);
      notes.forEach((n) => {
        const s = states?.[n.i];
        if (s?.hit) return; /* touchée : le shuriken et l'éclat la remplacent */
        const y = yOf(n.t, tBeats); if (y < -30 || y > H + 30) return;
        const ln = laneX(n.m); if (!ln) return;
        const dim = s?.grade === 'miss';
        if (n.d >= 2) { g.fillStyle = dim ? COL.miss : (COL[n.h] || COL.d) + '33'; g.fillRect(ln.x + ln.w / 2 - 2, y - (n.d / ahead) * L, 4, (n.d / ahead) * L); }
        g.globalAlpha = y > L ? Math.max(0, 1 - (y - L) / Math.max(1, H - L)) : 1;
        target(ln.x + ln.w / 2, y, ln.w, dim ? COL.miss : COL[n.h] || COL.d, dim);
        if (names && !dim && ln.w > 18) { g.fillStyle = '#05040A'; g.font = '700 ' + Math.min(12, ln.w * 0.36) + 'px Figtree, system-ui, sans-serif'; g.textAlign = 'center'; g.fillText(n.name, ln.x + ln.w / 2, y - Math.max(7, Math.min(ln.w * 0.38, 22)) + 4); }
        g.globalAlpha = 1;
      });
      /* ligne de défense */
      g.fillStyle = COL.line; g.shadowColor = COL.line; g.shadowBlur = 14; g.fillRect(0, L - 1, W, 2); g.shadowBlur = 0;
      effects();
      const label = mode === 'rythme' ? countLabel(tBeats, bar) : '';
      if (label) {
        g.fillStyle = '#F5EEE2'; g.shadowColor = '#FF3DCB'; g.shadowBlur = 24; g.textAlign = 'center';
        g.font = '800 ' + Math.round(Math.min(W, H) * (label === 'Go !' ? 0.2 : 0.28)) + 'px Fraunces, Georgia, serif';
        g.fillText(label, W / 2, L * 0.55); g.shadowBlur = 0;
      }
    },
    lineY: () => L,
    yOf,
    /** nombre d'effets en cours (shurikens, éclats) */
    effects: () => fx.length
  };
}
