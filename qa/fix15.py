import os
import asyncio
from playwright.async_api import async_playwright
U="http://localhost:8770/index.html"
res=[]
def check(n, ok, info=''): res.append(ok); print(('PASS ' if ok else 'FAIL ')+n, info)
ROUTES=["accueil","parcours","morceaux","clavier","reglages","boutique","trophees","parent","avent","impro","niveau","cours-clavier","apprendre-joie","exo-libre","quiz-lecture-sol","oreille","metronome","partition-joie","importer","cable","diag"]
async def login(pg, who):
    await pg.goto(U+"#qui"); await pg.evaluate("localStorage.clear()"); await pg.goto(U+"?z=1#qui"); await pg.wait_for_timeout(400)
    await pg.click('.who-card[data-id="%s"]'%who); await pg.wait_for_timeout(300)
    await pg.evaluate("(()=>{const p=App.prof();p.ladder=p.ladder||{};Music.SONGS.forEach(s=>{p.ladder[s.id]={done:{},cur:'libre'}});App.save()})()")  # anciens tests : réglages libres
    await pg.evaluate("App.DB.input.source='ecran';App.DB.input.countdown=0;App.save()")
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("CHROME","/usr/bin/google-chrome"), args=["--autoplay-policy=no-user-gesture-required","--enable-unsafe-swiftshader","--use-angle=swiftshader","--ignore-gpu-blocklist"])
        errs=[]
        # 1 : en-têtes sur téléphone (enfant et adulte)
        for who in ['leonard','axel']:
            ctx=await b.new_context(viewport={"width":412,"height":915}, device_scale_factor=2, has_touch=True)
            await ctx.add_init_script("setInterval(()=>{const b=document.querySelector('#tpok');if(b)b.click()},200)")
            pg=await ctx.new_page(); pg.on("pageerror",lambda e: errs.append(str(e)))
            await login(pg, who); await pg.evaluate("Niveau.place(App.prof(),2)")
            bad=[]
            for r in ROUTES:
                await pg.goto(U+"?r=%s#%s"%(r,r)); await pg.wait_for_timeout(500)
                h=await pg.evaluate("document.scrollingElement.scrollWidth-innerWidth")
                if h>0: bad.append((r,h))
            check(who+' téléphone : aucune page ne glisse de côté', not bad, bad)
            await ctx.close()
        for w in [360]:
            ctx=await b.new_context(viewport={"width":w,"height":780}, device_scale_factor=3, has_touch=True)
            pg=await ctx.new_page(); await login(pg,'leonard')
            bad=[]
            for r in ['accueil','clavier','morceaux']:
                await pg.goto(U+"?w=1#"+r); await pg.wait_for_timeout(500)
                h=await pg.evaluate("document.scrollingElement.scrollWidth-innerWidth"); 
                if h>0: bad.append((r,h))
            check('écran étroit 360 px', not bad, bad)
            await pg.goto(U+"?w=2#clavier"); await pg.wait_for_timeout(400)
            await pg.screenshot(path="qa/out/fix-head360.png", clip={"x":0,"y":0,"width":w,"height":120})
            await ctx.close()
        # 4 : fenêtre de trophée mise de côté pendant un morceau
        ctx=await b.new_context(viewport={"width":1280,"height":800}); pg=await ctx.new_page(); pg.on("pageerror",lambda e: errs.append(str(e)))
        await login(pg,'axel'); await pg.evaluate("Niveau.place(App.prof(),2);Trophies.check()"); await pg.wait_for_timeout(500)
        check('trophée affiché sur l\'accueil', await pg.evaluate("!!document.querySelector('.trophy-pop')"))
        await pg.evaluate("location.hash='#jeu-joie'"); await pg.wait_for_timeout(600)
        check('trophée mis de côté pendant le morceau', await pg.evaluate("!document.querySelector('.trophy-pop')"))
        await pg.evaluate("location.hash='#morceaux'"); await pg.wait_for_timeout(900)
        check('trophée revient ensuite', await pg.evaluate("!!document.querySelector('.trophy-pop')"))
        await pg.evaluate("document.querySelector('#tpok').click()"); await pg.wait_for_timeout(500)
        if await pg.evaluate("!!document.querySelector('#tpok')"): await pg.evaluate("document.querySelector('#tpok').click()"); await pg.wait_for_timeout(400)
        # 5 : tablette centrée
        for r in ['quiz-lecture-sol','exo-libre','cours-clavier']:
            await pg.goto(U+"?c=1#"+r); await pg.wait_for_timeout(500)
            x=await pg.evaluate("(()=>{const r=document.querySelector('.main').getBoundingClientRect();const nav=document.querySelector('.nav').getBoundingClientRect();return [Math.round(r.width),Math.round(r.left-nav.right),Math.round(innerWidth-r.right)]})()")
            check('tablette centrée : '+r, x[0]<=880 and abs(x[1]-x[2])<30, x)
        # 7 titres
        for r in ['importer','diag']:
            await pg.goto(U+"?t=1#"+r); await pg.wait_for_timeout(400)
            check('titre homogène : '+r, await pg.evaluate("!document.querySelector('.main h1.h1') && !!document.querySelector('.main .eyebrow + .h2')"))
        # 8 interrupteurs
        await pg.goto(U+"?s=1#jeu-joie"); await pg.wait_for_timeout(600)
        sz=await pg.evaluate("[...document.querySelectorAll('.g-opts > label')].filter(l=>l.offsetParent).map(l=>Math.round(l.getBoundingClientRect().height))")
        check('réglages du morceau : lignes ≥ 44 px', sz and min(sz)>=44, sz)
        await pg.screenshot(path="qa/out/fix-gopts.png")
        tog=await pg.evaluate("(()=>{const c=document.getElementById('ghands');const v=c.checked;c.closest('label').click();return [v,document.getElementById('ghands').checked]})()")
        check('interrupteur fonctionne', tog[0]!=tog[1], tog)
        # 9 aria
        await pg.goto(U+"?a=1#parent"); await pg.wait_for_timeout(500)
        check('icônes cadeaux nommées', await pg.evaluate("[...document.querySelectorAll('[data-ico]')].every(b=>b.getAttribute('aria-label'))"))
        # 10 sauvegarde
        await pg.goto(U+"?b=1#reglages"); await pg.wait_for_timeout(500)
        check('sauvegarde dans les réglages', await pg.evaluate("!!document.getElementById('bkdl')"))
        async with pg.expect_download() as dl: await pg.click('#bkdl')
        d=await dl.value; check('fichier téléchargé', d.suggested_filename.startswith('octave-sauvegarde-'), d.suggested_filename)
        await pg.evaluate("App.DB.backupAt=Date.now()-40*864e5;App.save()"); await pg.goto(U+"?b=2#accueil"); await pg.wait_for_timeout(500)
        check('rappel après 30 jours', await pg.evaluate("!!document.querySelector('.bk-remind')"))
        await pg.click('[data-bk="later"]'); await pg.goto(U+"?b=3#accueil"); await pg.wait_for_timeout(400)
        check('« Plus tard » repousse le rappel', await pg.evaluate("!document.querySelector('.bk-remind')"))
        # 2 : compteur d'images/s et qualité adaptative des mains
        await pg.goto(U+"?f=1#diag"); await pg.wait_for_timeout(500); await pg.click('#dfps'); await pg.wait_for_timeout(1300)
        check('compteur images/s', await pg.evaluate("/i\\/s/.test((document.getElementById('fpsm')||{}).textContent||'')"), await pg.evaluate("(document.getElementById('fpsm')||{}).textContent"))
        cdp=await ctx.new_cdp_session(pg); await cdp.send("Emulation.setCPUThrottlingRate",{"rate":6})
        await pg.goto(U+"?h=1#jeu-joie"); await pg.wait_for_timeout(800)
        await pg.evaluate("(()=>{const c=document.querySelector('#ghands');if(c&&!c.checked)c.closest('label').click()})()"); await pg.wait_for_timeout(500)
        await pg.evaluate("document.getElementById('ggo').click()")
        await pg.evaluate("window.__a=setInterval(()=>{const ok=Engine.expect;if(!ok)return;for(let m=30;m<=96;m++)if(ok(m)){Engine.screen.down(m);setTimeout(()=>Engine.screen.up(m),80)}},250)")
        await pg.wait_for_timeout(9000)
        st=await pg.evaluate("JSON.stringify(window.OctaveHands||{})"); q=await pg.evaluate("localStorage.getItem('octave.handsQ')")
        print('   mains :', st, 'q enregistré', q, 'compteur', await pg.evaluate("(document.getElementById('fpsm')||{}).textContent"))
        check('qualité des mains abaissée quand ça rame', q is not None and int(q)>0, q)
        await cdp.send("Emulation.setCPUThrottlingRate",{"rate":1})
        check('erreurs', not errs, errs[:3])
        await b.close()
    print('TOTAL', sum(res), '/', len(res))
asyncio.run(main())
