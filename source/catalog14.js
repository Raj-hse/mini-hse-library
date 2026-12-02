/* ===== v1.4: Team catalogue (share the list, not the documents) ===== */
let CAT=null; // {id,from,phone,project:{name,code},created,docs:[...]}
async function loadCatalog(){try{const r=await dbGet('kv','catalog');CAT=r?r.value:null;}catch(e){CAT=null;}}
function catDocs(){if(!CAT)return [];return CAT.docs.map(d=>({...d,id:'cat:'+d.id,cid:d.id,projectId:'__cat',updatedAt:CAT.created,fileId:d.fileId||null}));}
const catDoc=cid=>CAT&&CAT.docs.find(d=>d.id===cid);
const catLabel=()=>CAT?`${CAT.from||'HSE Coordinator'}${CAT.project&&CAT.project.name?' · '+(CAT.project.code||CAT.project.name):''}`:'';

/* ---- create (sender side) ---- */
function catBuilder(){if(!isOwnerUser()){showModal2(`<h3 style="margin-top:0">🔐 Sign in as owner first</h3><div class="small">Team catalogues are locked to your invited team. Sign in with <b>${OWNER_EMAIL}</b> in Settings › Team sharing (needs internet once), then create the catalogue.</div><div class="btnrow"><button class="btn primary" data-act="close2">OK</button></div>`);return;}const nT=TEAM_LIST?TEAM_LIST.length:0;const p=curProject();const docs=liveDocs();const cnt=t=>docs.filter(d=>d.type===t&&effStatus(d)!=='Superseded').length;const marked=docs.filter(d=>d.teamDl).length;
  showModal(`<div class="mhead"><h2>👥 Share a team catalogue</h2><button class="x" data-act="close">✕</button></div>
  <div class="small">Creates a small file with the <b>list and details</b> of your documents (no files, unless you allow them). Send it to your HSE officers on WhatsApp: they open it in Mini HSE Library, search and see details, and tap <b>🙋 Request</b> to ask you for a document.</div>
  <form id="catF" class="form" style="margin-top:10px">
   <label>Your name (shown to the team)<input name="from" value="${esc(S.dev.myName||'')}" placeholder="e.g. Raj Kumar – HSE Coordinator"></label>
   <label>Your WhatsApp number (for requests)<input name="phone" inputmode="tel" value="${esc(S.dev.myPhone||'')}" placeholder="e.g. 974 5512 3456"></label>
   <div class="full"><div class="small" style="font-weight:600;color:var(--muted);margin-bottom:4px">Folders to include · ${esc(projLabel(p))}</div><div class="catfolders">${S.settings.docTypes.filter(t=>cnt(t)).map(t=>`<label class="inline"><input type="checkbox" name="fold" value="${esc(t)}" ${/procedure/i.test(t)?'checked':''}> ${fIcon(t)} ${esc(t)} <span class="muted">(${cnt(t)})</span></label>`).join('')||'<span class="muted small">No documents in this project yet.</span>'}</div></div>
   <label class="inline full"><input type="checkbox" name="latest" checked> Latest revisions only</label>
   <label class="inline full"><input type="checkbox" name="text" checked> Include searchable text (team sees matching passages and can play games from it)</label>
   <label>Access expires<select name="exp"><option value="30">After 30 days</option><option value="60">After 60 days</option><option value="90" selected>After 90 days</option><option value="180">After 180 days</option><option value="0">No expiry</option></select></label>
   <div class="small full">🔐 Opens only for your <b>${nT}</b> invited team member${nT===1?'':'s'} after they sign in. Forwarded copies open nothing.</div>
   <label class="full">Documents the team can open directly (file included)<select name="dl"><option value="marked">Only documents I marked “👥 Team can download” (${marked})</option><option value="none">None: every document on request</option><option value="all">All included documents</option></select></label>
   <div class="full btnrow"><button type="submit" class="btn primary">Create catalogue file</button><button type="button" class="btn" data-act="close">Cancel</button></div></form>`);
  $('#catF').onsubmit=e=>{e.preventDefault();buildCatalogue($('#catF'));};}
