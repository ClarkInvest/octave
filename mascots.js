/* Compagnons : chaque fonction renvoie un SVG (viewBox 200x200). mood = 'idle' | 'happy' | 'oops'.
   Style commun : trait d'encre violet nuit, dégradés doux, reflets, ombre au sol ;
   petites animations (clignement, respiration) coupées si l'appareil demande moins de mouvement. */
window.Mascots = (function () {
  const INK = '#231B3D';
  let uid = 0;
  const shadow = (rx) => '<ellipse cx="100" cy="190" rx="' + (rx || 46) + '" ry="6" fill="#000" opacity=".16"/>';
  const lg = (id, a, b, x2, y2) => '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (x2 || 0) + '" y2="' + (y2 === undefined ? 1 : y2) + '"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>';
  const rg = (id, a, b) => '<radialGradient id="' + id + '" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></radialGradient>';
  const open = (cls, label) => '<svg viewBox="0 0 200 200" class="mascot-svg ' + cls + '" role="img" aria-label="' + label + '">';
  /* yeux ronds brillants, communs à plusieurs compagnons */
  function roundEyes(cx1, cx2, cy, r, mood, iris) {
    if (mood === 'happy') return '<g class="m-eyes"><path d="M' + (cx1 - r) + ' ' + (cy + 2) + 'q' + r + ' -' + (r * 1.5) + ' ' + (r * 2) + ' 0M' + (cx2 - r) + ' ' + (cy + 2) + 'q' + r + ' -' + (r * 1.5) + ' ' + (r * 2) + ' 0" fill="none" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round"/></g>';
    const one = (cx) => '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + r + '" ry="' + (r * 1.15) + '" fill="#FFFFFF" stroke="' + INK + '" stroke-width="3"/>' +
      '<circle cx="' + (cx + r * 0.12) + '" cy="' + (cy + r * 0.15) + '" r="' + (r * 0.62) + '" fill="' + (iris || INK) + '"/>' + (iris ? '<circle cx="' + (cx + r * 0.12) + '" cy="' + (cy + r * 0.15) + '" r="' + (r * 0.32) + '" fill="' + INK + '"/>' : '') +
      '<circle cx="' + (cx - r * 0.18) + '" cy="' + (cy - r * 0.22) + '" r="' + (r * 0.24) + '" fill="#FFFFFF"/>';
    const brows = mood === 'oops' ? '<path d="M' + (cx1 - r) + ' ' + (cy - r * 1.7) + 'l' + (r * 1.6) + ' ' + (r * 0.5) + 'M' + (cx2 + r) + ' ' + (cy - r * 1.7) + 'l-' + (r * 1.6) + ' ' + (r * 0.5) + '" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/>' : '';
    return '<g class="m-eyes">' + one(cx1) + one(cx2) + '</g>' + brows;
  }
  const sweat = (x, y) => '<path d="M' + x + ' ' + y + 'q-6 9 0 13q6-4 0-13z" fill="#7FD3FF" stroke="' + INK + '" stroke-width="2"/>';

  /* Volt, le robot DJ */
  function volt(mood) {
    const u = 'v' + (++uid);
    const eyes = mood === 'happy'
      ? '<g class="m-eyes"><path d="M74 86q9-13 18 0M108 86q9-13 18 0" fill="none" stroke="#6FF0FF" stroke-width="5" stroke-linecap="round"/></g>'
      : mood === 'oops'
        ? '<g class="m-eyes"><path d="M74 78l16 6M126 78l-16 6" stroke="#6FF0FF" stroke-width="5" stroke-linecap="round"/></g>'
        : '<g class="m-eyes"><rect x="74" y="72" width="17" height="18" rx="7" fill="#6FF0FF"/><rect x="109" y="72" width="17" height="18" rx="7" fill="#6FF0FF"/><rect x="77" y="74" width="5" height="5" rx="2" fill="#FFFFFF" opacity=".8"/><rect x="112" y="74" width="5" height="5" rx="2" fill="#FFFFFF" opacity=".8"/></g>';
    const mouth = mood === 'happy' ? '<path d="M86 108q14 13 28 0z" fill="#FFFFFF" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>'
      : mood === 'oops' ? '<path d="M88 114q6-5 12 0t12 0" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"/>'
        : '<path d="M88 110q12 9 24 0" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>';
    const armR = mood === 'happy' ? 'M128 146l26-32' : 'M128 148l24 8';
    return open('m-volt m-' + mood, 'Volt, le robot DJ') +
      '<defs>' + lg(u + 'h', '#5468B8', '#27326E') + lg(u + 'c', '#FFD966', '#F29A1F') + '</defs>' + shadow(44) +
      '<g class="m-bob">' +
      '<path d="M72 148l-22 18' + '" stroke="' + INK + '" stroke-width="10" stroke-linecap="round"/><path d="M72 148l-22 18" stroke="#E6E9FA" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="' + armR + '" stroke="' + INK + '" stroke-width="10" stroke-linecap="round"/><path d="' + armR + '" stroke="#E6E9FA" stroke-width="5" stroke-linecap="round"/>' +
      '<rect x="70" y="130" width="60" height="48" rx="15" fill="url(#' + u + 'h)" stroke="' + INK + '" stroke-width="4"/>' +
      '<g class="m-eq"><rect x="82" y="150" width="8" height="18" rx="3" fill="#6FF0FF"/><rect x="96" y="143" width="8" height="25" rx="3" fill="#FFD966"/><rect x="110" y="154" width="8" height="14" rx="3" fill="#FF7AB8"/></g>' +
      '<line x1="100" y1="24" x2="100" y2="42" stroke="' + INK + '" stroke-width="5"/><circle cx="100" cy="17" r="8" fill="url(#' + u + 'c)" stroke="' + INK + '" stroke-width="3"/><circle cx="97" cy="14" r="2.4" fill="#FFF6D6"/>' +
      '<path d="M44 96a56 56 0 0 1 112 0" fill="none" stroke="' + INK + '" stroke-width="11"/><path d="M44 96a56 56 0 0 1 112 0" fill="none" stroke="#7484C9" stroke-width="5"/>' +
      '<rect x="50" y="40" width="100" height="90" rx="32" fill="url(#' + u + 'h)" stroke="' + INK + '" stroke-width="4"/>' +
      '<path d="M66 54q14-10 36-10" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".28"/>' +
      '<rect x="62" y="62" width="76" height="38" rx="19" fill="#0B1029" stroke="' + INK + '" stroke-width="3"/>' + eyes +
      '<ellipse cx="66" cy="112" rx="6" ry="3.5" fill="#FF7AB8" opacity=".55"/><ellipse cx="134" cy="112" rx="6" ry="3.5" fill="#FF7AB8" opacity=".55"/>' + mouth +
      '<rect x="28" y="76" width="26" height="48" rx="12" fill="url(#' + u + 'c)" stroke="' + INK + '" stroke-width="4"/><rect x="146" y="76" width="26" height="48" rx="12" fill="url(#' + u + 'c)" stroke="' + INK + '" stroke-width="4"/>' +
      '<rect x="34" y="84" width="5" height="18" rx="2.5" fill="#FFF6D6" opacity=".7"/>' +
      (mood === 'oops' ? sweat(150, 50) : '') +
      '</g></svg>';
  }

  /* Croche, la note à casquette */
  function croche(mood) {
    const u = 'c' + (++uid);
    const mouth = mood === 'happy' ? '<path d="M78 150q12 12 26-2z" fill="' + INK + '"/><path d="M84 154q6 3 12 0" stroke="#FF6F91" stroke-width="3" stroke-linecap="round"/>'
      : mood === 'oops' ? '<path d="M82 157q9-6 18 0" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>'
        : '<path d="M80 152q11 8 22-3" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>';
    const eyes = mood === 'happy'
      ? '<g class="m-eyes"><path d="M68 138q6-8 12 0M92 132q6-8 12 0" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/></g>'
      : '<g class="m-eyes"><ellipse cx="74" cy="137" rx="7" ry="9" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.5"/><ellipse cx="98" cy="131" rx="7" ry="9" fill="#FFFFFF" stroke="' + INK + '" stroke-width="2.5"/>' +
        '<circle cx="75.5" cy="139" r="4.2" fill="' + INK + '"/><circle cx="99.5" cy="133" r="4.2" fill="' + INK + '"/><circle cx="74" cy="136" r="1.6" fill="#fff"/><circle cx="98" cy="130" r="1.6" fill="#fff"/></g>' +
        (mood === 'oops' ? '<path d="M64 124l14 4M108 118l-12 6" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' : '');
    return open('m-croche m-' + mood, 'Croche, la note à casquette') +
      '<defs>' + lg(u + 'g', '#FFDE73', '#F29A1F') + lg(u + 's', '#FFFFFF', '#DAD3FF') + lg(u + 'b', '#4D8BFF', '#1F4FC9') + '</defs>' + shadow(40) +
      '<g class="m-bob">' +
      '<path d="M72 166v16h-12M100 162v20h12" fill="none" stroke="' + INK + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M72 166v16h-12M100 162v20h12" fill="none" stroke="#E6E2FF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<rect x="42" y="176" width="26" height="12" rx="6" fill="url(#' + u + 'b)" stroke="' + INK + '" stroke-width="3"/><rect x="104" y="176" width="26" height="12" rx="6" fill="url(#' + u + 'b)" stroke="' + INK + '" stroke-width="3"/>' +
      '<path d="M118 136V36h12v100z" fill="url(#' + u + 's)" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M130 36q46 18 34 74-10-28-34-32z" fill="url(#' + u + 's)" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<ellipse cx="86" cy="138" rx="44" ry="32" transform="rotate(-20 86 138)" fill="url(#' + u + 'g)" stroke="' + INK + '" stroke-width="4"/>' +
      '<ellipse cx="66" cy="128" rx="12" ry="6" transform="rotate(-30 66 128)" fill="#FFFFFF" opacity=".4"/>' +
      '<path d="M44 130q12-36 60-28l4 11q-38-7-56 22z" fill="url(#' + u + 'b)" stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"/><path d="M100 104l28 4-5 10-21-3z" fill="#1A44AE" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<ellipse cx="62" cy="152" rx="6" ry="3.5" fill="#FF6F91" opacity=".5"/><ellipse cx="110" cy="142" rx="6" ry="3.5" fill="#FF6F91" opacity=".5"/>' +
      eyes + mouth + (mood === 'oops' ? sweat(126, 120) : '') +
      '</g></svg>';
  }

  /* Boule, la petite boule jaune */
  function boule(mood) {
    const u = 'b' + (++uid);
    const mouth = mood === 'happy' ? '<path d="M76 126q24 28 48 0z" fill="' + INK + '"/><path d="M88 138q12 7 24 0" stroke="#FF6F91" stroke-width="5" stroke-linecap="round"/>'
      : mood === 'oops' ? '<path d="M84 138q16-10 32 0" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>' : '<path d="M82 128q18 12 36 0" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/>';
    return open('m-boule m-' + mood, 'Boule') +
      '<defs>' + rg(u + 'r', '#FFF0A0', '#FFBE1F') + '</defs>' + shadow(50) +
      '<g class="m-bob">' +
      '<ellipse cx="72" cy="180" rx="16" ry="8" fill="#FF8A3D" stroke="' + INK + '" stroke-width="3.5"/><ellipse cx="128" cy="180" rx="16" ry="8" fill="#FF8A3D" stroke="' + INK + '" stroke-width="3.5"/>' +
      (mood === 'happy' ? '<path d="M30 104q-14-20-4-38M170 104q14-20 4-38" fill="none" stroke="' + INK + '" stroke-width="8" stroke-linecap="round"/>' : '<path d="M28 112q-12 10-6 24M172 112q12 10 6 24" fill="none" stroke="' + INK + '" stroke-width="8" stroke-linecap="round"/>') +
      '<circle cx="100" cy="102" r="74" fill="url(#' + u + 'r)" stroke="' + INK + '" stroke-width="4"/>' +
      '<ellipse cx="70" cy="62" rx="20" ry="11" transform="rotate(-30 70 62)" fill="#FFFFFF" opacity=".45"/>' +
      roundEyes(78, 122, 94, 11, mood) +
      '<ellipse cx="62" cy="118" rx="10" ry="6" fill="#FF8A6B" opacity=".45"/><ellipse cx="138" cy="118" rx="10" ry="6" fill="#FF8A6B" opacity=".45"/>' + mouth +
      (mood === 'oops' ? sweat(150, 64) : '') +
      '</g></svg>';
  }

  /* Tempo, le métronome */
  function tempo(mood) {
    const u = 't' + (++uid);
    const angle = mood === 'happy' ? 20 : mood === 'oops' ? -12 : 8;
    const mouth = mood === 'oops' ? 'M93 146q7-5 14 0' : mood === 'happy' ? 'M90 142q10 10 20 0' : 'M92 143q8 6 16 0';
    const eyes = mood === 'happy' ? '<g class="m-eyes"><path d="M84 132q5-7 10 0M106 132q5-7 10 0" fill="none" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/></g>'
      : '<g class="m-eyes"><circle cx="89" cy="131" r="5" fill="' + INK + '"/><circle cx="111" cy="131" r="5" fill="' + INK + '"/><circle cx="87.5" cy="129.5" r="1.6" fill="#fff"/><circle cx="109.5" cy="129.5" r="1.6" fill="#fff"/></g>';
    return open('m-tempo m-' + mood, 'Tempo, le métronome') +
      '<defs>' + lg(u + 'w', '#D9985F', '#8E5530', 1, 1) + lg(u + 'f', '#FFF3E0', '#F1DCC0') + lg(u + 'g', '#FFE08A', '#E6A21C') + '</defs>' + shadow(48) +
      '<path d="M68 178L84 40h32l16 138z" fill="url(#' + u + 'w)" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M84 46l-3 26" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity=".3"/>' +
      '<path d="M82 112L89 52h22l7 60z" fill="url(#' + u + 'f)" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M91 64h18M90 76h20M89 88h22M88 100h24" stroke="#C7A884" stroke-width="2.2" stroke-linecap="round"/>' +
      '<g class="m-swing" style="transform-origin:100px 150px;transform:rotate(' + angle + 'deg)"><path d="M100 150V56" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/><path d="M100 150V56" stroke="#E9E6F2" stroke-width="2.5" stroke-linecap="round"/><rect x="91" y="78" width="18" height="14" rx="4" fill="url(#' + u + 'g)" stroke="' + INK + '" stroke-width="3"/></g>' +
      '<ellipse cx="100" cy="137" rx="24" ry="17" fill="url(#' + u + 'f)" stroke="' + INK + '" stroke-width="3"/>' + eyes +
      '<ellipse cx="82" cy="142" rx="4.5" ry="2.6" fill="#FF8A6B" opacity=".5"/><ellipse cx="118" cy="142" rx="4.5" ry="2.6" fill="#FF8A6B" opacity=".5"/>' +
      '<path d="' + mouth + '" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="58" y="174" width="84" height="12" rx="6" fill="#5B3A22" stroke="' + INK + '" stroke-width="3.5"/>' +
      (mood === 'oops' ? sweat(128, 60) : '') + '</svg>';
  }

  /* Mélo, le chat pianiste (à gagner dans la boutique) */
  function melo(mood) {
    const u = 'm' + (++uid);
    const mouth = mood === 'happy' ? '<path d="M90 118q10 12 20 0z" fill="' + INK + '"/>' : mood === 'oops' ? '<path d="M92 122q8-5 16 0" fill="none" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/>'
      : '<path d="M88 116q6 6 12 0q6 6 12 0" fill="none" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/>';
    return open('m-melo m-' + mood, 'Mélo, le chat pianiste') +
      '<defs>' + lg(u + 'o', '#FFC27A', '#F07F2A') + '</defs>' + shadow(46) +
      '<path class="m-tail" d="M136 168q40-4 34-40q-3-14 8-22" fill="none" stroke="' + INK + '" stroke-width="13" stroke-linecap="round"/><path class="m-tail" d="M136 168q40-4 34-40q-3-14 8-22" fill="none" stroke="url(#' + u + 'o)" stroke-width="7" stroke-linecap="round"/>' +
      '<ellipse cx="184" cy="104" rx="8" ry="6" transform="rotate(-25 184 104)" fill="' + INK + '"/><path d="M190 102V80l8 4" fill="none" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<g class="m-bob">' +
      '<path d="M66 186q-4-44 34-46q38 2 34 46z" fill="url(#' + u + 'o)" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M88 186q-2-26 12-28q14 2 12 28z" fill="#FFF6EA" stroke="' + INK + '" stroke-width="3"/>' +
      '<ellipse cx="80" cy="184" rx="12" ry="7" fill="#FFF6EA" stroke="' + INK + '" stroke-width="3"/><ellipse cx="120" cy="184" rx="12" ry="7" fill="#FFF6EA" stroke="' + INK + '" stroke-width="3"/>' +
      '<path d="M48 70L56 26l30 26zM152 70l-8-44-30 26z" fill="url(#' + u + 'o)" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/><path d="M58 60l4-22 14 13zM142 60l-4-22-14 13z" fill="#FFB0C2"/>' +
      '<ellipse cx="100" cy="102" rx="60" ry="50" fill="url(#' + u + 'o)" stroke="' + INK + '" stroke-width="4"/>' +
      '<path d="M92 56l-2 14M100 54v16M108 56l2 14" stroke="#C9601C" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M42 96l14 4M42 110l14-2M158 96l-14 4M158 110l-14-2" stroke="#C9601C" stroke-width="3.5" stroke-linecap="round"/>' +
      '<ellipse cx="100" cy="118" rx="24" ry="16" fill="#FFF6EA"/>' +
      roundEyes(80, 120, 98, 10, mood, '#4CC38A') +
      '<path d="M95 108h10l-5 6z" fill="#FF7A9C" stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"/>' + mouth +
      '<path d="M70 114l-22 -3M70 120l-22 3M130 114l22-3M130 120l22 3" stroke="' + INK + '" stroke-width="2" stroke-linecap="round" opacity=".7"/>' +
      '<ellipse cx="66" cy="124" rx="8" ry="4.5" fill="#FF8A9A" opacity=".45"/><ellipse cx="134" cy="124" rx="8" ry="4.5" fill="#FF8A9A" opacity=".45"/>' +
      (mood === 'oops' ? sweat(156, 74) : '') +
      '</g></svg>';
  }

  /* Hulotte, la chouette cheffe d'orchestre (à gagner dans la boutique) */
  function hulotte(mood) {
    const u = 'h' + (++uid);
    const baton = mood === 'happy' ? 'M148 120l26-42' : 'M148 128l28-12';
    return open('m-hulotte m-' + mood, 'Hulotte, la chouette cheffe d\'orchestre') +
      '<defs>' + lg(u + 'p', '#9C7BE8', '#5A3FA8') + lg(u + 'v', '#F6EEFF', '#D9C9F7') + '</defs>' + shadow(44) +
      '<g class="m-bob">' +
      '<path d="' + baton + '" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/><path d="' + baton + '" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M78 180l-6 8M86 180v9M114 180v9M122 180l6 8" stroke="#F2A11E" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M100 40q-58 4-58 82q0 60 58 60t58-60q0-78-58-82z" fill="url(#' + u + 'p)" stroke="' + INK + '" stroke-width="4"/>' +
      '<path d="M50 50l18 24M150 50l-18 24" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/><path d="M46 44l24 6-6 22zM154 44l-24 6 6 22z" fill="url(#' + u + 'p)" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M100 112q-36 2-36 34q0 30 36 30t36-30q0-32-36-34z" fill="url(#' + u + 'v)" stroke="' + INK + '" stroke-width="3"/>' +
      '<path d="M86 136q6 6 12 0q6 6 12 0q6 6 12 0M82 152q6 6 12 0q6 6 12 0q6 6 12 0" fill="none" stroke="#B9A4E6" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M46 108q-10 30 8 52l12-30z" fill="#4A3290" stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"/><path d="M154 108q10 24-4 40l-12-24z" fill="#4A3290" stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<circle cx="78" cy="92" r="23" fill="#FFF8E8" stroke="' + INK + '" stroke-width="3.5"/><circle cx="122" cy="92" r="23" fill="#FFF8E8" stroke="' + INK + '" stroke-width="3.5"/>' +
      (mood === 'happy' ? '<g class="m-eyes"><path d="M68 96q10-12 20 0M112 96q10-12 20 0" fill="none" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round"/></g>'
        : '<g class="m-eyes"><circle cx="79" cy="94" r="11" fill="#FFB020"/><circle cx="121" cy="94" r="11" fill="#FFB020"/><circle cx="79" cy="94" r="6" fill="' + INK + '"/><circle cx="121" cy="94" r="6" fill="' + INK + '"/><circle cx="76" cy="90" r="2.4" fill="#fff"/><circle cx="118" cy="90" r="2.4" fill="#fff"/></g>' +
          (mood === 'oops' ? '<path d="M60 66l20 6M140 66l-20 6" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/>' : '')) +
      '<path d="M94 106h12l-6 ' + (mood === 'oops' ? 8 : 11) + 'z" fill="#F2A11E" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M70 58q12-8 26-8" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity=".3"/>' +
      (mood === 'oops' ? sweat(152, 70) : '') +
      '</g></svg>';
  }

  const list = {
    volt: { name: 'Volt', kind: 'Le robot DJ', modes: ['enfant', 'adulte'], draw: volt },
    croche: { name: 'Croche', kind: 'La note à casquette', modes: ['enfant'], draw: croche },
    boule: { name: 'Boule', kind: 'La petite boule jaune', modes: ['enfant'], draw: boule },
    tempo: { name: 'Tempo', kind: 'Le métronome', modes: ['adulte'], draw: tempo },
    melo: { name: 'Mélo', kind: 'Le chat pianiste', modes: ['enfant', 'adulte'], draw: melo, shop: true },
    hulotte: { name: 'Hulotte', kind: 'La chouette cheffe d\'orchestre', modes: ['enfant', 'adulte'], draw: hulotte, shop: true }
  };
  return {
    list,
    svg(id, mood) { return (list[id] || list.volt).draw(mood || 'idle'); },
    /* compagnons proposés : ceux du mode, plus ceux gagnés dans la boutique */
    forMode(mode, p) { return Object.keys(list).filter((k) => list[k].modes.includes(mode) && (!list[k].shop || (p && p.owned && p.owned['comp-' + k]))); }
  };
})();
