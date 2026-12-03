/* Choix automatique de l'entrée, au-dessus d'engine.js.
   Câble MIDI branché → câble (avec les lumières du Casio). Sinon → clavier à l'écran.
   Le micro ne s'active qu'à la main (onglet Moi), et il est ignoré tant que le câble est là. */
export const LABELS = {
  midi: 'Câble MIDI ● connecté',
  ecran: 'Clavier à l\'écran',
  micro: 'Micro ● à l\'écoute',
  denied: 'Chrome bloque le câble MIDI. Touche le cadenas à côté de l\'adresse, puis autorise « Appareils MIDI ».'
};

export function initInput({ engine = window.Engine, store, onChange = () => {}, askNow = false }) {
  const E = engine, cfg = store.data.input;
  let src = 'ecran', denied = false, outChosen = false;

  E.midi.channel = cfg.channel || 4;
  E.midi.lchannel = cfg.leftChannel || 3;

  const compute = () => (E.midi.status === 'ready' ? 'midi' : E.mic.running ? 'micro' : 'ecran');
  function update() {
    if (E.midi.status === 'ready' && !outChosen && E.midi.outputs.length) {
      E.midi.outId = E.midi.outputs[0].id; outChosen = true;
    }
    const next = compute();
    if (next !== src) { src = next; onChange(src); }
  }

  E.accept = (from) => !(from === 'micro' && E.midi.status === 'ready');
  E.midi.hooks.add(update);
  /* un clavier déjà branché qui joue une note : on passe au câble */
  E.on((ev) => { if (ev.src === 'midi' && ev.type === 'on' && src !== 'midi') { E.midi.status = 'ready'; update(); } });

  async function start() {
    const st = await E.midi.init();
    if (st === 'denied') denied = true;
    update();
  }
  if (E.midi.supported) {
    if (askNow) start();
    else {
      const onTouch = () => { document.removeEventListener('pointerdown', onTouch, true); if (E.midi.status === 'off') start(); };
      const q = navigator.permissions?.query?.({ name: 'midi' });
      if (q) q.then((p) => (p.state === 'granted' ? start() : document.addEventListener('pointerdown', onTouch, true)))
        .catch(() => document.addEventListener('pointerdown', onTouch, true));
      else document.addEventListener('pointerdown', onTouch, true);
    }
  }

  return {
    source: () => src,
    label: () => LABELS[src],
    deniedHelp: () => (denied ? LABELS.denied : null),
    async setMic(on) {
      store.setInput({ mic: !!on });
      if (on && !E.mic.running) await E.mic.start();
      if (!on && E.mic.running) E.mic.stop();
      update();
    }
  };
}
