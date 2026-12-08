/* Les signalements : ce qu'on joint, le rangement à part (clé octave2.debug) et l'envoi en deux fichiers.
   Le JSON ne contient jamais le prénom ; l'image est un JPEG à côté, du même nom. */

export const REP_KEY = 'octave2.debug';
export const REP_MAX = 6;

const two = (n) => String(n).padStart(2, '0');
/** 2026-12-07-15h30-09 : sert d'id et de nom de fichier */
export const stamp = (d) => d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + '-' + two(d.getHours()) + 'h' + two(d.getMinutes()) + '-' + two(d.getSeconds());
export const baseName = (r) => 'signalement-' + r.id;

function progressOf(p) {
  if (!p) return null;
  const songs = {};
  Object.entries(p.songs || {}).forEach(([id, s]) => { songs[id] = { stage: s.stage, stars: s.stars, part: s.part, best: s.best }; });
  return { lessons: p.lessons || {}, songs, coins: p.coins || 0 };
}

export function buildReport({ text, image = null, route, version, store, input, journal, nav = navigator, win = window, now = new Date() }) {
  const p = store?.current?.() || null;
  let midi = null;
  try { midi = input ? { source: input.source?.(), ...(input.diag?.() || {}) } : null; } catch (e) { midi = { error: String(e) }; }
  return {
    v: 1, id: stamp(now), at: now.toISOString(), text: String(text || '').trim(), route: route || '', version: version || '', kind: p?.kind || null,
    device: { ua: nav.userAgent || '', w: win.innerWidth, h: win.innerHeight, dpr: win.devicePixelRatio,
      standalone: !!win.matchMedia?.('(display-mode: standalone)').matches, online: nav.onLine !== false },
    midi, actions: journal?.actions() || [], errors: journal?.errors() || [], progress: progressOf(p), image
  };
}

function dataUrlBlob(url) {
  const [head, b64] = url.split(',');
  const bin = atob(b64), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: (head.match(/data:([^;]+)/) || [])[1] || 'image/jpeg' });
}

/** Les fichiers à envoyer : le texte JSON (qui nomme l'image) et le JPEG s'il y en a un.
    Le JSON part en « .txt » (text/plain) : le partage de Chrome sur Android refuse application/json (2.17). */
export function reportFiles(r) {
  const base = baseName(r);
  const json = { ...r, image: r.image ? base + '.jpg' : null };
  const files = [{ name: base + '.txt', type: 'text/plain', blob: new Blob([JSON.stringify(json, null, 2)], { type: 'text/plain' }) }];
  if (r.image) files.push({ name: base + '.jpg', type: 'image/jpeg', blob: dataUrlBlob(r.image) });
  return files;
}

export function createReports(storage = localStorage, { nav = navigator, doc = document } = {}) {
  function read() {
    try {
      const d = JSON.parse(storage.getItem(REP_KEY) || 'null');
      return d && d.v === 1 && Array.isArray(d.list) ? d.list : [];
    } catch (e) { return []; }
  }
  let list = read();
  /* si la place manque : on retire les images des plus anciens, puis les plus anciens */
  function write() {
    for (;;) {
      try { storage.setItem(REP_KEY, JSON.stringify({ v: 1, list })); return true; } catch (e) {
        const old = [...list].reverse().find((r) => r.image);
        if (old) old.image = null;
        else if (list.length > 1) list.pop();
        else return false;
      }
    }
  }
  const reps = {
    all: () => list.map((r) => ({ ...r })),
    get: (id) => list.find((r) => r.id === id) || null,
    add(r) { list = [r, ...list.filter((x) => x.id !== r.id)].slice(0, REP_MAX); return write(); },
    remove(id) { list = list.filter((r) => r.id !== id); write(); },
    /** partage d'Android (fichiers), sinon téléchargement. @returns {Promise<'share'|'download'|null>} */
    async share(id) {
      const r = reps.get(id); if (!r) return null;
      const files = reportFiles(r).map((f) => new File([f.blob], f.name, { type: f.type }));
      if (nav.canShare?.({ files })) {
        await nav.share({ files, title: 'Signalement Octave', text: r.text.slice(0, 200) });
        return 'share';
      }
      files.forEach((f) => {
        const a = doc.createElement('a');
        a.href = URL.createObjectURL(f); a.download = f.name;
        doc.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      });
      return 'download';
    }
  };
  return reps;
}
