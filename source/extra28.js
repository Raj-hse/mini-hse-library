/* ===== v2.8: read sign-off, competency record, toolbox talk, QR posters ===== */
let RD={},RD_AT=0,RDALL=null,RDALL_AT=0;
const rdPath=(em,cid)=>`reads/${em}/items/${cid}`;
const ddmm=t=>{const d=new Date(t);return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear();};

/* ---------- 1. "I have read and understood" (team side) ---------- */
async function myReads(force){if(ROLE!=='team'||!teamOk()||!FBU)return;if(!force&&Date.now()-RD_AT<30000)return;RD_AT=Date.now();
  try{const r=await fb().list(`reads/${FBU.email}/items`);const n={};r.forEach(x=>n[x.id]=x);RD=n;ACC.reads=n;await saveAcc();}catch(e){console.warn('reads',e);}}
function ackHtml(cid){if(ROLE!=='team')return '';const r=RD[cid];
  return r?`<div class="ackbar done">✅ You confirmed reading this on ${ddmm(r.at)}</div>`:`<div class="ackbar"><div class="small">After reading, please confirm:</div><button class="btn primary" data-act="exAck" data-id="${esc(cid)}">✍ I have read and understood</button></div>`;}
async function doAck(cid){const d=catDoc(cid)||{};const g=GR[cid]||{};if(!FBU){toast('Connect to the internet and sign in to confirm.');return;}
  const rec={cid,title:d.title||g.title||'',docNo:d.docNo||g.docNo||'',rev:d.rev||g.rev||'',type:d.type||'',name:ACC.name||FBU.email,email:FBU.email,at:Date.now()};
  try{await fb().set(rdPath(FBU.email,cid),rec);RD[cid]=rec;ACC.reads=RD;await saveAcc();const b=$('#ackBox');if(b)b.innerHTML=ackHtml(cid);toast('✅ Thank you. Your confirmation is recorded.',3500);}
  catch(e){toast('Could not record: '+fbErr(e),5000);}}
{const _vo=viewOnly;viewOnly=async function(f,cid){const r=await _vo(f,cid);if(ROLE==='team'&&cid){const conf=$('#modal2 .vwconf');if(conf&&!$('#ackBox')){const div=document.createElement('div');div.id='ackBox';div.innerHTML=ackHtml(cid);conf.after(div);}}return r;};}

/* ---------- owner: read records ---------- */
async function loadReadsAll(force){if(ROLE!=='owner'||!isOwnerUser())return;if(!force&&RDALL&&Date.now()-RDALL_AT<60000)return;RDALL_AT=Date.now();
  try{if(!TEAM_LIST)TEAM_LIST=await fb().list('members');const all=[];await Promise.all(TEAM_LIST.map(async m=>{try{(await fb().list(`reads/${m.id}/items`)).forEach(x=>all.push({...x,email:m.id,name:m.name||x.name}));}catch(e){}}));
    const ch=JSON.stringify(all.map(x=>x.email+x.id+x.at).sort())!==JSON.stringify((RDALL||[]).map(x=>x.email+x.id+x.at).sort());RDALL=all;if(ch&&S.view==='set')render();}catch(e){console.warn('readsAll',e);}}
function readsByDoc(){const m={};(RDALL||[]).forEach(x=>{(m[x.id]=m[x.id]||{lbl:docLbl(x),list:[]}).list.push(x);});return Object.values(m).sort((a,b)=>a.lbl.localeCompare(b.lbl));}
function extraOwnerHtml(){if(!isOwnerUser())return '';setTimeout(()=>loadReadsAll(),60);const g=readsByDoc();const nm=(TEAM_LIST||[]).length;
  return `<div class="small" style="margin-top:14px;font-weight:600">📖 Read & understood records</div>
  ${RDALL===null?'<div class="small muted">Loading…</div>':g.length?`<details><summary class="small"><b>${g.length} document${g.length>1?'s':''} confirmed</b> · tap to see who</summary><div class="aplist">${g.map(x=>`<div class="aprow" style="display:block"><b class="small">${esc(x.lbl)}</b> <span class="chip ok">${x.list.length}${nm?'/'+nm:''}</span><div class="small muted">${x.list.sort((a,b)=>a.at-b.at).map(r=>`${esc(r.name||r.email)} (${ddmm(r.at)})`).join(' · ')}</div></div>`).join('')}</div></details>`:'<div class="small muted">No confirmations yet. When an officer opens a document and taps ✍ I have read and understood, it is recorded here.</div>'}
  <div class="btnrow"><button class="btn sm" data-act="exReadsXlsx">📋 Read records (Excel)</button><button class="btn sm" data-act="exCompXlsx">📊 Competency record (Excel)</button></div>`;}
