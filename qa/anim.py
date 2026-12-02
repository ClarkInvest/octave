import os
import asyncio
from playwright.async_api import async_playwright
U="http://localhost:8770/index.html"
AUTO_D=open('qa/out/v12.py').read().split('AUTO_D="""')[1].split('"""')[0]
res=[]
def check(n, ok, info=''): res.append(bool(ok)); print(('PASS ' if ok else 'FAIL ')+n, info)
async def play(pg, sid, mode):
    await pg.evaluate("location.hash='#accueil'"); await pg.wait_for_timeout(300)
    await pg.evaluate("App.DB.input.gameMode='%s';App.save()"%mode)
    await pg.evaluate("location.hash='#jeu-%s'"%sid); await pg.wait_for_timeout(600)
    await pg.click('#ggo'); await pg.wait_for_timeout(100); await pg.evaluate(AUTO_D)
    await pg.wait_for_selector('.g-stars', timeout=180000); await pg.evaluate("clearInterval(window.__auto)")
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("CHROME","/usr/bin/google-chrome"), args=["--autoplay-policy=no-user-gesture-required"])
        for reduce in [False, True]:
            ctx=await b.new_context(viewport={"width":1280,"height":800}, reduced_motion='reduce' if reduce else 'no-preference')
            await ctx.add_init_script("setInterval(()=>{const b=document.querySelector('#tpok');if(b)b.click()},300)")
            pg=await ctx.new_page(); errs=[]; pg.on("pageerror",lambda e: errs.append(str(e)))
            await pg.goto(U+"#qui"); await pg.evaluate("localStorage.clear()"); await pg.goto(U+"?z=1#qui"); await pg.wait_for_timeout(400)
            await pg.click('.who-card[data-id="axel"]'); await pg.wait_for_timeout(300)
            await pg.evaluate("(()=>{const p=App.prof();p.ladder=p.ladder||{};Music.SONGS.forEach(s=>{p.ladder[s.id]={done:{},cur:'libre'}});App.save()})()")  # anciens tests : réglages libres
            await pg.evaluate("App.DB.dev=true;App.DB.devAll=true;App.DB.input.source='ecran';App.DB.input.countdown=0;App.save()")
            tag='reduit' if reduce else 'anime'
            if not reduce:
                # changement d'écran : fondu seulement quand l'écran change
                await pg.evaluate("location.hash='#morceaux'"); await pg.wait_for_timeout(60)
                check('fondu au changement d\'écran', await pg.evaluate("document.querySelector('.main').classList.contains('enter')"))
                await pg.evaluate("App.route()"); await pg.wait_for_timeout(30)
                check('pas de fondu quand l\'écran se redessine', await pg.evaluate("!document.querySelector('.main').classList.contains('enter')"))
            await play(pg,'joie2','defi')
            await pg.wait_for_timeout(120)
            mid=await pg.evaluate("document.querySelector('.res-acc').textContent")
            await pg.wait_for_timeout(1500)
            fin=await pg.evaluate("document.querySelector('.res-acc').textContent")
            acc=await pg.evaluate("Coach.state().log.slice(-1)[0].acc")
            check(tag+' : pourcentage final exact', fin.strip()=='%d %%'%acc, (mid,fin,acc))
            if reduce: check('réduit : pas de comptage', mid==fin, (mid,fin))
            else: check('animé : le pourcentage monte', mid!=fin, (mid,fin))
            anim=await pg.evaluate("getComputedStyle(document.querySelector('.g-card.res')).animationName")
            check(tag+' : animation de la carte', (anim=='none')==reduce, anim)
            check(tag+' : 3 étoiles en éléments', await pg.evaluate("document.querySelectorAll('.g-stars .st').length===3"))
            t=await pg.evaluate("[...document.querySelectorAll('.res-sum .rs-tile')].map(x=>x.dataset.k)")
            check(tag+' : résumé (mains, record, tempo, série)', all(k in t for k in ['mains','record','tempo','serie']), t)
            check(tag+' : 2 mains détaillées', await pg.evaluate("document.querySelectorAll('.rs-tile[data-k=mains] .rs-bar').length===2"))
            await pg.screenshot(path="qa/out/res-%s-defi.png"%tag, full_page=True)
            if not reduce:
                await play(pg,'joie2','tranquille'); await pg.wait_for_timeout(1500)
                t=await pg.evaluate("[...document.querySelectorAll('.res-sum .rs-tile')].map(x=>x.dataset.k)")
                rec=await pg.evaluate("document.querySelector('.rs-tile[data-k=record]').textContent")
                check('tranquille : record comparé', 'record' in t and ('%' in rec), rec)
                check('tranquille : mesure par mesure', await pg.evaluate("document.querySelectorAll('.rs-measures .rs-m').length>=4"))
                await pg.screenshot(path="qa/out/res-tranquille.png", full_page=True)
                # téléphone
                await pg.set_viewport_size({"width":412,"height":915})
                await pg.wait_for_timeout(300); await pg.screenshot(path="qa/out/res-phone.png", full_page=True)
                check('téléphone : rien ne déborde', await pg.evaluate("(()=>{const c=document.querySelector('.g-card');return c.scrollWidth<=c.clientWidth+1})()"))
            check(tag+' erreurs', not errs, errs[:3])
            await ctx.close()
        await b.close()
    print('TOTAL', sum(res), '/', len(res))
asyncio.run(main())
