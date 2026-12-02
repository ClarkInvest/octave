import os
import asyncio
from playwright.async_api import async_playwright
U="http://localhost:8770/index.html"
AUTO_D=open('qa/out/v12.py').read().split('AUTO_D="""')[1].split('"""')[0]
res=[]
def check(n, ok, info=''): res.append(bool(ok)); print(('PASS ' if ok else 'FAIL ')+n, info)
async def go(pg,h,ms=500):
    await pg.evaluate("location.hash='#%s'"%h); await pg.wait_for_timeout(ms)
async def lecture(pg, good):
    for i in range(10):
        m=await pg.evaluate("+document.getElementById('dus').dataset.m")
        name=await pg.evaluate("Music.natName(%d)"%m)
        if i>=good: name = 'Do' if name!='Do' else 'Ré'
        await pg.click('.du-names [data-n="%s"]'%name); await pg.wait_for_timeout(330)
async def echo(pg, wrong):
    for k in range(3):
        await pg.wait_for_function("document.getElementById('dum') && /rejoue/i.test(document.getElementById('dum').textContent)", timeout=8000)
        ms=await pg.evaluate("document.getElementById('dud').dataset.m.split(',').map(Number)")
        for j,m in enumerate(ms):
            if wrong and j==0: m=m+1
            await pg.evaluate("Engine.screen.down(%d);setTimeout(()=>Engine.screen.up(%d),40)"%(m,m)); await pg.wait_for_timeout(90)
        await pg.wait_for_timeout(1300)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("CHROME","/usr/bin/google-chrome"), args=["--autoplay-policy=no-user-gesture-required"])
        errs=[]
        ctx=await b.new_context(viewport={"width":1280,"height":800})
        await ctx.add_init_script("setInterval(()=>{const b=document.querySelector('#tpok');if(b)b.click()},300)")
        pg=await ctx.new_page(); pg.on("pageerror",lambda e: errs.append(str(e)))
        await pg.goto(U+"#qui"); await pg.evaluate("localStorage.clear()"); await pg.goto(U+"?z=1#qui"); await pg.wait_for_timeout(400)
        await pg.click('.who-card[data-id="axel"]'); await pg.wait_for_timeout(300)
        await pg.evaluate("(()=>{const p=App.prof();p.ladder=p.ladder||{};Music.SONGS.forEach(s=>{p.ladder[s.id]={done:{},cur:'libre'}});App.save()})()")  # anciens tests : réglages libres
        await pg.evaluate("App.DB.input.source='ecran';App.DB.input.countdown=0;Niveau.place(App.prof(),2);App.save()")
        check('niveaux : Axel Intermédiaire, Léonard Débutant', await pg.evaluate("Tiers.level(App.prof()).n===2 && Tiers.level(App.DB.profiles.find(x=>x.id==='leonard')).n===1"))
        check('lecture : Léonard en clé de sol seulement, Axel aussi en clé de fa', await pg.evaluate("Duel.lecturePool(1).every(x=>x[1]==='sol') && Duel.lecturePool(2).some(x=>x[1]==='fa')"))
        check('écho : 3 notes pour Léonard, 4 pour Axel', await pg.evaluate("Duel.echoLen(1)===3 && Duel.echoLen(2)===4"))
        await go(pg,'accueil')
        check('accueil : carte duel', await pg.evaluate("!!document.querySelector('.du-home')"))
        await go(pg,'duel')
        await pg.screenshot(path="qa/out/duel-setup.png", full_page=True)
        await pg.click('#dugo'); await pg.wait_for_timeout(500)
        check('tour d\'Axel', await pg.evaluate("/Axel/.test(document.querySelector('.du-name').textContent) && App.DB.current==='axel'"))
        await pg.click('#dumine'); await pg.wait_for_timeout(400)
        await lecture(pg, 10); await pg.wait_for_timeout(500)
        check('Axel lecture 100 %', await pg.evaluate("App.DB.duel.res[0][0]===100"), await pg.evaluate("JSON.stringify(App.DB.duel.res)"))
        await pg.click('#dunext'); await pg.wait_for_timeout(500)
        check('on passe à Léonard (profil et thème)', await pg.evaluate("App.DB.current==='leonard' && /Léonard/.test(document.querySelector('.du-name').textContent)"))
        await pg.screenshot(path="qa/out/duel-pass.png", full_page=True)
        await pg.click('#dumine'); await pg.wait_for_timeout(400)
        await lecture(pg, 6); await pg.wait_for_timeout(500)
        await pg.click('#dunext'); await pg.wait_for_timeout(500)
        # manche 2
        await pg.click('#dumine'); await pg.wait_for_timeout(300)
        await echo(pg, True)
        check('Axel écho avec une erreur par mélodie : 75 %', await pg.evaluate("App.DB.duel.res[1][0]===75"), await pg.evaluate("JSON.stringify(App.DB.duel.res)"))
        await pg.click('#dunext'); await pg.wait_for_timeout(500)
        await pg.click('#dumine'); await pg.wait_for_timeout(300)
        await pg.screenshot(path="qa/out/duel-echo.png", full_page=True)
        await echo(pg, False)
        check('Léonard écho parfait : 100 %', await pg.evaluate("App.DB.duel.res[1][1]===100"))
        await pg.click('#dunext'); await pg.wait_for_timeout(500)
        # manche 3 : Axel (simulé)
        await pg.click('#dumine'); await pg.wait_for_timeout(700)
        h=await pg.evaluate("location.hash"); aw=await pg.evaluate("JSON.stringify(App.DB.duel.await)")
        check('manche 3 : morceau d\'Axel lancé, 8 mesures', h.startswith('#jeu-') and await pg.evaluate("(()=>{const a=App.DB.duel.await;return App.prof().practice[a.song].to<=8})()"), (h,aw))
        song=h[5:]
        await pg.evaluate("window.dispatchEvent(new CustomEvent('octave:done',{detail:{kind:'song',song:'%s',acc:80,stars:2,work:true,mode:'defi'}}))"%song)
        check('score enregistré et réglages rendus', await pg.evaluate("App.DB.duel.res[2][0]===80 && !App.DB.duel.await && App.DB.input.gameMode!=='defi_forced'"))
        await go(pg,'duel',500)
        await pg.click('#dumine'); await pg.wait_for_timeout(700)
        h=await pg.evaluate("location.hash")
        check('Léonard : morceau de son niveau', await pg.evaluate("Music.song(location.hash.slice(5)).level<=1"), h)
        await pg.click('#ggo'); await pg.wait_for_timeout(100); await pg.evaluate(AUTO_D)
        await pg.wait_for_selector('.g-stars', timeout=180000); await pg.evaluate("clearInterval(window.__auto)"); await pg.wait_for_timeout(500)
        check('carte de résultat : « Résultat du duel »', await pg.evaluate("!!document.querySelector('.du-back')"))
        await pg.click('.du-back'); await pg.wait_for_timeout(700)
        check('résultat du duel affiché', await pg.evaluate("!!document.querySelector('.du-final')"))
        await pg.screenshot(path="qa/out/duel-final.png", full_page=True)
        tl=await pg.evaluate("JSON.stringify(App.DB.duels)")
        check('bilan des duels mis à jour', '"played":1' in tl, tl)
        await pg.click('#duend'); await pg.wait_for_timeout(500)
        check('fin : retour au joueur de départ', await pg.evaluate("App.DB.current==='axel' && !App.DB.duel"))
        # défis lancés
        await go(pg,'accueil',300)
        await go(pg,'jeu-lune',600); await pg.click('#ggo'); await pg.wait_for_timeout(100); await pg.evaluate(AUTO_D)
        await pg.wait_for_selector('.g-stars', timeout=180000); await pg.evaluate("clearInterval(window.__auto)"); await pg.wait_for_timeout(500)
        check('bouton « Lancer le défi à Léonard »', await pg.evaluate("!!document.querySelector('[data-chal=\"leonard\"]')"))
        await pg.click('[data-chal="leonard"]'); await pg.wait_for_timeout(200)
        c=await pg.evaluate("JSON.stringify(App.DB.challenges)")
        check('défi enregistré', '"to":"leonard"' in c and '"song":"lune"' in c, c[:150])
        acc=await pg.evaluate("App.DB.challenges.slice(-1)[0].acc")
        await pg.evaluate("App.DB.current='leonard';App.save()"); await go(pg,'accueil',600)
        check('accueil de Léonard : le défi', await pg.evaluate("!!document.querySelector('.du-chal a[href=\"#jeu-lune\"]')"))
        await pg.screenshot(path="qa/out/duel-chal-kid.png", full_page=True)
        await pg.evaluate("window.dispatchEvent(new CustomEvent('octave:done',{detail:{kind:'song',song:'lune',acc:%d,stars:2,mode:'tranquille'}}))"%max(0,acc-10))
        check('score plus bas : défi toujours ouvert', await pg.evaluate("!App.DB.challenges.slice(-1)[0].res"))
        if acc < 100:
            await pg.evaluate("window.dispatchEvent(new CustomEvent('octave:done',{detail:{kind:'song',song:'lune',acc:%d,stars:3,mode:'tranquille'}}))"%min(100,acc+1))
            check('score battu : défi relevé', await pg.evaluate("!!(App.DB.challenges.slice(-1)[0].res||{}).acc"))
            await pg.evaluate("App.DB.current='axel';App.save()"); await go(pg,'morceaux',200); await go(pg,'accueil',600)
            check('accueil d\'Axel : « Léonard a battu votre score »', await pg.evaluate("!!document.querySelector('.du-chal.done')"))
        check('erreurs', not errs, errs[:3])
        await b.close()
    print('TOTAL', sum(res), '/', len(res))
asyncio.run(main())