async function buildCatalogue(f){const folds=[...f.querySelectorAll('[name=fold]:checked')].map(x=>x.value);if(!folds.length){toast('Choose at least one folder');return;}
  S.dev.myName=f.from.value.trim();S.dev.myPhone=f.phone.value.trim();await saveDev();const latest=f.latest.checked,withText=f.text.checked,dl=f.dl.value;
  let docs=liveDocs().filter(d=>folds.includes(d.type));if(latest)docs=docs.filter(d=>effStatus(d)!=='Superseded');
  closeModal();progressBox('Creating team catalogue…');
  try{const zip=new JSZip();const out=[];let nf=0,i=0;
    for(const d of docs){i++;setProgress(i/docs.length*70,`Adding ${i}/${docs.length}`);const inc=dl==='all'||(dl==='marked'&&d.teamDl);let fileId=null;
      if(inc&&d.fileId){const r=await dbGet('files',d.fileId);if(r){zip.file('files/'+d.id,r.blob,{binary:true});fileId=d.id;nf++;}}
      out.push({id:d.id,type:d.type,dept:d.dept||'',docNo:d.docNo||'',title:d.title||'',rev:d.rev||'',status:d.status||'Current',issueDate:d.issueDate||'',expiryDate:d.expiryDate||'',alert:d.alert||'',family:d.family||d.id,text:withText?(d.text||''):'',fileId,fileName:d.fileName||'',fileType:d.fileType||'',fileSize:d.fileSize||0});}
    const p=curProject();const ex=+f.exp.value;const tkey=await ownerKeyEnsure();if(!tkey)throw new Error('could not get the team key (check internet)');
    const cat={app:'MiniHSELibrary',kind:'catalog',version:3,validUntil:ex?Date.now()+ex*864e5:0,id:(p&&p.id)||uid(),from:S.dev.myName,phone:S.dev.myPhone,project:{name:p?p.name:'',code:p?p.code:''},created:Date.now(),folderAlert:S.settings.folderAlert,docs:out};S.dev.catIds=out.map(x=>x.id);saveDev();
    zip.file('catalog.json',JSON.stringify(cat));const zb=await zip.generateAsync({type:'uint8array',compression:'DEFLATE'},m=>setProgress(70+m.percent*0.25));setProgress(97,'Locking for approved phones…');const blob=new Blob([await lockTeam(zb,tkey)],{type:'application/octet-stream'});
    const name=`HSE_Team_Catalogue_${((p&&(p.code||p.name))||'Project').replace(/[^A-Za-z0-9-]+/g,'_')}_${stamp()}.mhsl`;const fl=new File([blob],name,{type:'application/octet-stream'});pendingBackup=fl;setProgress(99,'Uploading for your team…');let up=null;try{up=await uploadCatalog(new Uint8Array(await blob.arrayBuffer()),{docs:out.length,from:S.dev.myName||''});}catch(e){console.warn(e);up={err:fbErr(e)};}let cs=false;try{cs=!!(navigator.canShare&&navigator.canShare({files:[fl]}));}catch(e){}
    showModal2(`<h3 style="margin-top:0">✅ Team catalogue ready</h3><div class="small"><b>${esc(name)}</b><br>${out.length} documents · ${nf} file${nf===1?'':'s'} included · ${fmtSize(blob.size)}<br>🔐 Opens only for your invited team${ex?` · expires ${fmtDate(new Date(Date.now()+ex*864e5).toISOString().slice(0,10))}`:''}</div>
    <div class="small" style="margin-top:8px">${up&&!up.err?'☁️ <b>Uploaded.</b> Your team\'s phones update automatically when they open the app online. No need to send anything.':`⚠️ Not uploaded (${esc(up&&up.err||'no internet')}). Send the file instead:`}</div><div class="small" style="margin-top:8px"><b>Optional, or for anyone offline:</b> save it, then attach it in WhatsApp (📎 › Document). They open the app, sign in, and tap <b>📥 Open catalogue file</b>.</div>
    <div class="small muted" style="margin-top:6px">App link to send with it: raj-hse.github.io/mini-hse-library</div>
    <div class="btnrow"><button class="btn primary" data-act="bkDl">⬇ ${IS_MOBILE?'Save to phone':'Save file'}</button>${cs?'<button class="btn" data-act="bkShare">↗ Send…</button>':''}<button class="btn" data-act="close2">Close</button></div>`);}
  catch(e){console.error(e);closeModal2();toast('Could not create catalogue: '+e.message,6000);}}

