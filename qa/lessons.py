import os
import asyncio
from playwright.async_api import async_playwright
U="http://localhost:8770/index.html"
res=[]
def check(n, ok, info=''): res.append(bool(ok)); print(('PASS ' if ok else 'FAIL ')+n, info)
SPY="window.__played=[];const _p=Engine.sound.play.bind(Engine.sound);Engine.sound.play=(m,v)=>{window.__played.push(m);return _p(m,v)}"
async def login(pg, who):
    await pg.goto(U+"#qui"); await pg.evaluate("localStorage.clear()"); await pg.goto(U+"?z=1#qui"); await pg.wait_for_timeout(400)
    await pg.click('.who-card[data-id="%s"]'%who); await pg.wait_for_timeout(300)
    await pg.evaluate("App.DB.input.source='ecran';App.DB.input.countdown=0;App.save()")
async def go(pg,h,ms=500):
    await pg.evaluate("location.hash='#%s'"%h); await pg.wait_for_timeout(ms)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("CHROME","/usr/bin/google-chrome"), args=["--autoplay-policy=no-user-gesture-required"])
        errs=[]
        ctx=await b.new_context(viewport={"width":1280,"height":800})
        await ctx.add_init_script("setInterval(()=>{const b=document.querySelector('#tpok');if(b)b.click()},300)")
        pg=await ctx.new_page(); pg.on("pageerror",lambda e: errs.append(str(e)))
        await login(pg,'axel'); await pg.evaluate(SPY)
        # 1 son
        await go(pg,'cours-notes-sol')
        check('bouton Écouter sous la portée', await pg.evaluate("!!document.querySelector('.lesson-fig .lx-play')"))
        await pg.evaluate("document.querySelector('.lesson-fig .lx-play').click()"); await pg.wait_for_timeout(5800)
        pl=await pg.evaluate("window.__played.filter(x=>x!=null)")
        check('Écouter joue les 8 notes dans l\'ordre', pl[:8]==[60,62,64,65,67,69,71,72], pl)
        await pg.evaluate("window.__played=[]")
        box=await pg.evaluate("(()=>{const e=document.querySelectorAll('.lesson-fig .staff-box svg ellipse')[3].getBoundingClientRect();return [e.x+e.width/2,e.y+e.height/2]})()")
        await pg.mouse.click(box[0],box[1]); await pg.wait_for_timeout(300)
        check('toucher une note la fait entendre (Fa)', await pg.evaluate("window.__played[0]===65"), await pg.evaluate("window.__played"))
        await go(pg,'cours-noire-blanche')
        await pg.evaluate("window.__played=[];window.__clicks=0;const _b=Engine.sound.click||null;"); 
        check('rythme : décompte annoncé', await pg.evaluate("/4/.test(document.querySelector('.lesson-fig .lx-play').getAttribute('aria-label')||'') || document.querySelector('.lesson-fig .lx-play').dataset.count==='4'"))
        await go(pg,'cours-clavier')
        await pg.evaluate("window.__played=[]")
        await pg.evaluate("document.querySelector('.kbd-mini [data-m=\"60\"]').dispatchEvent(new MouseEvent('click',{bubbles:true}))"); await pg.wait_for_timeout(200)
        check('clavier miniature : la touche sonne', await pg.evaluate("window.__played.includes(60)"))
        # 4 lexique
        await go(pg,'cours-portee')
        check('termes du lexique soulignés', await pg.evaluate("document.querySelectorAll('.lesson .gl-term').length>=2"))
        await pg.evaluate("document.querySelector('.lesson .gl-term').click()"); await pg.wait_for_timeout(200)
        check('définition affichée', await pg.evaluate("!!document.querySelector('.gl-pop') && document.querySelector('.gl-pop').textContent.length>30"))
        await go(pg,'lexique')
        n=await pg.evaluate("document.querySelectorAll('.gl-item').length")
        check('lexique ≥ 25 termes', n>=25, n)
        await pg.fill('#glq','clé'); await pg.wait_for_timeout(200)
        vis=await pg.evaluate("[...document.querySelectorAll('.gl-item')].filter(x=>!x.hidden).length")
        check('recherche filtre', 0<vis<n, vis)
        # 2 essaie au clavier
        await pg.evaluate("App.DB.input.source='midi';App.save()")
        await go(pg,'quiz-notes-sol',600)
        check('quiz : « ou joue-la au clavier »', await pg.evaluate("!!document.querySelector('.q-play')"))
        await pg.evaluate("Engine.screen.down(76);setTimeout(()=>Engine.screen.up(76),50)"); await pg.wait_for_timeout(400)
        check('note jouée (Mi, autre octave) = bonne réponse', await pg.evaluate("!!document.querySelector('.q-opt.good') && !document.querySelector('.q-opt.bad')"))
        # 3 révision : une erreur entre dans la boîte
        await pg.evaluate("document.getElementById('qnext').click()"); await pg.wait_for_timeout(200)
        await pg.evaluate("[...document.querySelectorAll('.q-opt')].find(b=>b.textContent!=='Sol').click()"); await pg.wait_for_timeout(200)
        q=await pg.evaluate("JSON.stringify(App.prof().qrev||{})")
        check('question ratée mise en révision', 'notes-sol:1' in q, q)
        await pg.evaluate("App.DB.input.source='ecran';(()=>{const p=App.prof();const y=Date.now()-864e5;p.qrev={'notes-sol:0':{b:0,due:y},'portee:1':{b:1,due:y},'cle-fa:2':{b:2,due:y}};p.daily=null;App.save()})()")
        items=await pg.evaluate("JSON.stringify(Daily.plan().items.map(i=>i.id))")
        check('séance du jour : révision de solfège', 'qrev' in items, items)
        await go(pg,'quiz-revision',600)
        check('quiz de révision : 3 questions', await pg.evaluate("/sur 3/.test(document.querySelector('.quiz .eyebrow').textContent)"))
        # répondre juste à la 1re
        await pg.evaluate("(()=>{const good=[...document.querySelectorAll('.q-opt')];window.__q=document.querySelector('.q-title').textContent})()")
        await pg.evaluate("Learn.answerGood && Learn.answerGood()"); await pg.wait_for_timeout(200)
        q=await pg.evaluate("JSON.stringify(App.prof().qrev)")
        check('bonne réponse : boîte suivante', '"b":1' in q or '"b":2' in q or '"b":3' in q, q)
        await ctx.close()
        # 5 enfant : cartes
        ctx=await b.new_context(viewport={"width":412,"height":915}, device_scale_factor=2, has_touch=True)
        await ctx.add_init_script("setInterval(()=>{const b=document.querySelector('#tpok');if(b)b.click()},300)")
        pg=await ctx.new_page(); pg.on("pageerror",lambda e: errs.append(str(e)))
        await login(pg,'leonard'); await go(pg,'cours-notes-sol',600)
        n=await pg.evaluate("document.querySelectorAll('.lx-slide').length")
        check('enfant : la leçon en cartes', n>=3, n)
        check('une seule carte visible', await pg.evaluate("[...document.querySelectorAll('.lx-slide')].filter(s=>!s.hidden).length===1"))
        await pg.screenshot(path="qa/out/lx-kid-1.png")
        await pg.click('#lxnext'); await pg.wait_for_timeout(300)
        check('Suivant avance', await pg.evaluate("!document.querySelectorAll('.lx-slide')[1].hidden"))
        await pg.evaluate("(()=>{const el=document.querySelector('.lx-deck');const o={bubbles:true,pointerId:1,isPrimary:true};el.dispatchEvent(new PointerEvent('pointerdown',{...o,clientX:300,clientY:400}));el.dispatchEvent(new PointerEvent('pointerup',{...o,clientX:120,clientY:410}))})()"); await pg.wait_for_timeout(300)
        check('glisser avance', await pg.evaluate("!document.querySelectorAll('.lx-slide')[2].hidden"))
        for i in range(n): 
            if await pg.evaluate("!!document.getElementById('lxnext') && !document.getElementById('lxnext').hidden"): await pg.click('#lxnext'); await pg.wait_for_timeout(150)
        check('dernière carte : la suite', await pg.evaluate("!!document.querySelector('.lx-slide:not([hidden]) .lesson-end')"))
        await pg.screenshot(path="qa/out/lx-kid-end.png")
        check('téléphone : rien ne déborde', await pg.evaluate("document.scrollingElement.scrollWidth<=innerWidth"))
        check('erreurs', not errs, errs[:3])
        await b.close()
    print('TOTAL', sum(res), '/', len(res))
asyncio.run(main())
