/* Le groupe d'Octave : batterie, basse, claviers et cordes synthétisés (Web Audio, aucun fichier à charger).
   Sert à l'improvisation (#impro) et à l'accompagnement des morceaux (style Groupe ou Orchestre). */
(function () {
  'use strict';
  const A = window.App, E = window.Engine, M = window.Mascots, MU = window.Music;
  const T = (kid, adult) => (A.isKid() ? kid : adult);
  let bus = null, noise = null;
  function ctx() {
    const c = E.audio(); if (!c) return null;
    if (!bus) {
      bus = c.createGain(); bus.gain.value = 0.55;
      const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.15;
      bus.connect(comp); comp.connect(c.destination);
      noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return c;
  }
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  /* ---------- batterie ---------- */
  function drum(kind, at, vel) {
    const c = ctx(); if (!c) return; at = Math.max(at || 0, c.currentTime); vel = vel == null ? 1 : vel;
    if (kind === 'kick') {
      const o = c.createOscillator(), g = c.createGain();
      o.frequency.setValueAtTime(140, at); o.frequency.exponentialRampToValueAtTime(42, at + 0.14);
      g.gain.setValueAtTime(0.9 * vel, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.38);
      o.connect(g); g.connect(bus); o.start(at); o.stop(at + 0.4);
    } else if (kind === 'snare' || kind === 'rim') {
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = noise; f.type = 'bandpass'; f.frequency.value = kind === 'rim' ? 2600 : 1800; f.Q.value = kind === 'rim' ? 4 : 0.8;
      const len = kind === 'rim' ? 0.05 : 0.18;
      g.gain.setValueAtTime((kind === 'rim' ? 0.35 : 0.55) * vel, at); g.gain.exponentialRampToValueAtTime(0.001, at + len);
      s.connect(f); f.connect(g); g.connect(bus); s.start(at); s.stop(at + len + 0.02);
      if (kind === 'snare') { const o = c.createOscillator(), g2 = c.createGain(); o.type = 'triangle'; o.frequency.value = 190; g2.gain.setValueAtTime(0.3 * vel, at); g2.gain.exponentialRampToValueAtTime(0.001, at + 0.09); o.connect(g2); g2.connect(bus); o.start(at); o.stop(at + 0.1); }
    } else if (kind === 'hat' || kind === 'open') {
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), len = kind === 'open' ? 0.22 : 0.045;
      s.buffer = noise; f.type = 'highpass'; f.frequency.value = 7200;
      g.gain.setValueAtTime(0.22 * vel, at); g.gain.exponentialRampToValueAtTime(0.001, at + len);
      s.connect(f); f.connect(g); g.connect(bus); s.start(at); s.stop(at + len + 0.02);
    }
  }

  /* ---------- instruments mélodiques ---------- */
  function note(m, dur, vel, inst, at) {
    const c = ctx(); if (!c) return; at = Math.max(at || 0, c.currentTime); vel = (vel || 80) / 127;
    const g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass';
    const oscs = [];
    const osc = (type, f, det) => { const o = c.createOscillator(); o.type = type; o.frequency.value = f; if (det) o.detune.value = det; o.connect(lp); oscs.push(o); return o; };
    let end;
    if (inst === 'bass') { /* basse électrique : dent de scie filtrée, attaque nette */
      osc('sawtooth', hz(m)); osc('sine', hz(m));
      lp.frequency.setValueAtTime(900, at); lp.frequency.exponentialRampToValueAtTime(260, at + 0.25); lp.Q.value = 2;
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.42 * vel + 0.12, at + 0.008); g.gain.setTargetAtTime(0.18 * vel + 0.05, at + 0.05, 0.15);
      end = at + Math.max(0.12, dur); g.gain.setTargetAtTime(0, end, 0.04);
    } else if (inst === 'cello') { /* contrebasse/violoncelle doux de l'orchestre */
      osc('sawtooth', hz(m), -4); osc('sawtooth', hz(m), 5);
      lp.frequency.value = 520;
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.2 * vel + 0.06, at + 0.09);
      end = at + Math.max(0.2, dur); g.gain.setTargetAtTime(0, end, 0.12);
    } else if (inst === 'strings') { /* nappe de cordes : plusieurs dents de scie désaccordées, attaque lente */
      [-9, 0, 8].forEach((d) => osc('sawtooth', hz(m), d));
      lp.frequency.value = 1500; lp.Q.value = 0.5;
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.06 * vel + 0.02, at + 0.28);
      end = at + Math.max(0.4, dur); g.gain.setTargetAtTime(0, end, 0.25);
    } else if (inst === 'pad') { /* nappe douce de la ballade */
      osc('triangle', hz(m), -6); osc('sine', hz(m) * 2, 4);
      lp.frequency.value = 2200;
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.1 * vel + 0.03, at + 0.18);
      end = at + Math.max(0.3, dur); g.gain.setTargetAtTime(0, end, 0.2);
    } else { /* keys : petit piano électrique */
      osc('sine', hz(m)); const o2 = osc('triangle', hz(m) * 2); o2.detune.value = 3;
      lp.frequency.setValueAtTime(3200, at); lp.frequency.exponentialRampToValueAtTime(900, at + 0.6);
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.16 * vel + 0.04, at + 0.005); g.gain.setTargetAtTime(0.05 * vel, at + 0.02, 0.25);
      end = at + Math.max(0.1, dur); g.gain.setTargetAtTime(0, end, 0.06);
    }
    lp.connect(g); g.connect(bus);
    oscs.forEach((o) => { o.start(at); o.stop(end + 1.2); });
  }

  /* ---------- styles d'accompagnement ---------- */
  const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const CH = { C: [0, 4, 7], Am: [9, 0, 4], F: [5, 9, 0], G: [7, 11, 2], Dm: [2, 5, 9], Em: [4, 7, 11], C7: [0, 4, 7, 10], F7: [5, 9, 0, 3], G7: [7, 11, 2, 5] };
  const rootOf = (n) => PC[n[0]];
  const STYLES = {
    pop: { name: 'Pop', kid: 'Pop', tempo: 100, prog: ['C', 'G', 'Am', 'F'], scale: [0, 2, 4, 7, 9], all: [0, 2, 4, 5, 7, 9, 11], swing: 0,
      kick: [0, 4, 5], snare: [2, 6], hat: [0, 1, 2, 3, 4, 5, 6, 7], bass: [[0, 0, 1], [3, 0, 0.5], [4, 7, 1], [6, 0, 0.8]], comp: { inst: 'keys', at: [0, 3, 4, 7], len: 0.45 } },
    balade: { name: 'Ballade', kid: 'Douce', tempo: 72, prog: ['C', 'Am', 'F', 'G'], scale: [0, 2, 4, 7, 9], all: [0, 2, 4, 5, 7, 9, 11], swing: 0,
      kick: [0, 5], snare: [], rim: [4], hat: [0, 2, 4, 6], bass: [[0, 0, 3.5], [6, 7, 1]], comp: { inst: 'pad', at: [0], len: 3.8 } },
    blues: { name: 'Blues', kid: 'Blues', tempo: 92, prog: ['C7', 'C7', 'C7', 'C7', 'F7', 'F7', 'C7', 'C7', 'G7', 'F7', 'C7', 'G7'], scale: [0, 3, 5, 6, 7, 10], all: [0, 3, 5, 6, 7, 10], swing: 0.66,
      kick: [0, 4], snare: [2, 6], hat: [0, 1, 2, 3, 4, 5, 6, 7], bass: [[0, 0, 1], [2, 4, 1], [4, 7, 1], [6, 9, 1]], comp: { inst: 'keys', at: [2, 6], len: 0.5 } }
  };
  /* un temps d'un style : batterie (croches, avec swing éventuel) */
  function beat(styleId, b, at, spb, soft) {
    const S = STYLES[styleId] || STYLES.pop, v = soft ? 0.6 : 1;
    [0, 1].forEach((h) => {
      const step = (b % 4) * 2 + h, t = at + (h ? spb * (S.swing || 0.5) : 0);
      if (S.kick.includes(step)) drum('kick', t, v);
      if (S.snare.includes(step)) drum('snare', t, v);
      if ((S.rim || []).includes(step)) drum('rim', t, v);
      if (S.hat.includes(step)) drum('hat', t, (h ? 0.55 : 0.85) * v);
    });
  }

  /* ---------- Écran : improviser avec le groupe ---------- */
  function Impro(param) {
    if (window.Tiers && !window.Tiers.feat(A.prof(), 'impro')) { A.toast(window.Tiers.lockMsg(2)); location.replace('#palier-2-modes'); return; }
    const p = A.prof(), kid = A.isKid(), DB = A.DB, PA = window.Path;
    DB.input.impro = DB.input.impro || { style: 'pop', tempo: {} };
    const cfg = DB.input.impro; let style = STYLES[param] ? param : cfg.style || 'pop';
    const S = { on: false, next: 0, step: 0, bar: 0, timer: null, ui: [], notes: 0, inScale: 0, chordHits: 0, startAt: 0 };
    const tempo = () => cfg.tempo[style] || STYLES[style].tempo;
    A.shell('morceaux', A.header() +
      '<div class="row"><a href="#morceaux" class="icon-btn" aria-label="Retour">' + A.ICON.back + '</a><div style="min-width:0"><div class="eyebrow">' + T('Avec le groupe d\'Octave', 'Improvisation') + '</div><div class="h2">' + T('Improvise !', 'Jouer avec le groupe') + '</div></div></div>' +
      '<div class="card im-card" id="icard"></div>' +
      '<div class="kbd-wrap"><div class="kbd exo-kbd im-kbd" id="ikbd" aria-label="Clavier"></div></div>');
    const card = document.getElementById('icard');
    const lo = window.innerWidth < 640 ? 55 : 48, hi = window.innerWidth < 640 ? 79 : 84;
    const keys = PA.keyboard(document.getElementById('ikbd'), lo, hi, kid);
    const lit = new Set();
    function paintKeys(chord) {
      const St = STYLES[style], cpc = chord ? CH[chord].map((x) => x % 12) : [];
      Object.keys(keys).forEach((m) => { const pc = m % 12, k = keys[m]; k.classList.toggle('im-scale', St.scale.includes(pc)); k.classList.toggle('im-ok', !St.scale.includes(pc) && St.all.includes(pc)); k.classList.toggle('im-chord', cpc.includes(pc) && St.all.includes(pc)); });
      /* lumières du Casio : les notes de l'accord */
      if (DB.input.lights) { lit.forEach((m) => E.midi.light(m, false)); lit.clear(); if (chord) for (let m = 60; m < 72; m++) if (cpc.includes(m % 12)) { E.midi.light(m, true, 'd'); lit.add(m); } }
    }
    function view() {
      const St = STYLES[style], cur = S.on ? St.prog[S.bar % St.prog.length] : null;
      card.innerHTML =
        '<div class="im-top"><div class="seg" role="group" aria-label="Style">' + Object.keys(STYLES).map((k) => '<button data-st="' + k + '" aria-pressed="' + (k === style) + '">' + (kid ? STYLES[k].kid : STYLES[k].name) + '</button>').join('') + '</div>' +
        '<div class="chip g-speed"><button class="icon-btn" id="islow" aria-label="Ralentir">−</button><span>' + tempo() + ' bpm</span><button class="icon-btn" id="ifast" aria-label="Accélérer">+</button></div></div>' +
        '<div class="im-stage"><div class="mascot' + (S.on ? ' m-bob' : '') + '" style="color:var(--text)">' + M.svg(p.mascot, S.on ? 'happy' : 'idle') + '</div>' +
          '<div class="im-chordbox"><div class="eyebrow">' + T('L\'accord', 'Accord') + '</div><div class="im-chord" id="ichord">' + (cur ? chordName(cur) : '—') + '</div><div class="im-beats" id="ibeats">' + [0, 1, 2, 3].map(() => '<i></i>').join('') + '</div></div>' +
          '<div class="im-prog" id="iprog">' + St.prog.map((c, i) => '<span class="' + (S.on && i === S.bar % St.prog.length ? 'on' : '') + '">' + chordName(c) + '</span>').join('') + '</div></div>' +
        '<div class="help im-tip">' + (style === 'blues' ? T('Les touches colorées font la gamme blues : elles sonnent toutes bien. Les plus brillantes vont avec l\'accord.', 'Touches colorées : gamme blues de Do. En surbrillance : les notes de l\'accord en cours.')
          : T('Les touches colorées sonnent toutes bien ! Les plus brillantes vont avec l\'accord du moment. Essaie des notes longues, puis des petits motifs qui se répètent.', 'Couleur forte : pentatonique de Do, toujours juste. En surbrillance : les notes de l\'accord, idéales sur les temps forts.')) + '</div>' +
        '<div class="row" style="justify-content:center;flex-wrap:wrap"><button class="btn" id="igo">' + (S.on ? T('Arrêter le groupe', 'Arrêter') : A.ICON.play + T(' Lancer le groupe', ' Lancer le groupe')) + '</button></div>' +
        (S.res ? '<div class="im-res help">' + S.res + '</div>' : '');
      card.querySelectorAll('[data-st]').forEach((b) => b.onclick = () => { style = b.dataset.st; cfg.style = style; A.save(); if (S.on) { stop(); start(true); } else { paintKeys(null); view(); } });
      document.getElementById('islow').onclick = () => { cfg.tempo[style] = Math.max(50, tempo() - 6); A.save(); view(); };
      document.getElementById('ifast').onclick = () => { cfg.tempo[style] = Math.min(140, tempo() + 6); A.save(); view(); };
      document.getElementById('igo').onclick = () => (S.on ? stop(true) : start());
      paintKeys(cur);
    }
    function chordName(c) { const base = { C: 'Do', D: 'Ré', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si' }[c[0]]; return base + (c.slice(1) === 'm' ? ' mineur' : c.slice(1) === '7' ? '7' : ''); }
    /* programmation à l'avance sur l'horloge audio (robuste aux à-coups de l'écran) */
    function tick() {
      const c = ctx(); if (!c || !S.on) return;
      const spb = 60 / tempo(), St = STYLES[style];
      while (S.next < c.currentTime + 0.15) {
        const b = S.step % 4, bar = Math.floor(S.step / 4), ch = St.prog[bar % St.prog.length], root = rootOf(ch), at = S.next;
        beat(style, b, at, spb);
        St.bass.forEach(([st, iv, len]) => { if (Math.floor(st / 2) === b) { const off = st % 2 ? spb * (St.swing || 0.5) : 0; note(36 + (root + iv) % 12, len * spb * 0.9, 100, 'bass', at + off); } });
        St.comp.at.forEach((st) => { if (Math.floor(st / 2) === b) { const off = st % 2 ? spb * (St.swing || 0.5) : 0; CH[ch].forEach((pc) => { let m = 55 + ((pc - 7 + 12) % 12); note(m, St.comp.len * spb, St.comp.inst === 'pad' ? 70 : 60, St.comp.inst, at + off); }); } });
        const step = S.step;
        S.ui.push(setTimeout(() => ui(step), Math.max(0, (at - c.currentTime) * 1000)));
        S.step++; S.next += spb;
      }
    }
    function ui(step) {
      if (!S.on) return;
      const St = STYLES[style], b = step % 4, bar = Math.floor(step / 4), ch = St.prog[bar % St.prog.length];
      document.querySelectorAll('#ibeats i').forEach((x, i) => x.classList.toggle('on', i === b));
      if (b === 0 || step === 0) {
        S.bar = bar; const el = document.getElementById('ichord'); if (el) { el.textContent = chordName(ch); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
        document.querySelectorAll('#iprog span').forEach((x, i) => x.classList.toggle('on', i === bar % St.prog.length));
        paintKeys(ch);
      }
    }
    async function start(keep) {
      const c = ctx(); if (!c) return; await A.startInput();
      S.on = true; S.step = 0; S.bar = 0; S.next = c.currentTime + 0.12; S.res = ''; if (!keep) { S.notes = 0; S.inScale = 0; S.chordHits = 0; S.startAt = Date.now(); }
      view(); tick(); S.timer = setInterval(tick, 30);
    }
    function stop(show) {
      S.on = false; clearInterval(S.timer); S.ui.forEach(clearTimeout); S.ui = [];
      if (show && S.notes) {
        const pct = Math.round(S.inScale / S.notes * 100), mins = Math.max(1, Math.round((Date.now() - S.startAt) / 60000));
        S.res = T('Tu as joué ' + S.notes + ' notes, dont ' + pct + ' % dans la gamme. ', S.notes + ' notes jouées, ' + pct + ' % dans la gamme, ' + S.chordHits + ' sur les notes de l\'accord. ');
        p.stats = p.stats || {}; p.stats.impro = (p.stats.impro || 0) + 1;
        const today = new Date().toDateString();
        if (S.notes >= 30 && p.improDay !== today) { p.improDay = today; A.addCoins(p, 10); S.res += T('+10 pièces !', '+10 pièces.'); }
        if (window.Trophies) { window.Trophies.markDay && window.Trophies.markDay(p); setTimeout(() => window.Trophies.check(), 600); }
        A.save(); window.dispatchEvent(new CustomEvent('octave:done', { detail: { kind: 'impro', notes: S.notes, mins } }));
      }
      view();
    }
    const off = E.on((ev) => {
      const k = keys[ev.midi]; if (k) k.classList.toggle('on', ev.type === 'on');
      if (ev.type !== 'on' || !S.on) return;
      const St = STYLES[style], ch = St.prog[S.bar % St.prog.length];
      S.notes++; if (St.all.includes(ev.midi % 12)) S.inScale++; if (CH[ch].includes(ev.midi % 12)) S.chordHits++;
    });
    A.onLeave(() => { off(); S.on = false; clearInterval(S.timer); S.ui.forEach(clearTimeout); lit.forEach((m) => E.midi.light(m, false)); A.stopInput(); });
    view();
  }

  A.screens.impro = Impro;
  window.Band = { drum, note, beat, STYLES, CH, ctx };
})();