/* ---- import (team side) ---- */
async function isCatalogZip(file){try{if(!/zip/i.test(file.type)&&!/\.zip$/i.test(file.name))return false;const z=await JSZip.loadAsync(file);return z.file('catalog.json')?z:false;}catch(e){return false;}}
async function importCatalog(file,zipObj,quiet){if(!quiet)progressBox('Opening team catalogue…');
  try{const z=zipObj||await JSZip.loadAsync(file);const cat=JSON.parse(await z.file('catalog.json').async('string'));if(cat.app!=='MiniHSELibrary'||cat.kind!=='catalog')throw new Error('Not a team catalogue');
    if(CAT)for(const d of CAT.docs)if(d.fileId)await dbDel('files','cat_'+d.fileId);
    let i=0;for(const d of cat.docs){i++;if(d.fileId){const zf=z.file('files/'+d.fileId);if(zf){const b=await zf.async('blob');await dbPut('files',{id:'cat_'+d.fileId,blob:new Blob([b],{type:d.fileType||''}),name:d.fileName,type:d.fileType,size:b.size});}else d.fileId=null;}if(!quiet)setProgress(i/cat.docs.length*100);}
    cat.importedAt=Date.now();if(quiet&&quiet.cloudId)cat.cloudId=quiet.cloudId;await dbPut('kv',{key:'catalog',value:cat});CAT=cat;dqReset();if(quiet){if(S.view==='lib'||!S.gv&&S.view!=='game')render();toast(`📚 Team catalogue updated: ${cat.docs.length} documents`,4000);return;}closeModal2();closeModal();S.lib.folder='__cat';S.lib.q='';S.view='lib';render();
    toast(`👥 Team catalogue opened: ${cat.docs.length} documents from ${cat.from||'your HSE Coordinator'}`,5000);}
  catch(e){console.error(e);closeModal2();toast('Could not open catalogue: '+e.message,6000);}}
async function removeCatalog(){if(!CAT)return;if(!(await confirmBox('Remove the team catalogue from this phone? (You can open the file again any time.)','Remove',true)))return;for(const d of CAT.docs)if(d.fileId)await dbDel('files','cat_'+d.fileId);await dbDel('kv','catalog');CAT=null;dqReset();S.lib.folder=null;render();toast('Team catalogue removed');}

/* ---- browse ---- */
function renderCatalog(){const L=S.lib;if(!CAT){L.folder=null;return render();}const types=[...new Set(CAT.docs.map(d=>d.type))];const ft=L.catType||'';
  const q=(L.q||'').toLowerCase().trim();const toks=q.split(/\s+/).filter(Boolean);
  let list=catDocs().filter(d=>(!ft||d.type===ft)&&(!toks.length||toks.every(t=>[d.title,d.docNo,d.type,d.dept,d.rev].join(' ').toLowerCase().includes(t))));
  list.sort((a,b)=>(a.type+(a.dept||'')+(a.docNo||a.title)).localeCompare(b.type+(b.dept||'')+(b.docNo||b.title),undefined,{numeric:true}));
  main.innerHTML=`<div class="crumb">${curProject()?'<button class="btn sm" data-act="libBack">‹ Folders</button>':''}<b>👥 Team catalogue</b></div>
  <div class="panel catbanner"><div><b>${esc(CAT.from||'HSE Coordinator')}</b>${CAT.project&&CAT.project.name?' · '+esc((CAT.project.code?CAT.project.code+' · ':'')+CAT.project.name):''}</div><div class="small muted">${CAT.docs.length} documents · updated ${fmtTs(CAT.created)} · 📂 = you can open · 🙋 = ask for it</div></div>
  <div class="toolbar"><input id="cq" class="search" type="search" placeholder="🔍 Search titles and inside documents…" value="${esc(L.q||'')}"></div>
  <div class="seg"><button class="${!ft?'on':''}" data-act="catType" data-t="">All (${CAT.docs.length})</button>${types.map(t=>`<button class="${ft===t?'on':''}" data-act="catType" data-t="${esc(t)}">${fIcon(t)} ${esc(t)} (${CAT.docs.filter(d=>d.type===t).length})</button>`).join('')}</div>
  <div class="cattable">${list.length?list.map(d=>`<div class="catrow"><div class="catmain" data-act="catDet" data-id="${d.cid}"><div class="title">${esc(d.title)}</div><div class="meta">${esc(d.docNo||'No doc no.')} · Rev ${esc(d.rev||'-')} · ${esc(d.type)}${d.dept?' › '+esc(d.dept):''}${d.issueDate?' · '+fmtDate(d.issueDate):''}</div></div>
    <div class="catbtn">${chip(isExpiring(d)?'Expiring soon':effStatus(d))}${catBtn(d)}</div></div>`).join(''):`<div class="card empty small">${q.length>=3?'No titles match. See the matches found inside documents below.':'No documents match.'}</div>`}</div>
  <div id="ftCat"></div>
  ${ROLE==='owner'?'<div class="btnrow" style="margin-top:14px"><button class="btn sm danger" data-act="catRemove">Remove catalogue</button></div>':''}`;
  const cq=$('#cq');cq.oninput=()=>{L.q=cq.value;const pos=cq.selectionStart;renderCatalog();const n=$('#cq');n.focus();n.setSelectionRange(pos,pos);};if(L.q&&L.q.trim().length>=3)scheduleFT(L.q,ft||null,'cat','ftCat');}
