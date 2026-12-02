import os
import asyncio, sys
from playwright.async_api import async_playwright
U="http://localhost:8770/index.html"
FAKE = r"""
(() => {
  const listeners = new Set();
  const mkInput = () => ({ id: 'cme', name: 'C2MIDI Pro', state: 'connected', onmidimessage: null });
  const mkOutput = () => ({ id: 'cmeo', name: 'C2MIDI Pro', state: 'connected', send(){} });
  const access = { inputs: new Map(), outputs: new Map(), onstatechange: null, sysexEnabled: false };
  window.__fm = {
    access, asked: 0,
    plug() { access.inputs.set('cme', mkInput()); access.outputs.set('cmeo', mkOutput()); access.onstatechange && access.onstatechange({ port: access.inputs.get('cme') }); },
    unplug() { access.inputs.clear(); access.outputs.clear(); access.onstatechange && access.onstatechange({ port: { state: 'disconnected' } }); },
    send(bytes) { const i = access.inputs.get('cme'); if (i && i.onmidimessage) i.onmidimessage({ data: new Uint8Array(bytes) }); }
  };
  if (localStorage.getItem('fm-plugged') === '1') { access.inputs.set('cme', mkInput()); access.outputs.set('cmeo', mkOutput()); }
  navigator.requestMIDIAccess = () => { window.__fm.asked++; return Promise.resolve(access); };
  const pq = navigator.permissions && navigator.permissions.query.bind(navigator.permissions);
  if (navigator.permissions) navigator.permissions.query = (d) => d && d.name === 'midi' ? Promise.resolve({ state: 'granted' }) : pq(d);
})();
"""
results = []
def check(name, ok, info=''):
    results.append((name, ok)); print(('PASS ' if ok else 'FAIL ') + name, info)
