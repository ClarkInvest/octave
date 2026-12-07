/* Capture de l'écran sans bibliothèque : la page est clonée avec ses styles dans un SVG (foreignObject),
   dessinée sur un canvas, puis gardée en JPEG. Les polices venues d'ailleurs ne suivent pas (police par défaut).
   En cas d'échec : null, et la feuille propose de joindre une capture d'Android. */

/** Le clone de la page à dessiner : sans scripts ni éléments data-nocapture, champs remplis, canvas changés en images. */
export function cloneForCapture(doc = document) {
  const clone = doc.documentElement.cloneNode(true);
  const srcC = [...doc.querySelectorAll('canvas')], dstC = [...clone.querySelectorAll('canvas')];
  dstC.forEach((c, i) => {
    const src = srcC[i];
    try {
      const img = doc.createElement('img');
      const box = src.getBoundingClientRect();
      img.src = src.toDataURL();
      img.className = c.className;
      img.style.cssText = c.style.cssText + ';width:' + box.width + 'px;height:' + box.height + 'px';
      c.replaceWith(img);
    } catch (e) { c.remove(); }
  });
  const srcF = [...doc.querySelectorAll('textarea, input')], dstF = [...clone.querySelectorAll('textarea, input')];
  dstF.forEach((f, i) => {
    if (f.tagName === 'TEXTAREA') f.textContent = srcF[i].value;
    else if (f.type === 'checkbox' || f.type === 'radio') { if (srcF[i].checked) f.setAttribute('checked', ''); } else f.setAttribute('value', srcF[i].value);
  });
  clone.querySelectorAll('script, link, noscript, [data-nocapture], [hidden]').forEach((e) => e.remove());
  return clone;
}

/* les styles de la page (les feuilles d'un autre site, comme les polices, ne sont pas lisibles : on les saute) */
function cssText(doc) {
  return [...doc.styleSheets].map((s) => { try { return [...s.cssRules].map((r) => r.cssText).join('\n'); } catch (e) { return ''; } }).join('\n');
}

/** @returns {Promise<string|null>} une image JPEG (data URL) de ce qu'on voit à l'écran */
export async function snapshot({ doc = document, win = window, quality = 0.62, maxW = 720 } = {}) {
  try {
    const w = win.innerWidth, h = win.innerHeight;
    const clone = cloneForCapture(doc);
    const style = doc.createElement('style');
    style.textContent = cssText(doc);
    (clone.querySelector('head') || clone).appendChild(style);
    clone.style.width = w + 'px';
    const body = clone.querySelector('body');
    if (body && win.scrollY) body.style.transform = 'translateY(' + -win.scrollY + 'px)';
    const xml = new XMLSerializer().serializeToString(clone);
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '"><foreignObject x="0" y="0" width="100%" height="100%">' + xml + '</foreignObject></svg>';
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    await img.decode();
    const k = Math.min(win.devicePixelRatio || 1, 2, maxW / w);
    const c = doc.createElement('canvas');
    c.width = Math.round(w * k); c.height = Math.round(h * k);
    const g = c.getContext('2d');
    g.fillStyle = win.getComputedStyle(doc.body).backgroundColor || '#1C1830';
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', quality);
  } catch (e) {
    return null;
  }
}
