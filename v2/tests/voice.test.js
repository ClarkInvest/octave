import { test, eq } from './harness.js';
import { createVoice } from '../voice.js';

test('voix : sans synthèse vocale, rien ne casse', () => {
  const v = createVoice({ synth: null, Utterance: null });
  eq(v.available(), false);
  v.say('Bonjour');
  v.hush();
  eq(true, true);
});

test('voix : coupée, elle ne parle pas', () => {
  const said = [];
  const synth = { getVoices: () => [{ lang: 'fr-FR', name: 'fr' }], speak: (u) => said.push(u.text), cancel() {} };
  function U(t) { this.text = t; }
  const v = createVoice({ synth, Utterance: U });
  v.say('un');
  v.setEnabled(false);
  v.say('deux');
  eq(said, ['un']);
});

test('voix : plus lente pour l’enfant', () => {
  const rates = [];
  const synth = { getVoices: () => [], speak: (u) => rates.push(u.rate), cancel() {} };
  function U(t) { this.text = t; }
  const v = createVoice({ synth, Utterance: U });
  v.say('a'); v.say('b', { kid: true });
  eq(rates, [1, 0.92]);
});
