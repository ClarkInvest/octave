/* Le pupitre (#partition-ID, 2.16) : la partition seule, sans notes qui tombent, pour jouer sur le Casio. Pas de jugement.
   Deux lectures : Pages (comme sur papier ; boutons, bords de la page, balayage, flèches ou pédale tourne-page)
   et Défilement (la partition avance au tempo ; la ligne en cours reste en haut). Métronome réglable. */
import { h, esc, ICON } from '../ui/dom.js';
import { songById as lookup } from '../songs/index.js';
import { versions, versionLabel } from '../songs/simplify.js';
import { buildTimeline, beatMs } from '../play/timeline.js';
import { layout, perLineFor, lineSvg, lineBox, lineWidth, paginate, linesPerPage, cursorAt } from '../play/sheet.js';
import { createMetronome } from '../play/metronome.js';
import { openSheetSettings } from '../ui/sheet-settings.js';

const NEXT = ['ArrowRight', 'ArrowDown', 'PageDown', ' '], PREV = ['ArrowLeft', 'ArrowUp', 'PageUp'];

export function render(root, ctx, id) {
  const song = (ctx.songById || lookup)(id);
  if (!song) { ctx.go('#morceaux'); return null; }
  const now = ctx.now || (() => performance.now());
  const raf = ctx.raf || ((f) => requestAnimationFrame(f)), caf = ctx.caf || ((x) => cancelAnimationFrame(x));
  const metro = ctx.metronome || createMetronome();
  const vp = ctx.viewport || (() => ({ w: window.innerWidth, h: window.innerHeight }));
  const list = versions(song), songBpm = song.tempo || 90;
  let prefs, tl, lines, box, pages, pageI = 0;
  let playing = false, frame = null, t0 = 0, from = 0, pos = 0, metroOn = false, shownLine = -1, swipeX = null, swiped = false;

  const bpm = () => prefs.bpm[id] || songBpm;
  const beat = () => beatMs(bpm());

  function build() {
    prefs = ctx.store.sheetPrefs();
    tl = buildTimeline((list.find((v) => v.lvl === prefs.lvl) || list.find((v) => v.lvl === 0)).song);
    const { w, h: H } = vp(), width = Math.min(w, 1440) - 24, per = perLineFor(width, tl, prefs.zoom, prefs.names);
    lines = layout(tl, per, prefs.names); box = lineBox(tl, per, prefs.names);
    pages = paginate(lines.map((_, i) => i), linesPerPage(H - 150, width, box));
    pageI = Math.min(pageI, pages.length - 1);
  }

  h(root, '<header class="lbar play-head score-head"><button class="icon-btn" id="close" aria-label="Retour au morceau">' + ICON.close + '</button>' +
    '<div class="ph-text"><b class="display">' + esc(song.title) + '</b><span id="s-sub"></span></div>' +
    '<button class="icon-btn" id="s-set" aria-label="Réglages">' + ICON.tune + '</button></header>' +
    '<main class="score-page"><div class="paper" id="paper"></div></main><footer class="score-foot"></footer>');
  const $ = (s) => root.querySelector(s), main = $('.score-page'), paper = $('#paper'), foot = $('.score-foot');
  /* même échelle pour toutes les lignes : la dernière est moins large, la première (levée) est en retrait à droite */
  const lineHtml = (i) => { const l = lines[i], w = Math.min(box.w, lineWidth(l)), short = w < box.w - 1e-6;
    const style = (short ? 'width:' + (100 * w / box.w).toFixed(2) + '%;' + (l.from === 0 ? 'margin-left:auto;' : '') : '') + 'aspect-ratio:' + w + ' / ' + box.h;
    return '<div class="sl" data-line="' + i + '" style="' + style + '">' +
    lineSvg(tl, l, { names: prefs.names }) + '<i class="s-cursor" hidden></i></div>'; };

  function draw() {
    const scroll = prefs.mode === 'scroll';
    main.className = 'score-page mode-' + (scroll ? 'scroll' : 'pages');
    $('#s-sub').textContent = (song.by ? song.by + ' · ' : '') + bpm() + ' BPM';
    paper.innerHTML = (scroll ? lines.map((_, i) => i) : pages[pageI]).map(lineHtml).join('');
    shownLine = -1;
    foot.innerHTML = scroll
      ? '<button class="icon-btn" id="s-restart" aria-label="Recommencer">' + ICON.restart + '</button>' +
        '<button class="btn s-play" id="s-play" aria-label="' + (playing ? 'Pause' : 'Lecture') + '">' + (playing ? ICON.pause : ICON.play) + '</button>' +
        '<span class="s-count" id="s-count"></span>'
      : '<button class="icon-btn" id="s-prev" aria-label="Page précédente"' + (pageI === 0 ? ' disabled' : '') + '>' + ICON.back + '</button>' +
        '<span id="s-page">Page ' + (pageI + 1) + ' sur ' + pages.length + '</span>' +
        '<button class="btn quiet s-metro" id="s-metro" aria-pressed="' + metroOn + '">' + ICON.metro + bpm() + '</button>' +
        '<button class="icon-btn flip" id="s-next" aria-label="Page suivante"' + (pageI >= pages.length - 1 ? ' disabled' : '') + '>' + ICON.back + '</button>';
    if (scroll) cursor(Math.max(pos, 0));
  }

  /* ---------- Pages ---------- */
  function turn(d) {
    const n = Math.min(pages.length - 1, Math.max(0, d === 'first' ? 0 : d === 'last' ? pages.length - 1 : pageI + d));
    if (n !== pageI) { pageI = n; draw(); }
  }
  function toggleMetro() {
    metroOn = !metroOn;
    if (metroOn) metro.start(now() + 100, beat(), tl.bar, { count: 0, accent: prefs.accent, volume: prefs.volume });
    else metro.stop();
    $('#s-metro')?.setAttribute('aria-pressed', String(metroOn));
  }

  /* ---------- Défilement ---------- */
  const barStart = (t) => tl.pickup + Math.floor((t - tl.pickup) / tl.bar + 1e-9) * tl.bar;
  function cursor(t) {
    const c = cursorAt(lines, t);
    if (c.line !== shownLine) {
      paper.querySelectorAll('.s-cursor').forEach((x) => { x.hidden = true; });
      const el = paper.querySelector('.sl[data-line="' + c.line + '"]');
      if (el && shownLine >= 0 && main.scrollTo) main.scrollTo({ top: Math.max(0, el.offsetTop - main.clientHeight * 0.22), behavior: 'smooth' });
      shownLine = c.line;
    }
    const k = paper.querySelector('.sl[data-line="' + c.line + '"] .s-cursor');
    if (k) { k.hidden = false; k.style.left = (c.frac * 100).toFixed(2) + '%'; }
  }
  function setPlaying(on) {
    playing = on;
    const b = $('#s-play');
    if (b) { b.setAttribute('aria-label', on ? 'Pause' : 'Lecture'); b.innerHTML = on ? ICON.pause : ICON.play; }
  }
  function loop(T) {
    if (!playing) return;
    const t = from + (T - t0) / beat();
    const cnt = $('#s-count');
    if (cnt) cnt.textContent = t < from ? 'Décompte… ' + Math.ceil(from - t) : '';
    if (t >= tl.beats) { pos = 0; stop(); cursor(tl.beats); return; }
    pos = t;
    cursor(Math.max(t, from, 0));
    frame = raf(loop);
  }
  function play() {
    if (pos >= tl.beats - 1e-6) pos = 0;
    from = pos > 0 ? barStart(pos) : (tl.pickup > 0 ? tl.pickup - tl.bar : 0);
    t0 = now() + prefs.count * tl.bar * beat() + 60;
    if (prefs.metro) metro.start(t0, beat(), tl.bar, { count: prefs.count, accent: prefs.accent, volume: prefs.volume });
    setPlaying(true);
    frame = raf(loop);
  }
  function stop() {
    if (frame !== null) caf(frame);
    frame = null;
    metro.stop();
    setPlaying(false);
    const cnt = $('#s-count'); if (cnt) cnt.textContent = '';
  }

  /* ---------- Réglages ---------- */
  function settings() {
    if (playing) stop();
    openSheetSettings({ prefs, bpm: bpm(), songBpm, versions: list.map((v) => ({ lvl: v.lvl, label: versionLabel(v.lvl, false) })),
      onChange(patch) {
        const { bpm: b, ...rest } = patch;
        if ('bpm' in patch) ctx.store.setSheetPrefs({ bpm: { [id]: b } });
        if (Object.keys(rest).length) ctx.store.setSheetPrefs(rest);
        if ('lvl' in patch || 'mode' in patch) pos = 0;
        build(); draw();
        if (metroOn) { metroOn = false; toggleMetro(); }
      } });
  }

  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b?.id === 'close') { stop(); ctx.go('#morceau-' + id); return; }
    if (b?.id === 's-set') return settings();
    if (b?.id === 's-prev') return turn(-1);
    if (b?.id === 's-next') return turn(1);
    if (b?.id === 's-metro') return toggleMetro();
    if (b?.id === 's-play') return playing ? (pos = Math.max(pos, 0), stop()) : play();
    if (b?.id === 's-restart') { stop(); pos = 0; shownLine = -1; cursor(0); return; }
    if (prefs.mode === 'pages' && e.target.closest('#paper')) {
      if (swiped) { swiped = false; return; }
      const r = paper.getBoundingClientRect(), x = (e.clientX - r.left) / (r.width || 1);
      if (x < 0.3) turn(-1); else if (x > 0.7) turn(1);
    }
  });
  paper.addEventListener('pointerdown', (e) => { swipeX = e.clientX; });
  paper.addEventListener('pointerup', (e) => {
    if (swipeX === null || prefs.mode !== 'pages') return;
    const dx = e.clientX - swipeX; swipeX = null;
    if (Math.abs(dx) > 60) { swiped = true; turn(dx < 0 ? 1 : -1); }
  });
  const onKey = (e) => {
    if (document.querySelector('.sheet.score-set') || e.target.closest?.('input, textarea')) return;
    if (prefs.mode === 'scroll') {
      if (e.key === ' ') { e.preventDefault(); $('#s-play')?.click(); }
      return;
    }
    if (NEXT.includes(e.key)) { e.preventDefault(); turn(1); } else if (PREV.includes(e.key)) { e.preventDefault(); turn(-1); }
    else if (e.key === 'Home') turn('first'); else if (e.key === 'End') turn('last');
  };
  document.addEventListener('keydown', onKey);
  let rt = null;
  const onResize = () => { clearTimeout(rt); rt = setTimeout(() => { build(); draw(); }, 200); };
  window.addEventListener('resize', onResize);

  build(); draw();
  return () => {
    stop(); metroOn = false;
    document.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize); clearTimeout(rt);
    document.querySelector('.sheet.score-set')?.remove();
  };
}
