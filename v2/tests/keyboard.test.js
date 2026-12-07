import { test, eq, ok } from './harness.js';
import { renderKeyboard } from '../ui/keyboard.js';

const mount = () => { const d = document.createElement('div'); d.style.width = '400px'; document.body.appendChild(d); return d; };

test('clavier : 25 touches de Do2 à Do4, dont 10 noires', () => {
  const d = mount(); const kb = renderKeyboard(d, { from: 48, to: 72 });
  eq(d.querySelectorAll('[data-midi]').length, 25);
  eq(d.querySelectorAll('.key.black').length, 10);
  kb.destroy(); d.remove();
});

test('clavier : allumer, doigts, clignoter', () => {
  const d = mount(); const kb = renderKeyboard(d, { from: 48, to: 72 });
  kb.setLit([60]);
  ok(d.querySelector('[data-midi="60"]').classList.contains('lit'), '60 allumé');
  kb.setLit([62]);
  ok(!d.querySelector('[data-midi="60"]').classList.contains('lit'), '60 éteint');
  kb.setFingers({ 60: 1 });
  eq(d.querySelector('[data-midi="60"] .finger').textContent, '1');
  kb.flash(61);
  ok(d.querySelector('[data-midi="61"]').classList.contains('miss'), '61 clignote');
  kb.destroy(); d.remove();
});

test('clavier : la note suivante clignote, à part de la note à jouer', () => {
  const d = mount(); const kb = renderKeyboard(d, { from: 48, to: 72 });
  const k = (m) => d.querySelector('[data-midi="' + m + '"]').classList;
  kb.setLit([60], [62]);
  ok(k(60).contains('lit') && !k(60).contains('soon'), '60 allumé');
  ok(k(62).contains('soon') && !k(62).contains('lit'), '62 clignote');
  kb.setLit([62], [64]);
  ok(!k(60).contains('lit'), '60 éteint'); ok(k(62).contains('lit') && !k(62).contains('soon'), '62 allumé');
  kb.setLit([]);
  ok(!d.querySelector('.key.lit, .key.soon'), 'tout éteint');
  kb.destroy(); d.remove();
});

test('clavier : appui et relâchement', () => {
  const d = mount(); const got = [];
  const kb = renderKeyboard(d, { from: 48, to: 72, onDown: (m) => got.push('d' + m), onUp: (m) => got.push('u' + m) });
  const k = d.querySelector('[data-midi="62"]');
  k.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1 }));
  k.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1 }));
  eq(got, ['d62', 'u62']);
  kb.destroy(); d.remove();
});