function catDetail(cid){const d=catDoc(cid);if(!d)return;const x=catDocs().find(y=>y.cid===cid);
  showModal(`<div class="mhead"><div><h2>${esc(d.title)}</h2><div style="margin-top:6px">${chip(effStatus(x))}</div></div><button class="x" data-act="close">✕</button></div>
  <div class="kv"><div>Folder</div><div>${esc(d.type)}${d.dept?' › '+esc(d.dept):''}</div><div>Document no.</div><div>${esc(d.docNo||'—')}</div><div>Revision</div><div>${esc(d.rev||'—')}</div><div>Issue date</div><div>${fmtDate(d.issueDate)}</div><div>Expiry / review</div><div>${fmtDate(d.expiryDate)}</div><div>From</div><div>${esc(catLabel())}</div></div>
  <div class="filebox">${d.fileId||GR[cid]?`📎 <b>${esc(d.fileId?d.fileName:(GR[cid].fileName||d.title))}</b> <span class="muted">${d.fileId?'· '+fmtSize(d.fileSize):'· shared with you'}</span><div class="btnrow"><button class="btn primary" data-act="catOpen" data-id="${cid}">📂 Open</button>${canSaveShare()?`<button class="btn" data-act="catShare" data-id="${cid}">↗ Share</button>`:''}</div>${canSaveShare()?'':'<div class="small muted">👁 View only</div>'}`:`<div class="small">This document is available on request from ${esc(CAT.from||'your HSE Coordinator')}.</div><div class="btnrow">${catBtn({...d,cid},true)}</div>`}</div>`);}
