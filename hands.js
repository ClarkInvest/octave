/* Mains animées au-dessus du clavier : rendu 3D illustré (vendor/hands3d.min.js), chargé à la première utilisation.
   Même interface qu'avant pour le jeu : create(hôte, { skin }) → { draw(état), setSkin(nom), svg }.
   Si l'appareil ne sait pas afficher la 3D, rien n'est dessiné (le jeu reste utilisable). */
(function () {
  'use strict';
  let mod = null, failed = false;
  const loadMod = () => mod || (mod = import('./vendor/hands3d.min.js').catch((e) => { failed = true; console.warn('Mains 3D indisponibles', e); return null; }));
  function create(host, opts) {
    const anchor = document.createElement('span'); anchor.className = 'hands-anchor'; host.appendChild(anchor);
    let eng = null, pending = null, skin = (opts && opts.skin) || 'clair', dead = false;
    loadMod().then((m) => m && !dead && m.create(host, { skin, base: 'vendor/' })).then((e) => {
      if (!e || dead) { if (e) e.dispose(); return; }
      eng = e; eng.setSkin(skin); if (pending) eng.draw(pending);
    }).catch((e) => { failed = true; console.warn('Mains 3D indisponibles', e); });
    return {
      dispose() { dead = true; if (eng) { eng.dispose(); eng = null; } },
      svg: anchor,
      draw(st) { if (eng) eng.draw(st); else pending = st; },
      setSkin(name) { skin = name; if (eng) eng.setSkin(name); },
      get ready() { return !!eng; },
      get failed() { return failed; }
    };
  }
  window.Hands = { create, preload: loadMod };
})();
