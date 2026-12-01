/* ===== v1.2 features: phone calendar, registers, camera scan, locked backups ===== */

/* ---------- 1. Phone calendar (.ics) ---------- */
const icsEsc=t=>String(t||'').replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n');
const icsFold=l=>{const o=[];while(l.length>73){o.push(l.slice(0,73));l=' '+l.slice(73);}o.push(l);return o.join('\r\n');};
const icsD=s=>s.replace(/-/g,'');
function icsAlarm(desc,trigger){return ['BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icsEsc(desc),'TRIGGER:'+trigger,'END:VALARM'];}
const allDayTrig=d=>d>0?'-PT'+(d*24-8)+'H':'PT8H';
function programEvent(p,stampUtc){const proj=S.projects.find(x=>x.id===p.projectId);const L=['BEGIN:VEVENT','UID:prog-'+p.id+'@minihse','DTSTAMP:'+stampUtc];
  if(p.time){const t=p.time.replace(':','')+'00';L.push('DTSTART:'+icsD(p.date)+'T'+t);const [h,m]=p.time.split(':').map(Number);const e=new Date(2000,0,1,h+1,m);L.push('DTEND:'+icsD(p.date)+'T'+pad(e.getHours())+pad(e.getMinutes())+'00');}
  else{L.push('DTSTART;VALUE=DATE:'+icsD(p.date),'DTEND;VALUE=DATE:'+icsD(addDays(p.date,1)));}
  const rr={weekly:'FREQ=WEEKLY',monthly:'FREQ=MONTHLY;BYMONTHDAY='+(p.anchorDay||ymd(p.date)[2]),quarterly:'FREQ=MONTHLY;INTERVAL=3;BYMONTHDAY='+(p.anchorDay||ymd(p.date)[2]),yearly:'FREQ=YEARLY'}[p.repeat];if(rr)L.push('RRULE:'+rr);
  L.push('SUMMARY:'+icsEsc(`[${p.type}] ${p.title}`));if(p.location)L.push('LOCATION:'+icsEsc(p.location));
  L.push('DESCRIPTION:'+icsEsc(`${proj?projLabel(proj)+'\n':''}${repLabel(p.repeat)}${p.notes?'\n'+p.notes:''}\nFrom Mini HSE Library`));
  const n=p.remindDays??3;if(p.time){L.push(...icsAlarm(p.title,n>0?'-P'+n+'D':'-PT1H'));if(n>0)L.push(...icsAlarm(p.title,'-PT1H'));}else L.push(...icsAlarm(p.title,allDayTrig(n)));
  L.push('END:VEVENT');return L;}
function docEvent(d,stampUtc){const proj=S.projects.find(x=>x.id===d.projectId);const L=['BEGIN:VEVENT','UID:doc-'+d.id+'@minihse','DTSTAMP:'+stampUtc,'DTSTART;VALUE=DATE:'+icsD(d.expiryDate),'DTEND;VALUE=DATE:'+icsD(addDays(d.expiryDate,1)),
  'SUMMARY:'+icsEsc(`⏰ Expiry: ${d.docNo?d.docNo+' ':''}${d.title}`),'DESCRIPTION:'+icsEsc(`${proj?projLabel(proj)+'\n':''}${d.type}${d.dept?' › '+d.dept:''} · Rev ${d.rev||'-'}\nExpiry / review date. From Mini HSE Library`)];
  for(const a of alertDaysSorted())L.push(...icsAlarm('Expires in '+a+' day'+(a>1?'s':'')+': '+d.title,allDayTrig(a)));L.push(...icsAlarm('Expires today: '+d.title,'PT8H'));L.push('END:VEVENT');return L;}
function buildIcs(progs,docs,name){const st=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
  const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Mini HSE Library//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:'+icsEsc(name||'Mini HSE Library'),'X-WR-TIMEZONE:Asia/Qatar'];
  progs.forEach(p=>L.push(...programEvent(p,st)));docs.forEach(d=>L.push(...docEvent(d,st)));L.push('END:VCALENDAR');
  return new Blob([L.map(icsFold).join('\r\n')+'\r\n'],{type:'text/calendar'});}
function calChoice(){const p=curProject();showModal2(`<h3 style="margin-top:0">📅 Add to phone calendar</h3>
  <div class="small">Creates a calendar file. Your phone calendar then reminds you <b>even when this app is closed</b>.</div>
  <div class="form" style="margin-top:10px;grid-template-columns:1fr">
   <label class="inline"><input type="checkbox" id="icP" checked> Scheduled programs (inspections, audits, drills…) with their repeats and reminders</label>
   <label class="inline"><input type="checkbox" id="icD" checked> Document expiry / review dates (reminders ${alertDaysSorted().slice().reverse().join(' / ')} days before)</label>
   <label>For<select id="icS"><option value="project">This project: ${esc(p?p.code||p.name:'')}</option><option value="all">All projects</option></select></label></div>
  <div class="btnrow"><button class="btn primary" data-act="icsGo">Create calendar file</button><button class="btn" data-act="close2">Cancel</button></div>`);}
function icsGo(){const incP=$('#icP').checked,incD=$('#icD').checked,all=$('#icS').value==='all';const pids=new Set((all?liveProjects():[curProject()]).filter(Boolean).map(p=>p.id));
  const progs=incP?allLivePrograms().filter(p=>pids.has(p.projectId)&&p.status==='active'&&p.date):[];
  const docs=incD?allLiveDocs().filter(d=>pids.has(d.projectId)&&d.expiryDate&&alertOf(d)!=='none'&&effStatus(d)!=='Superseded'&&daysUntil(d.expiryDate)>=0):[];
  if(!progs.length&&!docs.length){toast('Nothing to add: no upcoming programs or tracked expiry dates.');return;}
  offerIcs(buildIcs(progs,docs,'Mini HSE Library'),`MiniHSE_Calendar_${stamp()}.ics`,`${progs.length} program${progs.length===1?'':'s'} · ${docs.length} expiry date${docs.length===1?'':'s'}`);}
function offerIcs(blob,name,info){const f=new File([blob],name,{type:'text/calendar'});pendingBackup=f;let cs=false;try{cs=!!(navigator.canShare&&navigator.canShare({files:[f]}));}catch(e){}
  showModal2(`<h3 style="margin-top:0">✅ Calendar file ready</h3><div class="small"><b>${esc(name)}</b><br>${esc(info)}</div>
  <div class="small" style="margin-top:8px"><b>Samsung phone:</b> tap <b>Save to phone</b>, then open <b>My Files › Downloads</b>, tap the file and choose <b>Calendar</b> › Save.<br><b>Google Calendar (PC):</b> calendar.google.com › ⚙ Settings › Import & export › Import.</div>
  <div class="small muted" style="margin-top:6px">Calendar entries don't change by themselves. After you change programs, create a new file. Most calendars update entries with the same name instead of doubling them.</div>
  <div class="btnrow"><button class="btn primary" data-act="bkDl">⬇ ${IS_MOBILE?'Save to phone':'Save file'}</button>${cs?'<button class="btn" data-act="bkShare">↗ Open with…</button>':''}<button class="btn" data-act="close2">Close</button></div>`);}
function progIcs(id){const p=S.programs.find(x=>x.id===id);if(!p)return;offerIcs(buildIcs([p],[],p.title),`MiniHSE_${p.title.replace(/[^A-Za-z0-9]+/g,'_').slice(0,40)}.ics`,`${p.title} · ${repLabel(p.repeat)}`);}

/* ---------- 2. Registers (JHA & Risk Register for any folder) ---------- */
function grabSection(text,re){const m=text.match(re);if(!m)return '';let rest=text.slice(m.index+m[0].length);const stop=rest.search(/\n\s*[A-Z][A-Za-z /&()]{2,40}\s*[:\-–]\s|\s{3,}[A-Z][A-Za-z /&()]{2,30}\s*:/);if(stop>0)rest=rest.slice(0,stop);return rest.replace(/\s+/g,' ').trim().slice(0,250);}
function riskFrom(text){const m=text.match(/\b(?:residual risk|initial risk|risk (?:rating|level|ranking|score))\s*[:\-]?\s*(extreme|very high|high|medium|moderate|low|very low|[A-E]\s?\d|\d{1,2})\b/i);return m?m[1].toUpperCase():'';}
function registerChoice(folder){folder=folder||S.settings.docTypes.find(t=>/jha|jsa/i.test(t))||S.settings.docTypes[0];const p=curProject();
  showModal2(`<h3 style="margin-top:0">📋 ${/jha|jsa/i.test(folder)?'JHA &amp; Risk Register':'Register'} (Excel)</h3>
  <div class="small">Makes a register of every document in a folder: doc no., revision, activity/title, department, dates and status. For JHAs it also tries to read <b>hazards, controls and risk level</b> from the document text.</div>
  <div class="form" style="margin-top:10px;grid-template-columns:1fr">
   <label>Folder<select id="rgF">${S.settings.docTypes.map(t=>`<option ${t===folder?'selected':''}>${esc(t)}</option>`).join('')}</select></label>
   <label>For<select id="rgS"><option value="project">This project: ${esc(p?p.code||p.name:'')}</option><option value="all">All projects</option></select></label>
   <label class="inline"><input type="checkbox" id="rgL" checked> Latest revisions only (older revisions listed on a second sheet)</label></div>
  <div class="btnrow"><button class="btn primary" data-act="regGo">Create register</button><button class="btn" data-act="close2">Cancel</button></div>`);}
async function registerGo(){const folder=$('#rgF').value,all=$('#rgS').value==='all',latestOnly=$('#rgL').checked;closeModal2();
  const projs=(all?liveProjects():[curProject()]).filter(Boolean);const pids=new Set(projs.map(p=>p.id));const pname=id=>{const p=S.projects.find(x=>x.id===id);return p?(p.code||p.name):'';};
  const docs=allLiveDocs().filter(d=>pids.has(d.projectId)&&d.type===folder);if(!docs.length){toast('No documents in '+folder+'.');return;}
  const fam={};docs.forEach(d=>(fam[famOf(d)]=fam[famOf(d)]||[]).push(d));const groups=Object.values(fam).map(g=>g.sort(cmpDoc).reverse()).sort((a,b)=>(a[0].dept||'').localeCompare(b[0].dept||'')||(a[0].docNo||a[0].title).localeCompare(b[0].docNo||b[0].title,undefined,{numeric:true}));
  const latest=groups.map(g=>g[0]),older=groups.flatMap(g=>g.slice(1));const isJ=/jha|jsa/i.test(folder);
  const row=(d,i)=>{const e=effStatus(d);const n=d.expiryDate&&e!=='Superseded'?daysUntil(d.expiryDate):'';const t=d.text||'';
    const hz=isJ?grabSection(t,/\b(?:potential |main |key )?hazards?(?: identified)?\s*[:\-–]/i):'';const ct=isJ?grabSection(t,/\b(?:control measures?|controls?|precautions?|mitigations?|safeguards?)\s*[:\-–]/i):'';const rk=isJ?riskFrom(t):'';
    const v=[i+1,pname(d.projectId),d.docNo||'',d.rev||'',d.title||'',d.dept||'',e,isExpiring(d)?'Expiring soon':'',d.issueDate||'',d.expiryDate||'',n];
    if(isJ)v.push(hz,ct,rk);v.push(d.fileName||'',d.notes||'');return {tone:e==='Expired'?'bad':isExpiring(d)?'warn':e==='Superseded'?'old':'none',v};};
  const cols=[{h:'S/No',w:6,t:'n'},{h:'Project',w:12},{h:isJ?'JHA No.':'Doc No.',w:22},{h:'Rev',w:6},{h:isJ?'Activity / Title':'Title',w:40},{h:'Department',w:16},{h:'Status',w:13},{h:'Alert',w:13},{h:'Issue / approval date',w:14,t:'d'},{h:'Review / expiry date',w:14,t:'d'},{h:'Days left',w:9,t:'n'}];
  if(isJ)cols.push({h:'Key hazards (read from document)',w:45},{h:'Controls (read from document)',w:45},{h:'Risk level (from document)',w:14});cols.push({h:'File name',w:34},{h:'Notes',w:30});
  const list=latestOnly?latest:groups.flat();const sheets=[{name:isJ?'JHA Register':'Register',cols,rows:list.map(row)}];
  if(latestOnly&&older.length)sheets.push({name:'Older revisions',cols,rows:older.map(row)});
  const byD={};latest.forEach(d=>{const k=d.dept||'(no department)';const o=byD[k]=byD[k]||{n:0,cur:0,rev:0,exp:0,soon:0};o.n++;const e=effStatus(d);if(e==='Current')o.cur++;if(e==='Under review')o.rev++;if(e==='Expired')o.exp++;if(isExpiring(d))o.soon++;});
  sheets.push({name:'Summary by department',cols:[{h:'Department',w:22},{h:'Documents (latest rev)',w:14,t:'n'},{h:'Current',w:10,t:'n'},{h:'Under review',w:12,t:'n'},{h:'Expiring soon',w:12,t:'n'},{h:'Expired',w:10,t:'n'}],rows:Object.entries(byD).sort().map(([k,o])=>({tone:o.exp?'bad':o.soon?'warn':'none',v:[k,o.n,o.cur,o.rev,o.soon,o.exp]}))});
  try{const blob=await buildXlsx(sheets);const nm=`${isJ?'JHA_Risk_Register':folder.replace(/[^A-Za-z0-9]+/g,'_')+'_Register'}_${all?'AllProjects':(pname(S.dev.activeProject)||'Project').replace(/[^A-Za-z0-9-]+/g,'_')}_${stamp()}.xlsx`;
    const f=new File([blob],nm,{type:blob.type});pendingBackup=f;const noText=isJ?list.filter(d=>!d.text).length:0;
    showModal2(`<h3 style="margin-top:0">✅ Register ready</h3><div class="small"><b>${esc(nm)}</b><br>${list.length} ${isJ?'JHAs':'documents'}${latestOnly&&older.length?` · ${older.length} older revisions on a 2nd sheet`:''}</div>${noText?`<div class="small warn" style="margin-top:6px">${noText} JHA(s) have no readable text (e.g. scans), so hazards/controls are blank for those.</div>`:''}<div class="btnrow"><button class="btn primary" data-act="bkDl">⬇ ${IS_MOBILE?'Save to phone':'Save file'}</button><button class="btn" data-act="close2">Close</button></div>`);}
  catch(e){console.error(e);toast('Register failed: '+e.message,6000);}}

/* ---------- 3. Camera scan → PDF ---------- */
async function compressImage(file,maxSide=1654,q=0.72){const bmp=await createImageBitmap(file);const sc=Math.min(1,maxSide/Math.max(bmp.width,bmp.height));const w=Math.round(bmp.width*sc),h=Math.round(bmp.height*sc);
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(bmp,0,0,w,h);if(bmp.close)bmp.close();
  const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',q));return {blob,w,h,url:URL.createObjectURL(blob)};}
async function rotatePage(p){const bmp=await createImageBitmap(p.blob);const c=document.createElement('canvas');c.width=bmp.height;c.height=bmp.width;const x=c.getContext('2d');x.translate(c.width,0);x.rotate(Math.PI/2);x.drawImage(bmp,0,0);
  const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',0.8));URL.revokeObjectURL(p.url);return {blob,w:c.width,h:c.height,url:URL.createObjectURL(blob)};}
async function imagesToPdf(pages){const enc=new TextEncoder();const parts=[];let off=0;const offs=[];const push=x=>{const b=typeof x==='string'?enc.encode(x):x;parts.push(b);off+=b.length;};
  const obj=(num,body)=>{offs[num]=off;push(num+' 0 obj\n');(Array.isArray(body)?body:[body]).forEach(push);push('\nendobj\n');};
  push('%PDF-1.4\n');push(new Uint8Array([37,226,227,207,211,10]));const n=pages.length;
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,`<< /Type /Pages /Kids [${pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')}] /Count ${n} >>`);
  for(let i=0;i<n;i++){const p=pages[i];const bytes=new Uint8Array(await p.blob.arrayBuffer());const land=p.w>p.h;const W=land?842:595,H=land?595:842,m=18;const s=Math.min((W-2*m)/p.w,(H-2*m)/p.h);const dw=p.w*s,dh=p.h*s,x=(W-dw)/2,y=(H-dh)/2;
    const ct=`q ${dw.toFixed(2)} 0 0 ${dh.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm /Im${i} Do Q`;
    obj(3+i*3,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im${i} ${5+i*3} 0 R >> >> /Contents ${4+i*3} 0 R >>`);
    obj(4+i*3,`<< /Length ${ct.length} >>\nstream\n${ct}\nendstream`);
    obj(5+i*3,[`<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`,bytes,'\nendstream']);}
  const total=3+n*3;const xo=off;push(`xref\n0 ${total}\n0000000000 65535 f \n`+Array.from({length:total-1},(_,k)=>String(offs[k+1]).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xo}\n%%EOF\n`);
  return new Blob(parts,{type:'application/pdf'});}
function startScan(){S.scan={pages:[],title:''};drawScan();}
function drawScan(){const sc=S.scan;showModal(`<div class="mhead"><h2>📷 Scan document</h2><button class="x" data-act="scanClose">✕</button></div>
  <div class="small muted">Take a photo of each page (or pick photos). They are saved together as one PDF in your library.</div>
  <label class="small" style="display:block;margin-top:10px;font-weight:600">Title<input id="scT" value="${esc(sc.title)}" placeholder="e.g. Signed PTW – Hot work, Area 3"></label>
  <div class="scanpages">${sc.pages.map((p,i)=>`<div class="scanp"><img src="${p.url}" alt=""><div class="small">Page ${i+1}</div><div class="btnrow" style="margin-top:2px;gap:4px"><button class="btn sm" data-act="scanRot" data-i="${i}" title="Rotate">⟳</button><button class="btn sm danger" data-act="scanDel" data-i="${i}" title="Remove">✕</button></div></div>`).join('')}
   <button class="scanadd" data-act="scanCam">📷<br><b>${sc.pages.length?'Add page':'Take photo'}</b></button></div>
  <div class="btnrow"><button class="btn" data-act="scanPick">🖼 Choose photos</button><span style="flex:1"></span><button class="btn primary" data-act="scanSave" ${sc.pages.length?'':'disabled'}>Save as PDF (${sc.pages.length} page${sc.pages.length===1?'':'s'})</button></div>`);
  const t=$('#scT');t.oninput=()=>sc.title=t.value;}
async function addScanFiles(files){if(!S.scan)return;progressBox('Preparing photos…');let i=0;for(const f of files){i++;setProgress(i/files.length*100);try{S.scan.pages.push(await compressImage(f));}catch(e){console.warn(e);toast('Could not read one photo');}}closeModal2();drawScan();}
async function saveScan(){const sc=S.scan;if(!sc||!sc.pages.length)return;progressBox('Creating PDF…');try{const pdf=await imagesToPdf(sc.pages);const title=(sc.title||'').trim()||'Scanned document '+fmtDate(todayStr());const name=title.replace(/[\\/:*?"<>|]+/g,'-').slice(0,80)+'.pdf';
    const file=new File([pdf],name,{type:'application/pdf'});const pn=parseName(name);closeModal2();sc.pages.forEach(p=>URL.revokeObjectURL(p.url));S.scan=null;
    showReview([{file,name,path:'',docNo:pn.docNo,rev:pn.rev,title,folder:inFolder()?S.lib.folder:(S.settings.docTypes.includes('Scanned')?'Scanned':'Unsorted'),dept:S.lib.dept&&S.lib.dept!=='__none'?S.lib.dept:'',issueDate:todayStr(),read:false,text:''}]);}
  catch(e){console.error(e);closeModal2();toast('Could not create PDF: '+e.message,6000);}}

/* ---------- 4. Password-protected backups ---------- */
const LOCK_MAGIC='MHSB1';
async function deriveKey(pw,salt){const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:200000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
async function lockBlob(blob,pw){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));const key=await deriveKey(pw,salt);const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,await blob.arrayBuffer());return new Blob([new TextEncoder().encode(LOCK_MAGIC),salt,iv,new Uint8Array(ct)],{type:'application/octet-stream'});}
async function isLockedFile(file){try{return new TextDecoder().decode(new Uint8Array(await file.slice(0,5).arrayBuffer()))===LOCK_MAGIC;}catch(e){return false;}}
async function unlockFile(file,pw){const b=new Uint8Array(await file.arrayBuffer());const key=await deriveKey(pw,b.slice(5,21));let pt;try{pt=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(21,33)},key,b.slice(33)));}catch(e){throw new Error('Wrong password for '+file.name);}
  const zip=pt[0]===0x50&&pt[1]===0x4b;return new File([pt],file.name.replace(/\.mhsb$/i,'')+(zip?'':''),{type:zip?'application/zip':'application/json'});}
const lockAvailable=()=>!!(window.crypto&&crypto.subtle&&window.isSecureContext!==false);
function askPassword(title,confirm,hint){return new Promise(res=>{showModal2(`<h3 style="margin-top:0">🔐 ${esc(title)}</h3>${hint?`<div class="small muted">${hint}</div>`:''}<input id="pw1" type="password" placeholder="Password (min 6 characters)" style="margin-top:8px">${confirm?'<input id="pw2" type="password" placeholder="Repeat password" style="margin-top:8px">':''}
  <div class="btnrow"><button class="btn primary" id="pwOk">OK</button><button class="btn" id="pwNo">Cancel</button></div>`);const a=$('#pw1');a.focus();
  const ok=()=>{const v=a.value;if(v.length<6){toast('Use at least 6 characters');return;}if(confirm&&$('#pw2').value!==v){toast('Passwords do not match');return;}closeModal2();res(v);};$('#pwOk').onclick=ok;a.onkeydown=e=>{if(e.key==='Enter'&&!confirm)ok();};if(confirm)$('#pw2').onkeydown=e=>{if(e.key==='Enter')ok();};$('#pwNo').onclick=()=>{closeModal2();res(null);};});}
async function backupPassword(){if(!S.dev.bkLock)return '';if(!lockAvailable()){toast('Password protection needs the installed app or a secure link; backup saved without a password.',5000);return '';}
  if(S.bkPw)return S.bkPw;const pw=await askPassword('Password for this backup',true,'You will need this password to restore. If you forget it, the backup cannot be opened by anyone, including me.');if(pw===null)return null;S.bkPw=pw;return pw;}
async function maybeLock(blob,name,pw){if(!pw)return {blob,name};return {blob:await lockBlob(blob,pw),name:name+'.mhsb'};}
