import asyncio,glob,os,json
from playwright.async_api import async_playwright
APP=os.environ['APP']
OWNER='chinna2148raj@gmail.com'
STORE={}
def allowed(user,op,path):
    if not user: return False
    em=user['email']; owner=em==OWNER; member=('members/'+em) in STORE
    col=path.split('/')[0]
    if col in('members','team'): return owner or member if op in('get','list') else owner
    if col=='requests':
        em2=path.split('/')[1]
        if op in('get','list'): return owner or (member and em==em2)
        if op=='set': return owner or (member and em==em2)
        return owner
    if col=='grants':
        em2=path.split('/')[1]
        if op in('get','list'): return owner or (member and em==em2)
        return owner
    if col=='reads':
        em2=path.split('/')[1]
        if op in('get','list'): return owner or (member and em==em2)
        if op=='set': return owner or (member and em==em2)
        return owner
    if col=='progress':
        if op in('get','list'): return owner or member
        return (owner or member) and path.split('/')[1]==user['uid']
    return False
MOCK="""
(()=>{let cb=null,user=null;const call=(op,p,d)=>window.__fbStore(JSON.stringify({op,p,d,user})).then(r=>{const o=JSON.parse(r);if(o.err){const e=new Error(o.err);e.code=o.err;throw e;}return o.v;});
window.__FBMOCK={onAuth:f=>{cb=f;setTimeout(()=>{user=user||window.__startUser||null;f(user);},100);},
 google:async()=>{if(!window.__googleAs)throw Object.assign(new Error('x'),{code:'auth/popup-closed-by-user'});user=window.__googleAs;cb(user);},
 redirect:async()=>null,sendLink:async e=>{window.__linkSent=e;},isLink:u=>/oobCode/.test(u),completeLink:async(e)=>{user={uid:'u_'+e,email:e,name:''};cb(user);},
 signOut:async()=>{user=null;cb(null);},putBytes:(p,u8)=>{let b='';for(let i=0;i<u8.length;i+=32768)b+=String.fromCharCode.apply(null,u8.subarray(i,i+32768));return call('set',p,{d64:btoa(b)});},getBytes:p=>call('get',p).then(r=>{if(!r)return null;const s=atob(r.d64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u;}),get:p=>call('get',p),set:(p,d)=>call('set',p,d),del:p=>call('del',p),list:c=>call('list',c)};})();
"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); errs=[]
    async def store(s):
        o=json.loads(s); u=o['user']; op=o['op']; path=o['p']
        if not allowed(u,op,path): return json.dumps({'err':'permission-denied'})
        if op=='get': return json.dumps({'v':STORE.get(path)})
        if op=='set': STORE[path]={**STORE.get(path,{}),**o['d']}; return json.dumps({'v':None})
        if op=='del': STORE.pop(path,None); return json.dumps({'v':None})
        if op=='list': return json.dumps({'v':[{'id':k[len(path)+1:],**v} for k,v in STORE.items() if k.startswith(path+'/') and '/' not in k[len(path)+1:]]})
    async def ctx(tag,start=None,google=None,url=APP):
      c=await b.new_context(viewport={'width':390,'height':844},accept_downloads=True); await c.expose_function('__fbStore',store)
      await c.add_init_script(f"window.__startUser={json.dumps(start)};window.__googleAs={json.dumps(google)};"+MOCK)
      pg=await c.new_page(); pg.on('pageerror',lambda e:errs.append(tag+' '+str(e))); await pg.add_init_script("document.addEventListener('DOMContentLoaded',()=>{const st=document.createElement('style');st.textContent='body.appnav #tabsBottom{display:flex!important}body.appnav #tabsTop{display:flex!important}#homeFab,#backFab{display:none!important}';document.head.appendChild(st);})/*TESTNAV*/"); await pg.goto(url); await pg.wait_for_timeout(900); return c,pg
    # --- owner phone (has data) ---
    rc,raj=await ctx('RAJ',google={'uid':'u_raj','email':OWNER,'name':'Raj Kumar'})
    await raj.click('[data-act=axTestOwner]'); await raj.wait_for_timeout(400)
    await raj.click('[data-act=projNew]'); await raj.fill('#projF [name=name]','EPIC-BMS 01'); await raj.fill('#projF [name=code]','GC-23107000'); await raj.click('#projF button[type=submit]'); await raj.wait_for_timeout(400)
    await raj.click('[data-act=nav][data-v=lib] >> nth=1'); await raj.set_input_files('#bulkIn',sorted(glob.glob(os.environ['FIX']+'/proc/*'))); await raj.wait_for_selector('#revRows',timeout=60000); await raj.click('[data-act=revSave] >> nth=0'); await raj.wait_for_selector('#modal2 [data-act=close2]'); await raj.click('#modal2 [data-act=close2]')
    await raj.click('#tabsBottom [data-v=set]'); await raj.wait_for_timeout(300)
    await raj.evaluate("document.querySelectorAll('.setsec h3').forEach(h=>SET_OPEN.add(h.textContent.replace(/[▸▾]/g,'').trim().slice(0,30)));render()"); await raj.wait_for_timeout(300)
    print('owner not signed in:',(await raj.locator('.setsec:has-text("Team sharing")').inner_text()).split('\n')[2][:90])
    await raj.click('[data-act=catBuild]'); await raj.wait_for_timeout(200); print('catalogue before sign-in ->',(await raj.inner_text('#modal2Body')).split('\n')[0]); await raj.click('#modal2 [data-act=close2]')
    await raj.click('.setsec [data-act=axGoogle]'); await raj.wait_for_timeout(800)
    print('owner signed in:',(await raj.locator('.setsec:has-text("Team sharing")').inner_text()).split('\n')[2:4])
    await raj.click('[data-act=axInvite]')
    await raj.fill('#invT',"Officer One – officer1@example.com\nOfficer Two – officer2@example.com\nRaj Kumar – officer3@example.com\nManager (HSE Manager) – manager@example.com"); await raj.dispatch_event('#invT','input')
    print('invite preview:',await raj.inner_text('#invP'))
    rc.on('page',lambda pg: None)
    await raj.evaluate("navigator.share=undefined"); 
    async with rc.expect_page() as wp: await raj.click('[data-act=axInvSave]')
    w=await wp.value; print('invite msg opens:',w.url[:30]); await w.close(); await raj.wait_for_timeout(600)
    print('members in db:',sorted(k for k in STORE if k.startswith('members/')))
    print('team list:',(await raj.inner_text('.aplist')).replace('\n',' | ')[:200])
    # catalogue
    await raj.click('[data-act=catBuild]'); await raj.fill('#catF [name=from]','Raj Kumar – HSE Coordinator'); await raj.fill('#catF [name=phone]','974 5512 3456'); await raj.click('#catF button[type=submit]'); await raj.wait_for_selector('[data-act=bkDl]',timeout=30000)
    print('catalogue:',(await raj.inner_text('#modal2Body')).split('\n')[1:3])
    async with raj.expect_download() as d: await raj.click('[data-act=bkDl]')
    v=await d.value; cf='/tmp/'+v.suggested_filename; await v.save_as(cf); await raj.click('#modal2 [data-act=close2]'); print('file',v.suggested_filename,'key in db:', 'team/key' in STORE)
    # --- invited officer ---
    ac,ali=await ctx('ALI',google={'uid':'u_ali','email':'officer1@example.com','name':'Ali I'})
    print('ALI gate:',await ali.is_visible('.gatebox'),'| buttons:',await ali.locator('.gatebox [data-act]').count())
    await ali.click('[data-act=axGoogle]'); await ali.wait_for_timeout(1000)
    print('ALI after sign-in: view',await ali.evaluate('S.view'),'| bar:',await ali.inner_text('#projBar'),'| tabs',[await ali.locator('#tabsBottom [data-v=%s]'%x).is_visible() for x in ['dash','lib','trk','cal','game','set']])
    await ali.wait_for_timeout(1500); await ali.evaluate("go('lib')"); await ali.wait_for_timeout(500); print('ALI auto catalogue rows (no file):',await ali.locator('.catrow').count(),'| parts in db:',STORE.get('team/catalog',{}).get('parts'))


    X='<img src=x onerror="window.__pwned=1">'
    STORE['progress/u_ali']={'email':'officer1@example.com','name':X,'jl':X,'js':X,'st':X,'c':X,'lv':{'mix':X},'tp':{X:[X,X]},'t':X}
    STORE['requests/officer1@example.com/items/evil']={'cid':'evil','title':X,'docNo':X,'rev':X,'name':X,'status':'pending','at':1}
    STORE['reads/officer1@example.com/items/evil']={'cid':'evil','title':X,'docNo':X,'rev':X,'name':X,'at':1}
    await raj.evaluate("BOARD_AT=0;refreshBoard(true)"); await raj.wait_for_timeout(800)
    await raj.evaluate("S.view='game';render()"); await raj.wait_for_timeout(1500)
    await raj.evaluate("RQ_AT=0;loadRequests(true);RDALL=null;loadReadsAll(true)"); await raj.wait_for_timeout(800)
    await raj.evaluate("S.view='set';document.querySelectorAll('.setsec h3').forEach(h=>SET_OPEN.add(h.textContent.replace(/[▸▾]/g,'').trim().slice(0,30)));render()"); await raj.wait_for_timeout(800)
    await raj.evaluate("S.view='dash';render()"); await raj.wait_for_timeout(500)
    async with raj.expect_download() as d: await raj.evaluate("compXlsx()")
    v=await d.value; await v.save_as('/tmp/comp2.xlsx')
    async with raj.expect_download() as d: await raj.evaluate("readsXlsx()")
    v=await d.value; await v.save_as('/tmp/reads2.xlsx')
    await ali.evaluate("BOARD_AT=0;refreshBoard(true);S.view='game';render()"); await ali.wait_for_timeout(1500)
    print('owner pwned:',await raj.evaluate('!!window.__pwned'),'| officer pwned:',await ali.evaluate('!!window.__pwned'))
    print('board entry cleaned:',await raj.evaluate("JSON.stringify(ACC.board['u_ali']).slice(0,160)"))
    import openpyxl
    for f in ['/tmp/comp2.xlsx','/tmp/reads2.xlsx']: wb=openpyxl.load_workbook(f); print(f,'opens OK, sheets',wb.sheetnames)
    print('ERR',errs); await b.close()
asyncio.run(main())