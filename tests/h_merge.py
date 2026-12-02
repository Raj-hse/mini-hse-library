import os
import asyncio,glob,base64
from playwright.async_api import async_playwright
V=os.environ['APP']
NAV="document.addEventListener('DOMContentLoaded',()=>{const st=document.createElement('style');st.textContent='body.appnav #tabsBottom{display:flex!important}#homeFab{display:none!important}';document.head.appendChild(st);})"
async def dev(b,name,code,files,errs):
  c=await b.new_context(viewport={'width':390,'height':844}); pg=await c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
  await pg.add_init_script(NAV); await pg.goto(V); await pg.wait_for_timeout(700)
  await pg.evaluate("(async()=>{if(ROLE!=='owner'){ACC.role='owner';ROLE='owner';await saveAcc();document.body.classList.remove('gate');render();if(!curProject())projSwitch(true);}})()"); await pg.wait_for_timeout(800)
  await pg.click('[data-act=projNew]'); await pg.fill('#projF [name=name]',name); await pg.fill('#projF [name=code]',code); await pg.click('#projF button[type=submit]'); await pg.wait_for_timeout(500)
  await pg.evaluate("S.view='lib';render()"); await pg.wait_for_timeout(300)
  await pg.set_input_files('#bulkIn',files); await pg.wait_for_selector('#revRows',timeout=30000)
  await pg.click('[data-act=revSave] >> nth=0'); await pg.wait_for_selector('text=saved',timeout=20000); await pg.click('#modal2 [data-act=close2]')
  return pg
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); errs=[]
    fs=sorted(glob.glob(os.environ['FIX']+'/smart/*'))
    phone=await dev(b,'EPIC BMS-1','BMS-1',fs[:3],errs)
    pc=await dev(b,'epic bms-1 ','bms-1',fs[3:6],errs)
    print('phone docs before:',await phone.evaluate('liveDocs().length'),'pc docs:',await pc.evaluate('liveDocs().length'))
    await pc.evaluate("pendingBackup=null;fullBackup()"); await pc.wait_for_timeout(500)
    for _ in range(30):
      if await pc.evaluate('!!pendingBackup'): break
      await pc.wait_for_timeout(500)
    b64=await pc.evaluate("(async()=>{const f=pendingBackup;const u=new Uint8Array(await f.arrayBuffer());let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return [f.name,btoa(s)];})()")
    print('backup:',b64[0],len(b64[1])*3//4,'bytes')
    await phone.evaluate("([n,d])=>{const bin=atob(d);const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);window.__bf=new File([u],n,{type:'application/zip'});}",b64)
    await phone.evaluate("doRestore([window.__bf],'merge')"); await phone.wait_for_selector('text=Restore complete',timeout=30000)
    print('modal:',(await phone.inner_text('#modal2Body')).replace('\n',' '))
    print('phone projects:',await phone.evaluate('liveProjects().map(p=>p.code+"|"+p.name)'),'docs in current project:',await phone.evaluate('liveDocs().length'),'files ok:',await phone.evaluate("(async()=>{let n=0;for(const d of liveDocs())if(await dbCount('files',d.fileId))n++;return n})()"))
    # different project name -> still separate
    print('ERR',errs); await b.close()
asyncio.run(main())
