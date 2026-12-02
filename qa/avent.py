import os
import asyncio, sys
from playwright.async_api import async_playwright
U="http://localhost:8770/index.html"
AUTO_D=open('qa/out/v12.py').read().split('AUTO_D="""')[1].split('"""')[0]
res=[]
def check(n, ok, info=''): res.append(ok); print(('PASS ' if ok else 'FAIL ')+n, info)
async def setup(b, who, day, vp={"width":1280,"height":800}, dsf=1):
    ctx=await b.new_context(viewport=vp, device_scale_factor=dsf)
    await ctx.add_init_script("setInterval(()=>{const b=document.querySelector('#tpok');if(b)b.click()},300)")
    pg=await ctx.new_page(); errs=[]; pg.on("pageerror",lambda e: errs.append(str(e)))
    await pg.goto(U+"#qui"); await pg.evaluate("localStorage.clear()")
    await pg.evaluate("(d)=>localStorage.setItem('octave.today', d)", day)
    await pg.goto(U+"?z=1#qui"); await pg.wait_for_timeout(400)
    await pg.click('.who-card[data-id="%s"]'%who); await pg.wait_for_timeout(300)
    await pg.evaluate("App.DB.input.source='ecran';App.DB.input.countdown=0;App.DB.input.gameMode='defi';App.save()")
    return ctx, pg, errs
async def play(pg, sid):
    await pg.goto(U+"?z=9#jeu-"+sid); await pg.wait_for_timeout(500)
    await pg.click('#ggo'); await pg.wait_for_timeout(100); await pg.evaluate(AUTO_D)
    await pg.wait_for_selector('.g-stars', timeout=150000); await pg.evaluate("clearInterval(window.__auto)"); await pg.wait_for_timeout(1200)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("CHROME","/usr/bin/google-chrome"), args=["--autoplay-policy=no-user-gesture-required"])
        # veille : teaser
        ctx,pg,errs=await setup(b,'leonard','2026-11-30')
        await pg.goto(U+"?z=2#accueil"); await pg.wait_for_timeout(500)
        t = await pg.evaluate("(document.querySelector('.avent-home')||{}).innerText||''")
        check('teaser 30 nov', 'demain' in t.lower(), t[:80])
        await pg.goto(U+"?z=3#avent"); await pg.wait_for_timeout(500)
        await pg.click('[data-day="1"]'); await pg.wait_for_timeout(300)
        check('case 1 fermée le 30 nov', not await pg.evaluate("App.prof().avent && App.prof().avent.open && App.prof().avent.open[1]"))
        await ctx.close()
        # 5 décembre, Léonard
        ctx,pg,errs=await setup(b,'leonard','2026-12-05')
        await pg.goto(U+"?z=4#avent"); await pg.wait_for_timeout(600)
        await pg.screenshot(path="qa/out/avent-t.png")
        c0 = await pg.evaluate("App.prof().coins||0")
        await pg.click('[data-day="1"]'); await pg.wait_for_timeout(900)
        await pg.screenshot(path="qa/out/avent-open1.png")
        check('case 1 -> bonnet', await pg.evaluate("!!(App.prof().owned||{})['bonnet']"))
        await pg.evaluate("document.querySelector('.av-close') && document.querySelector('.av-close').click()")
        await pg.click('[data-day="2"]'); await pg.wait_for_timeout(700)
        check('case 2 -> pièces', await pg.evaluate("App.prof().coins||0") >= c0 + 30)
        await pg.evaluate("document.querySelector('.av-close') && document.querySelector('.av-close').click()")
        await pg.click('[data-day="3"]'); await pg.wait_for_timeout(700)
        check('case 3 -> chant débloqué', await pg.evaluate("!!Music.song('deck') && Avent.unlocked('deck')"))
        await pg.evaluate("document.querySelector('.av-close') && document.querySelector('.av-close').click()")
        await pg.click('[data-day="6"]'); await pg.wait_for_timeout(300)
        check('case 6 future fermée', not await pg.evaluate("!!(App.prof().avent.open||{})[6]"))
        await pg.click('[data-day="4"]'); await pg.wait_for_timeout(700)
        check('case 4 défi en attente', await pg.evaluate("!!App.prof().avent.open[4] && !App.prof().avent.done[4]"))
        c1 = await pg.evaluate("App.prof().coins||0")
        await play(pg, 'wish-libre')  # comme le lien de la case 4
        check('défi 4 réussi', await pg.evaluate("!!App.prof().avent.done[4]"))
        await pg.goto(U+"?z=5#morceaux"); await pg.wait_for_timeout(500)
        check('Deck the Halls dans les morceaux', 'Deck the Halls' in await pg.evaluate("document.body.innerText"))
        await pg.goto(U+"?z=6#accueil"); await pg.wait_for_timeout(500)
        await pg.screenshot(path="qa/out/avent-home.png")
        check('erreurs (5 déc)', not errs, errs)
        await ctx.close()
        # 24 décembre, Axel, téléphone
        ctx,pg,errs=await setup(b,'axel','2026-12-24',{"width":412,"height":915},2)
        await pg.goto(U+"?z=7#avent"); await pg.wait_for_timeout(600)
        await pg.screenshot(path="qa/out/avent-p.png")
        await pg.click('[data-day="24"]'); await pg.wait_for_timeout(800)
        await pg.screenshot(path="qa/out/avent-open24.png")
        await play(pg, 'doucenuit-libre')  # le concert se joue en Défi : en « Libre » ou dans une étape Défi
        check('concert de Noël réussi', await pg.evaluate("!!App.prof().avent.done[24]"))
        check('trophée Noël', await pg.evaluate("!!(App.prof().trophies||{}).avent"))
        check('erreurs (24 déc)', not errs, errs)
        await ctx.close(); await b.close()
    print('TOTAL', sum(res), '/', len(res))
asyncio.run(main())
