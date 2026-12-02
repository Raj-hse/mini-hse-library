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
    await ali.wait_for_timeout(1500); await ali.click('#tabsBottom [data-v=lib]'); await ali.wait_for_timeout(500); print('ALI auto catalogue rows (no file):',await ali.locator('.catrow').count(),'| parts in db:',STORE.get('team/catalog',{}).get('parts'))
    # ---- in-app request & share ----
    await ali.click('.catrow:has-text("Permit to Work") [data-act=catReq]'); await ali.wait_for_timeout(800)
    print('ALI request modal:',(await ali.inner_text('#modal2Body')).split('\n')[1][:40],'| stored:',[k for k in STORE if k.startswith('requests/')])
    await ali.click('#modal2 [data-act=close2]'); await ali.wait_for_timeout(300)
    print('ALI button now:',await ali.inner_text('.catrow:has-text("Permit to Work") .catbtn button'))
    await raj.evaluate("RQ_AT=0;loadRequests(true)"); await raj.wait_for_timeout(800)
    await raj.click('#tabsBottom [data-v=set]'); await raj.wait_for_timeout(300); await raj.evaluate("document.querySelectorAll('.setsec h3').forEach(h=>SET_OPEN.add(h.textContent.replace(/[▸▾]/g,'').trim().slice(0,30)));render()"); await raj.wait_for_timeout(800)
    print('RAJ pending requests shown:',await raj.locator('[data-act=shGrant]').count())
    await raj.click('[data-act=shGrant]'); await raj.wait_for_timeout(2500)
    print('grant stored:',[k for k in STORE if k.startswith('grants/') and '/items/' in k],'| parts:',len([k for k in STORE if '/parts/' in k]),'| request status:',[v.get('status') for k,v in STORE.items() if k.startswith('requests/')])
    print('encrypted (no PDF header in parts):', all(not STORE[k]['d64'].startswith('JVBER') for k in STORE if '/parts/' in k))
    await ali.evaluate("GR_AT=0;teamSync(true)"); await ali.wait_for_timeout(1500)
    print('ALI after share:',await ali.inner_text('.catrow:has-text("Permit to Work") .catbtn button'),'| toast:',(await ali.inner_text('#toast'))[:60])
    await ali.click('.catrow:has-text("Permit to Work") [data-act=catOpen]'); await ali.wait_for_timeout(3000)
    await ali.screenshot(path='v25_watermark.png'); print('ALI viewer pages:',await ali.locator('#vwBody canvas').count(),'| save/share buttons:',await ali.locator('#modal2 [data-act=catShare], #modal2 [data-act=catSave]').count())
    print('ACK button shown:',await ali.locator('#modal2 [data-act=exAck]').count())
    await ali.click('#modal2 [data-act=exAck]'); await ali.wait_for_timeout(800)
    print('ACK stored:',[k for k in STORE if k.startswith('reads/')],'| box:',(await ali.inner_text('#ackBox')).strip())
    await ali.screenshot(path='v28_ack.png'); await ali.click('#modal2 [data-act=close2]')
    # reopen shows done
    await ali.click('.catrow:has-text("Permit to Work") [data-act=catOpen]'); await ali.wait_for_timeout(1500); print('ACK reopen:',(await ali.inner_text('#ackBox')).strip()); await ali.click('#modal2 [data-act=close2]')
    # Ali plays some questions
    await ali.evaluate("(async()=>{if(!G.st)await loadG();for(let i=0;i<10;i++)await recordAnswer({src:'QE',topic:'PTW'},i<8);for(let i=0;i<6;i++)await recordAnswer({src:'GEN',topic:'Hot Work'},i<3);await saveG();})()"); await ali.wait_for_timeout(3500)
    print('ALI tp pushed:',json.loads(STORE['progress/u_ali']['save']).get('tp'),STORE['progress/u_ali'].get('tp'))
    # owner sees read records
    await raj.evaluate("RDALL=null;loadReadsAll(true)"); await raj.wait_for_timeout(800); await raj.evaluate("render()"); await raj.wait_for_timeout(300)
    print('RAJ read records:',(await raj.locator('details:has-text("confirmed")').inner_text()).replace('\n',' | ')[:200])
    await raj.locator('details:has-text("confirmed") summary').click(); await raj.wait_for_timeout(200)
    await raj.screenshot(path='v28_reads.png',full_page=False)
    async with raj.expect_download() as d: await raj.click('[data-act=exReadsXlsx]')
    v=await d.value; await v.save_as('/tmp/reads.xlsx'); print('reads xlsx:',v.suggested_filename)
    async with raj.expect_download() as d: await raj.click('[data-act=exCompXlsx]')
    v=await d.value; await v.save_as('/tmp/comp.xlsx'); print('comp xlsx:',v.suggested_filename)
    # TBT + QR on owner doc
    pid=await raj.evaluate("liveDocs().find(d=>/Permit to Work/.test(d.title)).id")
    await raj.evaluate(f"openDoc('{pid}')"); await raj.wait_for_timeout(500)
    print('doc buttons:',await raj.locator('#modal [data-act=exTbt]').count(),await raj.locator('#modal [data-act=exQr]').count())
    await raj.click('#modal [data-act=exTbt]'); await raj.wait_for_timeout(800)
    print('TBT points:',await raj.locator('#modal2 .tbtpts >> nth=0').locator('li').count(),'| qs:',await raj.locator('#modal2 .tbtans').count())
    await raj.screenshot(path='v28_tbt.png')
    await raj.evaluate("(()=>{window.print=()=>{window.__printed=document.getElementById('printArea').innerText.length};return 1})()"); await raj.click('[data-act=exTbtPrint]'); await raj.wait_for_timeout(400); print('TBT print chars:',await raj.evaluate('window.__printed'))
    await raj.click('#modal2 [data-act=close2]'); await raj.click('#modal [data-act=exQr]'); await raj.wait_for_timeout(500)
    print('QR svg:',await raj.locator('#modal2 .qrimg svg').count(),'| warn:',await raj.locator('#modal2 .warn').count()); await raj.screenshot(path='v28_qr.png')
    async with raj.expect_download() as d: await raj.click('[data-act=exQrImg]')
    v=await d.value; await v.save_as('/tmp/qr.png'); print('qr png:',v.suggested_filename)
    link=await raj.evaluate(f"qrLink('{pid}')"); print('link:',link)
    # Ali scans: open app with hash
    await ali.goto(APP+'#doc='+pid); await ali.wait_for_timeout(5000)
    print('ALI after scan: modal title:',(await ali.inner_text('#modal')).split('\n')[0] if await ali.is_visible('#modal') else 'none','| hash cleared:',await ali.evaluate('location.hash'))
    print('ERR',errs); await b.close()
asyncio.run(main())