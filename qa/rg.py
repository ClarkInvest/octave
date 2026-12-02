import os
import asyncio
from playwright.async_api import async_playwright
U="http://localhost:8770/index.html"
AUTO_D=open('qa/out/v12.py').read().split('AUTO_D="""')[1].split('"""')[0]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("CHROME","/usr/bin/google-chrome"), args=["--autoplay-policy=no-user-gesture-required"])
        for who,vp,tag in [('axel',{"width":1280,"height":800},'t'),('leonard',{"width":412,"height":915},'p')]:
            ctx=await b.new_context(viewport=vp, device_scale_factor=1 if tag=='t' else 2)
            await ctx.add_init_script("setInterval(()=>{const b=document.querySelector('#tpok');if(b)b.click()},300)")
            pg=await ctx.new_page(); errs=[]; pg.on("pageerror",lambda e: errs.append(str(e)))
            await pg.goto(U+"#qui"); await pg.wait_for_timeout(400)
            await pg.evaluate("localStorage.clear()"); await pg.goto(U+"?z=1#qui"); await pg.wait_for_timeout(400)
            await pg.click('.who-card[data-id="%s"]'%who); await pg.wait_for_timeout(300)
            await pg.evaluate("(()=>{const p=App.prof();p.ladder=p.ladder||{};Music.SONGS.forEach(s=>{p.ladder[s.id]={done:{},cur:'libre'}});App.save()})()")
            await pg.evaluate("App.DB.dev=true;App.DB.devAll=true;App.DB.input.source='ecran';App.DB.input.countdown=0;App.DB.input.gameMode='defi';App.save()")
            await pg.goto(U+"?z=2#jeu-jacques"); await pg.wait_for_timeout(500)
            await pg.click('#ggo'); await pg.wait_for_timeout(100)
            # jittery play: skip some notes in bars 3-4, late in bar 5
            await pg.evaluate(AUTO_D.replace("if(n.auto||done.has(n))return;","if(n.auto||done.has(n))return;if(n.t>=8&&n.t<12&&Math.random()<.6){done.add(n);return}").replace("Math.abs(n.t-G.beat)<0.06","Math.abs(n.t-G.beat-(n.t>=16&&n.t<20?0.15:0))<0.06"))
            await pg.wait_for_selector('.g-stars', timeout=120000); await pg.evaluate("clearInterval(window.__auto)")
            await pg.wait_for_timeout(2500)
            await pg.screenshot(path="qa/out/rg-%s.png"%tag)
            print('replayT', await pg.evaluate("1"))
            print(tag, 'rec', await pg.evaluate("document.querySelectorAll('.rg rect').length"), 'btns', await pg.evaluate("!!document.getElementById('gmine')"))
            await pg.click('#gmine'); await pg.wait_for_timeout(1500)
            print('demo keys', await pg.evaluate("document.querySelectorAll('#gkbd .demo').length"))
            await pg.click('#gmodel'); await pg.wait_for_timeout(800)
            print('errors', errs)
            await ctx.close()
        await b.close()
asyncio.run(main())
