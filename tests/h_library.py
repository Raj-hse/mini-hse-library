import os
import asyncio
from playwright.async_api import async_playwright
F=os.environ['DEMO']
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); c=await b.new_context(viewport={'width':390,'height':844}); pg=await c.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(F); await pg.wait_for_timeout(3000); await pg.evaluate('try{closeModal();closeModal2();}catch(e){}')
    await pg.evaluate("S.settings.docTypes.push('Safety Signages','Permit to Work','Training Records');S.lib.q='old search';S.view='dash';render()"); await pg.wait_for_timeout(400)
    await pg.click('.appic[data-a=lib]'); await pg.wait_for_timeout(700)
    print('q cleared:',repr(await pg.evaluate('S.lib.q')),'scope bar hidden:',await pg.locator('#scopeBar').get_attribute('class'))
    await pg.screenshot(path='v26_lib.png')
    await pg.click('#q'); await pg.wait_for_timeout(300); await pg.screenshot(path='v26_scope.png')
    await pg.click('.schip[data-f=JHA]'); await pg.wait_for_timeout(300)
    print('placeholder:',await pg.get_attribute('#q','placeholder'))
    await pg.type('#q','jha'); await pg.wait_for_timeout(1500)
    types=await pg.evaluate("filterDocs().map(d=>d.type)"); print('scoped results',len(types),set(types))
    await pg.screenshot(path='v26_res.png')
    await pg.click('.schip[data-f=""]'); await pg.wait_for_timeout(300); print('all results',await pg.evaluate("filterDocs().length"),'q kept',await pg.evaluate('S.lib.q'))
    await pg.fill('#q',''); await pg.wait_for_timeout(300)
    await pg.click('.appic[data-f=JHA]'); await pg.wait_for_timeout(400); print('folder open:',await pg.evaluate('S.lib.folder'))
    await pg.click('[data-act=libBack]'); await pg.wait_for_timeout(300); print('back home folder',await pg.evaluate('S.lib.folder'))
    await pg.evaluate("document.documentElement.classList.add('dark')"); await pg.click('#q'); await pg.wait_for_timeout(200); await pg.screenshot(path='v26_dark.png')
    print('ERR',errs); await b.close()
asyncio.run(main())
