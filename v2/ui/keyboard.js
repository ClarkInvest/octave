/* Clavier à l'écran : touches ivoire et noires, la touche attendue s'allume comme sur le Casio. */
import { buildTimeline } from '../play/timeline.js';
const BLACK = [1, 3, 6, 8, 10];
const FR = ['Do', 'Do♯', 'Ré', 'Ré♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
const isBlack = (m) => BLACK.includes(m % 12);
const LOW = 21, HIGH = 108;

/** 2.20 : cadre le clavier sur des notes : au moins min touches blanches, et une touche blanche de marge de chaque côté
 *  tant que le clavier garde au plus cap touches blanches (un morceau large n'est jamais plus serré qu'avant).
 *  @returns {[number, number]|null} (null sans notes) */
export function fitRange(midis, { min = 10, cap = 15 } = {}) {
  const ms = (midis || []).filter(Number.isFinite);
  if (!ms.length) return null;
  const down = (m) => { do m--; while (m > LOW && isBlack(m)); return Math.max(LOW, m); };
  const up = (m) => { do m++; while (m < HIGH && isBlack(m)); return Math.min(HIGH, m); };
  let lo = Math.max(LOW, Math.min(...ms)), hi = Math.min(HIGH, Math.max(...ms));
  if (isBlack(lo)) lo = down(lo);
  if (isBlack(hi)) hi = up(hi);
  const count = (a = lo, b = hi) => { let n = 0; for (let m = a; m <= b; m++) if (!isBlack(m)) n++; return n; };
  if (lo > LOW && count(down(lo), hi) <= cap) lo = down(lo);
  if (hi < HIGH && count(lo, up(hi)) <= cap) hi = up(hi);
  for (let side = 0; count() < min && (lo > LOW || hi < HIGH); side++) {
    if (side % 2 === 0 && hi < HIGH) hi = up(hi); else if (lo > LOW) lo = down(lo); else hi = up(hi);
  }
  return [lo, hi];
}

/** toutes les notes d'une leçon (pas guidés, copie, exercices joués), pour cadrer son clavier */
export function lessonMidis(parts, timeline = (x) => buildTimeline({ rh: x.rh, lh: x.lh, tempo: 60, bar: x.bar, pickup: x.pickup })) {
  const out = [];
  const walk = (x) => {
    if (Array.isArray(x)) { x.forEach(walk); return; }
    if (!x || typeof x !== 'object') return;
    ['expect', 'light', 'demo'].forEach((k) => { if (Array.isArray(x[k])) out.push(...x[k].filter(Number.isFinite)); });
    if ((typeof x.rh === 'string' || typeof x.lh === 'string') && timeline) out.push(...timeline(x).notes.map((n) => n.m));
    Object.values(x).forEach((v) => { if (v && typeof v === 'object') walk(v); });
  };
  walk(parts);
  return out;
}

/**
 * @param {HTMLElement} el
 * @param {{from?:number, to?:number, onDown?:(m:number)=>void, onUp?:(m:number)=>void}} opts
 */
export function renderKeyboard(el, { from = 48, to = 72, onDown = () => {}, onUp = () => {} } = {}) {
  const whites = [];
  for (let m = from; m <= to; m++) if (!isBlack(m)) whites.push(m);
  const w = 100 / whites.length;
  const root = document.createElement('div');
  root.className = 'kbd';
  root.setAttribute('role', 'group');
  root.setAttribute('aria-label', 'Clavier');

  let x = 0, html = '';
  const lanes = new Map(); /* couloir de chaque touche, en % de la largeur (pour les notes qui tombent) */
  for (let m = from; m <= to; m++) {
    const black = isBlack(m);
    const style = black ? 'left:' + (x * w - w * 0.3).toFixed(3) + '%;width:' + (w * 0.6).toFixed(3) + '%' : 'width:' + w.toFixed(3) + '%';
    const label = !black && m % 12 === 0 ? '<span class="name">Do</span>' : '';
    html += '<button type="button" class="key ' + (black ? 'black' : 'white') + '" data-midi="' + m + '" style="' + style + '" aria-label="' + FR[m % 12] + '">' +
      '<span class="glow"></span><span class="finger"></span>' + label + '</button>';
    lanes.set(m, black ? { left: x * w - w * 0.3, width: w * 0.6 } : { left: x * w, width: w });
    if (!black) x++;
  }
  root.innerHTML = html;
  el.appendChild(root);

  const key = (m) => root.querySelector('[data-midi="' + m + '"]');
  const down = new Map();
  const press = (e) => {
    const k = e.target.closest('[data-midi]'); if (!k) return;
    e.preventDefault();
    const m = +k.dataset.midi;
    down.set(e.pointerId, m); k.classList.add('down');
    try { k.setPointerCapture?.(e.pointerId); } catch (err) { /* pointeur simulé */ }
    onDown(m);
  };
  const release = (e) => {
    const m = down.get(e.pointerId); if (m === undefined) return;
    down.delete(e.pointerId); key(m)?.classList.remove('down');
    onUp(m);
  };
  root.addEventListener('pointerdown', press);
  root.addEventListener('pointerup', release);
  root.addEventListener('pointercancel', release);
  root.addEventListener('contextmenu', (e) => e.preventDefault());

  let lit = [], soon = [], fingers = {};
  return {
    el: root,
    /** notes : touches allumées (à jouer) ; next : la note suivante, qui clignote */
    setLit(notes, next = []) {
      lit.forEach((m) => key(m)?.classList.remove('lit'));
      soon.forEach((m) => key(m)?.classList.remove('soon'));
      lit = notes.slice(); soon = next.filter((m) => !lit.includes(m));
      lit.forEach((m) => key(m)?.classList.add('lit'));
      soon.forEach((m) => key(m)?.classList.add('soon'));
    },
    setFingers(map) {
      Object.keys(fingers).forEach((m) => { const f = key(m)?.querySelector('.finger'); if (f) f.textContent = ''; });
      fingers = { ...(map || {}) };
      Object.entries(fingers).forEach(([m, n]) => { const f = key(m)?.querySelector('.finger'); if (f) f.textContent = String(n); });
    },
    flash(m) {
      const k = key(m); if (!k) return;
      k.classList.remove('miss'); void k.offsetWidth; k.classList.add('miss');
      setTimeout(() => k.classList.remove('miss'), 400);
    },
    played(m) {
      const k = key(m); if (!k) return;
      k.classList.remove('hit'); void k.offsetWidth; k.classList.add('hit');
      setTimeout(() => k.classList.remove('hit'), 450);
    },
    /** @returns {{left:number, width:number}|null} */
    lane(m) { return lanes.get(m) || null; },
    destroy() { root.remove(); down.clear(); }
  };
}
