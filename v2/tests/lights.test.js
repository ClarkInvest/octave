import { test, eq } from './harness.js';
import { createLights } from '../ui/lights.js';

function fakeMidi() {
  const calls = [];
  return { calls, light: (n, on) => calls.push([n, on]), allOff: () => calls.push('allOff') };
}

test('lumières : on éteint les anciennes avant d’allumer', () => {
  const midi = fakeMidi(); const lit = [];
  const L = createLights({ midi, kb: { setLit: (n) => lit.push(n) } });
  L.show([60, 64]);
  L.show([62]);
  eq(midi.calls, [[60, true], [64, true], [60, false], [64, false], [62, true]]);
  eq(lit, [[60, 64], [62]]);
});

test('lumières : tout éteindre', () => {
  const midi = fakeMidi(); const lit = [];
  const L = createLights({ midi, kb: { setLit: (n) => lit.push(n) } });
  L.show([60]);
  L.clear();
  eq(midi.calls.at(-1), 'allOff');
  eq(lit.at(-1), []);
});

test('lumières : désactivées, le Casio reste éteint', () => {
  const midi = fakeMidi();
  const L = createLights({ midi, kb: null, enabled: () => false });
  L.show([60]);
  eq(midi.calls, []);
});