async function readsXlsx(){await loadReadsAll(true);const rows=(RDALL||[]).slice().sort((a,b)=>docLbl(a).localeCompare(docLbl(b))||a.at-b.at).map(r=>({tone:'none',v:[r.docNo||'',r.title||'',r.rev||'',r.name||'',r.email,ddmm(r.at),new Date(r.at).toTimeString().slice(0,5)]}));
  const names=(TEAM_LIST||[]);const docs=readsByDoc();const miss=[];docs.forEach(d=>{const done=new Set(d.list.map(x=>x.email));names.filter(m=>!done.has(m.id)).forEach(m=>miss.push({tone:'warn',v:[d.list[0].docNo||'',d.list[0].title||'',d.list[0].rev||'',m.name||'',m.id]}));});
  const sh=[{name:'Read records',cols:[{h:'Doc No.',w:22},{h:'Title',w:40},{h:'Rev',w:7},{h:'Name',w:24},{h:'Email',w:30},{h:'Date',w:12},{h:'Time',w:8}],rows},
    {name:'Not yet confirmed',cols:[{h:'Doc No.',w:22},{h:'Title',w:40},{h:'Rev',w:7},{h:'Name',w:24},{h:'Email',w:30}],rows:miss}];
  downloadBlob(await buildXlsx(sh),`Read_Records_${stamp()}.xlsx`);toast('📋 Read records downloaded',3000);}

