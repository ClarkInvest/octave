import os
import asyncio
from playwright.async_api import async_playwright
U="http://localhost:8770/index.html"
res=[]
def check(n, ok, info=''): res.append(bool(ok)); print(('PASS ' if ok else 'FAIL ')+n, info)
def auto(pw): return """(()=>{clearInterval(window.__auto);window.__auto=setInterval(()=>{const ok=Engine.expect;if(!ok)return;let ms=[];for(let m=30;m<=96;m++){if(ok(m))ms.push(m)}if(!ms.length)return;if(Math.random()<%s){const w=ms[0]+1;Engine.screen.down(w);setTimeout(()=>Engine.screen.up(w),40)}ms.forEach(m=>{Engine.screen.down(m);setTimeout(()=>Engine.screen.up(m),60)})},180)})()"""%pw
async def finish(pg, sid, pw):
    await pg.evaluate("location.hash='#accueil'"); await pg.wait_for_timeout(250)
    await pg.evaluate("location.hash='#jeu-%s'"%sid); await pg.wait_for_timeout(600)
    await pg.click('#ggo'); await pg.wait_for_timeout(100); await pg.evaluate(auto(pw))
    await pg.wait_for_selector('.g-stars', timeout=240000); await pg.evaluate("clearInterval(window.__auto)"); await pg.wait_for_timeout(900)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("CHROME","/usr/bin/google-chrome"), args=["--autoplay-policy=no-user-gesture-required"])
        errs=[]
        for vp,tag in [({"width":412,"height":915},'portrait'),({"width":915,"height":412},'paysage')]:
            ctx=await b.new_context(viewport=vp, device_scale_factor=2.6, is_mobile=True, has_touch=True)
            await ctx.add_init_script("setInterval(()=>{const b=document.querySelector('#tpok');if(b)b.click()},300)")
            pg=await ctx.new_page(); pg.on("pageerror",lambda e: errs.append(str(e)))
            await pg.goto(U+"#qui"); await pg.evaluate("localStorage.clear()"); await pg.goto(U+"?z=1#qui"); await pg.wait_for_timeout(400)
            await pg.click('.who-card[data-id="axel"]'); await pg.wait_for_timeout(300)
            await pg.evaluate("(()=>{const p=App.prof();p.ladder=p.ladder||{};Music.SONGS.forEach(s=>{p.ladder[s.id]={done:{},cur:'libre'}});App.save()})()")  # anciens tests : réglages libres
            if tag=='portrait':
                check('morceau niveau 3 fermé → sa version facile aussi', await pg.evaluate("!Tiers.songOpen(App.prof(),Music.song('elise~f1'))"))
                v=await pg.evaluate("Simplify.versions('elise').map(x=>x.n)")
                check('Lettre à Élise : 3 versions de moins en moins de notes', len(v)==3 and v[0]>v[1]>v[2], v)
                ok=await pg.evaluate("['elise~f1','elise~f2','joie2~f1','lune~f1','md-valse2~f1'].map(id=>Music.song(id)).filter(Boolean).every(s=>s.notes.every(n=>n.t>=0&&n.d>0&&n.t+n.d<=s.length+1e-6))")
                check('versions simplifiées : notes dans la mesure', ok)
            await pg.evaluate("App.DB.dev=true;App.DB.devAll=true;App.DB.input.source='ecran';App.DB.input.countdown=0;App.DB.input.gameMode='tranquille';App.save()")
            await finish(pg,'elise',0.75)
            acc=await pg.evaluate("Coach.state().log.slice(-1)[0].acc")
            check(tag+' : essai difficile ('+str(acc)+' %)', acc<70, acc)
            check(tag+' : le fond couvre tout l\'écran', await pg.evaluate("document.getElementById('gover').getBoundingClientRect().top===0"))
            vis=await pg.evaluate("(()=>{const a=document.querySelector('.g-actions').getBoundingClientRect();return [Math.round(a.top),Math.round(a.bottom),innerHeight]})()")
            check(tag+' : boutons visibles sans faire défiler', vis[1]<=vis[2]+1 and vis[0]>=0, vis)
            hit=await pg.evaluate("(()=>{const b=document.getElementById('gagain').getBoundingClientRect();const e=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);return !!(e&&e.closest('#gagain'))})()")
            check(tag+' : « Rejouer » vraiment touchable (pas caché par la barre du bas)', hit)
            check(tag+' : proposition « version facile »', await pg.evaluate("!!document.querySelector('.g-ease a[href=\"#jeu-elise~f1\"]')"))
            await pg.screenshot(path="qa/out/ease-%s.png"%tag)
            cdp=await ctx.new_cdp_session(pg)
            y0,y1=(vp['height']*0.6, vp['height']*0.2)
            await cdp.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[{"x":vp['width']/2,"y":y0}]})
            for k in range(1,11): await cdp.send("Input.dispatchTouchEvent",{"type":"touchMove","touchPoints":[{"x":vp['width']/2,"y":y0+(y1-y0)*k/10}]}); await pg.wait_for_timeout(16)
            await cdp.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]}); await pg.wait_for_timeout(500)
            st=await pg.evaluate("(()=>{const o=document.getElementById('gover');return [o.scrollTop,o.scrollHeight,o.clientHeight]})()")
            check(tag+' : on peut faire défiler le résultat', st[1]<=st[2]+2 or st[0]>0, st)
            vis2=await pg.evaluate("(()=>{const a=document.querySelector('.g-actions').getBoundingClientRect();return [Math.round(a.top),Math.round(a.bottom),innerHeight]})()")
            check(tag+' : boutons toujours visibles après défilement', vis2[1]<=vis2[2]+1, vis2)
            hit=await pg.evaluate("(()=>{const bs=[...document.querySelectorAll('#gover .btn')];return bs.every(b=>{const r=b.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return true;const e=document.elementFromPoint(r.left+r.width/2,Math.min(innerHeight-1,Math.max(0,r.top+r.height/2)));return !e||!!e.closest('#gover')})})()")
            check(tag+' : aucun bouton du résultat masqué par la navigation', hit)
            if tag=='portrait':
                await pg.click('.g-ease a[href="#jeu-elise~f1"]'); await pg.wait_for_timeout(700)
                check('version facile ouverte, bien sélectionnée', await pg.evaluate("location.hash==='#jeu-elise~f1' && document.querySelector('[data-ver=\"elise~f1\"]').getAttribute('aria-pressed')==='true'"))
                await pg.screenshot(path="qa/out/ease-version.png")
                await pg.evaluate("document.querySelector('[data-ver=\"elise~f2\"]').click()"); await pg.wait_for_timeout(600)
                check('choisir « Très facile » avant de jouer', await pg.evaluate("location.hash==='#jeu-elise~f2'"))
                await finish(pg,'elise~f1',0)
                check('réussite en facile → proposer la version originale', await pg.evaluate("!!document.querySelector('.g-ease.up a[href=\"#jeu-elise\"]')"))
                rec=await pg.evaluate("JSON.stringify(Object.keys(App.prof().songs))")
                check('record séparé pour la version facile', 'elise~f1' in rec, rec)
                await pg.evaluate("location.hash='#morceaux'"); await pg.wait_for_timeout(500)
                check('pas de doublons dans la liste des morceaux', await pg.evaluate("!document.querySelector('a.song[href*=\"~f\"]')"))
            await ctx.close()
        check('erreurs', not errs, errs[:3])
        await b.close()
    print('TOTAL', sum(res), '/', len(res))
asyncio.run(main())