async function catFile(cid){const d=catDoc(cid);if(d&&!d.fileId&&GR[cid])return grantFile(cid);if(!d||!d.fileId)return null;const r=await dbGet('files','cat_'+d.fileId);if(!r){toast('File not on this phone. Open the catalogue file again.');return null;}return new File([r.blob],d.fileName||'document',{type:d.fileType||r.type||'application/octet-stream'});}
const canSaveShare=()=>ROLE==='owner'||!!ACC.canShare;
async function catOpen(cid){const f=await catFile(cid);if(!f)return;closeModal();return viewOnly(f,cid);}
const WM_FOOT='CONFIDENTIAL DOCUMENT – NOT TO BE SHARED OUTSIDE OUR ORGANIZATION';
function wmText(){const who=ROLE==='team'?`${ACC.name||''} · ${(FBU&&FBU.email)||ACC.email||''}`:(S.dev.myName||'Owner copy');const d=new Date();return `${who} · ${d.toLocaleDateString('en-GB')} ${d.toTimeString().slice(0,5)}`;}
function stampCanvas(cv,t){const x=cv.getContext('2d'),W=cv.width,H=cv.height,fs=Math.max(14,Math.round(W/34));x.save();x.globalAlpha=0.085;x.fillStyle='#c62828';x.font=`600 ${Math.round(fs*0.9)}px sans-serif`;x.translate(W/2,H/2);x.rotate(-Math.PI/6);
  const tw=x.measureText(t).width+fs*3,R=Math.hypot(W,H);for(let yy=-R;yy<R;yy+=fs*7)for(let xx=-R+((yy/(fs*7))%2?tw/2:0);xx<R;xx+=tw*1.15)x.fillText(t,xx,yy);x.restore();
  const bh=Math.round(fs*1.9);x.save();x.fillStyle='rgba(255,255,255,.92)';x.fillRect(0,H-bh,W,bh);x.fillStyle='#d50000';x.font=`800 ${Math.round(fs*0.8)}px sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(WM_FOOT,W/2,H-bh/2,W*0.96);x.restore();}
async function viewOnly(f,cid){const allow=canSaveShare();const isPdf=f.type==='application/pdf'||/\.pdf$/i.test(f.name),isImg=/^image\//.test(f.type);
  showModal2(`<div class="mhead"><b style="font-size:14px">${esc(f.name)}</b><button class="x" data-act="close2">✕</button></div>
  <div class="small muted" style="margin:-4px 0 6px">${allow?'':'👁 View only'} · 🔖 watermarked with your name</div><div id="vwBody" class="vwbody" oncontextmenu="return false"><div class="small muted">Opening…</div></div><div class="vwconf">⚠ ${WM_FOOT}</div>
  ${allow?`<div class="btnrow"><button class="btn" data-act="catShare" data-id="${cid}">↗ Share</button><button class="btn" data-act="catSave" data-id="${cid}">⬇ Save</button></div>`:''}`);
  const box=$('#vwBody');const WMT=wmText();
  try{if(isPdf&&await initPdf()){const pdf=await pdfjsLib.getDocument({data:new Uint8Array(await f.arrayBuffer()),isEvalSupported:false}).promise;box.innerHTML=`<div class="small muted">${pdf.numPages} page${pdf.numPages===1?'':'s'}</div>`;
      const W=Math.min(900,box.clientWidth||340);for(let p=1;p<=pdf.numPages;p++){if(!document.body.contains(box))return;const pg=await pdf.getPage(p);const v1=pg.getViewport({scale:1});const sc=(W/v1.width)*Math.min(2,window.devicePixelRatio||1);const vp=pg.getViewport({scale:sc});
        const cv=document.createElement('canvas');cv.width=vp.width;cv.height=vp.height;cv.className='vwpage';box.appendChild(cv);await pg.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;stampCanvas(cv,WMT);}return;}
    if(isImg){const img=new Image();img.onload=()=>{const cv=document.createElement('canvas');cv.width=img.naturalWidth;cv.height=img.naturalHeight;cv.getContext('2d').drawImage(img,0,0);stampCanvas(cv,WMT);cv.className='vwpage';box.innerHTML='';box.appendChild(cv);URL.revokeObjectURL(img.src);};img.src=URL.createObjectURL(f);return;}
    const t=await readText(f);box.innerHTML=t?`<div class="small muted">Text view (formatting not shown)</div><div class="vwtext wmwrap"><div class="wmlayer">${Array(160).fill(`<span>${esc(WMT)}</span>`).join('')}</div>${esc(t.replace(/\f/g,'\n\n— page —\n\n')).replace(/\n/g,'<br>')}</div>`:'<div class="small muted">This file type can\'t be shown in the app.</div>';}
  catch(e){console.warn(e);box.innerHTML='<div class="small bad">Could not open this file.</div>';}}
async function catSave(cid){if(!canSaveShare())return;const f=await catFile(cid);if(f){downloadBlob(f,f.name);toast('Saved to Downloads',2500);}}
async function catShare(cid){if(!canSaveShare()){toast('View only. Ask your HSE Coordinator if you need a copy.',3500);return;}const f=await catFile(cid);if(!f)return;try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:f.name});return;}}catch(e){if(e.name==='AbortError')return;}downloadBlob(f,f.name);}
async function catRequest(cid){const d=catDoc(cid);if(!d)return;
  if(ROLE==='team'&&FBU&&await requestInApp(cid)){closeModal();render();const ph0=String(CAT.phone||'').replace(/\D/g,'');showModal2(`<div style="text-align:center"><div style="font-size:36px">✅</div><h3>Request sent</h3><div class="small">${esc(CAT.from||'Your HSE Coordinator')} will see it in the app. When it is shared, <b>📂 Open</b> appears here.</div><div class="btnrow" style="justify-content:center">${ph0?`<button class="btn" data-act="catReqWa" data-id="${cid}">💬 Also remind on WhatsApp</button>`:''}<button class="btn primary" data-act="close2">OK</button></div></div>`);return;}
  return catRequestWa(cid);}
async function catRequestWa(cid){const d=catDoc(cid);if(!d)return;closeModal2();const msg=`Hello ${CAT.from||''}, please share this document with me:\n${d.docNo?d.docNo+' ':''}Rev ${d.rev||'-'} – ${d.title}\n(${d.type}${d.dept?' › '+d.dept:''})\nRequested from the Mini HSE Library team catalogue${ROLE==='team'&&ACC.name?' by '+ACC.name:''}.`;
  const ph=String(CAT.phone||'').replace(/\D/g,'');if(ph){window.open('https://wa.me/'+ph+'?text='+encodeURIComponent(msg),'_blank');return;}
  try{if(navigator.share){await navigator.share({text:msg});return;}}catch(e){if(e.name==='AbortError')return;}try{await navigator.clipboard.writeText(msg);toast('Request copied. Paste it in WhatsApp to your HSE Coordinator.',4500);}catch(e){showModal2(`<textarea rows="6">${esc(msg)}</textarea><div class="btnrow"><button class="btn" data-act="close2">Close</button></div>`);}}