/* ---------- 2. competency record from the games ---------- */
{const _ra=recordAnswer;recordAnswer=async function(q,ok){await _ra(q,ok);try{const k=q&&q.src==='DOC'?'My documents · '+(q.topic||'Documents'):(q&&q.topic)||(q&&q.src==='GEN'?'Word games':'General');const tp=G.st.tp=G.st.tp||{};const a=tp[k]=tp[k]||[0,0];a[0]++;if(ok)a[1]++;}catch(e){}};}
const TOPIC_NM={PTW:'Permit to Work (PTW)',LOTO:'Lock-out Tag-out (LOTO)'};
const rating=p=>p>=80?'Competent':p>=60?'Needs practice':'Training needed';
async function compXlsx(){await refreshBoard(true);const B=ACC.board||{};const meId=FBU?FBU.uid:'me';const ppl=[];
  for(const k in B){if(k===meId)continue;const p=B[k];let tp=p.tp,ans=p.ans,cor=p.c;if(!tp&&p.save){try{const s=JSON.parse(p.save);tp=s.tp;ans=s.answered;cor=s.correct;}catch(e){}}const z=sanBoard({tp,ans,c:cor});ppl.push({name:sStr(p.name||p.email,60),email:sStr(p.email,120),jl:sNum(p.jl)||1,js:sNum(p.js),ans:z.ans,cor:z.c,tp:z.tp,t:sNum(p.t,9e15)});}
  ppl.push({name:myName(),email:FBU?FBU.email:'',jl:J().lv,js:jStarsTotal(),ans:G.st.answered,cor:G.st.correct,tp:G.st.tp||{},t:Date.now()});
  ppl.sort((a,b)=>a.name.localeCompare(b.name));const pc=(c,n)=>n?Math.round(c/n*100):'';
  const s1=ppl.map(p=>{const v=pc(p.cor,p.ans);return {tone:v===''?'none':v>=80?'ok':v>=60?'warn':'bad',v:[p.name,p.email,p.jl,p.js,p.ans,p.cor,v,v===''?'Not played':rating(v),p.t?fmtTs(p.t):'']};});
  const s2=[];ppl.forEach(p=>Object.entries(p.tp).sort((a,b)=>a[0].localeCompare(b[0])).forEach(([k,a])=>{if(!a[0]||/^[JR]:/.test(k))return;const v=pc(a[1],a[0]);s2.push({tone:a[0]<5?'none':v>=80?'ok':v>=60?'warn':'bad',v:[p.name,TOPIC_NM[k]||k,a[0],a[1],v,a[0]<5?'Too few answers':rating(v)]});}));
  const sh=[{name:'Summary',cols:[{h:'Name',w:24},{h:'Email',w:30},{h:'Safety Saga level',w:12,t:'n'},{h:'Stars',w:8,t:'n'},{h:'Questions answered',w:12,t:'n'},{h:'Correct',w:10,t:'n'},{h:'Score %',w:9,t:'n'},{h:'Rating',w:16},{h:'Last played',w:17}],rows:s1},
    {name:'By topic',cols:[{h:'Name',w:24},{h:'Topic',w:34},{h:'Answered',w:10,t:'n'},{h:'Correct',w:10,t:'n'},{h:'Score %',w:9,t:'n'},{h:'Rating',w:18}],rows:s2},
    {name:'Notes',cols:[{h:'How to read this',w:90}],rows:[['Rating: 80% or more = Competent, 60–79% = Needs practice, below 60% = Training needed.'],['By topic counts answers given since v2.8; topics with fewer than 5 answers are not rated.'],['Source: Mini HSE Library Safety Saga and games. Exported '+fmtTs(Date.now())+'.']].map(v=>({tone:'none',v}))}];
  downloadBlob(await buildXlsx(sh),`Competency_Record_${stamp()}.xlsx`);toast('📊 Competency record downloaded',3000);}

/* ---------- print helper ---------- */
function printHtml(html){let p=$('#printArea');if(!p){p=document.createElement('div');p.id='printArea';document.body.appendChild(p);}p.innerHTML=html;setTimeout(()=>window.print(),150);}

/* ---------- 3. toolbox talk generator (owner) ---------- */
function tbtPoints(d){const S0=splitSentences(d.text||'');const seen=new Set();const c=[];
  S0.forEach((s,i)=>{if(s.length<45||s.length>230)return;if(!/\b(shall|must|required|ensure|not be|prohibited|never|always|only|before|minimum|maximum)\b/i.test(s))return;if((s.match(/\d/g)||[]).length>14||/\.{4,}|page \d|rev(ision)?\s*\d+\s*$/i.test(s))return;const n=dqNorm(s);if(seen.has(n))return;seen.add(n);c.push({s,i,w:(/\b(shall|must)\b/i.test(s)?2:1)+(/\b(not|never|prohibited)\b/i.test(s)?1:0)});});
  if(c.length<=8)return c.map(x=>x.s);const out=[];const step=c.length/8;for(let k=0;k<8;k++){const seg=c.slice(Math.floor(k*step),Math.floor((k+1)*step));seg.sort((a,b)=>b.w-a.w||a.s.length-b.s.length);out.push(seg[0]);}return out.sort((a,b)=>a.i-b.i).map(x=>x.s);}
