/* ===== v2.5: in-app document requests & view-only sharing (Firebase) ===== */
let GR={},MYRQ={},RQ_PEND=[],RQ_AT=0,GR_AT=0;
const rqPath=(em,cid)=>`requests/${em}/items/${cid}`, grPath=(em,cid)=>`grants/${em}/items/${cid}`;
const docLbl=d=>`${d.docNo?d.docNo+' ':''}${d.rev?'Rev '+d.rev+' – ':''}${d.title||'document'}`;
function catBtn(d,big){const cid=d.cid||d.id;const cls=big?'btn primary':'btn sm primary';
  if(d.fileId||GR[cid])return `<button class="${cls}" data-act="catOpen" data-id="${cid}">📂 Open</button>`;
  const r=MYRQ[cid];if(r&&r.status==='pending')return `<button class="${big?'btn':'btn sm'}" disabled>⏳ Requested</button>`;
  if(r&&r.status==='declined')return `<button class="${big?'btn':'btn sm'}" data-act="catReq" data-id="${cid}">🙋 Request again</button>`;
  return `<button class="${big?'btn primary':'btn sm'}" data-act="catReq" data-id="${cid}">🙋 Request</button>`;}

/* ---- team member side ---- */
async function teamSync(force){if(ROLE!=='team'||!teamOk()||!FBU)return;if(!force&&Date.now()-GR_AT<20000)return;GR_AT=Date.now();
  try{const [g,r]=await Promise.all([fb().list(`grants/${FBU.email}/items`),fb().list(`requests/${FBU.email}/items`)]);const ng={};for(const x of g)ng[x.id]=x;const nr={};for(const x of r)nr[x.id]=x;
    for(const k in GR)if(!ng[k]){try{await dbDel('files','g_'+k);}catch(e){}}
    const seen=ACC.grSeen||{};const fresh=Object.keys(ng).filter(k=>!seen[k]);
    const changed=JSON.stringify(Object.keys(ng).sort())!==JSON.stringify(Object.keys(GR).sort())||JSON.stringify(nr)!==JSON.stringify(MYRQ);
    GR=ng;MYRQ=nr;ACC.grants=ng;ACC.myrq=nr;fresh.forEach(k=>seen[k]=1);ACC.grSeen=seen;await saveAcc();
    if(fresh.length)toast(`📄 ${fresh.length===1?String(ng[fresh[0]].title||'A document'):fresh.length+' documents'} shared with you. Tap 📂 Open in the catalogue.`,6000);
    if(changed&&S.view==='lib')render();}catch(e){console.warn('teamSync',e);}}
async function requestInApp(cid){const d=catDoc(cid);if(!d||!FBU)return false;
  try{await fb().set(rqPath(FBU.email,cid),{cid,title:d.title||'',docNo:d.docNo||'',rev:d.rev||'',type:d.type||'',name:ACC.name||FBU.email,email:FBU.email,at:Date.now(),status:'pending'});
    MYRQ[cid]={status:'pending'};ACC.myrq=MYRQ;await saveAcc();return true;}catch(e){console.warn('request',e);return false;}}
async function grantFile(cid){const g=GR[cid];if(!g)return null;const c=await dbGet('files','g_'+cid);if(c&&c.blob)return new File([c.blob],g.fileName||'document',{type:g.fileType||c.type||'application/octet-stream'});
  if(!navigator.onLine){toast('Connect to the internet once to open this shared document.');return null;}
  progressBox('Opening shared document…');try{const parts=[];let tot=0;for(let i=0;i<g.parts;i++){const b=await fb().getBytes(`grants/${FBU.email}/parts/${cid}_${i}`);if(!b)throw new Error('missing part');parts.push(b);tot+=b.length;setProgress((i+1)/g.parts*90);}
    const u8=new Uint8Array(tot);let o=0;for(const p of parts){u8.set(p,o);o+=p.length;}const plain=await unlockTeam(u8,g.k);const blob=new Blob([plain],{type:g.fileType||'application/octet-stream'});
    await dbPut('files',{id:'g_'+cid,blob,type:g.fileType,name:g.fileName});closeModal2();return new File([blob],g.fileName||'document',{type:g.fileType||'application/octet-stream'});}
  catch(e){closeModal2();toast('Could not open the shared document: '+fbErr(e),5000);return null;}}

/* ---- owner side ---- */
async function loadRequests(force){if(ROLE!=='owner'||!isOwnerUser())return;if(!force&&Date.now()-RQ_AT<20000)return;RQ_AT=Date.now();
  try{if(!TEAM_LIST)TEAM_LIST=await fb().list('members');const all=[];await Promise.all(TEAM_LIST.map(async m=>{try{const r=await fb().list(`requests/${m.id}/items`);r.forEach(x=>all.push({...x,email:m.id,name:m.name||x.name}));}catch(e){}}));
    const before=RQ_PEND.map(x=>x.email+x.id).join();RQ_PEND=all.filter(x=>x.status==='pending').sort((a,b)=>a.at-b.at);ACC.rqAll=all;
    const nNew=RQ_PEND.filter(x=>!(ACC.rqSeen||{})[x.email+x.id]).length;if(nNew){toast(`🙋 ${nNew} new document request${nNew>1?'s':''} from your team: Settings › Team sharing`,6000);ACC.rqSeen=Object.assign(ACC.rqSeen||{},Object.fromEntries(RQ_PEND.map(x=>[x.email+x.id,1])));await saveAcc();}
    if(before!==RQ_PEND.map(x=>x.email+x.id).join()&&(S.view==='dash'||S.view==='set'))render();}catch(e){console.warn('loadRequests',e);}}
