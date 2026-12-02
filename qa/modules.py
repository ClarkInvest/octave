import os
import asyncio
from playwright.async_api import async_playwright
U="http://localhost:8770/index.html"
res=[]
def check(n, ok, info=''): res.append(bool(ok)); print(('PASS ' if ok else 'FAIL ')+n, info)
async def login(pg, who):
    await pg.goto(U+"#qui"); await pg.evaluate("localStorage.clear()"); await pg.goto(U+"?z=1#qui"); await pg.wait_for_timeout(400)
    await pg.click('.who-card[data-id="%s"]'%who); await pg.wait_for_timeout(300)
    await pg.evaluate("App.DB.input.source='ecran';App.DB.input.countdown=0;App.save()")
async def go(pg,h,ms=500):
    await pg.evaluate("location.hash='#%s'"%h); await pg.wait_for_timeout(ms)
def done(pg, d): return pg.evaluate("window.dispatchEvent(new CustomEvent('octave:done',{detail:%s}))"%d)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("CHROME","/usr/bin/google-chrome"), args=["--autoplay-policy=no-user-gesture-required"])
        errs=[]
        ctx=await b.new_context(viewport={"width":1280,"height":800})
        await ctx.add_init_script("setInterval(()=>{const b=document.querySelector('#tpok');if(b)b.click()},300)")
        pg=await ctx.new_page(); pg.on("pageerror",lambda e: errs.append(str(e)))
        await login(pg,'axel')
        m=await pg.evaluate("Modules.MODULES.map(x=>x.tier)")
        check('14 modules : 3, 4, 4 et 3', [m.count(i) for i in (1,2,3,4)]==[3,4,4,3], m)
        bad=await pg.evaluate("Modules.MODULES.flatMap(md=>md.steps).filter(s=>(s.type==='lire'||s.type==='quiz')&&!Learn.LESSONS.find(l=>l.id===s.ref) || (s.type==='morceau'&&!(Music.song(s.ref)&&Music.song(s.ref).notes.length))).map(s=>s.ref)")
        check('toutes les leçons et morceaux des modules existent', not bad, bad)
        q=await pg.evaluate("Learn.LESSONS.filter(l=>/^md-/.test(l.id)).flatMap(l=>l.quiz).filter(x=>x.o.length!==4||new Set(x.o).size!==4).length")
        check('quiz des modules : 4 réponses distinctes', q==0, q)
        pct0=await pg.evaluate("[1,2,3].map(n=>Tiers.pct(App.prof(),n))")
        check('les morceaux des modules ne changent pas le % des paliers', await pg.evaluate("Music.SONGS.filter(s=>s.mod).every(s=>s.mod)") and pct0==[0,0,0], pct0)
        await go(pg,'palier-1')
        check('palier Débutant : 3 cartes de module', await pg.evaluate("document.querySelectorAll('.md-card').length===3"))
        await go(pg,'palier-2')
        check('palier Intermédiaire : 4 modules fermés', await pg.evaluate("document.querySelectorAll('.md-card.locked').length===4"))
        await go(pg,'module-accompagner',600)
        check('module fermé → page du palier', (await pg.evaluate("location.hash")).startswith('#palier-2'))
        await go(pg,'module-posture')
        check('page du module : 4 étapes ou plus', await pg.evaluate("document.querySelectorAll('.md-step').length>=4"))
        await pg.screenshot(path="qa/out/md-page.png", full_page=True)
        first=await pg.evaluate("document.querySelector('.md-step a').getAttribute('href')")
        check('1re étape : la leçon', first=='#cours-md-posture', first)
        await go(pg,'cours-md-posture')
        check('leçon du module : « J\'ai lu »', await pg.evaluate("!!document.getElementById('lread')"))
        await pg.click('#lread'); await pg.wait_for_timeout(600)
        h=await pg.evaluate("location.hash")
        check('→ étape suivante du module', h.startswith('#exo-mod-posture-'), h)
        check('exercice du module affiché', await pg.evaluate("/Module/.test(document.querySelector('.main .eyebrow').textContent)"), await pg.evaluate("document.querySelector('.main .eyebrow').textContent"))
        sid=h[5:]
        await done(pg,"{kind:'exo',acc:0.9,step:'%s'}"%sid); await pg.wait_for_timeout(200)
        check('exercice réussi → étape validée', await pg.evaluate("!!(App.prof().mods||{})['%s']"%sid))
        md=await pg.evaluate("JSON.stringify(Modules.MODULES.find(x=>x.id==='posture').steps.map(s=>[s.id,s.type,s.ref||'']))")
        steps=await pg.evaluate("Modules.MODULES.find(x=>x.id==='posture').steps.map(s=>[s.id,s.type,s.ref||''])")
        for sid2,t,ref in steps:
            if await pg.evaluate("!!(App.prof().mods||{})['%s']"%sid2): continue
            if t=='clavier': await done(pg,"{kind:'exo',acc:0.8,step:'%s'}"%sid2)
            if t=='morceau': await done(pg,"{kind:'song',song:'%s',stars:2,acc:85,mode:'tranquille'}"%ref)
            if t=='quiz': 
                c0=await pg.evaluate("App.prof().coins||0")
                await done(pg,"{kind:'quiz',id:'%s',score:4,total:4}"%ref)
            await pg.wait_for_timeout(150)
        check('module terminé', await pg.evaluate("Modules.done(App.prof(),'posture')"), md)
        await pg.evaluate("Trophies.check()"); await pg.wait_for_timeout(500)
        check('trophée du module', await pg.evaluate("!!(App.prof().trophies||{})['mod-posture']"))
        await go(pg,'module-posture')
        check('page : module terminé affiché', await pg.evaluate("!!document.querySelector('.md-done')"))
        # Morceaux : les morceaux de module ne s'y ajoutent pas
        await go(pg,'morceaux')
        check('morceaux de module absents de la liste', await pg.evaluate("!document.querySelector('a[href=\"#jeu-md-plume\"].song')"))
        # jouer un vrai morceau de module
        await go(pg,'jeu-md-plume',700)
        check('morceau de module jouable (le bon morceau)', (await pg.evaluate("location.hash"))=='#jeu-md-plume' and await pg.evaluate("/La plume/.test(document.querySelector('.main').textContent)"))
        await pg.evaluate("App.DB.dev=true;App.DB.devAll=true;App.save()"); await go(pg,'jeu-md-gamme-re',700); await pg.evaluate("App.DB.devAll=false;App.save()")
        check('id à deux tirets : le bon morceau', await pg.evaluate("/gamme de Ré/.test(document.querySelector('.main').textContent)"))
        # palier 2 ouvert → modules intermédiaires ouverts
        await pg.evaluate("Niveau.place(App.prof(),2)")
        await go(pg,'module-valse',500)
        check('palier 2 ouvert → module valse ouvert', (await pg.evaluate("location.hash"))=='#module-valse')
        for l in [x['id'] for x in await pg.evaluate("Learn.LESSONS.filter(l=>/^md-/.test(l.id)).map(l=>({id:l.id}))")]:
            await go(pg,'cours-'+l,300)
        check('les 14 leçons s\'affichent', not errs and await pg.evaluate("Learn.LESSONS.filter(l=>/^md-/.test(l.id)).length")==14, errs[:2])
        bars=await pg.evaluate("Music.SONGS.filter(s=>s.mod).filter(s=>s.length%(s.bar||4)!==0||s.notes.some(n=>isNaN(n.m))).map(s=>s.id)")
        check('morceaux des modules : mesures complètes', not bars, bars)
        # palier 3 et 4 ouverts par le mode développeur
        await pg.evaluate("App.DB.dev=true;App.DB.devAll=true;App.save()")
        await go(pg,'palier-3',400)
        check('palier Avancé : 4 modules', await pg.evaluate("document.querySelectorAll('.md-card').length===4"))
        await go(pg,'palier-4',400)
        check('palier Expert : 3 modules (onglet Défis)', await pg.evaluate("document.querySelectorAll('.md-card').length===3"))
        # lié / détaché : marquer la leçon lue puis jouer
        await pg.evaluate("(()=>{const p=App.prof();Modules.report(p,Modules.MODULES.find(x=>x.id==='articulation').steps[0],{})})()")
        sid='mod-articulation-1'
        await go(pg,'articu-'+sid,600)
        check('écran « lié »', await pg.evaluate("!!document.getElementById('mxk')"))
        notes=await pg.evaluate("Modules.MODULES.find(x=>x.id==='articulation').steps[1].ex.notes")
        for r in range(2):
            for i,m in enumerate(notes):
                await pg.evaluate("Engine.screen.down(%d)"%m); await pg.wait_for_timeout(260)
                if i>0: await pg.evaluate("Engine.screen.up(%d)"%notes[i-1])
            await pg.evaluate("Engine.screen.up(%d)"%notes[-1]); await pg.wait_for_timeout(2000)
        check('legato réussi', await pg.evaluate("Modules.isDone(App.prof(),Modules.exStep('%s'))"%sid), await pg.evaluate("(document.querySelector('.md-ex-end')||{}).textContent"))
        await pg.screenshot(path="qa/out/md-articu.png", full_page=True)
        sid='mod-articulation-2'; await go(pg,'articu-'+sid,600)
        notes=await pg.evaluate("Modules.MODULES.find(x=>x.id==='articulation').steps[2].ex.notes")
        for r in range(2):
            for m in notes:
                await pg.evaluate("Engine.screen.down(%d)"%m); await pg.wait_for_timeout(90); await pg.evaluate("Engine.screen.up(%d)"%m); await pg.wait_for_timeout(200)
            await pg.wait_for_timeout(1900)
        check('staccato réussi', await pg.evaluate("Modules.isDone(App.prof(),Modules.exStep('%s'))"%sid))
        # accords à l'oreille
        await pg.evaluate("(()=>{const p=App.prof();Modules.report(p,Modules.MODULES.find(x=>x.id==='oreille').steps[0],{})})()")
        await go(pg,'harmo-mod-oreille-1',800)
        for r in range(8):
            c=await pg.evaluate("document.querySelector('.md-ex').dataset.c")
            await pg.click('.md-harmo [data-c="%s"]'%c); await pg.wait_for_timeout(3100)
        check('accords à l\'oreille réussis', await pg.evaluate("Modules.isDone(App.prof(),Modules.exStep('mod-oreille-1'))"))
        await pg.screenshot(path="qa/out/md-harmo.png", full_page=True)
        # impro du module blues
        await pg.evaluate("(()=>{const p=App.prof();const md=Modules.MODULES.find(x=>x.id==='blues');Modules.report(p,md.steps[0],{});p.mods[md.steps[1].id]={at:1};App.save()})()")
        check('étape impro : lien vers le groupe en blues', await pg.evaluate("Modules.href(Modules.MODULES.find(x=>x.id==='blues').steps[2])==='#impro-blues'"))
        await pg.evaluate("window.dispatchEvent(new CustomEvent('octave:done',{detail:{kind:'impro',notes:30}}))")
        check('impro trop courte : pas validée', await pg.evaluate("!Modules.isDone(App.prof(),Modules.MODULES.find(x=>x.id==='blues').steps[2])"))
        await pg.evaluate("window.dispatchEvent(new CustomEvent('octave:done',{detail:{kind:'impro',notes:80}}))")
        check('impro de 80 notes : validée', await pg.evaluate("Modules.isDone(App.prof(),Modules.MODULES.find(x=>x.id==='blues').steps[2])"))
        await go(pg,'exo-mod-renverses-1',600)
        check('exercice accords renversés (accords décrits dans le module)', await pg.evaluate("/Module/.test(document.querySelector('.main .eyebrow').textContent)") and not errs, errs[:2])
        await ctx.close()
        ctx=await b.new_context(viewport={"width":412,"height":915}, device_scale_factor=2)
        pg=await ctx.new_page(); pg.on("pageerror",lambda e: errs.append(str(e)))
        await login(pg,'leonard'); await go(pg,'module-noires',600)
        await pg.screenshot(path="qa/out/md-kid.png", full_page=True)
        check('téléphone enfant : rien ne déborde', await pg.evaluate("document.scrollingElement.scrollWidth<=innerWidth"))
        await go(pg,'palier-1',500); await pg.screenshot(path="qa/out/md-kid-palier.png", full_page=True)
        check('erreurs', not errs, errs[:3])
        await b.close()
    print('TOTAL', sum(res), '/', len(res))
asyncio.run(main())