function tbtQs(d){let r;try{r=dqOne(d);}catch(e){return [];}const qs=(r.qs||[]).filter(q=>q.q.length<260);const pick=[];const used=new Set();for(const q of shuffle(qs)){if(pick.length>=3)break;if(used.has(q.a.toLowerCase()))continue;used.add(q.a.toLowerCase());pick.push(q);}return pick;}
function tbtHtml(d,pts,qs){const today=ddmm(Date.now());
  return `<div class="tbt"><div class="tbthead"><div><div class="tbtk">TOOLBOX TALK</div><h2>${esc(d.title)}</h2><div class="small">${esc(d.docNo||'')}${d.rev?' · Rev '+esc(d.rev):''}</div></div><div class="tbtlogo">HSE</div></div>
  <table class="tbtinfo"><tr><td>Date: <b>${today}</b></td><td>Time: ________</td><td>Location: ______________</td></tr><tr><td colspan="2">Presented by: ______________________</td><td>Duration: 10–15 min</td></tr></table>
  <h3>Key points</h3><ol class="tbtpts">${pts.map(p=>`<li>${esc(p)}</li>`).join('')}</ol>
  <h3>Remember</h3><ul class="tbtpts"><li>Stop work if it is unsafe and report to your supervisor.</li><li>Ask if anything in this procedure is not clear.</li></ul>
  ${qs.length?`<h3>Check understanding: ask the team</h3><ol class="tbtpts">${qs.map(q=>`<li>${esc(q.q.replace(/^Fill in the blank:\s*/,'').replace(/[“”]/g,''))} <span class="tbtans">Answer: ${esc(q.a)}</span></li>`).join('')}</ol>`:''}
  <h3>Attendance</h3><table class="tbtatt"><tr><th>#</th><th>Name</th><th>ID / Badge</th><th>Company</th><th>Signature</th></tr>${Array.from({length:15},(_,i)=>`<tr><td>${i+1}</td><td></td><td></td><td></td><td></td></tr>`).join('')}</table>
  <div class="tbtfoot">Prepared from ${esc(d.docNo||d.title)} using Mini HSE Library · ${today}</div></div>`;}
let TBT=null;
function openTbt(id){const d=S.docs.find(x=>x.id===id);if(!d)return;if(!d.text||d.text.trim().length<200){toast('The text of this document has not been read yet. Open Games › 📚 Documents for games and tap Rebuild, then try again.',6000);return;}
  const pts=tbtPoints(d);if(pts.length<3){toast('Could not find enough key points in this document.',4000);return;}const qs=tbtQs(d);TBT={d,pts,qs};
  showModal2(`<div class="mhead"><b>🗣️ Toolbox talk</b><button class="x" data-act="close2">✕</button></div><div class="small muted" style="margin-bottom:6px">Made from the "shall / must" rules in this procedure. Print it or save as PDF.</div><div class="tbtwrap">${tbtHtml(d,pts,qs)}</div>
  <div class="btnrow"><button class="btn primary" data-act="exTbtPrint">🖨 Print / Save PDF</button><button class="btn" data-act="exTbtShare">↗ Share as text</button><button class="btn" data-act="exTbtNew">🔄 Other questions</button></div>`);}
async function tbtShare(){if(!TBT)return;const {d,pts,qs}=TBT;const t=`🗣️ TOOLBOX TALK – ${d.title}${d.docNo?' ('+d.docNo+(d.rev?' Rev '+d.rev:'')+')':''}\n\nKey points:\n${pts.map((p,i)=>(i+1)+'. '+p).join('\n')}\n\nStop work if unsafe and report to your supervisor.${qs.length?'\n\nQuestions:\n'+qs.map((q,i)=>(i+1)+'. '+q.q.replace(/^Fill in the blank:\s*/,'').replace(/[“”]/g,'')).join('\n'):''}`;
  try{if(navigator.share){await navigator.share({title:'Toolbox talk',text:t});return;}}catch(e){if(e.name==='AbortError')return;}try{await navigator.clipboard.writeText(t);toast('Copied. Paste it in WhatsApp or email.');}catch(e){toast('Sharing not available here');}}

