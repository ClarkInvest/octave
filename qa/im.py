import os
import asyncio
from playwright.async_api import async_playwright
U="http://localhost:8770/index.html"
AUTO_D=open('qa/out/v12.py').read().split('AUTO_D="""')[1].split('"""')[0]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("CHROME","/usr/bin/google-chrome"), args=["--autoplay-policy=no-user-gesture-required"])
        for who,vp,tag in [('leonard',{"width":1280,"height":800},'t'),('axel',{"width":412,"height":915},'p')]:
            ctx=await b.new_context(viewport=vp, device_scale_factor=1 if tag=='t' else 2)
            await ctx.add_init_script("setInterval(()=>{const b=document.querySelector('#tpok');if(b)b.click()},300)")
            pg=await ctx.new_page(); errs=[]; pg.on("pageerror",lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append(m.text) if m.type=='error' else None)
            await pg.goto(U+"#qui"); await pg.wait_for_timeout(400)
            await pg.evaluate("localStorage.clear()"); await pg.goto(U+"?z=1#qui"); await pg.wait_for_timeout(400)
            await pg.click('.who-card[data-id="%s"]'%who); await pg.wait_for_timeout(300)
            await pg.evaluate("(()=>{const p=App.prof();p.ladder=p.ladder||{};Music.SONGS.forEach(s=>{p.ladder[s.id]={done:{},cur:'libre'}});App.save()})()")
            await pg.evaluate("App.DB.dev=true;App.DB.devAll=true;App.DB.input.source='ecran';App.DB.input.countdown=0;App.save()")
            await pg.goto(U+"?z=2#morceaux"); await pg.wait_for_timeout(600)
            await pg.screenshot(path="qa/out/im-%s-songs.png"%tag, full_page=False)
            await pg.goto(U+"?z=3#impro"); await pg.wait_for_timeout(500)
            await pg.click('#igo'); await pg.wait_for_timeout(2600)
            for m in [60,64,67,69,72,61]*6:
                await pg.evaluate("(m)=>{Engine.screen.down(m);setTimeout(()=>Engine.screen.up(m),120)}", m); await pg.wait_for_timeout(60)
            await pg.screenshot(path="qa/out/im-%s-run.png"%tag)
            await pg.click('[data-st="blues"]'); await pg.wait_for_timeout(1500)
            await pg.screenshot(path="qa/out/im-%s-blues.png"%tag)
            await pg.click('#igo'); await pg.wait_for_timeout(400)
            print(tag, await pg.evaluate("document.querySelector('.im-res')&&document.querySelector('.im-res').textContent"))
            # accompaniment style
            await pg.goto(U+"?z=4#jeu-lune"); await pg.wait_for_timeout(500)
            await pg.evaluate("document.querySelector('details.g-more').open=true")
            if not await pg.evaluate("document.getElementById('gaccomp').checked"): await pg.click('#gaccomp'); await pg.wait_for_timeout(300)
            await pg.click('[data-acc="groupe"]'); await pg.wait_for_timeout(300)
            await pg.screenshot(path="qa/out/im-%s-acc.png"%tag)
            await pg.click('[data-gm="defi"]'); await pg.wait_for_timeout(300)
            await pg.click('#ggo'); await pg.wait_for_timeout(100); await pg.evaluate(AUTO_D)
            await pg.wait_for_timeout(4000)
            print('drum', await pg.evaluate("1"))
            await pg.evaluate("clearInterval(window.__auto)")
            print('errors', errs)
            await ctx.close()
        await b.close()
asyncio.run(main())
