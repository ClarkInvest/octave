import os
import asyncio, json
from playwright.async_api import async_playwright
U="http://localhost:8770/index.html"
AUTO_D=open('qa/out/v12.py').read().split('AUTO_D="""')[1].split('"""')[0]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("CHROME","/usr/bin/google-chrome"), args=["--autoplay-policy=no-user-gesture-required"])
        ctx=await b.new_context(viewport={"width":1280,"height":800})
        await ctx.add_init_script("setInterval(()=>{const b=document.querySelector('#tpok');if(b)b.click()},300)")
        pg=await ctx.new_page(); errs=[]; pg.on("pageerror",lambda e: errs.append(str(e)))
        await pg.goto(U+"#qui"); await pg.wait_for_timeout(400)
        await pg.evaluate("localStorage.clear()"); await pg.goto(U+"?z=1#qui"); await pg.wait_for_timeout(400)
        await pg.click('.who-card[data-id="leonard"]'); await pg.wait_for_timeout(300)
        await pg.evaluate("App.DB.dev=true;App.DB.devAll=true;App.DB.input.source='ecran';App.DB.input.countdown=0;App.save()")
        # play lune in defi badly: auto-play but skip bars 3-4 -> spot
        await pg.goto(U+"?z=2#jeu-lune"); await pg.wait_for_timeout(500)
        await pg.click('[data-gm="defi"]'); await pg.wait_for_timeout(200)
        await pg.click('#ggo'); await pg.wait_for_timeout(100)
        await pg.evaluate(AUTO_D.replace("if(n.auto||done.has(n))return;","if(n.auto||done.has(n))return;if(n.t>=8&&n.t<16)return;"))
        await pg.wait_for_selector('.g-stars', timeout=90000); await pg.evaluate("clearInterval(window.__auto)")
        print('review list', await pg.evaluate("JSON.stringify(App.prof().review)"))
        await pg.screenshot(path="qa/out/rv-result.png")
        # make it due now
        await pg.evaluate("App.prof().review.forEach(x=>x.due=Date.now()-1000);App.prof().daily=null;App.save()")
        await pg.goto(U+"?z=3#morceaux"); await pg.wait_for_timeout(600)
        await pg.screenshot(path="qa/out/rv-songs.png")
        print('daily', await pg.evaluate("JSON.stringify(Daily.plan().items.map(i=>[i.id,i.title,i.href]))"))
        await pg.goto(U+"?z=4#accueil"); await pg.wait_for_timeout(600)
        await pg.screenshot(path="qa/out/rv-home.png", full_page=True)
        it = await pg.evaluate("Review.href(Review.due()[0])")
        await pg.goto(U+"?z=5"+it); await pg.wait_for_timeout(600)
        await pg.screenshot(path="qa/out/rv-ready.png")
        print('speed', await pg.evaluate("document.getElementById('speed').textContent"), 'gameSpeed', await pg.evaluate("App.DB.input.gameSpeed"))
        await pg.click('#ggo'); await pg.wait_for_timeout(100); await pg.evaluate(AUTO_D)
        await pg.wait_for_selector('.g-stars', timeout=120000); await pg.evaluate("clearInterval(window.__auto)")
        await pg.wait_for_timeout(500)
        await pg.screenshot(path="qa/out/rv-done.png")
        print('after', await pg.evaluate("JSON.stringify(App.prof().review)"), await pg.evaluate("JSON.stringify(App.prof().daily.done)"), 'gameSpeed', await pg.evaluate("App.DB.input.gameSpeed"))
        # lecture
        lv = await pg.evaluate("Lecture.href()")
        print('lecture', lv, await pg.evaluate("Music.song(Lecture.todayId()).rh"))
        await pg.goto(U+"?z=6"+lv); await pg.wait_for_timeout(700)
        await pg.screenshot(path="qa/out/lv-ready.png")
        await pg.click('#ggo'); await pg.wait_for_timeout(100)
        await pg.evaluate("""(()=>{clearInterval(window.__auto);window.__auto=setInterval(()=>{const ok=Engine.expect;if(!ok)return;for(let m=36;m<=96;m++){if(ok(m)){Engine.screen.down(m);setTimeout(()=>Engine.screen.up(m),40);return}}},350)})()""")
        await pg.wait_for_timeout(2500)
        await pg.screenshot(path="qa/out/lv-run.png")
        await pg.wait_for_selector('.g-stars', timeout=90000); await pg.evaluate("clearInterval(window.__auto)")
        await pg.screenshot(path="qa/out/lv-done.png")
        print('songs keys', await pg.evaluate("Object.keys(App.prof().songs)"), await pg.evaluate("JSON.stringify(App.prof().daily.done)"))
        # adult profile lecture with LH
        for d in ['20261201','20261202','20261203','20261204']:
            print(d, await pg.evaluate("(()=>{const s=Lecture.make('lv%sx1');return s.hand+' '+s.rh})()"%d))
        print('errors', errs)
        await b.close()
asyncio.run(main())
