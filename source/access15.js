/* ===== v1.5: Invite-only access (approved phones), locked catalogue, level map & team board ===== */
let ROLE=null,ACC={};
const SUB=()=>crypto.subtle;
const b64u=u8=>{let s='';const a=u8 instanceof Uint8Array?u8:new Uint8Array(u8);for(let i=0;i<a.length;i+=0x8000)s+=String.fromCharCode.apply(null,a.subarray(i,i+0x8000));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');};
const unb64u=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;};
const rnd=n=>crypto.getRandomValues(new Uint8Array(n));
const hexs=u8=>[...u8].map(b=>b.toString(16).padStart(2,'0')).join('');
async function idOfRaw(raw){const h=new Uint8Array(await SUB().digest('SHA-256',raw));const x=hexs(h.slice(0,4)).toUpperCase();return x.slice(0,4)+'-'+x.slice(4);}

/* ---- this device's identity (private keys never leave the phone) ---- */
let IDENT=null;
async function getIdent(){if(IDENT)return IDENT;const r=await dbGet('kv','ident');if(r&&r.value&&r.value.ePriv){IDENT=r.value;return IDENT;}
  const e=await SUB().generateKey({name:'ECDH',namedCurve:'P-256'},false,['deriveKey']);const s=await SUB().generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign']);
  const raw=new Uint8Array(130);raw.set(new Uint8Array(await SUB().exportKey('raw',e.publicKey)),0);raw.set(new Uint8Array(await SUB().exportKey('raw',s.publicKey)),65);
  IDENT={id:await idOfRaw(raw),ePriv:e.privateKey,sPriv:s.privateKey,code:'MHSD1-'+b64u(raw),created:Date.now()};await dbPut('kv',{key:'ident',value:IDENT});return IDENT;}
async function parseDevCode(text){const m=String(text||'').match(/MHSD1-([A-Za-z0-9_-]{150,200})/);if(!m)return null;let raw;try{raw=unb64u(m[1]);}catch(e){return null;}if(raw.length!==130||raw[0]!==4||raw[65]!==4)return null;
  const nm=String(text).match(/Name:\s*([^\n\r]+)/i);return {id:await idOfRaw(raw),code:'MHSD1-'+m[1],name:nm?nm[1].trim().slice(0,60):''};}
const devRaw=code=>unb64u(code.slice(6));

/* ---- lock / unlock (AES-256-GCM content key, wrapped for each approved phone with ECDH P-256) ---- */
const LMAGIC='MHSL1';
async function lockPayload(bytes,recips){const K=await SUB().generateKey({name:'AES-GCM',length:256},true,['encrypt']);const iv=rnd(12);
  const ct=new Uint8Array(await SUB().encrypt({name:'AES-GCM',iv},K,bytes));const kraw=new Uint8Array(await SUB().exportKey('raw',K));
  const eph=await SUB().generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveKey']);const epk=new Uint8Array(await SUB().exportKey('raw',eph.publicKey));const r=[];
  for(const p of recips){const pub=await SUB().importKey('raw',devRaw(p.code).slice(0,65),{name:'ECDH',namedCurve:'P-256'},false,[]);
    const wk=await SUB().deriveKey({name:'ECDH',public:pub},eph.privateKey,{name:'AES-GCM',length:256},false,['encrypt']);const wiv=rnd(12);
    r.push({id:p.id,iv:b64u(wiv),k:b64u(new Uint8Array(await SUB().encrypt({name:'AES-GCM',iv:wiv},wk,kraw)))});}
  const hdr=new TextEncoder().encode(JSON.stringify({v:1,epk:b64u(epk),iv:b64u(iv),r}));const out=new Uint8Array(5+4+hdr.length+ct.length);
  out.set(new TextEncoder().encode(LMAGIC),0);new DataView(out.buffer).setUint32(5,hdr.length);out.set(hdr,9);out.set(ct,9+hdr.length);return out;}