function requestsHtml(){if(!isOwnerUser())return '';setTimeout(()=>loadRequests(),40);const shared=(ACC.rqAll||[]).filter(x=>x.status==='approved').sort((a,b)=>b.at-a.at);
  return `<div class="small" style="margin-top:12px;font-weight:600">📥 Document requests (${RQ_PEND.length})</div>
  ${RQ_PEND.length?`<div class="aplist">${RQ_PEND.map(x=>`<div class="aprow"><div><b>${esc(x.name||x.email)}</b><div class="small">${esc(docLbl(x))}</div><div class="small muted">${fmtTs(x.at)}</div></div><div class="btnrow" style="margin:0;flex-wrap:nowrap"><button class="btn sm primary" data-act="shGrant" data-e="${esc(x.email)}" data-id="${esc(x.id)}">✅ Share</button><button class="btn sm" data-act="shDecline" data-e="${esc(x.email)}" data-id="${esc(x.id)}">✕</button></div></div>`).join('')}</div>`:'<div class="small muted">No pending requests. When an officer taps 🙋 Request, it appears here.</div>'}
  ${shared.length?`<details style="margin-top:8px"><summary class="small"><b>📄 Shared documents (${shared.length})</b></summary><div class="aplist">${shared.map(x=>`<div class="aprow"><div><b>${esc(x.name||x.email)}</b><div class="small">${esc(docLbl(x))}</div></div><button class="btn sm danger" data-act="shRevoke" data-e="${esc(x.email)}" data-id="${esc(x.id)}">Revoke</button></div>`).join('')}</div></details>`:''}
  <div class="small muted">Shared documents open <b>view only</b> in the officer's app (no save or share unless you switch it on for that person).</div>`;}
async function shGrant(em,cid){const d=S.docs.find(x=>x.id===cid);if(!d){toast('This document is no longer in your library.',4000);return;}if(!d.fileId){toast('This document has no file attached.',4000);return;}
  const fr=await dbGet('files',d.fileId);if(!fr||!fr.blob){toast('File not found on this device. Share from the device that has the file.',5000);return;}
  progressBox('Sharing securely…');try{const k=b64u(rnd(32));const u8=await lockTeam(new Uint8Array(await fr.blob.arrayBuffer()),k);const n=Math.ceil(u8.length/CHUNK);
    for(let i=0;i<n;i++){await fb().putBytes(`grants/${em}/parts/${cid}_${i}`,u8.slice(i*CHUNK,(i+1)*CHUNK));setProgress((i+1)/n*95);}
    await fb().set(grPath(em,cid),{cid,title:d.title||'',docNo:d.docNo||'',rev:d.rev||'',fileName:d.fileName||(d.title||'document'),fileType:d.fileType||fr.type||'application/octet-stream',size:u8.length,parts:n,k,at:Date.now()});
    await fb().set(rqPath(em,cid),{status:'approved',decidedAt:Date.now()});closeModal2();toast('✅ Shared. It opens view-only in their app.',4000);RQ_AT=0;await loadRequests(true);render();}
  catch(e){closeModal2();toast('Share failed: '+fbErr(e),6000);}}
async function shDecline(em,cid){try{await fb().set(rqPath(em,cid),{status:'declined',decidedAt:Date.now()});RQ_AT=0;await loadRequests(true);render();toast('Request declined.');}catch(e){toast(fbErr(e),5000);}}
async function shRevoke(em,cid){if(!(await confirmBox('Remove this document from their app?','Revoke',true)))return;
  try{const g=await fb().get(grPath(em,cid));const n=(g&&g.parts)||0;for(let i=0;i<n;i++){try{await fb().del(`grants/${em}/parts/${cid}_${i}`);}catch(e){}}await fb().del(grPath(em,cid));await fb().set(rqPath(em,cid),{status:'revoked',decidedAt:Date.now()});RQ_AT=0;await loadRequests(true);render();toast('Revoked. It disappears from their app when they are online.',4500);}catch(e){toast(fbErr(e),5000);}}
async function shareAct(act,a){const em=a.dataset.e,id=a.dataset.id;if(act==='shGrant'){shGrant(em,id);return true;}if(act==='shDecline'){shDecline(em,id);return true;}if(act==='shRevoke'){shRevoke(em,id);return true;}return false;}
setInterval(()=>{if(document.visibilityState!=='visible')return;if(ROLE==='team')teamSync();else if(ROLE==='owner'&&(S.view==='dash'||S.view==='set'))loadRequests();},60000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){if(ROLE==='team')teamSync(true);else if(ROLE==='owner')loadRequests(true);}});
