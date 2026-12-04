import { test, eq, ok } from './harness.js';
import { createMetronome } from '../play/metronome.js';
import { renderKeyboard } from '../ui/keyboard.js';

function fakeEngine() {
  const made = [];
  const param = () => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} });
  const ctx = {
    currentTime: 10, destination: {},
    createOscillator: () => { const o = { frequency: param(), connect() {}, start(t) { o.at = t; }, stop() {} }; made.push(o); return o; },
    createGain: () => ({ gain: param(), connect() {} })
  };
  return { made, audio: () => ctx, sound: { enabled: true } };
}

test('clavier : couloir d’une blanche et d’une noire', () => {
  const d = document.createElement('div'); document.body.appendChild(d);
  const kb = renderKeyboard(d, { from: 48, to: 72 });
  const w = 100 / 15;
  eq(kb.lane(48), { left: 0, width: w });
  ok(Math.abs(kb.lane(49).width - w * 0.6) < 1e-9 && Math.abs(kb.lane(49).left - w * 0.7) < 1e-9, 'Do♯ entre Do et Ré');
  ok(Math.abs(kb.lane(72).left - 14 * w) < 1e-9, 'dernier Do');
  eq(kb.lane(30), null);
  kb.destroy(); d.remove();
});
test('métronome : temps et décompte', () => {
  const fe = fakeEngine(), timers = [];
  const m = createMetronome({ engine: fe, now: () => 0, setT: (f) => { timers.push(f); return timers.length; }, clearT() {} });
  m.start(4000, 1000, 4);
  eq(m.beatAt(0), { beat: -4, inBar: 1 }); eq(m.beatAt(4000), { beat: 0, inBar: 1 }); eq(m.beatAt(5500), { beat: 1, inBar: 2 });
  eq(m.beatAt(3999), { beat: -1, inBar: 4 });
  eq(fe.made.length, 1); eq(fe.made[0].frequency.value, 1568); eq(m.running(), true);
  m.stop(); eq(m.running(), false);
});
test('métronome : clics programmés à l’avance, sur l’horloge audio', () => {
  const fe = fakeEngine(); let T = 0; const timers = [];
  const m = createMetronome({ engine: fe, now: () => T, setT: (f) => { timers.push(f); return 1; }, clearT() {} });
  m.start(500, 250, 4); /* décompte : -500, -250, 0, 250, puis 500 = temps 0 */
  T = 450; timers.pop()();
  eq(fe.made.length, 5); /* temps -4 à 0 : jusqu’à 650 ms */
  ok(Math.abs(fe.made[4].at - 10.05) < 1e-9, 'temps 0 programmé 50 ms plus tard'); eq(fe.made[4].frequency.value, 1568);
  eq(fe.made[3].frequency.value, 1046);
  m.stop();
});
test('métronome : muet si le son est coupé', () => {
  const fe = fakeEngine(); fe.sound.enabled = false;
  const m = createMetronome({ engine: fe, now: () => 0, setT: () => 1, clearT() {} });
  m.start(0, 500, 4); eq(fe.made.length, 0); m.stop();
});
