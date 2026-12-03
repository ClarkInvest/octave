/* Voix : la synthèse vocale de Chrome en français, comme dans l'ancienne appli.
   Sans synthèse vocale, l'appli marche quand même : le texte reste affiché. */
export function createVoice({ synth = window.speechSynthesis || null, Utterance = window.SpeechSynthesisUtterance || null } = {}) {
  const can = !!(synth && Utterance);
  let enabled = true, fr = null;
  const pick = () => {
    if (!can) return;
    const vs = synth.getVoices() || [];
    fr = vs.find((v) => /^fr(-|_)FR/i.test(v.lang)) || vs.find((v) => /^fr/i.test(v.lang)) || null;
  };
  if (can) { pick(); try { synth.onvoiceschanged = pick; } catch (e) { /* ignoré */ } }

  return {
    available: () => can,
    enabled: () => enabled,
    setEnabled(on) { enabled = !!on; if (!enabled) this.hush(); },
    say(text, { kid = false } = {}) {
      if (!can || !enabled || !text) return;
      try {
        synth.cancel();
        const u = new Utterance(text);
        u.lang = 'fr-FR'; if (fr) u.voice = fr; u.rate = kid ? 0.92 : 1;
        synth.speak(u);
      } catch (e) { /* la leçon continue sans voix */ }
    },
    hush() { try { if (can) synth.cancel(); } catch (e) { /* ignoré */ } }
  };
}
