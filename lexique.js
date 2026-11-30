/* Lexique musical (termes soulignés dans les leçons) et révision espacée des questions de quiz ratées. */
(function () {
  'use strict';
  const A = window.App;
  const T = (kid, adult) => (A.isKid() ? kid : adult);

  /* [terme, variantes reconnues dans les textes, définition, leçon où il est expliqué] */
  const TERMS = [
    ['Portée', ['portée', 'portées'], 'Les cinq lignes horizontales sur lesquelles on écrit les notes. Plus une note est haute sur la portée, plus elle est aiguë.', 'portee'],
    ['Ligne', ['ligne', 'lignes'], 'Une des cinq lignes de la portée. Une note peut être posée sur une ligne (la ligne la traverse) ou entre deux lignes.', 'notes-sol'],
    ['Interligne', ['interligne', 'interlignes'], 'L\'espace entre deux lignes de la portée. Une note dans un interligne ne touche aucune ligne en son milieu.', 'notes-sol'],
    ['Ligne supplémentaire', ['ligne supplémentaire', 'lignes supplémentaires', 'petite ligne'], 'Petit trait ajouté au-dessus ou au-dessous de la portée pour écrire une note qui dépasse, comme le Do du milieu.', 'notes-sol'],
    ['Clé de sol', ['clé de sol'], 'Signe placé au début de la portée pour les notes aiguës, souvent jouées par la main droite. Elle s\'enroule autour de la 2e ligne, celle du Sol.', 'portee'],
    ['Clé de fa', ['clé de fa'], 'Signe pour les notes graves, souvent jouées par la main gauche. Ses deux points encadrent la 4e ligne, celle du Fa.', 'cle-fa'],
    ['Do du milieu', ['do du milieu', 'do central'], 'Le Do situé au centre du clavier, juste à gauche du groupe de deux touches noires du milieu. Octave l\'appelle Do3.', 'clavier'],
    ['Octave', ['octave', 'octaves'], 'La distance entre une note et la suivante du même nom, par exemple d\'un Do au Do suivant : huit touches blanches.', 'clavier'],
    ['Temps', ['temps'], 'L\'unité qui sert à compter la musique, comme les battements réguliers d\'une horloge. On compte « 1, 2, 3, 4 ».', 'noire-blanche'],
    ['Ronde', ['ronde', 'rondes'], 'Note blanche sans hampe qui dure 4 temps.', 'noire-blanche'],
    ['Blanche', ['blanche', 'blanches'], 'Note creuse avec une hampe, qui dure 2 temps.', 'noire-blanche'],
    ['Noire', ['noire', 'noires'], 'Note pleine avec une hampe, qui dure 1 temps.', 'noire-blanche'],
    ['Croche', ['croche', 'croches'], 'Note pleine avec un crochet (ou reliée aux autres par une barre), qui dure un demi-temps. On compte « 1 et 2 et… ».', 'croches'],
    ['Note pointée', ['pointée', 'pointées', 'point'], 'Un point à droite d\'une note la rallonge de la moitié de sa durée : une blanche pointée dure 3 temps.', 'pointee'],
    ['Hampe', ['hampe', 'hampes'], 'Le petit trait vertical accroché à la tête de la note.', 'durees'],
    ['Silence', ['silence', 'silences'], 'Un moment où l\'on ne joue pas, mais où l\'on continue à compter. Chaque durée de note a son silence.', 'silences'],
    ['Soupir', ['soupir', 'soupirs'], 'Le silence d\'un temps, comme une noire qu\'on ne joue pas.', 'silences'],
    ['Pause', ['pause', 'pauses'], 'Le silence de toute une mesure (ou de 4 temps). Elle pend sous la 4e ligne.', 'silences'],
    ['Mesure', ['mesure', 'mesures'], 'Un petit groupe de temps, séparé du suivant par une barre verticale. En 4/4, chaque mesure contient 4 temps.', 'mesure'],
    ['Barre de mesure', ['barre de mesure', 'barres de mesure'], 'Le trait vertical qui sépare deux mesures sur la portée.', 'mesure'],
    ['Chiffrage', ['chiffrage', '4/4', '3/4'], 'Les deux chiffres au début du morceau : celui du haut dit combien de temps il y a dans chaque mesure.', 'mesure'],
    ['Tempo', ['tempo'], 'La vitesse du morceau, comptée en battements par minute. 60, c\'est un battement par seconde.', 'mesure'],
    ['Métronome', ['métronome'], 'L\'appareil (ou le bouton d\'Octave) qui fait « tic » à chaque temps pour aider à garder la même vitesse.', 'mesure'],
    ['Dièse', ['dièse', 'dièses', '♯'], 'Signe qui monte une note d\'un demi-ton : on joue la touche juste à droite, souvent une noire.', 'alterations'],
    ['Bémol', ['bémol', 'bémols', '♭'], 'Signe qui descend une note d\'un demi-ton : on joue la touche juste à gauche.', 'alterations'],
    ['Bécarre', ['bécarre', '♮'], 'Signe qui annule un dièse ou un bémol : on revient à la touche blanche.', 'alterations'],
    ['Demi-ton', ['demi-ton', 'demi-tons'], 'La plus petite distance entre deux touches voisines du piano, noires comprises.', 'alterations'],
    ['Altération', ['altération', 'altérations'], 'Le nom commun du dièse, du bémol et du bécarre.', 'alterations'],
    ['Doigté', ['doigté', 'doigtés'], 'Le numéro du doigt à utiliser, écrit au-dessus de la note : 1 pour le pouce jusqu\'à 5 pour le petit doigt.', 'doigts'],
    ['Position de Do', ['position de do'], 'Les cinq doigts posés sur Do, Ré, Mi, Fa, Sol, un doigt par touche, sans bouger la main.', 'fa-sol'],
    ['Accord', ['accord', 'accords'], 'Plusieurs notes jouées en même temps. Do-Mi-Sol forme l\'accord de Do.', 'accords'],
    ['Gamme', ['gamme', 'gammes'], 'Une suite de huit notes qui montent ou descendent d\'un Do au Do suivant (ou d\'un Sol au Sol suivant…).', 'gamme-sol'],
    ['Passage du pouce', ['passage du pouce', 'pouce passe'], 'Geste où le pouce passe sous la main pour continuer une gamme sans s\'arrêter.', 'gamme-sol'],
    ['Mélodie', ['mélodie', 'mélodies'], 'L\'air qu\'on chante : la suite de notes principale, souvent à la main droite.', 'deux-mains'],
    ['Accompagnement', ['accompagnement'], 'Ce qui soutient la mélodie, souvent à la main gauche : des notes graves ou des accords.', 'main-gauche'],
    ['Pulsation', ['pulsation'], 'Le battement régulier qui sert de base au morceau, comme un cœur qui bat. On la sent en comptant ou en tapant du pied.', 'md-pulsation'],
    ['Temps fort', ['temps fort'], 'Le premier temps de chaque mesure, un peu plus appuyé que les autres.', 'md-trois'],
    ['Accolade', ['accolade'], 'Le grand signe qui relie la portée de la main droite et celle de la main gauche : on les lit ensemble.', 'md-grand'],
    ['Accord brisé', ['accord brisé', 'accords brisés'], 'Les notes d\'un accord jouées l\'une après l\'autre au lieu d\'ensemble.', 'md-accomp'],
    ['Basse d\'Alberti', ['basse d\'alberti'], 'Un accompagnement qui joue l\'accord dans l\'ordre grave, aigu, milieu, aigu (Do, Sol, Mi, Sol).', 'md-accomp'],
    ['Intervalle', ['intervalle', 'intervalles'], 'La distance entre deux notes, comptée en noms de notes en incluant les deux : de Do à Mi, une tierce.', 'md-intervalles'],
    ['Tierce', ['tierce', 'tierces'], 'Un intervalle de trois notes (Do-Mi). Sur la portée : d\'une ligne à la ligne suivante.', 'md-intervalles'],
    ['Quinte', ['quinte', 'quintes'], 'Un intervalle de cinq notes (Do-Sol), au son creux et solide.', 'md-intervalles'],
    ['Valse', ['valse', 'valses'], 'Une danse à trois temps : « poum » sur le 1, « tchik-tchik » sur le 2 et le 3.', 'md-trois'],
    ['Reprise', ['reprise', 'reprises'], 'Signe de barres avec deux points qui demande de rejouer un passage.', 'mesure']
  ];
  const norm = (s) => s.toLowerCase();

  /* ---------- liens dans les leçons ---------- */
  function link(root) {
    if (!root) return;
    const seen = new Set(); let count = 0;
    const words = TERMS.flatMap((t, i) => t[1].map((v) => [v, i])).sort((a, b) => b[0].length - a[0].length);
    root.querySelectorAll('.lesson-p').forEach((p) => {
      const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); const nodes = []; let n;
      while ((n = walker.nextNode())) nodes.push(n);
      for (let k = 0; k < nodes.length && count < 8; k++) {
        const node = nodes[k];
        const txt = node.nodeValue, low = norm(txt);
        for (const [w, i] of words) {
          if (seen.has(i)) continue;
          const re = new RegExp('(^|[^a-zà-ÿ])(' + w.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') + ')(?![a-zà-ÿ])', 'i');
          const m = re.exec(low); if (!m) continue;
          const at = m.index + m[1].length, len = m[2].length;
          const b = document.createElement('button'); b.type = 'button'; b.className = 'gl-term'; b.dataset.t = i; b.textContent = txt.slice(at, at + len);
          b.setAttribute('aria-label', TERMS[i][0] + ' : définition');
          const after = node.splitText(at); after.nodeValue = after.nodeValue.slice(len);
          node.parentNode.insertBefore(b, after);
          seen.add(i); count++;
          nodes.push(node, after); /* le début et la suite du texte sont examinés à leur tour */
          break;
        }
      }
    });
  }
  function pop(i, anchor) {
    const t = TERMS[i]; close();
    const d = document.createElement('div'); d.className = 'gl-pop'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', t[0]);
    d.innerHTML = '<div class="between"><div class="label">' + A.esc(t[0]) + '</div><button class="icon-btn small" id="glx" aria-label="Fermer">×</button></div><div class="gl-def">' + A.esc(t[2]) + '</div>' +
      '<a class="gl-more" href="#lexique">' + T('Tout le lexique', 'Voir le lexique') + '</a>';
    document.body.appendChild(d);
    const r = anchor.getBoundingClientRect(), W = Math.min(320, innerWidth - 24);
    d.style.width = W + 'px'; d.style.left = Math.max(12, Math.min(innerWidth - W - 12, r.left + r.width / 2 - W / 2)) + 'px';
    const below = r.bottom + 8 + d.offsetHeight < innerHeight; d.style.top = (below ? r.bottom + 8 : Math.max(12, r.top - d.offsetHeight - 8)) + 'px';
    d.querySelector('#glx').onclick = close;
    setTimeout(() => document.addEventListener('pointerdown', outside, true), 0);
  }
  const outside = (e) => { if (!e.target.closest('.gl-pop') && !e.target.closest('.gl-term')) close(); };
  function close() { document.querySelectorAll('.gl-pop').forEach((x) => x.remove()); document.removeEventListener('pointerdown', outside, true); }
  document.addEventListener('click', (e) => { const b = e.target.closest('.gl-term'); if (b) { e.preventDefault(); pop(+b.dataset.t, b); } });
  window.addEventListener('hashchange', close);

  /* ---------- écran Lexique ---------- */
  function Screen() {
    const L = window.Learn ? window.Learn.LESSONS : [];
    const sorted = TERMS.map((t, i) => [t, i]).sort((a, b) => a[0][0].localeCompare(b[0][0], 'fr'));
    A.shell('parcours', A.header() +
      '<div class="row"><a href="#parcours" class="icon-btn" aria-label="Retour au parcours">' + A.ICON.back + '</a><div style="min-width:0"><div class="eyebrow">' + T('Les mots de la musique', 'Solfège') + '</div><div class="h2">Lexique</div></div></div>' +
      '<label class="gl-search"><span class="sr-only">Chercher un mot</span><input id="glq" type="search" placeholder="' + T('Cherche un mot…', 'Chercher un terme…') + '" autocomplete="off"></label>' +
      '<div class="gl-list">' + sorted.map(([t]) => { const les = L.find((l) => l.id === t[3]);
        return '<div class="card gl-item" data-s="' + A.esc(norm(t[0] + ' ' + t[1].join(' ') + ' ' + t[2])) + '"><div class="label">' + A.esc(t[0]) + '</div><div class="help">' + A.esc(t[2]) + '</div>' +
          (les ? '<a class="gl-more" href="#cours-' + les.id + '">' + T('La leçon : ', 'Leçon : ') + A.esc(les.title) + '</a>' : '') + '</div>'; }).join('') + '</div>' +
      '<div class="help" id="glnone" hidden>' + T('Aucun mot trouvé.', 'Aucun terme trouvé.') + '</div>');
    const q = document.getElementById('glq');
    q.oninput = () => { const v = norm(q.value.trim()); let n = 0; document.querySelectorAll('.gl-item').forEach((x) => { x.hidden = !!v && !x.dataset.s.includes(v); if (!x.hidden) n++; }); document.getElementById('glnone').hidden = n > 0; };
  }
  A.screens.lexique = Screen;

  /* ---------- révision espacée des questions de quiz ratées ---------- */
  const GAPS = [1, 3, 7, 14], DAY = 864e5;
  const box = (p) => (p.qrev = p.qrev || {});
  const startOfDay = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
  function miss(p, key) { box(p)[key] = { b: 0, due: startOfDay(Date.now()) + DAY }; A.save(); }
  function hit(p, key) {
    const q = box(p)[key]; if (!q) return;
    q.b++; if (q.b >= GAPS.length) delete box(p)[key]; else q.due = startOfDay(Date.now()) + GAPS[q.b] * DAY;
    A.save();
  }
  function due(p) { p = p || A.prof(); const now = Date.now(); return Object.keys(box(p)).filter((k) => box(p)[k].due <= now && question(k)); }
  function question(key) {
    const [lid, i] = key.split(':'), L = window.Learn && window.Learn.LESSONS.find((l) => l.id === lid);
    return L && L.quiz[+i] ? Object.assign({}, L.quiz[+i], { key, from: L.title }) : null;
  }

  window.Lexique = { TERMS, link, pop, close, miss, hit, due, question, GAPS };
})();
