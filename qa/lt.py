import os
import asyncio, sys
from playwright.async_api import async_playwright
U="http://localhost:8770/index.html"
async def main():
    who = sys.argv[1] if len(sys.argv)>1 else 'leonard'
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("CHROME","/usr/bin/google-chrome"), args=["--autoplay-policy=no-user-gesture-required"])
        for vp,tag in [({"width":1280,"height":800},'t'),({"width":412,"height":915},'p')]:
            ctx=await b.new_context(viewport=vp, device_scale_factor=1 if tag=='t' else 2)
            await ctx.add_init_script("setInterval(()=>{const b=document.querySelector('#tpok');if(b)b.click()},300)")
            pg=await ctx.new_page(); errs=[]; pg.on("pageerror",lambda e: errs.append(str(e)))
            await pg.goto(U+"#qui"); await pg.wait_for_timeout(400)
            await pg.evaluate("localStorage.clear()"); await pg.goto(U+"?z=1#qui"); await pg.wait_for_timeout(400)
            await pg.click('.who-card[data-id="%s"]'%who); await pg.wait_for_timeout(300)
            await pg.evaluate("App.DB.dev=true;App.DB.devAll=true;App.DB.input.source='ecran';App.save()")
            await pg.goto(U+"?z=2#parcours"); await pg.wait_for_timeout(500)
            await pg.screenshot(path="qa/out/lt-%s-%s-parcours.png"%(who,tag))
            await pg.goto(U+"?z=3#niveau"); await pg.wait_for_timeout(500)
            await pg.screenshot(path="qa/out/lt-%s-%s-intro.png"%(who,tag))
            qn={}
            for it in range(80):
                if await pg.evaluate("!!document.querySelector('#lcard a.btn')"): break
                if await pg.evaluate("!!document.getElementById('lmsg')"):
                    st = await pg.evaluate("[...document.querySelectorAll('.lt-steps span')].findIndex(x=>x.classList.contains('now'))")
                    qn[st]=qn.get(st,0)+1
                    if qn[st]==2 and st in (1,3): await pg.screenshot(path="qa/out/lt-%s-%s-q%d.png"%(who,tag,st))
                    wrong = (st==3) or (st==1 and qn[st]==1)
                    await pg.evaluate("""(w)=>{const m=[];for(let k=41;k<=76;k++)if(Engine.expect(k))m.push(k);const tgt=w?[m[0]+1,m[0]+1]:m;tgt.forEach((k,i)=>setTimeout(()=>{Engine.screen.down(k);setTimeout(()=>Engine.screen.up(k),40)},i*150))}""", wrong)
                    await pg.wait_for_timeout(2000 if wrong else 1000)
                elif await pg.evaluate("!!document.getElementById('lgo')"):
                    await pg.click('#lgo'); await pg.wait_for_timeout(300)
            await pg.wait_for_timeout(500)
            await pg.screenshot(path="qa/out/lt-%s-%s-result.png"%(who,tag))
            print(tag, 'placed', await pg.evaluate("JSON.stringify(App.prof().placed)"), 'current', await pg.evaluate("Path.current(App.prof()).id"), 'text', (await pg.evaluate("document.getElementById('lcard').innerText"))[:200].replace('\n',' | '))
            print('errors', errs)
            await ctx.close()
        await b.close()
asyncio.run(main())