async def fresh(b, plugged=False, auto=None, source='micro'):
    ctx = await b.new_context(viewport={"width":1280,"height":800}, permissions=['microphone'])
    await ctx.add_init_script(FAKE)
    await ctx.add_init_script("setInterval(()=>{const b=document.querySelector('#tpok');if(b)b.click()},300)")
    pg = await ctx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.goto(U+"#qui"); await pg.evaluate("localStorage.clear()")
    if plugged: await pg.evaluate("localStorage.setItem('fm-plugged','1')")
    await pg.goto(U+"?z=1#qui"); await pg.wait_for_timeout(400)
    await pg.click('.who-card[data-id="axel"]'); await pg.wait_for_timeout(300)
    await pg.evaluate("(()=>{const p=App.prof();p.ladder=p.ladder||{};Music.SONGS.forEach(s=>{p.ladder[s.id]={done:{},cur:'libre'}});App.save()})()")
    await pg.evaluate("(s)=>{App.DB.dev=true;App.DB.devAll=true;App.DB.input.source=s;App.DB.input.countdown=0;App.save()}", source)
    if auto is not None: await pg.evaluate("(a)=>{App.DB.input.auto=a;App.save()}", auto)
    return ctx, pg, errs
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get("CHROME","/usr/bin/google-chrome"), args=["--use-fake-ui-for-media-stream","--use-fake-device-for-media-stream","--autoplay-policy=no-user-gesture-required"])
        # 1. plug while playing with mic
        ctx, pg, errs = await fresh(b)
        await pg.goto(U+"?z=2#jeu-joie2"); await pg.wait_for_timeout(600)
        await pg.click('#ggo'); await pg.wait_for_timeout(1500)
        print('mic running before', await pg.evaluate("Engine.mic.running"))
        await pg.evaluate("__fm.plug()"); await pg.wait_for_timeout(500)
        st = await pg.evaluate("({src:App.DB.input.source, mic:Engine.mic.running, prev:App.DB.input.prevSource, toast:(document.querySelector('.toast')||{}).textContent||''})")
        check('branchement -> midi', st['src']=='midi', st)
        check('branchement -> micro coupé', st['mic'] is False, st)
        check('message affiché', 'MIDI' in st['toast'], st['toast'])
        # 2. chord in tranquille: first group of joie2 has both hands?
        grp = await pg.evaluate("(()=>{const v=OctaveGame.view.filter(n=>!n.auto);const t0=v[0].t;return v.filter(n=>Math.abs(n.t-t0)<1e-6).map(n=>n.m)})()")
        await pg.evaluate("(ms)=>{ms.forEach(m=>__fm.send([0x90,m,90]))}", grp); await pg.wait_for_timeout(300)
        hit = await pg.evaluate("(ms)=>OctaveGame.view.filter(n=>ms.includes(n.m)&&n.hit).length", grp)
        check('accord de %d notes reconnu' % len(grp), len(grp) >= 2 and hit >= len(grp), (grp, hit))
        await pg.evaluate("(ms)=>{ms.forEach(m=>__fm.send([0x80,m,0]))}", grp)
        # 3. unplug
        await pg.evaluate("__fm.unplug()"); await pg.wait_for_timeout(500)
        st = await pg.evaluate("({src:App.DB.input.source, toast:(document.querySelector('.toast')||{}).textContent||''})")
        check('débranchement -> retour micro', st['src']=='micro', st)
        check('errors run1', not errs, errs); await ctx.close()
        # 4. note without statechange (device already there at load, source micro)
        ctx, pg, errs = await fresh(b, plugged=False)
        await pg.goto(U+"?z=3#accueil"); await pg.wait_for_timeout(400)
        await pg.evaluate("__fm.access.inputs.set('cme',{id:'cme',name:'C2MIDI Pro',onmidimessage:null})")
        await pg.mouse.click(5,5); await pg.wait_for_timeout(300)
        await pg.evaluate("Engine.midi.refresh && Engine.midi.access && Engine.midi.refresh()")
        await pg.evaluate("__fm.send([0x90,60,90])"); await pg.wait_for_timeout(300)
        check('note reçue -> midi', await pg.evaluate("App.DB.input.source")=='midi')
        await ctx.close()
        # 5. auto off
        ctx, pg, errs = await fresh(b, auto=False)
        await pg.goto(U+"?z=4#accueil"); await pg.wait_for_timeout(400); await pg.mouse.click(5,5); await pg.wait_for_timeout(200)
        await pg.evaluate("__fm.plug()"); await pg.wait_for_timeout(400)
        check('auto désactivé -> reste micro', await pg.evaluate("App.DB.input.source")=='micro')
        await ctx.close()
        # 6. startup with cable already plugged
        ctx, pg, errs = await fresh(b, plugged=True)
        await pg.goto(U+"?z=5#accueil"); await pg.wait_for_timeout(800)
        check('démarrage câble branché -> midi', await pg.evaluate("App.DB.input.source")=='midi')
        # 7. startInput in midi stops mic
        await pg.evaluate("App.DB.input.source='micro'; App.save()"); await pg.evaluate("Engine.mic.start()"); await pg.wait_for_timeout(800)
        await pg.evaluate("App.DB.input.source='midi'; App.save()"); await pg.evaluate("App.startInput()"); await pg.wait_for_timeout(300)
        check('startInput midi coupe le micro', await pg.evaluate("Engine.mic.running") is False)
        check('errors', not errs, errs)
        await ctx.close(); await b.close()
    print('TOTAL', sum(1 for _,o in results if o), '/', len(results))
if len(sys.argv) < 2: asyncio.run(main())
async def ui():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get("CHROME","/usr/bin/google-chrome"), args=["--use-fake-ui-for-media-stream","--use-fake-device-for-media-stream"])
        for vp,tag in [({"width":1280,"height":800},'t'),({"width":412,"height":915},'p')]:
            ctx = await b.new_context(viewport=vp, device_scale_factor=1 if tag=='t' else 2); await ctx.add_init_script(FAKE)
            pg = await ctx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto(U+"#qui"); await pg.evaluate("localStorage.clear()"); await pg.goto(U+"?z=1#qui"); await pg.wait_for_timeout(400)
            await pg.click('.who-card[data-id="axel"]'); await pg.wait_for_timeout(300)
            await pg.evaluate("App.DB.input.source='micro';App.save()")
            await pg.goto(U+"?z=2#clavier"); await pg.wait_for_timeout(500)
            await pg.evaluate("__fm.plug()"); await pg.wait_for_timeout(700)
            await pg.screenshot(path="qa/out/midi-%s.png"%tag)
            print(tag, 'src', await pg.evaluate("App.DB.input.source"), 'label', await pg.evaluate("document.getElementById('stlabel').textContent"), errs)
            await ctx.close()
        await b.close()
if len(sys.argv) > 1 and sys.argv[1] == 'ui': asyncio.run(ui())