function isLocked(u8){return u8.length>9&&new TextDecoder().decode(u8.slice(0,5))===LMAGIC;}
async function unlockPayload(u8){const n=new DataView(u8.buffer,u8.byteOffset).getUint32(5);const h=JSON.parse(new TextDecoder().decode(u8.slice(9,9+n)));const me=await getIdent();
  const rr=h.r.find(x=>x.id===me.id);if(!rr){const e=new Error('NOTFOR');e.code='NOTFOR';throw e;}
  const pub=await SUB().importKey('raw',unb64u(h.epk),{name:'ECDH',namedCurve:'P-256'},false,[]);const wk=await SUB().deriveKey({name:'ECDH',public:pub},me.ePriv,{name:'AES-GCM',length:256},false,['decrypt']);
  const kraw=await SUB().decrypt({name:'AES-GCM',iv:unb64u(rr.iv)},wk,unb64u(rr.k));const K=await SUB().importKey('raw',kraw,{name:'AES-GCM'},false,['decrypt']);
  return new Uint8Array(await SUB().decrypt({name:'AES-GCM',iv:unb64u(h.iv)},K,u8.slice(9+n)));}

/* ---- role ---- */
async function loadAccess(){const r=await dbGet('kv','access');ACC=r?r.value:{};
  if(!ACC.role){if(AUTO_DEMO||S.projects.length||S.docs.length||S.dev.pinHash)ACC.role='owner';else{ACC.role='none';if(CAT){await dbDel('kv','catalog');CAT=null;}}await saveAcc();}
  ROLE=ACC.role;if(!Array.isArray(ACC.approved))ACC.approved=[];if(!ACC.board)ACC.board={};}
const saveAcc=()=>dbPut('kv',{key:'access',value:ACC});
const catExpired=()=>!!(CAT&&CAT.validUntil&&Date.now()>CAT.validUntil);
const teamOk=()=>ROLE==='team'&&CAT&&!catExpired();
const myName=()=>ROLE==='owner'?(S.dev.myName||'Me'):(ACC.myName||'Me');

/* ---- screens for not-approved / team phones ---- */
function teamRender(){document.body.classList.toggle('team',ROLE==='team'&&teamOk());document.body.classList.toggle('gate',!teamOk());
  if(!teamOk())return renderGate();
  $('#projBar').innerHTML=`<span>👥</span><span class="pn">Team catalogue · ${esc(CAT.from||'HSE Coordinator')}</span><button data-act="nav" data-v="set">My access</button>`;
  if(!['lib','game','set'].includes(S.view))S.view='lib';document.querySelectorAll('[data-act=nav]').forEach(b=>b.classList.toggle('on',b.dataset.v===S.view));
  if(S.view!=='game')stopGameTimers();if(S.view==='lib'){S.lib.folder='__cat';return renderCatalog();}if(S.view==='game')return renderGames();return renderTeamSet();}
async function renderGate(){const me=await getIdent();$('#projBar').innerHTML='<span>🔒</span><span class="pn">Mini HSE Library · invite only</span>';
  const exp=ROLE==='team'&&catExpired();
  main.innerHTML=`<div class="gatebox"><div style="font-size:42px">🔒</div><h1 style="margin:4px 0">Invite only</h1>
  <div class="small muted">${exp?`Your team catalogue from <b>${esc(CAT.from||'your HSE Coordinator')}</b> has expired. Ask for a new one and open it below.`:'This app only works on phones approved by the HSE Coordinator. Send your request, then open the invite file you receive.'}</div>
  <div class="panel" style="text-align:left;margin-top:14px"><b>1. Send your access request</b>
   <label class="small" style="display:block;margin-top:8px">Your name<input id="gName" value="${esc(ACC.myName||'')}" placeholder="e.g. Ahmed – HSE Officer"></label>
   <div class="small" style="margin-top:8px">This phone's ID: <b class="devid">${me.id}</b></div>
   <div class="btnrow"><button class="btn primary" data-act="axReq">📤 Send request (WhatsApp)</button><button class="btn" data-act="axCopy">Copy</button></div></div>
  <div class="panel" style="text-align:left"><b>2. Open the invite file</b><div class="small muted" style="margin:4px 0 0">The file only opens on this phone after you are approved.</div>
   <div class="btnrow"><button class="btn primary" data-act="axOpen">📥 Open invite file</button></div></div>
  ${APP_STAGE==='TEST'?'<div class="btnrow" style="justify-content:center"><button class="btn sm" data-act="axTestOwner">🧪 TEST only: continue as owner</button></div>':''}</div>`;}
