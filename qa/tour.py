import os
import asyncio, json, sys
from playwright.async_api import async_playwright
U="http://localhost:8770/index.html"
ROUTES=["duel","module-gammes","module-blues","articu-mod-articulation-1","harmo-mod-oreille-1","module-posture","module-valse","cours-md-accomp","lexique","quiz-md-grand","palier-1","palier-2","palier-4-defis","palier-3-modes","accueil","parcours","morceaux","clavier","reglages","boutique","trophees","parent","avent","impro","niveau",
 "cours-clavier","cours-noire-blanche","apprendre-joie","jeu-joie","jeu-joie2","jeu-lettre","exo-libre","quiz-lecture-sol","quiz-rythme",
 "ecoute-aigu","ecoute-repete","oreille","tape","metronome","partition-joie","importer","cable","diag","qui"]
PROBE = """(()=>{const W=innerWidth,H=innerHeight;const out={};
out.hscroll=document.scrollingElement.scrollWidth-W;
const over=[];document.querySelectorAll('body *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.right>W+2&&getComputedStyle(e).position!=='fixed'&&!e.closest('[class*=scroll],.g-roll,.g-stage,svg,canvas,.keys,.kb'))over.push((e.className&&e.className.baseVal===undefined?e.className:e.tagName)+':'+Math.round(r.right-W))});
out.over=[...new Set(over)].slice(0,6);
const small=[];document.querySelectorAll('a,button,[role=button],input,select').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||getComputedStyle(e).visibility==='hidden')return;if(r.height<36||r.width<36)small.push((e.id||e.className||e.tagName)+' '+Math.round(r.width)+'x'+Math.round(r.height)+' «'+(e.innerText||e.getAttribute('aria-label')||'').trim().slice(0,20)+'»')});
out.small=[...new Set(small)].slice(0,8);
const noname=[];document.querySelectorAll('button,a').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&!(e.innerText||'').trim()&&!e.getAttribute('aria-label')&&!e.title)noname.push(e.id||e.className||e.tagName)});
out.noname=[...new Set(noname)].slice(0,6);
out.h=document.scrollingElement.scrollHeight;out.nodes=document.getElementsByTagName('*').length;
return out})()"""
async def main():
    res={}
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get("CHROME","/usr/bin/google-chrome"), args=["--autoplay-policy=no-user-gesture-required","--enable-unsafe-swiftshader","--use-angle=swiftshader","--ignore-gpu-blocklist"])
        for who,vp,dsf,tag,theme in [('axel',{"width":412,"height":915},2,'ap','light'),('axel',{"width":1280,"height":800},1,'at','dark'),('leonard',{"width":1280,"height":800},1,'kt',None),('leonard',{"width":412,"height":915},2,'kp',None)]:
            ctx=await b.new_context(viewport=vp, device_scale_factor=dsf, has_touch=True)
            await ctx.add_init_script("setInterval(()=>{const b=document.querySelector(\"#tpok\");if(b)b.click()},200)")
            pg=await ctx.new_page(); errs=[]; cons=[]
            pg.on("pageerror",lambda e: errs.append(str(e)[:160]))
            pg.on("console",lambda m: cons.append(m.text[:160]) if m.type in ('error','warning') else None)
            await pg.goto(U+"#qui"); await pg.evaluate("localStorage.clear()"); await pg.evaluate("localStorage.setItem('octave.today','2026-12-06')")
            await pg.goto(U+"?z=1#qui"); await pg.wait_for_timeout(500); await pg.click('.who-card[data-id="%s"]'%who); await pg.wait_for_timeout(300)
            await pg.evaluate("(()=>{App.DB.input.source='ecran';App.DB.input.countdown=0;const p=App.prof();Niveau.place(p,2);p.coins=450;App.save()})()")
            if theme=='dark': await pg.evaluate("App.prof().theme='minuit';App.save()")
            for r in ROUTES:
                n0=len(errs)
                await pg.goto(U+"?t=%s#%s"%(tag,r)); await pg.wait_for_timeout(900)
                pr=await pg.evaluate(PROBE)
                h=await pg.evaluate("location.hash")
                await pg.screenshot(path="qa/out/%s-%s.png"%(tag,r), full_page=(r not in ('jeu-joie','jeu-joie2','jeu-lettre','impro')))
                pr['redirect']=h if h!='#'+r else ''
                pr['errs']=errs[n0:]
                res[tag+':'+r]=pr
            res[tag+':console']=list(dict.fromkeys(cons))[:20]
            await ctx.close()
        await b.close()
    json.dump(res,open('qa/out/probe.json','w'),ensure_ascii=False,indent=1)
asyncio.run(main())
