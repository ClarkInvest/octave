/* Mains animées : deux mains illustrées, vues de dessus, posées sur le clavier de l'écran de jeu.
   Chaque doigt se place sur sa touche, s'enfonce quand il joue, et la main glisse quand elle change de position.
   Tout est dessiné en SVG (dégradés de peau, ongles, plis des phalanges, ombre portée), sans image. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  /* teintes de peau : clair, doré, mat, foncé */
  const SKINS = {
    clair: { hi: '#FBE1CC', mid: '#F2C3A0', lo: '#D9997A', line: '#B5715A', nail: '#FCE9E1', crease: '#C98466' },
    dore: { hi: '#F6D2AE', mid: '#E2AC7E', lo: '#BF8256', line: '#94603E', nail: '#F8E2D2', crease: '#B07650' },
    mat: { hi: '#DDAE85', mid: '#C08558', lo: '#93603A', line: '#6E4527', nail: '#EED2BE', crease: '#8A5A36' },
    fonce: { hi: '#A9764F', mid: '#83552F', lo: '#5E3A1E', line: '#3F2612', nail: '#D9B9A2', crease: '#55341B' }
  };
  const HAND = { d: '#FF9F45', g: '#3FC7E6' };
  /* proportions : largeur des doigts (× w) et longueur (× L) ; doigt 1 = pouce */
  const FW = { 1: 1.18, 2: 1, 3: 1.03, 4: 0.97, 5: 0.86 };
  const FL = { 1: 0.62, 2: 0.9, 3: 1, 4: 0.93, 5: 0.74 };
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  let uid = 0;

  /* un doigt : forme effilée de la jointure (bx,by) au bout (tx,ty), largeur wb à la base, wt au bout */
  function fingerPath(bx, by, tx, ty, wb, wt) {
    const dx = tx - bx, dy = ty - by, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
    const r = wt / 2, cx = tx - ux * r, cy = ty - uy * r; /* centre de l'arrondi du bout */
    const mid = 0.55, mx = bx + dx * mid, my = by + dy * mid, wm = (wb + wt) / 2 * 1.04; /* léger renflement de la phalange */
    const p = (x, y) => x.toFixed(1) + ' ' + y.toFixed(1);
    return 'M' + p(bx + nx * wb / 2, by + ny * wb / 2) +
      'Q' + p(mx + nx * wm / 2, my + ny * wm / 2) + ' ' + p(cx + nx * r, cy + ny * r) +
      'A' + r.toFixed(1) + ' ' + r.toFixed(1) + ' 0 0 0 ' + p(cx - nx * r, cy - ny * r) +
      'Q' + p(mx - nx * wm / 2, my - ny * wm / 2) + ' ' + p(bx - nx * wb / 2, by - ny * wb / 2) + 'Z';
  }

  function create(host, opt) {
    const id = 'hd' + (++uid);
    const svg = el('svg', { class: 'hands-svg', 'aria-hidden': 'true' });
    host.appendChild(svg);
    const defs = el('defs', {}, svg);
    const hands = {};
    ['g', 'd'].forEach((h) => {
      const root = el('g', { class: 'hand hand-' + h }, svg);
      const shadow = el('g', { class: 'hand-shadow' }, root);
      const body = el('g', { class: 'hand-body' }, root);
      const H = { h, root, shadow, body, x: null, fingers: {} };
      /* dégradé de la paume (vertical, qui s'efface vers le poignet) */
      const rg = el('radialGradient', { id: id + h + 'glow' }, defs);
      el('stop', { offset: 0, 'stop-color': HAND[h], 'stop-opacity': 0.95 }, rg); el('stop', { offset: 0.55, 'stop-color': HAND[h], 'stop-opacity': 0.45 }, rg); el('stop', { offset: 1, 'stop-color': HAND[h], 'stop-opacity': 0 }, rg);
      const pg = el('linearGradient', { id: id + h + 'palm', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
      H.palmStops = [el('stop', { offset: 0 }, pg), el('stop', { offset: 0.55 }, pg), el('stop', { offset: 1 }, pg)];
      const order = h === 'd' ? [5, 4, 3, 2, 1] : [1, 2, 3, 4, 5];
      order.forEach((k) => {
        const g = el('linearGradient', { id: id + h + 'f' + k, gradientUnits: 'userSpaceOnUse' }, defs);
        const stops = [el('stop', { offset: 0 }, g), el('stop', { offset: 0.35 }, g), el('stop', { offset: 0.6 }, g), el('stop', { offset: 1 }, g)];
        const sh = el('path', { class: 'f-shadow' }, shadow);
        const glow = el('ellipse', { class: 'f-glow', fill: 'url(#' + id + h + 'glow)' }, body);
        const f = el('path', { class: 'f-body', fill: 'url(#' + id + h + 'f' + k + ')' }, body);
        const shine = el('path', { class: 'f-shine' }, body);
        const c1 = el('path', { class: 'f-crease' }, body), c2 = el('path', { class: 'f-crease' }, body);
        const nail = el('path', { class: 'f-nail' }, body), nshine = el('path', { class: 'f-nshine' }, body);
        const badge = el('g', { class: 'f-badge' }, body);
        const bc = el('circle', {}, badge), bt = el('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central' }, badge); bt.textContent = String(k);
        H.fingers[k] = { g, stops, sh, glow, f, shine, c1, c2, nail, nshine, badge, bc, bt, tx: null, ty: null, press: 0 };
      });
      H.palmShadow = el('path', { class: 'p-shadow' }, shadow);
      H.palm = el('path', { class: 'p-body', fill: 'url(#' + id + h + 'palm)' }, body);
      H.knuck = el('path', { class: 'p-knuckles' }, body);
      H.thenar = el('path', { class: 'p-thenar' }, body);
      /* manche de pull, à la couleur de la main */
      const cg = el('linearGradient', { id: id + h + 'cuff', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
      el('stop', { offset: 0, 'stop-color': h === 'd' ? '#FFB060' : '#5CD3EE' }, cg); el('stop', { offset: 1, 'stop-color': h === 'd' ? '#D9661F' : '#1F7FB8' }, cg);
      H.cuff = el('path', { class: 'p-cuff', fill: 'url(#' + id + h + 'cuff)' }, body);
      H.ribs = el('path', { class: 'p-ribs' }, body);
      /* les pastilles passent devant la paume */
      [1, 2, 3, 4, 5].forEach((k) => body.appendChild(H.fingers[k].badge));
      hands[h] = H;
    });
    let skin = SKINS[opt && opt.skin] || SKINS.clair;
    function setSkin(name) {
      skin = SKINS[name] || SKINS.clair;
      ['g', 'd'].forEach((h) => {
        const H = hands[h];
        H.palmStops[0].setAttribute('stop-color', skin.mid); H.palmStops[1].setAttribute('stop-color', skin.mid); H.palmStops[2].setAttribute('stop-color', skin.lo);
        H.palmStops[0].setAttribute('stop-color', skin.hi); H.palmStops[1].setAttribute('offset', 0.62);
        H.palmStops[0].setAttribute('stop-opacity', 1); H.palmStops[1].setAttribute('stop-opacity', 1); H.palmStops[2].setAttribute('stop-opacity', 0);
        for (const k in H.fingers) {
          const F = H.fingers[k], s = F.stops;
          s[0].setAttribute('stop-color', skin.lo); s[1].setAttribute('stop-color', skin.hi); s[2].setAttribute('stop-color', skin.mid); s[3].setAttribute('stop-color', skin.lo);
          F.f.setAttribute('stroke', skin.line); F.nail.setAttribute('fill', skin.nail); F.nail.setAttribute('stroke', skin.crease);
          F.c1.setAttribute('stroke', skin.crease); F.c2.setAttribute('stroke', skin.crease);
        }
        H.palm.setAttribute('stroke', skin.line); H.knuck.setAttribute('fill', skin.hi); H.thenar.setAttribute('stroke', skin.crease);
      });
    }
    setSkin(opt && opt.skin);

    /* st : { W, H (hauteur du clavier), kw (largeur d'une touche blanche),
              hands: { d: { visible, keys: [x des doigts 1..5], black: [bool], press: [0..1], next: k|0 }, g: … } } */
    function draw(st) {
      svg.setAttribute('viewBox', '0 0 ' + st.W + ' ' + st.SH);
      svg.setAttribute('width', st.W); svg.setAttribute('height', st.SH);
      const w = Math.min(st.kw * 0.68, st.H * 0.22), L = st.H * 0.56;
      ['g', 'd'].forEach((h) => {
        const H = hands[h], S = st.hands[h];
        H.root.style.display = S && S.visible ? '' : 'none';
        if (!S || !S.visible) return;
        const dir = h === 'd' ? 1 : -1; /* main droite : pouce à gauche */
        /* jointures : la main est centrée sous ses doigts 2 à 5, l'écart des jointures suit un peu celui des touches */
        const xs = S.keys, cx = (xs[2] + xs[3] + xs[1] + xs[4]) / 4;
        const ks = Math.min(st.kw * 0.92, w * 1.18);
        const kyBase = st.H * 0.74 + L * 0.96;
        const knuck = {};
        [2, 3, 4, 5].forEach((k) => {
          const off = (k - 3.5) * ks * dir * -1 * -1; /* 2 vers le pouce, 5 vers l'extérieur */
          const kx = cx + (k - 3.5) * ks * dir;
          const ky = kyBase + ({ 2: 0, 3: -0.07, 4: -0.02, 5: 0.16 })[k] * L;
          knuck[k] = { x: kx, y: ky }; void off;
        });
        const thumbBase = { x: knuck[2].x - dir * ks * 0.12, y: kyBase + L * 0.46 };
        knuck[1] = thumbBase;
        /* doigts */
        let minTipY = 1e9;
        [1, 2, 3, 4, 5].forEach((k) => {
          const F = H.fingers[k], blk = S.black[k - 1], press = S.press[k - 1] || 0;
          const tx = xs[k - 1], tyRest = blk ? st.H * 0.44 : st.H * 0.74;
          let ty = tyRest + press * st.H * 0.035;
          if (k === 1) ty += st.H * 0.03;
          const b = knuck[k], fw = w * (k === 1 ? 1.22 : FW[k]), wt = w * (k === 1 ? 1.02 : FW[k] * 0.86);
          const len = Math.hypot(tx - b.x, ty - b.y);
          /* un doigt enfoncé paraît un peu plus court (il plonge vers la touche) */
          const sq = 1 - press * 0.07, tX = b.x + (tx - b.x) * sq, tY = b.y + (ty - b.y) * sq;
          minTipY = Math.min(minTipY, tY);
          F.f.setAttribute('d', fingerPath(b.x, b.y, tX, tY, fw, wt));
          F.sh.setAttribute('d', fingerPath(b.x + 4, b.y + 7, tX + 3, tY + 7 - press * 4, fw, wt));
          /* éclairage cylindrique : dégradé perpendiculaire au doigt */
          const ux = (tX - b.x) / (len || 1), uy = (tY - b.y) / (len || 1), nx = -uy, ny = ux;
          const mx = (b.x + tX) / 2, my = (b.y + tY) / 2;
          F.g.setAttribute('x1', (mx - nx * fw / 2).toFixed(1)); F.g.setAttribute('y1', (my - ny * fw / 2).toFixed(1));
          F.g.setAttribute('x2', (mx + nx * fw / 2).toFixed(1)); F.g.setAttribute('y2', (my + ny * fw / 2).toFixed(1));
          /* reflet le long du doigt */
          const sx = -nx * fw * 0.18 * dir, sy = -ny * fw * 0.18 * dir;
          F.shine.setAttribute('d', 'M' + (b.x + (tX - b.x) * 0.25 + sx).toFixed(1) + ' ' + (b.y + (tY - b.y) * 0.25 + sy).toFixed(1) + 'L' + (b.x + (tX - b.x) * 0.82 + sx).toFixed(1) + ' ' + (b.y + (tY - b.y) * 0.82 + sy).toFixed(1));
          F.shine.setAttribute('stroke-width', (fw * 0.2).toFixed(1));
          /* plis des phalanges */
          const crease = (t, wd) => { const px = b.x + (tX - b.x) * t, py = b.y + (tY - b.y) * t, hw = wd * 0.3; return 'M' + (px - nx * hw).toFixed(1) + ' ' + (py - ny * hw).toFixed(1) + 'Q' + (px + ux * 2).toFixed(1) + ' ' + (py + uy * 2).toFixed(1) + ' ' + (px + nx * hw).toFixed(1) + ' ' + (py + ny * hw).toFixed(1); };
          F.c1.setAttribute('d', crease(k === 1 ? 0.5 : 0.47, fw)); F.c2.setAttribute('d', k === 1 ? '' : crease(0.72, fw * 0.95));
          /* ongle : arrondi près du bout */
          const nl = Math.min(len * 0.22, wt * 1.05), nw = wt * 0.62;
          const n0x = tX - ux * (wt * 0.18), n0y = tY - uy * (wt * 0.18), n1x = n0x - ux * nl, n1y = n0y - uy * nl;
          F.nail.setAttribute('d', 'M' + (n1x - nx * nw / 2).toFixed(1) + ' ' + (n1y - ny * nw / 2).toFixed(1) +
            'L' + (n0x - nx * nw / 2 - ux * nw * 0.2).toFixed(1) + ' ' + (n0y - ny * nw / 2 - uy * nw * 0.2).toFixed(1) +
            'Q' + (n0x + ux * nw * 0.35).toFixed(1) + ' ' + (n0y + uy * nw * 0.35).toFixed(1) + ' ' + (n0x + nx * nw / 2 - ux * nw * 0.2).toFixed(1) + ' ' + (n0y + ny * nw / 2 - uy * nw * 0.2).toFixed(1) +
            'L' + (n1x + nx * nw / 2).toFixed(1) + ' ' + (n1y + ny * nw / 2).toFixed(1) + 'Q' + (n1x - ux * nw * 0.25).toFixed(1) + ' ' + (n1y - uy * nw * 0.25).toFixed(1) + ' ' + (n1x - nx * nw / 2).toFixed(1) + ' ' + (n1y - ny * nw / 2).toFixed(1) + 'Z');
          F.nshine.setAttribute('d', 'M' + (n0x - ux * nl * 0.3 - nx * nw * 0.18).toFixed(1) + ' ' + (n0y - uy * nl * 0.3 - ny * nw * 0.18).toFixed(1) + 'L' + (n0x - ux * nl * 0.75 - nx * nw * 0.18).toFixed(1) + ' ' + (n0y - uy * nl * 0.75 - ny * nw * 0.18).toFixed(1));
          F.nshine.setAttribute('stroke-width', (nw * 0.16).toFixed(1));
          /* lueur de la couleur de la main sous le doigt qui joue */
          F.glow.setAttribute('cx', tX.toFixed(1)); F.glow.setAttribute('cy', (tY + wt * 0.1).toFixed(1));
          F.glow.setAttribute('rx', (wt * 1.25).toFixed(1)); F.glow.setAttribute('ry', (wt * 1.05).toFixed(1));
          F.glow.style.opacity = press.toFixed(2);
          /* pastille du doigt qui joue ensuite */
          const isNext = S.next === k;
          F.badge.style.display = isNext || press > 0.5 ? '' : 'none';
          const br = Math.max(7, Math.min(11, wt * 0.42));
          F.bc.setAttribute('cx', tX.toFixed(1)); F.bc.setAttribute('cy', (tY - br - 6).toFixed(1)); F.bc.setAttribute('r', br.toFixed(1));
          F.bc.setAttribute('fill', HAND[h]); F.bt.setAttribute('x', tX.toFixed(1)); F.bt.setAttribute('y', (tY - br - 6).toFixed(1)); F.bt.setAttribute('font-size', (br * 1.25).toFixed(1));
        });
        /* paume : le bord des jointures (avec leurs bosses), le côté du petit doigt, le poignet qui s'efface, le côté du pouce */
        const P = (x, y) => x.toFixed(1) + ' ' + y.toFixed(1);
        const k2 = knuck[2], k5 = knuck[5];
        const wristY = st.SH + 8, wristIn = cx - dir * ks * 1.7, wristOut = cx + dir * ks * 1.55;
        const outer = k5.x + dir * w * FW[5] * 0.62, inner = k2.x - dir * w * 0.62;
        let d = 'M' + P(outer, k5.y + w * 0.15);
        /* bord supérieur : on passe juste sous chaque jointure */
        [5, 4, 3, 2].forEach((k, i, arr) => {
          const q = knuck[k], nxt = arr[i + 1] ? knuck[arr[i + 1]] : null;
          d += 'Q' + P(q.x, q.y - w * 0.32) + ' ' + P(nxt ? (q.x + nxt.x) / 2 : inner, nxt ? (q.y + nxt.y) / 2 - w * 0.05 : k2.y + w * 0.2);
        });
        /* côté du pouce : l'éminence thénar, bombée, recouvre la base du pouce, puis descend vers le poignet */
        d += 'C' + P(inner - dir * w * 0.95, k2.y + L * 0.5) + ' ' + P(wristIn - dir * w * 0.75, wristY - L * 0.55) + ' ' + P(wristIn, wristY);
        d += 'L' + P(wristOut, wristY);
        d += 'C' + P(wristOut + dir * w * 0.1, wristY - L * 0.4) + ' ' + P(outer + dir * w * 0.35, k5.y + L * 0.45) + ' ' + P(outer, k5.y + w * 0.15) + 'Z';
        H.palm.setAttribute('d', d);
        H.palmShadow.setAttribute('d', d); H.palmShadow.setAttribute('transform', 'translate(5 10)');
        /* manche : bord arrondi, côtes du tricot */
        const cTop = st.SH - st.H * 0.2, cl = Math.min(wristIn, wristOut) - w * 0.35, cr = Math.max(wristIn, wristOut) + w * 0.35;
        H.cuff.setAttribute('d', 'M' + P(cl, st.SH + 2) + 'L' + P(cl + w * 0.1, cTop + w * 0.3) + 'Q' + P((cl + cr) / 2, cTop - w * 0.35) + ' ' + P(cr - w * 0.1, cTop + w * 0.3) + 'L' + P(cr, st.SH + 2) + 'Z');
        /* bord roulé de la manche */
        H.ribs.setAttribute('d', 'M' + P(cl + w * 0.12, cTop + w * 0.42) + 'Q' + P((cl + cr) / 2, cTop - w * 0.22) + ' ' + P(cr - w * 0.12, cTop + w * 0.42));
        /* reflets doux sur les jointures */
        H.knuck.setAttribute('d', [2, 3, 4, 5].map((k) => { const q = knuck[k], rx = w * FW[k] * 0.32, ry = w * 0.16, y = q.y + w * 0.1; return 'M' + P(q.x - rx, y) + 'A' + rx.toFixed(1) + ' ' + ry.toFixed(1) + ' 0 1 0 ' + P(q.x + rx, y) + 'A' + rx.toFixed(1) + ' ' + ry.toFixed(1) + ' 0 1 0 ' + P(q.x - rx, y) + 'Z'; }).join(''));
        /* pli de la paume, le long de l'éminence du pouce */
        H.thenar.setAttribute('d', 'M' + P(inner + dir * w * 0.25, k2.y + L * 0.3) + 'Q' + P(thumbBase.x + dir * w * 1.1, thumbBase.y + L * 0.1) + ' ' + P(thumbBase.x + dir * w * 0.9, wristY - L * 0.2));
      });
    }
    return { draw, setSkin, svg, SKINS };
  }

  window.Hands = { create, SKINS: Object.keys(SKINS) };
})();
