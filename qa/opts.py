import asyncio
from playwright.async_api import async_playwright
from PIL import Image, ImageChops
U="http://localhost:8770/index.html"
OPTS=[('fingers','fingers'),('zones','zones'),('staffNames','names'),('hands','hands'),('accomp','accomp'),('metro','metro')]
async def shot(pg, extra, tag, song='joie2', mode='defi'):
    await pg.evaluate("location.hash='#accueil'"); await pg.wait_for_timeout(200)
    await pg.evaluate("(()=>{const i=App.DB.input;i.fingers=true;i.zones=true;i.staffNames=false;i.hands=false;i.accomp=false;i.metro=true;i.gameMode='%s';Object.assign(i,%s);App.save()})()"%(mode,extra))
    await pg.evaluate("location.hash='#jeu-%s'"%song); await pg.wait_for_timeout(700)
    await pg.evaluate("window.__snd=0;const _p=Engine.sound.play.bind(Engine.sound);Engine.sound.play=(m,v)=>{window.__snd++;return _p(m,v)}")
    await pg.click('#ggo'); await pg.wait_for_timeout(2600)
    await pg.evaluate("(()=>{const r=window;})()")
    await pg.screenshot(path='qa/out/opt/%s.png'%tag)
    n=await pg.evaluate("window.__snd")
    return n
async def main():
    import os; os.makedirs('qa/out/opt',exist_ok=True)
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("CHROME","/usr/bin/google-chrome"), args=["--autoplay-policy=no-user-gesture-required","--enable-unsafe-swiftshader","--use-angle=swiftshader","--ignore-gpu-blocklist"])
        pg=await b.new_page(viewport={"width":1280,"height":800})
        await pg.goto(U+"#qui"); await pg.evaluate("localStorage.clear()"); await pg.goto(U+"?z=1#qui"); await pg.wait_for_timeout(400)
        await pg.click('.who-card[data-id="axel"]'); await pg.wait_for_timeout(300)
        await pg.evaluate("App.DB.dev=true;App.DB.devAll=true;App.DB.input.source='ecran';App.DB.input.countdown=0;App.save()")
        base=await shot(pg,'{}','base')
        for key,name in OPTS:
            val='false' if key in ('fingers','zones','metro') else 'true'
            n=await shot(pg,'{%s:%s}'%(key,val),name)
            a=Image.open('qa/out/opt/base.png').convert('RGB'); c=Image.open('qa/out/opt/%s.png'%name).convert('RGB')
            d=ImageChops.difference(a,c).convert('L').point(lambda x:255 if x>40 else 0)
            print(name, '→', val, 'pixels changés:', sum(1 for x in d.getdata() if x), 'sons:', base, '→', n)
        await b.close()
asyncio.run(main())
