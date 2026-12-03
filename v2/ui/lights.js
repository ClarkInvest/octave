/* Allume ensemble les touches de l'écran et celles du Casio (canal de guidage). */
export function createLights({ midi = window.Engine?.midi, kb = null, enabled = () => true } = {}) {
  let on = [];
  return {
    show(notes, hand) {
      if (enabled() && midi) {
        on.forEach((n) => midi.light(n, false));
        notes.forEach((n) => midi.light(n, true, hand));
      }
      on = notes.slice();
      kb?.setLit(notes);
    },
    clear() {
      on = [];
      try { midi?.allOff(); } catch (e) { /* câble débranché */ }
      kb?.setLit([]);
    },
    setKeyboard(k) { kb = k; }
  };
}
