import os
import asyncio,glob
from playwright.async_api import async_playwright
V=os.environ['APP']
NAV="document.addEventListener('DOMContentLoaded',()=>{const st=document.createElement('style');st.textContent='#homeFab{display:none!important}';document.head.appendChild(st);})"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); errs=[]; c=await b.new_context(viewport={'width':390,'height':844},accept_downloads=True); pg=await c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.add_init_script(NAV); await pg.goto(V); await pg.wait_for_timeout(700)
    await pg.evaluate("(async()=>{if(ROLE!=='owner'){ACC.role='owner';ROLE='owner';await saveAcc();document.body.classList.remove('gate');render();if(!curProject())projSwitch(true);}})()"); await pg.wait_for_timeout(800)
    await pg.click('[data-act=projNew]'); await pg.fill('#projF [name=name]','EPIC'); await pg.fill('#projF [name=code]','BMS-1'); await pg.click('#projF button[type=submit]'); await pg.wait_for_timeout(500)
    await pg.evaluate("S.view='lib';render()"); await pg.set_input_files('#bulkIn',sorted(glob.glob(os.environ['FIX']+'/proc/*'))); await pg.wait_for_selector('#revRows',timeout=60000)
    await pg.click('[data-act=revSave] >> nth=0'); await pg.wait_for_selector('text=saved',timeout=30000); await pg.click('#modal2 [data-act=close2]')
    for nm in ['Permit to Work','Hot Work']:
      id=await pg.evaluate(f"liveDocs().find(d=>/{nm}/.test(d.title)).id"); await pg.evaluate(f"openDoc('{id}')"); await pg.wait_for_timeout(400)
      print(nm,'buttons:',await pg.locator('#modal .filebox button').all_inner_texts())
      dl=[]; pg.on('download',lambda d:dl.append(d))
      await pg.click('#modal [data-act=exView]'); await pg.wait_for_timeout(2500)
      print(' view pages:',await pg.locator('#vwBody canvas').count(),'| text view:',await pg.locator('#vwBody .vwtext').count(),'| downloads:',len(dl),'| watermark:',await pg.locator('#modal2 .vwconf').count())
      if nm=='Permit to Work': await pg.screenshot(path='v29_view.png')
      await pg.click('#modal2 [data-act=close2]'); await pg.click('#modal [data-act=close]')
    await pg.fill('#q','gas testing'); await pg.wait_for_timeout(2500)
    vb=pg.locator('#ftRes [data-act=exView]'); print('search view buttons:',await vb.count(), await vb.first.inner_text() if await vb.count() else '')
    if await vb.count(): await vb.first.click(); await pg.wait_for_timeout(2500); print('search view pages:',await pg.locator('#vwBody canvas').count())
    print('ERR',errs); await b.close()
asyncio.run(main())