function reqText(me){return `🔐 Mini HSE Library – access request\nName: ${ACC.myName||''}\nPhone ID: ${me.id}\nCode: ${me.code}`;}
async function renderTeamSet(){const me=await getIdent();const left=CAT.validUntil?Math.ceil((CAT.validUntil-Date.now())/864e5):null;
  main.innerHTML=`<h1>⚙ My access</h1>
  <div class="panel"><div class="kv"><div>My name</div><div>${esc(ACC.myName||'-')}</div><div>This phone's ID</div><div><b class="devid">${me.id}</b></div><div>Catalogue from</div><div>${esc(CAT.from||'-')}</div><div>Documents</div><div>${CAT.docs.length}</div><div>Updated</div><div>${fmtTs(CAT.created)}</div><div>Valid</div><div>${left===null?'No expiry':left+' day'+(left===1?'':'s')+' left'}</div></div>
   <div class="small muted" style="margin-top:8px">This catalogue is locked to this phone. When ${esc(CAT.from||'your HSE Coordinator')} sends a new one, open it here to update.</div>
   <div class="btnrow"><button class="btn primary" data-act="axOpen">📥 Open new catalogue</button><button class="btn" data-act="axSendProg">📤 Send my game progress</button></div></div>
  <div class="small muted" style="text-align:center">Mini HSE Library v${APP_VERSION}${APP_STAGE==='LIVE'?'':' '+APP_STAGE}</div>`;}

/* ---- open an invite / catalogue / owner key file ---- */
function pickInvite(){let i=$('#axIn');if(!i){i=document.createElement('input');i.type='file';i.id='axIn';i.hidden=true;document.body.appendChild(i);i.onchange=async()=>{const f=i.files[0];i.value='';if(f)openInvite(f);};}i.click();}
async function openInvite(file){const u8=new Uint8Array(await file.arrayBuffer());
  if(!isLocked(u8)){if(await isCatalogZip(file))return toast('This is an old unlocked catalogue. Ask your HSE Coordinator for a new locked one.',6000);return toast('This is not a Mini HSE Library invite file.',4000);}
  let plain;try{plain=await unlockPayload(u8);}catch(e){const me=await getIdent();showModal2(`<div style="text-align:center"><div style="font-size:36px">⛔</div><h3>Not approved for this phone</h3><div class="small">This file was not made for this phone, so nothing can be opened.<br>Ask your HSE Coordinator to approve phone ID <b class="devid">${me.id}</b> and send a new file.</div><div class="btnrow" style="justify-content:center"><button class="btn" data-act="close2">OK</button></div></div>`);return;}
  const z=await JSZip.loadAsync(plain);
  if(z.file('owner.json')){if(ROLE==='owner'&&!(await confirmBox('This phone is already set up as owner. Update the approved phones list from this key?','Update')))return;const o=JSON.parse(await z.file('owner.json').async('string'));
    ACC.role='owner';ROLE='owner';ACC.approved=o.approved||ACC.approved;ACC.board=Object.assign({},o.board||{},ACC.board);await saveAcc();S.dev.myName=S.dev.myName||o.from||'';S.dev.myPhone=S.dev.myPhone||o.phone||'';await saveDev();document.body.classList.remove('gate','team');buildNav();S.view='dash';render();toast('✅ This device is set up as owner.',5000);return;}
  if(!z.file('catalog.json'))return toast('Invite file is damaged.',4000);
  if(ROLE==='owner'&&!(await confirmBox('This is a team catalogue. Open it on your owner device as a preview?','Open')))return;
  if(ROLE!=='owner'){ACC.role='team';ROLE='team';await saveAcc();}
  await importCatalog(new File([plain],'catalog.zip'),z);}

