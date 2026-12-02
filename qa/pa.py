import os
import asyncio
from playwright.async_api import async_playwright
U="http://localhost:8770/index.html"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("CHROME","/usr/bin/google-chrome"))
        for vp,tag in [({"width":1280,"height":800},'t'),({"width":412,"height":915},'p')]:
            ctx=await b.new_context(viewport=vp, device_scale_factor=1 if tag=='t' else 2)
            await ctx.add_init_script("setInterval(()=>{const b=document.querySelector('#tpok');if(b)b.click()},300)")
            pg=await ctx.new_page(); errs=[]; pg.on("pageerror",lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append(m.text) if m.type=='error' else None)
            await pg.goto(U+"#qui"); await pg.evaluate("localStorage.clear()"); await pg.goto(U+"?z=1#qui"); await pg.wait_for_timeout(400)
            await pg.click('.who-card[data-id="axel"]'); await pg.wait_for_timeout(300)
            await pg.evaluate("App.DB.dev=true;App.DB.devAll=true;App.DB.input.source='ecran';App.save()")
            # simulate practice log for leonard
            await pg.evaluate("""(()=>{const L=App.DB.profiles.find(x=>x.id==='leonard');L.log={};for(let i=0;i<7;i++){const d=new Date();d.setDate(d.getDate()-i);const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');L.log[k]=[600,0,900,420,1200,300,780][i]};L.coins=260;App.save()})()""")
            await pg.goto(U+"?z=2#parent"); await pg.wait_for_timeout(500)
            await pg.click('[data-idea="0"]'); await pg.click('#pform button[type=submit]'); await pg.wait_for_timeout(300)
            await pg.click('[data-idea="2"]'); await pg.click('#pform button[type=submit]'); await pg.wait_for_timeout(300)
            await pg.screenshot(path="qa/out/pa-%s-1.png"%tag, full_page=True)
            # switch to leonard, claim in shop
            await pg.goto(U+"?z=3#qui"); await pg.wait_for_timeout(300); await pg.click('.who-card[data-id="leonard"]'); await pg.wait_for_timeout(300)
            await pg.goto(U+"?z=4#accueil"); await pg.wait_for_timeout(500)
            print(tag, 'kid home card', await pg.evaluate("document.querySelector('.gift-home')&&document.querySelector('.gift-home').innerText"))
            await pg.goto(U+"?z=5#boutique"); await pg.wait_for_timeout(500)
            await pg.click('[data-claim]'); await pg.wait_for_timeout(100); await pg.click('[data-claim]'); await pg.wait_for_timeout(500)
            await pg.screenshot(path="qa/out/pa-%s-shop.png"%tag)
            print('coins', await pg.evaluate("App.prof().coins"), 'claims', await pg.evaluate("JSON.stringify(App.DB.claims.map(c=>[c.title,c.status]))"))
            await pg.goto(U+"?z=6#parent"); await pg.wait_for_timeout(400)
            print('gate', await pg.evaluate("!!document.getElementById('pgate')"))
            q = await pg.evaluate("document.querySelector('#pgate .help').textContent")
            import re; a,b2 = map(int, re.findall(r'(\d+) × (\d+)', q)[0])
            await pg.fill('#pans', str(a*b2)); await pg.click('#pgate button'); await pg.wait_for_timeout(400)
            await pg.screenshot(path="qa/out/pa-%s-claims.png"%tag)
            await pg.click('[data-ok]'); await pg.wait_for_timeout(300)
            print('after', await pg.evaluate("JSON.stringify(App.DB.claims.map(c=>[c.title,c.status]))"))
            print('errors', errs)
            await ctx.close()
        await b.close()
asyncio.run(main())
