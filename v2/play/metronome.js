/* Métronome : un clic par temps, plus aigu sur le premier temps de la mesure.
   Les clics sont programmés sur l'horloge audio (précise), 200 ms à l'avance, calée sur now() au moment de programmer.
   start(atMs, beatMs, perBar, { count, accent, volume }) : atMs est l'instant du temps 0 (début du morceau) ;
   count mesures de décompte le précèdent (1 par défaut, 0 à 4), accent = 1er temps plus aigu, volume de 0 à 1 (2.16). */

export function createMetronome({ engine = window.Engine, now = () => performance.now(), setT = setTimeout, clearT = clearTimeout } = {}) {
  let t0 = 0, beat = 1000, per = 4, next = 0, on = false, timer = null, accent = true, vol = 1;
  const mod = (a, n) => ((a % n) + n) % n;

  function click(ms, strong) {
    if ((engine.sound && engine.sound.enabled === false) || vol <= 0) return;
    const c = engine.audio && engine.audio();
    if (!c) return;
    const at = c.currentTime + Math.max(0, (ms - now()) / 1000);
    const o = c.createOscillator(), g = c.createGain();
    strong = strong && accent;
    o.frequency.value = strong ? 1568 : 1046;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime((strong ? 0.35 : 0.22) * vol, at + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.06);
    o.connect(g); g.connect(c.destination);
    o.start(at); o.stop(at + 0.08);
  }

  function pump() {
    if (!on) return;
    const horizon = now() + 200;
    while (t0 + next * beat <= horizon) { click(t0 + next * beat, mod(next, per) === 0); next++; }
    timer = setT(pump, 50);
  }

  return {
    start(atMs, beatMs, perBar = 4, { count = 1, accent: acc = true, volume = 1 } = {}) {
      this.stop();
      accent = acc; vol = Math.min(1, Math.max(0, volume));
      t0 = atMs; beat = beatMs; per = perBar; next = -perBar * Math.min(4, Math.max(0, count | 0)); on = true;
      pump();
    },
    stop() { on = false; if (timer !== null) clearT(timer); timer = null; },
    running: () => on,
    /** @returns {{beat:number, inBar:number}} temps (négatif pendant le décompte) et place dans la mesure (1..perBar) */
    beatAt(ms) { const b = Math.floor((ms - t0) / beat + 1e-9); return { beat: b, inBar: mod(b, per) + 1 }; }
  };
}
