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

test('lumières : la note suivante clignote sur le Casio, la note à jouer reste allumée', () => {
  const midi = { ...fakeMidi(), lightVel: 1 }; const scr = [];
  midi.light = (n, on) => midi.calls.push([n, on]);
  const L = createLights({ midi, kb: { setLit: (n, s) => scr.push([n, s]) } });
  L.show([60], 'd', [62], true);
  eq(midi.calls, [[60, true], [62, true]]);
  L.show([60], 'd', [62], false);
  eq(midi.calls.slice(2), [[62, false]], 'seule la note suivante s’éteint');
  L.show([60], 'd', [62], true);
  eq(midi.calls.slice(3), [[62, true]]);
  eq(scr, [[[60], [62]]], 'l’écran clignote tout seul : un seul envoi');
});
test('lumières : avec le son, la note suivante ne clignote pas sur le Casio', () => {
  /* chaque clignotement rejouerait la note */
  const midi = { ...fakeMidi(), lightVel: 40 }; const scr = [];
  midi.light = (n, on) => midi.calls.push([n, on]);
  const L = createLights({ midi, kb: { setLit: (n, s) => scr.push([n, s]) } });
  L.show([60], 'd', [62], true);
  eq(midi.calls, [[60, true]]);
  eq(scr, [[[60], [62]]], 'à l’écran, elle clignote');
});
test('lumières : désactivées, le Casio reste éteint', () => {
  const midi = fakeMidi();
  const L = createLights({ midi, kb: null, enabled: () => false });
  L.show([60]);
  eq(midi.calls, []);
});
