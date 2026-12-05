/* Choix automatique de l'entrée, au-dessus d'engine.js.
   Câble MIDI branché → câble (avec les lumières du Casio). Sinon → clavier à l'écran.
   Le micro ne s'active qu'à la main (onglet Moi), et il est ignoré tant que le câble est là.
   L'écran « Câble MIDI » (screens/cable.js) se sert de diag, retry, setOut, setChannels, testLight et watch. */
export const LABELS = {
  midi: 'Câble MIDI ● connecté',
  ecran: 'Clavier à l\'écran',
  micro: 'Micro ● à l\'écoute',
  denied: 'Chrome bloque le câble MIDI. Ouvre « Câble MIDI » pour le débloquer.'
};

export function initInput({ engine = window.Engine, store, onChange = () => {}, askNow = false,
  permissions = typeof navigator !== 'undefined' ? navigator.permissions : null }) {
  const E = engine, cfg = store.data.input;
  let src = 'ecran', denied = false, outChosen = false, last = null;
  const watchers = new Set();
  const notify = () => watchers.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } });

  E.midi.channel = cfg.channel || 4;
  E.midi.lchannel = cfg.leftChannel || 3;

  const compute = () => (E.midi.status === 'ready' ? 'midi' : E.mic.running ? 'micro' : 'ecran');
  function update() {
    if (E.midi.status === 'ready' && !outChosen && E.midi.outputs.length) {
      /* la sortie choisie dans « Câble MIDI » est retenue par son nom (les id changent d'un branchement à l'autre) */
      const named = cfg.out && E.midi.outputs.find((o) => o.name === cfg.out);
      E.midi.outId = (named || E.midi.outputs[0]).id; outChosen = true;
    }
    const next = compute();
    if (next !== src) { src = next; onChange(src); }
    notify();
  }

  E.accept = (from) => !(from === 'micro' && E.midi.status === 'ready');
  E.midi.hooks.add(update);
  E.on((ev) => {
    if (ev.src !== 'midi' || ev.type !== 'on') return;
    last = { midi: ev.midi, name: E.name(ev.midi), at: Date.now() };
    /* un clavier déjà branché qui joue une note : on passe au câble */
    if (src !== 'midi') E.midi.status = 'ready';
    update();
  });

  async function start() {
    const st = await E.midi.init();
    denied = st === 'denied';
    update();
    return st;
  }
  if (E.midi.supported) {
    if (askNow) start();
    else {
      const onTouch = () => { document.removeEventListener('pointerdown', onTouch, true); if (E.midi.status === 'off') start(); };
      const q = permissions?.query?.({ name: 'midi' });
      if (q) q.then((p) => (p.state === 'granted' ? start() : document.addEventListener('pointerdown', onTouch, true)))
        .catch(() => document.addEventListener('pointerdown', onTouch, true));
      else document.addEventListener('pointerdown', onTouch, true);
    }
  }

  return {
    source: () => src,
    label: () => LABELS[src],
    deniedHelp: () => (denied ? LABELS.denied : null),
    /* « Rechercher le câble » : redemande l'accès (après un refus) ou relit les branchements */
    retry: start,
    async permission() {
      try { return (await permissions.query({ name: 'midi' })).state || 'inconnu'; } catch (e) { return 'inconnu'; }
    },
    diag: () => ({
      supported: !!E.midi.supported, status: E.midi.status,
      inputs: E.midi.inputs.map((i) => i.name), outputs: E.midi.outputs.map((o) => ({ id: o.id, name: o.name })),
      outId: E.midi.outId, channel: E.midi.channel, lchannel: E.midi.lchannel, lastNote: last
    }),
    lastNote: () => last,
    setOut(id) {
      const o = E.midi.outputs.find((x) => x.id === id); if (!o) return;
      E.midi.allOff?.();
      E.midi.outId = id; outChosen = true;
      store.setInput({ out: o.name });
      notify();
    },
    setChannels(r, l) {
      E.midi.allOff();
      E.midi.channel = r; E.midi.lchannel = l;
      store.setInput({ channel: r, leftChannel: l });
      notify();
    },
    /* allume le Do du milieu sur un canal, puis l'éteint */
    testLight(ch, ms = 1500) {
      const ok = E.midi.lightOn(ch, 60, true);
      if (ok) setTimeout(() => E.midi.lightOn(ch, 60, false), ms);
      return ok;
    },
    watch(fn) { watchers.add(fn); return () => watchers.delete(fn); },
    async setMic(on) {
      store.setInput({ mic: !!on });
      if (on && !E.mic.running) await E.mic.start();
      if (!on && E.mic.running) E.mic.stop();
      update();
    }
  };
}
