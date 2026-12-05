/* Les personnages de l'univers enfant, dessinés en SVG (animations dans kid.css).
   Boule : boule jaune sans bras, le guide. Kaze : le chat sabreur, rival puis ami.
   Dessins à plat, sans dégradé (donc sans id) : on peut en afficher plusieurs à la fois. */

export const KAZE = 'Kaze';

const INK = '#231B3D';
const RIM = '#C9C2F2'; /* contour clair de Kaze, lisible sur fond sombre */
const pick = (mood, list) => (list.includes(mood) ? mood : list[0]);

/* ——— Boule ——— */
const BOULE_FACE = {
  calme: '<g class="yeux"><ellipse cx="80" cy="106" rx="9" ry="13" fill="' + INK + '"/><ellipse cx="120" cy="106" rx="9" ry="13" fill="' + INK + '"/>' +
    '<circle cx="77" cy="100" r="3.5" fill="#fff"/><circle cx="117" cy="100" r="3.5" fill="#fff"/></g>' +
    '<path class="bouche" d="M88 134q12 10 24 0" fill="none" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round"/>',
  contente: '<g class="yeux"><path d="M70 108q10-14 20 0M110 108q10-14 20 0" fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"/></g>' +
    '<g class="bouche"><path d="M82 128h36q-2 20-18 20t-18-20z" fill="#7A1E3A" stroke="' + INK + '" stroke-width="4" stroke-linejoin="round"/>' +
    '<path d="M90 142q10-6 20 0" fill="#FF7A9A"/></g>',
  oups: '<g class="yeux"><path d="M70 92l18 6M130 92l-18 6" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round"/>' +
    '<circle cx="80" cy="108" r="7" fill="' + INK + '"/><circle cx="120" cy="108" r="7" fill="' + INK + '"/></g>' +
    '<path class="bouche" d="M86 138q7-6 14 0t14 0" fill="none" stroke="' + INK + '" stroke-width="4.5" stroke-linecap="round"/>'
};
const SPARKS = '<path class="etincelle" d="M30 60l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#FFE27A"/>' +
  '<path class="etincelle e2" d="M166 48l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#7FE7FF"/>';
const DROP = '<path class="goutte" d="M150 80q-8 11 0 16q8-5 0-16z" fill="#7FD3FF" stroke="' + INK + '" stroke-width="2.5"/>';

/** @param {'calme'|'contente'|'oups'} mood */
export function boule(mood = 'calme') {
  const m = pick(mood, ['calme', 'contente', 'oups']);
  return '<svg class="char boule m-' + m + '" viewBox="0 0 200 200" role="img" aria-label="Boule">' +
    '<ellipse class="ombre" cx="100" cy="188" rx="42" ry="6" fill="#000" opacity=".35"/>' +
    (m === 'contente' ? SPARKS : '') +
    '<g class="corps">' +
      '<circle cx="100" cy="112" r="64" fill="#FFD23F" stroke="' + INK + '" stroke-width="5"/>' +
      '<ellipse cx="76" cy="82" rx="17" ry="10" fill="#FFF1A8" transform="rotate(-25 76 82)"/>' +
      '<ellipse cx="62" cy="130" rx="10" ry="6" fill="#FF8FA3" opacity=".75"/><ellipse cx="138" cy="130" rx="10" ry="6" fill="#FF8FA3" opacity=".75"/>' +
      BOULE_FACE[m] + (m === 'oups' ? DROP : '') +
    '</g></svg>';
}

/* ——— Kaze ——— */
const KAZE_EYES = {
  calme: '<g class="yeux"><path d="M74 94q10-10 20 0q-10 8-20 0z" fill="#FFC23D"/><path d="M106 94q10-10 20 0q-10 8-20 0z" fill="#FFC23D"/>' +
    '<rect x="82.5" y="88" width="3" height="12" rx="1.5" fill="#15151B"/><rect x="114.5" y="88" width="3" height="12" rx="1.5" fill="#15151B"/></g>',
  defi: '<g class="yeux"><path d="M74 95q10-7 20 0q-10 6-20 0z" fill="#FFC23D"/><path d="M106 95q10-7 20 0q-10 6-20 0z" fill="#FFC23D"/>' +
    '<rect x="82.5" y="90" width="3" height="10" rx="1.5" fill="#15151B"/><rect x="114.5" y="90" width="3" height="10" rx="1.5" fill="#15151B"/></g>',
  salut: '<g class="yeux"><path d="M74 94q10 7 20 0M106 94q10 7 20 0" fill="none" stroke="#FFC23D" stroke-width="3.5" stroke-linecap="round"/></g>'
};
const KAZE_BROWS = {
  calme: 'M72 80l20 6M128 80l-20 6', defi: 'M70 76l24 10M130 76l-24 10', salut: 'M72 82l20 3M128 82l-20 3'
};
const KAZE_MOUTH = {
  calme: 'M92 114q4 4 8 0q4 4 8 0', defi: 'M92 115q6 2 16-3', salut: 'M92 113q4 5 8 0q4 5 8 0'
};

