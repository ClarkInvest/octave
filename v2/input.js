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
  let src = 'ecran', denied = false, outChosen = false, last = null, search = { result: '', at: 0 };
  const watchers = new Set();
  const notify = () => watchers.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } });

  /* le LK-110 allume ses touches sur le canal 1 (réglage qui marchait dans l'ancienne appli) */
  E.midi.channel = cfg.channel || 1;
  E.midi.lchannel = cfg.leftChannel || 1;
  /* le Casio joue les notes qui allument ses touches : force 1 (presque muettes) par défaut, 40 « avec le son » */
  E.midi.lightVel = cfg.lightSound ? 40 : 1;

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
  /* « Rechercher le câble » : une demande à Chrome qui ne peut pas rester bloquée.
     Si Chrome ne répond pas (demande d'autorisation invisible dans l'appli installée), on oublie la demande en cours :
     la recherche suivante en refait une vraie. */
  async function permission() {
    try { return (await permissions.query({ name: 'midi' })).state || 'inconnu'; } catch (e) { return 'inconnu'; }
  }
  async function retry({ timeout = 8000 } = {}) {
    /* pas encore autorisé : un ancien accès (fenêtre d'autorisation fermée trop tôt) ne montre aucun appareil ;
       on l'oublie pour que Chrome repose la question */
    if (E.midi.status !== 'ready' && !E.midi.pending && (await permission()) !== 'granted') E.midi.access = null;
    let timer = null;
    const late = new Promise((r) => { timer = setTimeout(() => r('timeout'), timeout); });
    const st = await Promise.race([start(), late]);
    clearTimeout(timer);
    if (st === 'timeout') E.midi.pending = null;
    search = { result: st, perm: await permission(), at: Date.now() };
    notify();
    return st;
  }
  if (E.midi.supported) {
    if (askNow) start();
    else {
      /* au clic (doigt levé), jamais au toucher : sinon la fenêtre d'autorisation de Chrome s'ouvre sous le doigt
         et se ferme dès qu'on le lève, sans laisser le temps de répondre */
      const onTap = () => { document.removeEventListener('click', onTap, true); if (E.midi.status === 'off') start(); };
      const q = permissions?.query?.({ name: 'midi' });
      if (q) q.then((p) => (p.state === 'granted' ? start() : document.addEventListener('click', onTap, true)))
        .catch(() => document.addEventListener('click', onTap, true));
      else document.addEventListener('click', onTap, true);
    }
  }

  return {
    source: () => src,
    label: () => LABELS[src],
    deniedHelp: () => (denied ? LABELS.denied : null),
    /* « Rechercher le câble » : redemande l'accès (après un refus ou sans réponse) ou relit les branchements */
    retry,
    permission,
    diag: () => ({
      supported: !!E.midi.supported, status: E.midi.status,
      inputs: E.midi.inputs.map((i) => i.name), outputs: E.midi.outputs.map((o) => ({ id: o.id, name: o.name })),
      outId: E.midi.outId, channel: E.midi.channel, lchannel: E.midi.lchannel, lastNote: last, search: { ...search },
      lightSound: E.midi.lightVel > 1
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
    setLightSound(on) {
      E.midi.allOff();
      E.midi.lightVel = on ? 40 : 1;
      store.setInput({ lightSound: !!on });
      notify();
    },
    /* allume le Do du milieu sur un canal, puis l'éteint */
    testLight(ch, ms = 1500) {
      const ok = E.midi.lightOn(ch, 60, true);
      if (ok) setTimeout(() => E.midi.lightOn(ch, 60, false), ms);
      return ok;
    },
    /* Do-Mi-Sol du milieu sur un canal : la recherche du canal des lumières les fait clignoter */
    chord(ch, on) {
      return [60, 64, 67].map((n) => E.midi.lightOn(ch, n, on)).every(Boolean);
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
