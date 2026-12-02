import os
import asyncio, json
from playwright.async_api import async_playwright
U="http://localhost:8770/index.html"
res=[]
def check(n, ok, info=''): res.append(ok); print(('PASS ' if ok else 'FAIL ')+n, info)
async def login(pg, who, clear=True):
    if clear: await pg.goto(U+"#qui"); await pg.evaluate("localStorage.clear()")
    await pg.goto(U+"?z=1#qui"); await pg.wait_for_timeout(400)
    await pg.click('.who-card[data-id="%s"]'%who); await pg.wait_for_timeout(300)
    await pg.evaluate("(()=>{const p=App.prof();p.ladder=p.ladder||{};Music.SONGS.forEach(s=>{p.ladder[s.id]={done:{},cur:'libre'}});App.save()})()")  # anciens tests : réglages libres
    await pg.evaluate("App.DB.input.source='ecran';App.DB.input.countdown=0;App.save()")
async def go(pg, h, ms=500):
    await pg.evaluate("location.hash='#%s'"%h); await pg.wait_for_timeout(ms)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("CHROME","/usr/bin/google-chrome"), args=["--autoplay-policy=no-user-gesture-required"])
        errs=[]
        ctx=await b.new_context(viewport={"width":1280,"height":800})
        await ctx.add_init_script("setInterval(()=>{const b=document.querySelector('#tpok');if(b)b.click()},200)")
        pg=await ctx.new_page(); pg.on("pageerror",lambda e: errs.append(str(e)))
        # migration : un joueur qui a déjà fait une lecture à vue la garde
        await pg.goto(U+"#qui"); await pg.evaluate("localStorage.clear()")
        await pg.evaluate("""localStorage.setItem('octave.v1', JSON.stringify({current:'axel',profiles:[{id:'axel',name:'Axel',mode:'adulte',theme:'peche',mascot:'tempo',coins:350,best:null,songs:{'lv20261120x5':{stars:2,acc:80,mode:'tranquille'},troll:{stars:1,acc:60,mode:'tranquille'}}},{id:'leonard',name:'Léonard',mode:'enfant',theme:'peche',mascot:'volt',coins:0,best:null}],input:{source:'ecran',countdown:0,accStyle:'groupe'}}))""")
        await pg.goto(U+"?m=1#accueil"); await pg.wait_for_timeout(600)
        await pg.evaluate("(()=>{const p=App.prof();p.ladder=p.ladder||{};Music.SONGS.forEach(s=>{p.ladder[s.id]={done:{},cur:'libre'}});App.save()})()")
        keep=await pg.evaluate("JSON.stringify(App.prof().tiers)")
        check('migration : lecture et groupe gardés', 'lecture' in keep and 'groupe' in keep, keep)
        check('morceau déjà joué reste ouvert (troll, niveau 2)', await pg.evaluate("Tiers.songOpen(App.prof(),Music.song('troll'))"))
        check('autre morceau niveau 2 fermé (berceuse)', await pg.evaluate("!Tiers.songOpen(App.prof(),Music.song('berceuse'))"))
        check('impro fermée', await pg.evaluate("!Tiers.feat(App.prof(),'impro')"))
        await go(pg,'jeu-berceuse',700)
        pass
        check('… palier Intermédiaire, onglet morceaux', (await pg.evaluate("location.hash"))=='#palier-2-morceaux')
        await go(pg,'impro',600); check('impro fermée → palier 2', (await pg.evaluate("location.hash"))=='#palier-2-modes')
        # achat du palier 2
        await go(pg,'palier-2',500)
        await pg.screenshot(path="qa/out/tier-p2-locked.png", full_page=True)
        await pg.click('#tbuy'); await pg.wait_for_timeout(500)
        st=await pg.evaluate("[App.prof().coins, Tiers.open(App.prof(),2), Tiers.reached(App.prof(),2), Object.keys(App.prof().path||{}).length]")
        check('achat : 300 pièces, palier ouvert, parcours intact', st==[50,True,False,0], st)
        check('berceuse ouverte après achat', await pg.evaluate("Tiers.songOpen(App.prof(),Music.song('berceuse'))"))
        check('palier 3 pas achetable sans pièces', await pg.evaluate("(Tiers.buy(3), !Tiers.open(App.prof(),3))"))
        # accompagnement / vitesse
        await pg.evaluate("App.DB.input.accomp=true;App.DB.input.accStyle='orchestre';App.DB.input.gameSpeed=1.3;App.save()")
        await go(pg,'jeu-lune',700)
        acc=await pg.evaluate("[...document.querySelectorAll('[data-acc]')].map(b=>b.dataset.acc+':'+(b.dataset.lock||'')+':'+b.getAttribute('aria-pressed'))")
        check('orchestre verrouillé, retombe sur piano', 'orchestre:3:false' in acc and 'piano::true' in acc and 'groupe::false' in acc, acc)
        sp=await pg.evaluate("document.getElementById('speed').textContent")
        check('vitesse plafonnée à 100 %', sp.startswith('100'), sp)
        await pg.evaluate("document.getElementById('faster').click()"); await pg.wait_for_timeout(200)
        check('… et reste à 100 %', (await pg.evaluate("document.getElementById('speed').textContent")).startswith('100'))
        # accueil
        await go(pg,'accueil',600)
        hb=await pg.evaluate("[!!document.querySelector('.tier-bar'), document.querySelectorAll('.shortcuts .sc-tile').length, !!document.querySelector('.path-item')]")
        check('accueil : bandeau palier, 5 raccourcis, plus de liste de morceaux', hb==[True,5,False], hb)
        await pg.screenshot(path="qa/out/tier-home-t.png", full_page=True)
        # parcours
        await go(pg,'parcours',600)
        check('parcours : 4 paliers + courbe', await pg.evaluate("document.querySelectorAll('.tier-card').length===4 && !!document.querySelector('.tier-curve')"))
        await pg.evaluate("(()=>{const p=App.prof();p.tierHist={'2026-11-02':4,'2026-11-09':9,'2026-11-16':12,'2026-11-23':20,'2026-11-30':23};App.save()})()")
        await go(pg,'morceaux',300); await go(pg,'parcours',600)
        check('courbe dessinée', await pg.evaluate("!!document.querySelector('.tc-svg .tc-line')"))
        await pg.screenshot(path="qa/out/tier-parcours-t.png")
        # morceaux
        await go(pg,'morceaux',600)
        check('morceaux : paliers 3 et 4 résumés', await pg.evaluate("document.querySelectorAll('.tier-teaser').length===2"))
        check('lecture du jour ouverte (gardée), impro ouverte (palier acheté)', await pg.evaluate("!document.querySelector('.lv-card.locked')"))
        # mode développeur
        await go(pg,'reglages',600)
        for i in range(7): await pg.evaluate("[...document.querySelectorAll('.main .help')].pop().click()")
        await pg.wait_for_timeout(500)
        check('mode développeur activé', await pg.evaluate("App.DB.dev===true && !!document.getElementById('devall')"))
        await pg.click('#devall'); await pg.wait_for_timeout(300)
        check('tout débloquer : palier 4 ouvert, parcours intact', await pg.evaluate("Tiers.open(App.prof(),4) && Object.keys(App.prof().path||{}).length===0"))
        # sans lumières
        await pg.evaluate("App.DB.input.aides='aucune';App.DB.input.accomp=false;App.save()")
        await go(pg,'jeu-lune',700)
        check('aides « Aucune » choisies (ouvert à tous, plus réservé à Expert)', await pg.evaluate("document.querySelector('[data-aid=\"aucune\"]').getAttribute('aria-pressed')==='true'"))
        await pg.evaluate("document.getElementById('ggo').click()"); await pg.wait_for_timeout(1500)
        check('aucune touche guidée', await pg.evaluate("!document.querySelector('.target')"))
        await pg.evaluate("App.DB.input.aides='toutes';App.save()")
        await go(pg,'accueil',300); await go(pg,'jeu-lune',700); await pg.evaluate("document.getElementById('ggo').click()"); await pg.wait_for_timeout(1500)
        check('témoin : touches guidées sans le mode', await pg.evaluate("!!document.querySelector('.target')"))
        await pg.evaluate("App.DB.devAll=false;App.DB.dev=false;App.save()")
        # parcours normal : mondes 1 et 2 finis → Intermédiaire atteint
        await pg.evaluate("Niveau.place(App.prof(),2)")
        check('mondes 1-2 finis → Intermédiaire atteint', await pg.evaluate("Tiers.reached(App.prof(),2) && Tiers.level(App.prof()).n===2"))
        check('% Débutant ≥ 70', await pg.evaluate("Tiers.pct(App.prof(),1)>=70"), await pg.evaluate("Tiers.pct(App.prof(),1)"))
        # espace parent : courbe
        await go(pg,'parent-axel',600)
        check('espace parent : courbe', await pg.evaluate("!!document.querySelector('.tier-curve')"))
        # enfant : achat protégé par le code parent
        await ctx.close()
        ctx=await b.new_context(viewport={"width":412,"height":915}, device_scale_factor=2, has_touch=True)
        await ctx.add_init_script("setInterval(()=>{const b=document.querySelector('#tpok');if(b)b.click()},200)")
        pg=await ctx.new_page(); pg.on("pageerror",lambda e: errs.append(str(e)))
        await login(pg,'leonard'); await pg.evaluate("App.prof().coins=400;App.save()")
        await go(pg,'palier-2',600); await pg.click('#tbuy'); await pg.wait_for_timeout(400)
        check('enfant : code parent demandé', await pg.evaluate("!!document.querySelector('.gate')"))
        await pg.evaluate("document.getElementById('gateno').click()")
        check('… annulé : rien acheté', await pg.evaluate("!Tiers.open(App.prof(),2) && App.prof().coins===400"))
        await go(pg,'accueil',600)
        await pg.screenshot(path="qa/out/tier-home-kp.png", full_page=True)
        check('téléphone : rien ne déborde', await pg.evaluate("document.scrollingElement.scrollWidth<=innerWidth"))
        await go(pg,'palier-1',600); await pg.screenshot(path="qa/out/tier-p1-kp.png", full_page=True)
        await go(pg,'palier-4',600); await pg.screenshot(path="qa/out/tier-p4-kp.png", full_page=True)
        check('téléphone palier : rien ne déborde', await pg.evaluate("document.scrollingElement.scrollWidth<=innerWidth"))
        await go(pg,'parcours',600); await pg.screenshot(path="qa/out/tier-parcours-kp.png")
        check('erreurs', not errs, errs[:3])
        await b.close()
    print('TOTAL', sum(res), '/', len(res))
asyncio.run(main())