function katana(mood) {
  /* au repos à la ceinture ; en défi, levé devant lui */
  const t = mood === 'defi' ? ' transform="rotate(-38 100 176)"' : '';
  return '<g class="katana"' + t + '>' +
    '<path d="M36 156L164 196" stroke="' + RIM + '" stroke-width="12" stroke-linecap="round"/>' +
    '<path d="M36 156L164 196" stroke="#D4283C" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M36 156L62 164" stroke="#15151B" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M42 158l3-3M48 160l3-3M54 162l3-3" stroke="#D4283C" stroke-width="2"/>' +
    '<circle cx="65" cy="165" r="7" fill="#E8B84A" stroke="' + INK + '" stroke-width="2.5"/></g>';
}

function kazeHead(m) {
  return '<g class="tete"' + (m === 'salut' ? ' transform="rotate(14 100 128) translate(0 6)"' : '') + '>' +
    '<path d="M60 74L62 34L92 58z" fill="#2E2E3A" stroke="' + RIM + '" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<path d="M140 74L138 34L130 46L124 42L108 58z" fill="#2E2E3A" stroke="' + RIM + '" stroke-width="3.5" stroke-linejoin="round"/>' +
    '<path d="M68 64L69 46L82 58zM132 64L131 48L120 58z" fill="#A0688C"/>' +
    '<ellipse cx="100" cy="94" rx="46" ry="38" fill="#2E2E3A" stroke="' + RIM + '" stroke-width="3.5"/>' +
    '<path d="M66 76q16-16 34-18" fill="none" stroke="#4A4A5E" stroke-width="5" stroke-linecap="round"/>' +
    '<path class="meche" d="M90 60q2-22 20-30q-6 14 0 20q8-8 16-6q-10 6-12 18q-12-6-24-2z" fill="#F2F0FF" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' +
    '<path d="' + KAZE_BROWS[m] + '" stroke="#8A85A8" stroke-width="4" stroke-linecap="round"/>' +
    KAZE_EYES[m] +
    '<g class="cicatrice" opacity=".85"><path d="M112 76l14 30" stroke="#E7A6B8" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M116 84l5-2M120 93l5-2M123 101l5-2" stroke="#E7A6B8" stroke-width="2" stroke-linecap="round"/></g>' +
    '<path d="M96 106h8l-4 5z" fill="#D58AA8"/>' +
    '<path class="bouche" d="' + KAZE_MOUTH[m] + '" fill="none" stroke="' + RIM + '" stroke-width="2.5" stroke-linecap="round"/>' +
    '<path d="M58 106h22M58 114l22-3M142 106h-22M142 114l-22-3" stroke="' + RIM + '" stroke-width="2" stroke-linecap="round"/></g>';
}

/** @param {'calme'|'defi'|'salut'} mood */
export function kaze(mood = 'calme') {
  const m = pick(mood, ['calme', 'defi', 'salut']);
  return '<svg class="char kaze m-' + m + '" viewBox="0 0 200 220" role="img" aria-label="Kaze, le chat sabreur">' +
    '<ellipse class="ombre" cx="100" cy="208" rx="54" ry="6" fill="#000" opacity=".4"/>' +
    '<g class="queue"><path d="M138 196q44-6 34-52q-4-16-16-8" fill="none" stroke="' + RIM + '" stroke-width="15" stroke-linecap="round"/>' +
      '<path d="M138 196q44-6 34-52q-4-16-16-8" fill="none" stroke="#33333F" stroke-width="9" stroke-linecap="round"/></g>' +
    '<g class="corps">' +
      '<path d="M56 204q2-64 44-74q42 10 44 74z" fill="#3A3E7E" stroke="' + RIM + '" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<path d="M84 134l16 30 16-30" fill="none" stroke="#EDE9FF" stroke-width="4"/>' +
      '<rect x="58" y="172" width="84" height="12" rx="3" fill="#E2554B" stroke="' + RIM + '" stroke-width="2.5"/></g>' +
    katana(m) +
    '<path class="echarpe" d="M76 128q24 10 48 0l2 10q16 4 22 18q-14-4-24-10q-24 8-48-2z" fill="#E2554B" stroke="' + RIM + '" stroke-width="3" stroke-linejoin="round"/>' +
    kazeHead(m) + '</svg>';
}
