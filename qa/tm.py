import os
import asyncio
from playwright.async_api import async_playwright
U="http://localhost:8770/index.html"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("CHROME","/usr/bin/google-chrome"))
        for vp,tag in [({"width":1280,"height":800},'t'),({"width":412,"height":915},'p')]:
            ctx=await b.new_context(viewport=vp, device_scale_factor=1 if tag=='t' else 2)
            pg=await ctx.new_page(); errs=[]; pg.on("pageerror",lambda e: errs.append(str(e)))
            await pg.goto(U+"#qui"); await pg.evaluate("localStorage.clear()"); await pg.goto(U+"?z=1#qui"); await pg.wait_for_timeout(400)
            await pg.click('.who-card[data-id="leonard"]'); await pg.wait_for_timeout(300)
            # mark worlds 1-2 done and 3 steps of world 3
            await pg.evaluate("(()=>{const p=App.prof();Niveau.place(p,2);const w=Path.WORLDS[2];Path.mainSteps(w).slice(0,4).forEach(s=>p.path[s.id]={at:1});p.placed=null;App.save()})()")
            await pg.goto(U+"?z=2#parcours"); await pg.wait_for_timeout(700)
            await pg.screenshot(path="qa/out/tm-%s.png"%tag, full_page=True)
            print(tag, errs)
            await ctx.close()
        await b.close()
asyncio.run(main())
