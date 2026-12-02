import os
import asyncio
from playwright.async_api import async_playwright
U="http://localhost:8770/index.html"
res=[]
def check(n, ok, info=''): res.append(bool(ok)); print(('PASS ' if ok else 'FAIL ')+n, info)
PLAY = """(delay) => new Promise(res => {
  const G = window.OctaveGame, notes = G.view.filter(n=>!n.auto).map(n=>({m:n.m,t:n.t,done:false}));
  const tick = () => { const g = window.OctaveGame, b = g && g.beat; if (b === null || b === undefined) { res('end'); return; }
    notes.forEach(n => { if (!n.done && b - n.t >= delay) { n.done = true; Engine.screen.down(n.m); setTimeout(()=>Engine.screen.up(n.m), 90); } });
    if (notes.every(n=>n.done)) { res('ok'); return; }
    requestAnimationFrame(tick); };
  tick(); })"""
async def play(pg):
    await pg.click('#ggo'); await pg.wait_for_timeout(150)
    await pg.evaluate(PLAY, 0)
    await pg.wait_for_selector('.g-stars', timeout=240000); await pg.wait_for_timeout(900)
async def open_(pg, h):
    await pg.evaluate("location.hash='#accueil'"); await pg.wait_for_timeout(250)
    await pg.evaluate("location.hash='%s'" % h); await pg.wait_for_timeout(700)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("CHROME","/usr/bin/google-chrome"), args=["--autoplay-policy=no-user-gesture-required"])
        errs=[]
        ctx=await b.new_context(viewport={"width":412,"height":915}, device_scale_factor=2.6, is_mobile=True, has_touch=True)
        await ctx.add_init_script("setInterval(()=>{const b=document.querySelector('#tpok');if(b)b.click()},300)")
        pg=await ctx.new_page(); pg.on("pageerror",lambda e: errs.append(str(e)))
        await pg.goto(U+"#qui"); await pg.evaluate("localStorage.clear()"); await pg.goto(U+"?l=1#qui"); await pg.wait_for_timeout(400)
        await pg.click('.who-card[data-id="axel"]'); await pg.wait_for_timeout(300)
        await pg.evaluate("App.DB.dev=true;App.DB.devAll=true;App.DB.input.source='ecran';App.DB.input.countdown=0;App.DB.input.metro=false;App.prof().songs={elise:{stars:1,acc:62,mode:'tranquille',at:1}};App.save()")
        two=await pg.evaluate("Music.SONGS.filter(s=>Music.hasBoth(s)&&!s.mod&&!s.gen&&!s.avent&&!s.perso)[0].id")
        await pg.evaluate("App.prof().songs={['%s']:{stars:1,acc:62,mode:'tranquille',at:1}};App.save()"%two)
        print('deux mains :', two)
        await open_(pg,'#jeu-'+two)
        lad=await pg.evaluate("[...document.querySelectorAll('.g-ladder [data-lad]')].map(b=>b.dataset.lad)")
        check('6 lignes : MD, MG, 2 mains lentes, en rythme, défi final, libre', lad==['rh','lh','both-slow','both-defi','final','libre'], lad)
        check('étape 1 en cours', await pg.evaluate("document.querySelector('.lad.cur').dataset.lad==='rh'"))
        check('étapes 3 à 5 fermées', await pg.evaluate("['both-slow','both-defi','final'].every(k=>document.querySelector('[data-lad=\"'+k+'\"]').disabled)"))
        check('« Libre » toujours ouverte', await pg.evaluate("!document.querySelector('[data-lad=\"libre\"]').disabled"))
        sp=await pg.evaluate("document.getElementById('gspeed') ? document.getElementById('gspeed').textContent : document.body.innerText.match(/\\d+ ?%/)[0]")
        check('étape 1 : main droite, Tranquille, 70 %', await pg.evaluate("document.querySelector('[data-gm=\"tranquille\"]').getAttribute('aria-pressed')==='true' || document.querySelector('[data-gm=\"tranquille\"]').classList.contains('on')") and '70' in sp, sp)
        check('options supprimées (noms, position, doigtés, sans lumières)', await pg.evaluate("!document.querySelector('#gnames,#gzones,#gfing,#gnuit')"))
        check('« Aides » : Toutes / Quelques-unes / Aucune, Toutes choisi', await pg.evaluate("[...document.querySelectorAll('[data-aid]')].map(b=>b.dataset.aid).join()==='toutes,quelques,aucune' && document.querySelector('[data-aid=\"toutes\"]').getAttribute('aria-pressed')==='true'"))
        check('« Plus de réglages » replié, avec le métronome / travail / version dedans', await pg.evaluate("(()=>{const d=document.querySelector('details.g-more');return d&&!d.open&&!!d.querySelector('.g-workbox')&&(!Simplify.versions(location.hash.slice(5)).length||!!d.querySelector('.g-vers'))})()"))
        check('« Jouer » visible', await pg.evaluate("(()=>{const r=document.getElementById('ggo').getBoundingClientRect();return r.bottom<=innerHeight&&r.top>=0})()"))
        await pg.screenshot(path="qa/out/ladder-ready.png")
        await play(pg)
        check('étape 1 jouée parfaitement → « Étape réussie »', await pg.evaluate("!!document.querySelector('.g-step-ok')"))
        check('bouton « Étape suivante » dans la barre du bas', await pg.evaluate("!!document.querySelector('.g-actions [data-lad-go=\"lh\"]')"))
        check('progression sauvegardée', await pg.evaluate("!!App.prof().ladder['"+two+"'].done.rh && App.prof().ladder['"+two+"'].cur==='lh'"))
        check('record du morceau gardé (pas écrasé par une main seule)', await pg.evaluate("App.prof().songs['"+two+"'].acc===62"))
        await pg.screenshot(path="qa/out/ladder-ok.png")
        await pg.click('.g-actions [data-lad-go="lh"]'); await pg.wait_for_timeout(700)
        check('étape 2 : main gauche', await pg.evaluate("document.querySelector('.lad.cur').dataset.lad==='lh' && !document.querySelector('[data-lad=\"both-slow\"]').disabled===false"))
        await pg.evaluate("document.querySelector('[data-lad=\"rh\"]').click()"); await pg.wait_for_timeout(600)
        check('on peut rejouer une étape déjà faite', await pg.evaluate("document.querySelector('.lad.cur').dataset.lad==='rh'"))
        # modifier un réglage → l'étape ne compte pas
        await pg.evaluate("document.querySelector('[data-gm=\"defi\"]').click()"); await pg.wait_for_timeout(400)
        check('réglage modifié → avertissement « ne sera pas comptée »', await pg.evaluate("!!document.querySelector('.g-step.warn')"))
        check('le mode global n\'est pas modifié par une étape', await pg.evaluate("App.DB.input.gameMode!=='defi'"))
        # défi final
        await pg.evaluate("const L=App.prof().ladder['"+two+"'];L.done.lh=90;L.done['both-slow']=90;L.done['both-defi']=90;L.cur='final';App.save()")
        await open_(pg,'#jeu-'+two)
        check('défi final : Défi, 100 %, aucune aide', await pg.evaluate("document.querySelector('.lad.cur').dataset.lad==='final' && document.querySelector('[data-aid=\"aucune\"]').getAttribute('aria-pressed')==='true'"))
        check('aucune aide : pas de mains animées proposées', await pg.evaluate("!document.getElementById('ghands')"))
        await play(pg)
        acc=await pg.evaluate("+document.querySelector('.res-acc').dataset.acc")
        check('défi final parfait → « Maîtrisé »', await pg.evaluate("!!document.querySelector('.g-step-ok.master') && !!App.prof().ladder['"+two+"'].mastered"), acc)
        await open_(pg,'#morceaux')
        check('badge « Maîtrisé » dans la liste', await pg.evaluate("!!document.querySelector('a.song[href=\"#jeu-"+two+"\"] .mastered')"))
        # morceau à une main avec version facile
        one=await pg.evaluate("Music.SONGS.filter(s=>!Music.hasBoth(Music.hands(s))&&!s.mod&&!s.gen&&Simplify.versions(s.id).some(v=>v.lvl===1)).map(s=>s.id)[0]")
        await open_(pg,'#jeu-'+one)
        lad=await pg.evaluate("[...document.querySelectorAll('.g-ladder [data-lad]')].map(b=>b.dataset.lad)")
        check('une main ('+str(one)+') : facile, lent, en rythme, final, libre', lad==['facile','slow','defi','final','libre'], lad)
        check('étape « facile » ouvre la version facile', await pg.evaluate("location.hash==='#jeu-%s~f1'"%one), await pg.evaluate("location.hash"))
        await pg.evaluate("document.querySelector('details.g-more').open=true"); await pg.wait_for_timeout(100)
        await pg.evaluate("document.querySelector('[data-ver=\"%s\"]').click()"%one); await pg.wait_for_timeout(700)
        check('choisir la version originale soi-même → « Libre »', await pg.evaluate("location.hash==='#jeu-%s' && document.querySelector('.lad.cur').dataset.lad==='libre'"%one))
        await pg.evaluate("(()=>{const d=document.querySelector('details.g-more');d.open=true;d.dispatchEvent(new Event('toggle'))})()"); await pg.wait_for_timeout(150)
        await pg.evaluate("document.getElementById('gaccomp').click()"); await pg.wait_for_timeout(400)
        check('« Plus de réglages » reste ouvert après un changement', await pg.evaluate("document.querySelector('details.g-more').open"))
        await pg.evaluate("document.getElementById('gaccomp').click()"); await pg.wait_for_timeout(300)
        # aides en libre : préférence retenue
        await pg.evaluate("document.querySelector('[data-aid=\"quelques\"]').click()"); await pg.wait_for_timeout(300)
        check('Libre : le niveau d\'aides est retenu', await pg.evaluate("App.DB.input.aides==='quelques'"))
        # lien d'objectif (parcours, Avent) : original en Libre, sans toucher aux étapes
        await pg.evaluate("const L=App.prof().ladder['%s'];L.done.facile=88;L.cur='slow';App.save()"%one)
        await open_(pg,'#jeu-%s-libre'%one)
        check('lien d\'objectif : morceau original, en Libre', await pg.evaluate("location.hash==='#jeu-%s-libre' && document.querySelector('.lad.cur').dataset.lad==='libre'"%one))
        check('… sans changer l\'étape en cours', await pg.evaluate("App.prof().ladder['%s'].cur==='slow'"%one))
        await pg.evaluate("document.querySelector('[data-lad=\"slow\"]').click()"); await pg.wait_for_timeout(700)
        check('choisir une étape depuis ce lien : on y va', await pg.evaluate("location.hash==='#jeu-%s' && document.querySelector('.lad.cur').dataset.lad==='slow'"%one))
        check('parcours : les liens de morceaux ouvrent en Libre', await pg.evaluate("Path.href({type:'morceau',ref:'lune'})==='#jeu-lune-libre'"))
        # pas d'étapes pour la lecture à vue / les cours
        check('vitesse du Libre inchangée par les étapes', await pg.evaluate("!App.prof().practice['%s'] || (App.prof().practice['%s'].speed||1)!==0.7"%(one,one)))
        await ctx.close()
        check('erreurs', not errs, errs[:3])
        await b.close()
    print('TOTAL', sum(res), '/', len(res))
asyncio.run(main())
