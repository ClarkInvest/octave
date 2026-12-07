/* « Signaler un problème » : capture, feuille avec la description, enregistrement, envoi.
   main.js appelle setupReport(ctx) au démarrage ; ensuite reportProblem() marche de partout (Moi, Pause, le petit bouton). */
import { esc } from './dom.js';
import { snapshot } from '../signal/snapshot.js';
import { buildReport } from '../signal/reports.js';

let env = null;
export function setupReport(ctx) { env = ctx; }

/** Une image choisie (capture d'Android) réduite en JPEG, maxW pixels de large au plus. */
export async function shrinkImage(file, maxW = 720) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, maxW / bmp.width);
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
  g.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close?.();
  return c.toDataURL('image/jpeg', 0.7);
}

/** Capture l'écran tel qu'il est, puis ouvre la feuille. @returns {Promise<'saved'|'cancel'>} */
export async function reportProblem({ ctx = env, shot = snapshot } = {}) {
  let image = null;
  try { image = await shot(); } catch (e) { image = null; }
  return openReport({ image, ctx });
}

/** @returns {Promise<'saved'|'cancel'>} quand la feuille se ferme */
export function openReport({ image = null, ctx = env } = {}) {
  document.querySelector('.sheet.report')?.remove();
  return new Promise((resolve) => {
    let shot = image, saved = null;
    const el = document.createElement('div');
    el.className = 'sheet report';
    el.dataset.nocapture = '';
    const shotPart = () => (shot
      ? '<img id="r-shot" class="r-shot" alt="Capture de l’écran" src="' + esc(shot) + '">'
      : '<p class="r-noshot muted">Pas de capture automatique : joins une capture d’écran d’Android.</p>');
    function form() {
      el.innerHTML = '<div role="dialog" aria-modal="true" aria-labelledby="r-t"><h3 class="display" id="r-t">Signaler un problème</h3>' +
        '<div class="r-pic">' + shotPart() + '</div>' +
        '<label class="r-attach">' + (shot ? 'Remplacer par une capture d’écran' : 'Joindre une capture d’écran') +
          '<input type="file" id="r-file" accept="image/*"></label>' +
        '<textarea id="r-text" rows="4" placeholder="Qu’est-ce qui ne va pas ? Qu’attendais-tu ?"></textarea>' +
        '<p class="r-err err" role="alert"></p>' +
        '<button class="btn" id="r-save">Enregistrer</button><button class="btn quiet" id="r-cancel">Annuler</button></div>';
    }
    function done() {
      el.innerHTML = '<div role="dialog" aria-modal="true" aria-labelledby="r-t"><h3 class="display" id="r-t">Signalement enregistré</h3>' +
        '<p>Envoie-le sur ton PC (Drive, Gmail…), puis mets les deux fichiers dans le dossier <b>debug</b> d’Octave. Tu le retrouves aussi dans Moi.</p>' +
        '<p class="r-msg muted" role="status"></p>' +
        '<button class="btn" id="r-share">Envoyer maintenant</button><button class="btn quiet" id="r-close">Fermer</button></div>';
    }
    const finish = (v) => { el.remove(); resolve(v); };

    el.addEventListener('change', async (e) => {
      if (e.target.id !== 'r-file' || !e.target.files?.[0]) return;
      try { shot = await shrinkImage(e.target.files[0]); } catch (err) { el.querySelector('.r-err').textContent = 'Cette image ne s’ouvre pas.'; return; }
      el.querySelector('.r-pic').innerHTML = shotPart();
    });
    el.addEventListener('click', async (e) => {
      const b = e.target.closest('button');
      if (!b) { if (e.target === el && !saved) finish('cancel'); return; }
      if (b.id === 'r-cancel') return finish('cancel');
      if (b.id === 'r-close') return finish('saved');
      if (b.id === 'r-save') {
        const text = el.querySelector('#r-text').value.trim();
        if (!text) { el.querySelector('.r-err').textContent = 'Décris le problème en quelques mots.'; return; }
        saved = buildReport({ text, image: shot, route: location.hash || '#accueil', version: self.OCTAVE_VERSION,
          store: ctx.store, input: ctx.input, journal: ctx.journal });
        ctx.reports.add(saved);
        done();
        return;
      }
      if (b.id === 'r-share') {
        const msg = el.querySelector('.r-msg');
        try { const how = await ctx.reports.share(saved.id); msg.textContent = how === 'download' ? 'Les deux fichiers sont téléchargés.' : 'Envoyé.'; } catch (err) { msg.textContent = 'Envoi annulé.'; }
      }
    });
    form();
    document.body.appendChild(el);
    el.querySelector('#r-text').focus();
  });
}