/* ---------- 4. QR posters (owner) ---------- */
const qrLink=id=>APP_LINK.replace(/[#?].*$/,'')+'#doc='+encodeURIComponent(id);
function qrSvg(txt,cell){const q=qrcode(0,'M');q.addData(txt);q.make();return q.createSvgTag({cellSize:cell||6,margin:2,scalable:true});}
function posterHtml(d){return `<div class="qrposter"><div class="qrtop">SCAN FOR PROCEDURE</div><h1>${esc(d.title)}</h1><div class="qrno">${esc(d.docNo||'')}${d.rev?' · Rev '+esc(d.rev):''}</div><div class="qrimg">${qrSvg(qrLink(d.id),8)}</div>
  <div class="qrhow">📱 Scan with your phone camera. It opens in <b>Mini HSE Library</b>.<br>Only for invited DOPET HSE team members.</div><div class="qrconf">CONFIDENTIAL DOCUMENT – NOT TO BE SHARED OUTSIDE OUR ORGANIZATION</div></div>`;}
function openQr(id){const d=S.docs.find(x=>x.id===id);if(!d)return;const inCat=!S.dev.catIds||S.dev.catIds.includes(id);
  showModal2(`<div class="mhead"><b>🔳 QR poster</b><button class="x" data-act="close2">✕</button></div>${inCat?'':'<div class="warn small" style="margin-bottom:8px">⚠ This document is not in your current team catalogue. Rebuild the team catalogue so the QR opens it for your team.</div>'}
  <div class="qrwrap">${posterHtml(d)}</div><div class="small muted">Your team scans it, the app opens this procedure: 📂 Open if you shared it with them, otherwise 🙋 Request. People who are not invited see nothing.</div>
  <div class="btnrow"><button class="btn primary" data-act="exQrPrint" data-id="${esc(id)}">🖨 Print poster / Save PDF</button><button class="btn" data-act="exQrImg" data-id="${esc(id)}">⬇ Save QR image</button></div>`);}
function qrImg(id){const d=S.docs.find(x=>x.id===id);if(!d)return;const q=qrcode(0,'M');q.addData(qrLink(id));q.make();const n=q.getModuleCount(),sc=12,m=4,W=(n+m*2)*sc;const cv=document.createElement('canvas');cv.width=W;cv.height=W+70;const g=cv.getContext('2d');
  g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);g.fillStyle='#000';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))g.fillRect((c+m)*sc,(r+m)*sc,sc,sc);
  g.font='bold 22px sans-serif';g.textAlign='center';g.fillText((d.docNo||d.title).slice(0,40),W/2,W+30);g.font='16px sans-serif';g.fillText('Mini HSE Library',W/2,W+56);
  cv.toBlob(b=>{downloadBlob(b,`QR_${(d.docNo||d.title).replace(/[^A-Za-z0-9-]+/g,'_')}.png`);toast('QR image saved',2500);},'image/png');}

