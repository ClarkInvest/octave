/* Clavier à l'écran : touches ivoire et noires, la touche attendue s'allume comme sur le Casio. */
const BLACK = [1, 3, 6, 8, 10];
const FR = ['Do', 'Do♯', 'Ré', 'Ré♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
const isBlack = (m) => BLACK.includes(m % 12);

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
