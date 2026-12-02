import os
import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); c=await b.new_context(viewport={'width':390,'height':844}); pg=await c.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(os.environ['DEMO']); await pg.wait_for_timeout(3000); await pg.evaluate('try{closeModal();closeModal2();}catch(e){}')
    await pg.evaluate("S.view='dash';render()"); await pg.wait_for_timeout(400)
    print('dash icons:',await pg.locator('.appgrid .appic').count())
    await pg.click('.appic[data-a=law]'); await pg.wait_for_timeout(500)
    print('law page tiles:',await pg.locator('.appic[data-act=lawOpen]').count()); await pg.screenshot(path='v24_law.png')
    await pg.fill('#lawQ','phone'); await pg.press('#lawQ','Enter'); await pg.wait_for_timeout(400)
    print('search phone:',await pg.locator('.lawhit').count(),'| first:',(await pg.locator('.lawhit').first.inner_text()).replace('\n',' | ')[:140])
    await pg.fill('#lawQ','32.1'); await pg.press('#lawQ','Enter'); await pg.wait_for_timeout(300); print('search 32.1:',(await pg.locator('.lawhit').first.inner_text()).replace('\n',' | ')[:120])
    await pg.fill('#lawQ','overtime'); await pg.press('#lawQ','Enter'); await pg.wait_for_timeout(300); await pg.screenshot(path='v24_search.png')
    await pg.locator('.lawhit').first.click(); await pg.wait_for_timeout(600)
    print('opened:',await pg.locator('.lawhead h2').inner_text(),'| open sections:',await pg.locator('details.lawsec[open]').count())
    await pg.screenshot(path='v24_read.png')
    await pg.click('[data-act=lawBack]'); await pg.wait_for_timeout(300); await pg.fill('#lawQ',''); await pg.press('#lawQ','Enter'); await pg.wait_for_timeout(300)
    await pg.click('.appic[data-act=lawOpen][data-id=traffic26]'); await pg.wait_for_timeout(400); print('traffic sections:',await pg.locator('details.lawsec').count())
    await pg.locator('details.lawsec summary').first.click(); await pg.wait_for_timeout(200); await pg.screenshot(path='v24_traffic.png')
    # no project case
    await pg.evaluate("S.dev.activeProject=null;S.view='law';S.law.id=null;render()"); await pg.wait_for_timeout(300); print('works without project:',await pg.locator('.appic[data-act=lawOpen]').count())
    # dark
    await pg.evaluate("S.dev.mode='night';applyTheme();S.view='law';S.law.id='heat';render()"); await pg.wait_for_timeout(400); await pg.screenshot(path='v24_dark.png')
    print('ERR',errs); await b.close()
asyncio.run(main())