/* ---------- open a document from a scanned QR ---------- */
let PEND_DOC=null;(function(){const m=location.hash.match(/^#doc=([^&]+)/);if(m){PEND_DOC=decodeURIComponent(m[1]);try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}}})();
function tryPendDoc(n){if(!PEND_DOC)return;n=n||0;const id=PEND_DOC;
  if(ROLE==='owner'){const d=S.docs.find(x=>x.id===id&&!x.deleted);if(d){PEND_DOC=null;if(d.projectId!==S.dev.activeProject&&S.projects.some(p=>p.id===d.projectId)){S.dev.activeProject=d.projectId;saveDev();render();}openDoc(id);return;}if(CAT&&catDoc(id)){PEND_DOC=null;catDetail(id);return;}}
  if(ROLE==='team'&&teamOk()&&CAT){if(catDoc(id)){PEND_DOC=null;S.view='lib';S.lib.folder='__cat';render();catDetail(id);return;}if(n>15){PEND_DOC=null;toast('This document is not in your catalogue yet. Ask your HSE Coordinator.',5000);return;}}
  if(n<40)setTimeout(()=>tryPendDoc(n+1),1000);else PEND_DOC=null;}
setTimeout(()=>tryPendDoc(0),1200);
window.addEventListener('hashchange',()=>{const m=location.hash.match(/^#doc=([^&]+)/);if(m){PEND_DOC=decodeURIComponent(m[1]);try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}tryPendDoc(0);}});

/* ---------- actions & refresh ---------- */
async function extraAct(act,a){const id=a.dataset.id;switch(act){
  case 'exAck':doAck(id);return true;case 'exReadsXlsx':readsXlsx();return true;case 'exCompXlsx':compXlsx();return true;
  case 'exTbt':openTbt(id);return true;case 'exTbtPrint':if(TBT)printHtml(tbtHtml(TBT.d,TBT.pts,TBT.qs));return true;case 'exTbtShare':tbtShare();return true;case 'exTbtNew':if(TBT){closeModal2();openTbt(TBT.d.id);}return true;
  case 'exLib':S.lib.catType='';S.lib.q='';go('lib');return true;case 'exShared':S.lib.catType='__sh';S.lib.q='';go('lib');return true;case 'exView':ownerView(id,a.dataset.p);return true;case 'exQr':openQr(id);return true;case 'exQrPrint':{const d=S.docs.find(x=>x.id===id);if(d)printHtml(posterHtml(d));return true;}case 'exQrImg':qrImg(id);return true;}return false;}
setTimeout(()=>{RD=ACC.reads||{};myReads(true);},2500);
setInterval(()=>{if(document.visibilityState==='visible'&&ROLE==='team')myReads();},90000);

/* ---------- v2.9: owner in-app viewer (no download, no watermark) ---------- */
async function ownerView(id,page){const d=S.docs.find(x=>x.id===id);if(!d)return;const f=await getFile(d);if(!f)return;const isPdf=f.type==='application/pdf'||/\.pdf$/i.test(f.name),isImg=/^image\//.test(f.type);
  showModal2(`<div class="mhead"><b style="font-size:14px">${esc(d.title||f.name)}</b><button class="x" data-act="close2">✕</button></div><div class="small muted" style="margin:-4px 0 6px">${esc(d.docNo||'')}${d.rev?' · Rev '+esc(d.rev):''} · 👁 viewing inside the app</div>
  <div id="vwBody" class="vwbody"><div class="small muted">Opening…</div></div><div class="btnrow"><button class="btn" data-act="fileOpen" data-id="${d.id}">📂 Open in phone app</button><button class="btn" data-act="fileDl" data-id="${d.id}">⬇ Download</button></div>`);
  const box=$('#vwBody');
  try{if(isPdf&&await initPdf()){const pdf=await pdfjsLib.getDocument({data:new Uint8Array(await f.arrayBuffer()),isEvalSupported:false}).promise;box.innerHTML=`<div class="small muted">${pdf.numPages} page${pdf.numPages===1?'':'s'}</div>`;
      const W=Math.min(900,box.clientWidth||340);for(let p=1;p<=pdf.numPages;p++){if(!document.body.contains(box))return;const pg=await pdf.getPage(p);const v1=pg.getViewport({scale:1});const sc=(W/v1.width)*Math.min(2,window.devicePixelRatio||1);const vp=pg.getViewport({scale:sc});
        const cv=document.createElement('canvas');cv.width=vp.width;cv.height=vp.height;cv.className='vwpage';cv.dataset.p=p;box.appendChild(cv);await pg.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;if(page&&p===+page)cv.scrollIntoView({block:'start'});}return;}
    if(isImg){const url=URL.createObjectURL(f);box.innerHTML=`<img src="${url}" class="vwpage" alt="">`;return;}
    const t=await readText(f);box.innerHTML=t?`<div class="small muted">Text view (formatting not shown). Use 📂 Open for the original layout.</div><div class="vwtext">${esc(t.replace(/\f/g,'\n\n— page —\n\n')).replace(/\n/g,'<br>')}</div>`:'<div class="small muted">This file type can\'t be shown in the app. Use 📂 Open.</div>';}
  catch(e){console.warn(e);box.innerHTML='<div class="small bad">Could not show this file here. Use 📂 Open.</div>';}}
