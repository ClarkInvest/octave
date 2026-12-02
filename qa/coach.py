import os
import asyncio
from playwright.async_api import async_playwright
U="http://localhost:8770/index.html"
AUTO_D=open('qa/out/v12.py').read().split('AUTO_D="""')[1].split('"""')[0]
res=[]
def check(n, ok, info=''): res.append(ok); print(('PASS ' if ok else 'FAIL ')+n, info)
SEED = """(()=>{const p=App.prof();const c=Coach.state(p);const now=Date.now();
c.log=[0,1,2].map(i=>({k:'song',song:'joie2',acc:70,stars:1,mode:'tranquille',both:true,hands:{d:{n:30,bad:2},g:{n:20,bad:9}},at:now-(3-i)*3600e3,h:18}));
p.songs=Object.assign(p.songs||{},{joie2:{stars:1,acc:70,mode:'tranquille'}});p.daily=null;App.save();})()"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("CHROME","/usr/bin/google-chrome"), args=["--autoplay-policy=no-user-gesture-required"])
        for who,vp,dsf,tag in [('leonard',{"width":1280,"height":800},1,'t'),('axel',{"width":412,"height":915},2,'p')]:
            ctx=await b.new_context(viewport=vp, device_scale_factor=dsf)
            await ctx.add_init_script("setInterval(()=>{const b=document.querySelector('#tpok');if(b)b.click()},300)")
            pg=await ctx.new_page(); errs=[]; pg.on("pageerror",lambda e: errs.append(str(e)))
            await pg.goto(U+"#qui"); await pg.evaluate("localStorage.clear()"); await pg.evaluate("localStorage.setItem('octave.today','2026-12-06')")
            await pg.goto(U+"?z=1#qui"); await pg.wait_for_timeout(400); await pg.click('.who-card[data-id="%s"]'%who); await pg.wait_for_timeout(300)
            await pg.evaluate("App.DB.input.source='ecran';App.DB.input.countdown=0;App.save()")
            await pg.evaluate(SEED)
            sug = await pg.evaluate("Coach.suggest().map(s=>s.id)")
            check(tag+' règle main gauche', 'main-g' in sug, sug)
            await pg.goto(U+"?z=2#accueil"); await pg.wait_for_timeout(600)
            await pg.screenshot(path="qa/out/coach-%s-home.png"%tag, full_page=True)
            items = await pg.evaluate("JSON.stringify(Daily.plan().items.map(i=>i.id))")
            check(tag+' séance : conseil du coach en 1er', items.startswith('["coach"'), items)
            check(tag+' bulle dans la carte', await pg.evaluate("!!document.querySelector('.daily .coach-tip')"))
            check(tag+' bilan du dimanche', await pg.evaluate("!!document.querySelector('.coach-week') && document.querySelectorAll('.coach-tip').length===1"))
            # refuse: trop dur
            await pg.click('.daily .coach-tip [data-cno]'); await pg.wait_for_timeout(200)
            await pg.click('.daily .coach-tip [data-why="dur"]'); await pg.wait_for_timeout(300)
            txt = await pg.evaluate("document.querySelector('.daily .coach-tip').innerText")
            dc = await pg.evaluate("JSON.stringify(App.prof().daily.coach)")
            check(tag+' trop dur -> plus simple', 'facile' in dc or 'revoir' in dc, dc[:120])
            await pg.wait_for_timeout(1600)
            await pg.screenshot(path="qa/out/coach-%s-refus.png"%tag)
            # go via daily item
            await pg.evaluate("(()=>{const a=[...document.querySelectorAll('.dj-list a')][0];a.click()})()"); await pg.wait_for_timeout(700)
            h = await pg.evaluate("location.hash"); pr = await pg.evaluate("JSON.stringify([(App.prof().practice||{})['joie2']||{},(App.prof().ladder||{})['joie2']||{}, document.querySelector('.lad.cur')&&document.querySelector('.lad.cur').dataset.lad])")
            check(tag+' conseil appliqué (réglages préparés)', h.startswith('#jeu-joie2') and ('droite' in pr or '"to":2' in pr or '"rh"' in pr or '"lh"' in pr), (h, pr, dc[:160]))
            await pg.screenshot(path="qa/out/coach-%s-game.png"%tag)
            # pas envie on result card after playing
            await pg.evaluate("App.prof().practice={};App.DB.input.gameSpeed=1;App.save()")
            await pg.goto(U+"?z=3#jeu-joie2"); await pg.wait_for_timeout(500)
            await pg.click('#ggo'); await pg.wait_for_timeout(100)
            await pg.evaluate("""(()=>{clearInterval(window.__auto);window.__auto=setInterval(()=>{const ok=Engine.expect;if(!ok)return;let ms=[];for(let m=30;m<=96;m++){if(ok(m))ms.push(m)}if(!ms.length)return;if(Math.random()<0.25){const w=ms[0]+1;Engine.screen.down(w);setTimeout(()=>Engine.screen.up(w),40)}ms.forEach(m=>{Engine.screen.down(m);setTimeout(()=>Engine.screen.up(m),60)})},260)})()""")
            await pg.wait_for_selector('.g-stars', timeout=150000); await pg.evaluate("clearInterval(window.__auto)"); await pg.wait_for_timeout(600)
            last = await pg.evaluate("JSON.stringify(Coach.state().log.slice(-1)[0])")
            check(tag+' journal : mains et confusions', '"hands"' in last and '"conf"' in last, last[:160])
            has = await pg.evaluate("!!document.querySelector('.g-card .coach-tip')")
            check(tag+' bulle sur le résultat (ou passage difficile à la place)', has or await pg.evaluate("!!document.querySelector('.g-card .stuck')"))
            await pg.screenshot(path="qa/out/coach-%s-result.png"%tag)
            if has:
                await pg.click('.g-card .coach-tip [data-cno]'); await pg.wait_for_timeout(200)
                await pg.click('.g-card .coach-tip [data-why="envie"]'); await pg.wait_for_timeout(300)
                check(tag+' pas envie -> refus mémorisé', await pg.evaluate("Object.keys(Coach.state().refuse).length>0"))
            check(tag+' erreurs', not errs, errs)
            await ctx.close()
        await b.close()
    print('TOTAL', sum(res), '/', len(res))
asyncio.run(main())