/* ---- owner: approved phones ---- */
function approvedHtml(){const a=ACC.approved;return `<div class="small" style="margin-top:10px;font-weight:600">🔐 Approved phones (${a.filter(x=>x.role!=='owner').length} team${a.some(x=>x.role==='owner')?' · '+a.filter(x=>x.role==='owner').length+' my device':''})</div>
  ${a.length?`<div class="aplist">${a.map(x=>`<div class="aprow"><div><b>${esc(x.name||'-')}</b> ${x.role==='owner'?'<span class="chip">my device</span>':''}<div class="small muted">ID ${x.id} · added ${fmtDate(new Date(x.added).toISOString().slice(0,10))}</div></div><div class="btnrow" style="margin:0">${x.role==='owner'?`<button class="btn sm" data-act="axOwnerKey" data-id="${x.id}">🔑 Key</button>`:''}<button class="btn sm danger" data-act="axDel" data-id="${x.id}">Remove</button></div></div>`).join('')}</div>`:'<div class="small muted">No phones approved yet. Officers open the app link and send you their request on WhatsApp.</div>'}
  <div class="btnrow"><button class="btn" data-act="axAdd">➕ Approve a phone</button></div>`;}
function approveModal(){showModal(`<div class="mhead"><h2>➕ Approve a phone</h2><button class="x" data-act="close">✕</button></div>
  <div class="small">Paste the access request the officer sent you on WhatsApp (it contains <b>Code: MHSD1-…</b>).</div>
  <form id="apF" class="form" style="margin-top:8px"><label class="full">Request message<textarea name="msg" rows="5" placeholder="🔐 Mini HSE Library – access request…"></textarea></label>
  <label>Name<input name="name" placeholder="Officer name"></label><label>Type<select name="role"><option value="team">HSE team member</option><option value="owner">My own other device (PC / new phone)</option></select></label>
  <div class="small muted full" id="apInfo"></div>
  <div class="full btnrow"><button type="submit" class="btn primary">Approve</button><button type="button" class="btn" data-act="close">Cancel</button></div></form>`);
  const f=$('#apF');f.msg.oninput=async()=>{const p=await parseDevCode(f.msg.value);$('#apInfo').innerHTML=p?`✓ Phone ID <b>${p.id}</b>${ACC.approved.some(x=>x.id===p.id)?' (already approved)':''}`:(f.msg.value.trim()?'<span class="warn">No valid code found in this text.</span>':'');if(p&&p.name&&!f.name.value)f.name.value=p.name;};
  f.onsubmit=async e=>{e.preventDefault();const p=await parseDevCode(f.msg.value);if(!p){toast('No valid access code found. Paste the whole request message.',4500);return;}
    const me=await getIdent();if(p.id===me.id){toast('That is this device. It is already the owner.');return;}
    const rec={id:p.id,code:p.code,name:f.name.value.trim()||p.name||'Officer',role:f.role.value,added:Date.now()};ACC.approved=ACC.approved.filter(x=>x.id!==p.id).concat(rec);await saveAcc();closeModal();
    if(rec.role==='owner')return ownerKey(rec.id);toast(`✅ ${rec.name} approved. Create a new team catalogue to send them.`,5000);render();};}
async function delApproved(id){const x=ACC.approved.find(y=>y.id===id);if(!x)return;if(!(await confirmBox(`Remove ${x.name}? New catalogues will not open on that phone. (The catalogue already on it stays until it expires, so set an expiry when you create catalogues.)`,'Remove',true)))return;ACC.approved=ACC.approved.filter(y=>y.id!==id);delete ACC.board[id];await saveAcc();render();toast('Removed');}
async function ownerKey(id){const x=ACC.approved.find(y=>y.id===id);if(!x)return;const z=new JSZip();z.file('owner.json',JSON.stringify({kind:'owner',from:S.dev.myName||'',phone:S.dev.myPhone||'',approved:ACC.approved,board:ACC.board,created:Date.now()}));
  const locked=await lockPayload(await z.generateAsync({type:'uint8array'}),[x]);const name=`MiniHSE_OwnerKey_${x.id}.mhsl`;const fl=new File([locked],name,{type:'application/octet-stream'});pendingBackup=fl;let cs=false;try{cs=!!(navigator.canShare&&navigator.canShare({files:[fl]}));}catch(e){}
  showModal2(`<h3 style="margin-top:0">🔑 Owner key for ${esc(x.name)}</h3><div class="small">Opens only on device <b>${x.id}</b>. On that device open the app link and tap <b>📥 Open invite file</b>. It becomes an owner device (your library data is per device: use a full backup to copy documents).</div><div class="btnrow"><button class="btn primary" data-act="bkDl">⬇ Save file</button>${cs?'<button class="btn" data-act="bkShare">↗ Send…</button>':''}<button class="btn" data-act="close2">Close</button></div>`);render();}

