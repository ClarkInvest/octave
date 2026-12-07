/* Allume ensemble les touches de l'écran et celles du Casio (canal de guidage), comme les leçons du Casio :
   la note à jouer reste allumée, la note suivante clignote. Seuls les changements partent vers le Casio.
   Le Casio joue les notes qui allument ses touches : la note suivante n'y clignote que si les lumières sont muettes
   (force 1), sinon chaque clignotement rejouerait la note. À l'écran, le clignotement est fait en CSS. */
export function createLights({ midi = window.Engine?.midi, kb = null, enabled = () => true } = {}) {
  let on = [], screen = null;
  const quiet = () => (midi?.lightVel ?? 40) <= 1;
  return {
    /** notes : à jouer (allumées) ; soon : la note suivante ; blink : phase allumée du clignotement */
    show(notes, hand, soon = [], blink = true) {
      const want = [...new Set([...notes, ...(blink && quiet() ? soon : [])])];
      if (enabled() && midi) {
        on.filter((n) => !want.includes(n)).forEach((n) => midi.light(n, false));
        want.filter((n) => !on.includes(n)).forEach((n) => midi.light(n, true, hand));
      }
      on = want;
      const key = notes.join(',') + '|' + soon.join(',');
      if (key !== screen) { screen = key; kb?.setLit(notes, soon); }
    },
    clear() {
      on = []; screen = null;
      try { midi?.allOff(); } catch (e) { /* câble débranché */ }
      kb?.setLit([]);
    },
    setKeyboard(k) { kb = k; screen = null; }
  };
}
