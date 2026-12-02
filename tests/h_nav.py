import os
import asyncio
from playwright.async_api import async_playwright
F=os.environ['DEMO']
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); c=await b.new_context(viewport={'width':390,'height':844}); pg=await c.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(F); await pg.wait_for_timeout(3000); await pg.evaluate('try{closeModal();closeModal2();}catch(e){}')
    await pg.evaluate("S.view='dash';render()"); await pg.wait_for_timeout(300)
    st=lambda: pg.evaluate("JSON.stringify([S.view,S.lib.folder||'',S.lib.dept||'',(S.law||{}).id||'',!!S.gv,!$('#modal').classList.contains('hidden'),!$('#modal2').classList.contains('hidden')])")
    print('dash back visible:',await pg.locator('#backFab').is_visible())
    await pg.click('.appic[data-a=lib]'); await pg.wait_for_timeout(300); print('lib back visible:',await pg.locator('#backFab').is_visible())
    await pg.click('.appic[data-f=JHA]'); await pg.wait_for_timeout(300)
    await pg.click('.sub >> nth=1'); await pg.wait_for_timeout(300); print('in dept',await st())
    await pg.locator('.card.doc').first.click(); await pg.wait_for_timeout(300); print('doc open',await st())
    for i in range(4):
      await pg.click('#backFab'); await pg.wait_for_timeout(300); print(' back ->',await st())
    await pg.click('.appic[data-a=law]'); await pg.wait_for_timeout(300); await pg.locator('[data-act=lawOpen]').first.click(); await pg.wait_for_timeout(300); print('law open',await st())
    await pg.click('#backFab'); await pg.wait_for_timeout(300); print(' back ->',await st()); await pg.click('#backFab'); await pg.wait_for_timeout(300); print(' back ->',await st())
    await pg.click('.appic[data-a=game]'); await pg.wait_for_timeout(600); await pg.screenshot(path='v291_game.png'); 
    await pg.click('.appic[data-a=lib]') if False else None
    await pg.click('#backFab'); await pg.wait_for_timeout(300); print('games back ->',await st())
    await pg.click('.appic[data-a=lib]'); await pg.wait_for_timeout(300); await pg.click('.appic[data-f=JHA]'); await pg.wait_for_timeout(300); await pg.screenshot(path='v291_back.png')
    print('ERR',errs); await b.close()
asyncio.run(main())