/* ---- progress & team board ---- */
const totStars=st=>Object.values(st.stars||{}).reduce((a,b)=>a+(b||0),0);
async function progCode(){const me=await getIdent();const p={id:me.id,n:ACC.myName||'',lv:G.st.levels,st:totStars(G.st),c:G.st.correct,b:G.st.badges.length,t:Date.now()};const js=JSON.stringify(p);
  const sig=new Uint8Array(await SUB().sign({name:'ECDSA',hash:'SHA-256'},me.sPriv,new TextEncoder().encode(js)));return {p,code:'MHSP1-'+b64u(new TextEncoder().encode(js))+'.'+b64u(sig)};}
async function sendProgress(){if(!G.st)await loadG();const {p,code}=await progCode();const msg=`🎮 Mini HSE Library – game progress\nName: ${p.n}\nLevels: Mix ${p.lv.mix||1} · General ${p.lv.gen||1} · QatarEnergy ${p.lv.qe||1} · My docs ${p.lv.docs||1}\n⭐ ${p.st} stars · ${p.c} correct\n${code}`;
  const ph=String((CAT&&CAT.phone)||'').replace(/\D/g,'');if(ph){window.open('https://wa.me/'+ph+'?text='+encodeURIComponent(msg),'_blank');return;}
  try{if(navigator.share){await navigator.share({text:msg});return;}}catch(e){if(e.name==='AbortError')return;}try{await navigator.clipboard.writeText(msg);toast('Progress copied. Paste it in WhatsApp.',4000);}catch(e){}}
