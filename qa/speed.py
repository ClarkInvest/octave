import os
import asyncio
from playwright.async_api import async_playwright
U="http://localhost:8770/index.html"
res=[]
def check(n, ok, info=''): res.append(bool(ok)); print(('PASS ' if ok else 'FAIL ')+n, info)
async def go(pg,h,ms=600):
    await pg.evaluate("location.hash='#accueil'"); await pg.wait_for_timeout(200)
    await pg.evaluate("location.hash='#%s'"%h); await pg.wait_for_timeout(ms)
sp = lambda pg: pg.evaluate("document.getElementById('speed').textContent.trim()")
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("CHROME","/usr/bin/google-chrome"))
        pg=await b.new_page(viewport={"width":1280,"height":800}); errs=[]; pg.on("pageerror",lambda e: errs.append(str(e)))
        await pg.goto(U+"#qui"); await pg.evaluate("localStorage.clear()"); await pg.goto(U+"?z=1#qui"); await pg.wait_for_timeout(400)
        await pg.click('.who-card[data-id="axel"]'); await pg.wait_for_timeout(300)
        await pg.evaluate("(()=>{const p=App.prof();p.ladder=p.ladder||{};Music.SONGS.forEach(s=>{p.ladder[s.id]={done:{},cur:'libre'}});App.save()})()")  # anciens tests : réglages libres
        await pg.evaluate("App.DB.dev=true;App.DB.devAll=true;App.save()")
        await go(pg,'jeu-lune'); check('départ à 100 %', await sp(pg)=='100 %', await sp(pg))
        await pg.click('#slower'); await pg.wait_for_timeout(100); check('− : 95 %', await sp(pg)=='95 %', await sp(pg))
        await pg.click('#slower'); await pg.wait_for_timeout(100); check('− : 90 %', await sp(pg)=='90 %', await sp(pg))
        await pg.click('#faster'); await pg.wait_for_timeout(100); check('+ : 95 %', await sp(pg)=='95 %', await sp(pg))
        await go(pg,'jeu-gamme'); check('autre morceau : 100 % (la vitesse ne déborde plus)', await sp(pg)=='100 %', await sp(pg))
        await go(pg,'jeu-lune'); check('retour sur le premier : sa vitesse est gardée (95 %)', await sp(pg)=='95 %', await sp(pg))
        await pg.evaluate("App.prof().practice.joie={speed:0.96};App.save()")
        await go(pg,'jeu-joie'); check('ancienne vitesse 96 % → arrondie à 95 %', await sp(pg)=='95 %', await sp(pg))
        await pg.evaluate("Coach.go({id:'t',href:'#jeu-joie2',prep:{song:'joie2',hand:'gauche',speed:0.75}})"); await pg.wait_for_timeout(700)
        check('conseil du coach : 75 % appliqué', await sp(pg)=='75 %', await sp(pg))
        await pg.evaluate("Coach.go({id:'t2',href:'#jeu-joie2',prep:{song:'joie2',mode:'defi'}})"); await pg.evaluate("location.hash='#accueil'"); await pg.wait_for_timeout(200); await pg.evaluate("location.hash='#jeu-joie2'"); await pg.wait_for_timeout(700)
        check('conseil sans vitesse : retour à 100 %', await sp(pg)=='100 %', await sp(pg))
        await go(pg,'jeu-elise')
        await pg.evaluate("for(let i=0;i<6;i++)document.getElementById('faster').click()"); await pg.wait_for_timeout(100)
        v=await sp(pg); check('toujours un multiple de 5', int(v.split()[0])%5==0, v)
        check('erreurs', not errs, errs[:2])
        await b.close()
    print('TOTAL', sum(res), '/', len(res))
asyncio.run(main())