async function addProgress(text){const codes=[...String(text).matchAll(/MHSP1-([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)/g)];let up=0,unk=0,bad=0;
  for(const m of codes){try{const js=new TextDecoder().decode(unb64u(m[1]));const p=JSON.parse(js);const a=ACC.approved.find(x=>x.id===p.id);if(!a){unk++;continue;}
    const key=await SUB().importKey('raw',devRaw(a.code).slice(65),{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
    if(!(await SUB().verify({name:'ECDSA',hash:'SHA-256'},key,unb64u(m[2]),new TextEncoder().encode(js)))){bad++;continue;}
    const old=ACC.board[p.id];if(!old||old.t<=p.t){ACC.board[p.id]={id:p.id,name:a.name,lv:p.lv||{},st:p.st||0,c:p.c||0,b:p.b||0,t:p.t};up++;}}catch(e){bad++;}}
  await saveAcc();return {n:codes.length,up,unk,bad};}
function progressModal(){showModal(`<div class="mhead"><h2>📥 Add team progress</h2><button class="x" data-act="close">✕</button></div>
  <div class="small">Paste the progress messages your officers sent (you can paste many at once). Only approved phones are accepted and each code is checked, so levels can't be faked.</div>
  <textarea id="pgT" rows="7" style="width:100%;margin-top:8px" placeholder="🎮 Mini HSE Library – game progress…"></textarea><div class="btnrow"><button class="btn primary" data-act="axProgSave">Add to board</button><button class="btn" data-act="close">Cancel</button></div>`);}
function boardList(){const L=[];const me=G.st;const meId=ROLE==='owner'?'me':(IDENT&&IDENT.id);
  const src=ROLE==='owner'?ACC.board:((CAT&&CAT.board)||{});for(const k in src)if(k!==meId)L.push(src[k]);
  L.push({id:meId,name:myName(),lv:me.levels,st:totStars(me),c:me.correct,t:Date.now(),me:true});return L;}
async function shareBoard(){const src=curSrc();const L=boardList().sort((a,b)=>(b.lv[src]||1)-(a.lv[src]||1)||b.st-a.st);
  const msg=`🏆 HSE Games – team board (${SRC_LBL[src]})\n`+L.map((x,i)=>`${['🥇','🥈','🥉'][i]||(i+1)+'.'} ${x.name} – Level ${x.lv[src]||1} ${LEVEL_NAMES[(x.lv[src]||1)-1]} · ⭐ ${x.st}`).join('\n');
  try{if(navigator.share){await navigator.share({text:msg});return;}}catch(e){if(e.name==='AbortError')return;}window.open('https://wa.me/?text='+encodeURIComponent(msg),'_blank');}

/* ---- level map (winding path, team on it) ---- */
const AV_COL=['#e4572e','#2e86ab','#7a4fbf','#17a398','#f29e4c','#c33c54','#3d5a80','#6a994e'];
const initials=n=>String(n||'?').trim().split(/\s+/).filter(w=>/^[A-Za-z]/.test(w)).slice(0,2).map(w=>w[0].toUpperCase()).join('')||'?';
function avCol(id){let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))>>>0;return AV_COL[h%AV_COL.length];}
function levelMapHtml(src,lv){const N=10,W=340,GAP=100,TOP=50,H=TOP+GAP*(N-1)+90;const pts=[];
  for(let i=0;i<N;i++){const l=i+1;pts.push({l,x:Math.round(W/2+95*Math.sin(i*1.25+0.3)),y:H-75-i*GAP});}
  let d=`M${pts[0].x},${pts[0].y}`;for(let i=1;i<N;i++){const a=pts[i-1],b=pts[i],my=(a.y+b.y)/2;d+=` C${a.x},${my} ${b.x},${my} ${b.x},${b.y}`;}
  const zone=[['#e7f6ea','Starter zone'],['#fff3dc','Site zone'],['#fde4dc','Hazard zone'],['#fff1b8','Master']];const zb=[[1,3],[4,6],[7,9],[10,10]];
  const bands=zb.map((z,k)=>{const y1=pts[z[1]-1].y-GAP/2,y2=Math.min(H,pts[z[0]-1].y+GAP/2+(z[0]===1?75:0));return `<rect x="0" y="${k===3?0:y1}" width="${W}" height="${y2-(k===3?0:y1)}" fill="${zone[k][0]}"/><text x="${W-8}" y="${(k===3?0:y1)+14}" class="mz" text-anchor="end">${zone[k][1]}</text>`;}).join('');
  const deco=['🦺','⛑️','🧯','🚧','🏗️','🧤','🔥','⚠️','🛢️','🏆'];
  const crowd={};for(const p of boardList()){const l=Math.min(N,Math.max(1,(p.lv||{})[src]||1));(crowd[l]=crowd[l]||[]).push(p);}
  const nodes=pts.map(p=>{const l=p.l,unl=l<=lv,cur=l===lv,st=G.st.stars[src+':'+l]||0,done=unl&&!cur;const right=p.x<W/2;
    const ppl=(crowd[l]||[]).sort((a,b)=>(b.me?1:0)-(a.me?1:0));const show=ppl.slice(0,4),more=ppl.length-show.length;const ax=right?p.x+40:p.x-40,dir=right?1:-1;
    const av=show.map((q,k)=>{const cx=ax+dir*k*20,cy=p.y-2;return `<g class="mav"><circle cx="${cx}" cy="${cy}" r="13" fill="${avCol(q.id)}" stroke="${q.me?'#111':'#fff'}" stroke-width="${q.me?3:2}"/><text x="${cx}" y="${cy+4}" class="mai">${esc(initials(q.name))}</text><title>${esc(q.name)}${q.me?' (you)':''} · Level ${l}</title></g>`;}).join('')+(more>0?`<text x="${ax+dir*show.length*20}" y="${p.y+3}" class="mmore" text-anchor="${right?'start':'end'}">+${more}</text>`:'');
    const lbl=`<text x="${p.x}" y="${p.y+55}" class="mlbl" text-anchor="middle">${LEVEL_NAMES[l-1]}</text>`;
    const dx=right?W-22:22;
    return `<text x="${dx}" y="${p.y+28}" class="mdeco" text-anchor="middle">${deco[l-1]}</text>
    ${cur?`<circle cx="${p.x}" cy="${p.y}" r="31" class="mpulse"/>`:''}<g class="mnode ${unl?'':'lock'} ${cur?'cur':''} ${done?'done':''}" ${unl?`data-act="gQuiz" data-l="${l}"`:''}><circle cx="${p.x}" cy="${p.y}" r="24" class="mc"/><text x="${p.x}" y="${p.y+6}" class="mn">${unl?l:'🔒'}</text>
    <text x="${p.x}" y="${p.y+39}" class="mst">${unl?`<tspan class="${st>0?'on':''}">★</tspan><tspan class="${st>1?'on':''}">★</tspan><tspan class="${st>2?'on':''}">★</tspan>`:''}</text></g>${lbl}${av}`;}).join('');
  return `<div class="lmap" id="lmap"><svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;max-width:420px;margin:0 auto">${bands}<path d="${d}" class="mroad"/><path d="${d}" class="mdash"/>${nodes}</svg></div>`;}
function scrollMap(lv){const m=$('#lmap');if(!m)return;const c=m.querySelector('.mnode.cur')||m.querySelector('.mnode.done:last-of-type');if(!c)return;const r=c.getBoundingClientRect(),mr=m.getBoundingClientRect();m.scrollTop+=r.top-mr.top-m.clientHeight/2+30;}
function boardHtml(src){const L=boardList().sort((a,b)=>((b.lv||{})[src]||1)-((a.lv||{})[src]||1)||b.st-a.st);const multi=L.length>1;
  return `<div class="panel"><h3 style="margin-top:0">🏆 Team board · ${SRC_LBL[src]}</h3>
  ${L.map((x,i)=>`<div class="brow ${x.me?'me':''}"><span class="brk">${['🥇','🥈','🥉'][i]||i+1}</span><span class="bav" style="background:${avCol(x.id)}">${esc(initials(x.name))}</span><span class="bnm">${esc(x.name)}${x.me?' <span class="muted">(you)</span>':''}<span class="small muted">${x.me?'live':'updated '+fmtTs(x.t)}</span></span><span class="blv">Lv ${(x.lv||{})[src]||1}</span><span class="bst">⭐ ${x.st}</span></div>`).join('')}
  ${!multi?`<div class="small muted" style="margin-top:6px">${ROLE==='owner'?'Your team appears here when they send you their progress.':'Your team appears here when your HSE Coordinator sends a new catalogue.'}</div>`:''}
  <div class="btnrow">${ROLE==='owner'?'<button class="btn" data-act="axProg">📥 Add team progress</button>':'<button class="btn primary" data-act="axSendProg">📤 Send my progress</button>'}<button class="btn" data-act="axShareBoard">↗ Share board</button></div>
  <div class="small muted">${ROLE==='owner'?'Officers tap “Send my progress”; paste their messages here. The board goes to everyone in your next team catalogue.':'Progress goes to your HSE Coordinator on WhatsApp; the team board updates with the next catalogue.'}</div></div>`;}

/* ---- events ---- */
async function accessAct(act,a){switch(act){
  case 'axReq':case 'axCopy':{const n=$('#gName');const v=(n&&n.value.trim())||'';if(!v){toast('Enter your name first');n&&n.focus();return true;}ACC.myName=v;await saveAcc();const me=await getIdent();const t=reqText(me);
    if(act==='axCopy'){try{await navigator.clipboard.writeText(t);toast('Request copied ✓ Paste it in WhatsApp to your HSE Coordinator.',4000);}catch(e){showModal2(`<textarea rows="6" style="width:100%">${esc(t)}</textarea><div class="btnrow"><button class="btn" data-act="close2">Close</button></div>`);}return true;}
    try{if(navigator.share){await navigator.share({text:t});return true;}}catch(e){if(e.name==='AbortError')return true;}window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank');return true;}
  case 'axOpen':pickInvite();return true;
  case 'axTestOwner':ACC.role='owner';ROLE='owner';await saveAcc();document.body.classList.remove('gate','team');S.view='dash';render();setTimeout(()=>projSwitch(true),200);return true;
  case 'axAdd':approveModal();return true;case 'axDel':delApproved(a.dataset.id);return true;case 'axOwnerKey':ownerKey(a.dataset.id);return true;
  case 'axSendProg':sendProgress();return true;case 'axProg':progressModal();return true;case 'axShareBoard':shareBoard();return true;
  case 'axProgSave':{const r=await addProgress($('#pgT').value);closeModal();toast(r.n?`Board: ${r.up} updated${r.unk?` · ${r.unk} not from approved phones`:''}${r.bad?` · ${r.bad} invalid`:''}`:'No progress codes found in that text.',5000);render();return true;}
 }return false;}
