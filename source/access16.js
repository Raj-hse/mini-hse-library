/* ===== v1.5: Invite-only access (approved phones), locked catalogue, level map & team board ===== */
let ROLE=null,ACC={};
const SUB=()=>crypto.subtle;
const b64u=u8=>{let s='';const a=u8 instanceof Uint8Array?u8:new Uint8Array(u8);for(let i=0;i<a.length;i+=0x8000)s+=String.fromCharCode.apply(null,a.subarray(i,i+0x8000));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');};
const unb64u=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;};
const rnd=n=>crypto.getRandomValues(new Uint8Array(n));
const hexs=u8=>[...u8].map(b=>b.toString(16).padStart(2,'0')).join('');

/* ===== v1.6: Team sign-in (invite by email, Firebase), automatic levels ===== */
const FB_CFG={apiKey:"AIzaSyDGSZ5u3GrZQiMdyjcB3aBlJ_6-BmmXv5M",authDomain:"mini-hse-library.firebaseapp.com",projectId:"mini-hse-library",storageBucket:"mini-hse-library.firebasestorage.app",messagingSenderId:"799876356961",appId:"1:799876356961:web:33a5b1e4c39a99ff340320"};
const OWNER_EMAIL='chinna2148raj@gmail.com';
const APP_LINK='https://raj-hse.github.io/mini-hse-library/';
let FBX=null,FBU=null,AUTH_READY=false,TEAM_LIST=null,BOARD_AT=0;
const lc=s=>String(s||'').trim().toLowerCase();
function fb(){if(FBX)return FBX;if(window.__FBMOCK){FBX=window.__FBMOCK;return FBX;}const F=window.FBSDK;const app=F.initializeApp(FB_CFG);const auth=F.getAuth(app);const db=F.getFirestore(app);
  const linkUrl=()=>location.protocol==='https:'?location.origin+location.pathname:APP_LINK;
  FBX={onAuth:cb=>F.onAuthStateChanged(auth,u=>cb(u?{uid:u.uid,email:lc(u.email),name:u.displayName||''}:null)),
    google:async()=>{const p=new F.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});try{await F.signInWithPopup(auth,p);}catch(e){if(/popup-blocked|operation-not-supported|cancelled-popup/.test(e.code||''))return F.signInWithRedirect(auth,p);throw e;}},
    redirect:()=>F.getRedirectResult(auth).catch(()=>null),
    sendLink:email=>F.sendSignInLinkToEmail(auth,email,{url:linkUrl(),handleCodeInApp:true}),
    isLink:url=>{try{return F.isSignInWithEmailLink(auth,url);}catch(e){return false;}},
    completeLink:(email,url)=>F.signInWithEmailLink(auth,email,url),
    signOut:()=>F.signOut(auth),
    get:async p=>{const s=await F.getDoc(F.doc(db,p));return s.exists()?s.data():null;},
    set:(p,d)=>F.setDoc(F.doc(db,p),d,{merge:true}),
    del:p=>F.deleteDoc(F.doc(db,p)),
    list:async c=>{const s=await F.getDocs(F.collection(db,c));return s.docs.map(d=>({id:d.id,...d.data()}));},
    putBytes:(p,u8)=>F.setDoc(F.doc(db,p),{d:F.Bytes.fromUint8Array(u8)}),
    getBytes:async p=>{const s=await F.getDoc(F.doc(db,p));return s.exists()?s.data().d.toUint8Array():null;}};return FBX;}
const isOwnerUser=()=>!!(FBU&&FBU.email===OWNER_EMAIL);
const fbErr=e=>{const c=(e&&e.code)||'';if(/permission/.test(c))return 'not allowed';if(/unavailable|network|offline|failed-precondition/.test(c))return 'no internet';if(/popup-closed|cancelled/.test(c))return 'cancelled';if(/unauthorized-domain/.test(c))return 'this address is not allowed in Firebase (Authorized domains)';if(/operation-not-allowed/.test(c))return 'this sign-in method is not switched on in Firebase';return (e&&e.message)||String(e);};

/* ---- role ---- */
async function loadAccess(){const r=await dbGet('kv','access');ACC=r?r.value:{};
  if(!ACC.role||ACC.v!==16){const was=ACC.role;if(AUTO_DEMO||S.projects.length||S.docs.length||S.dev.pinHash||was==='owner')ACC.role='owner';else{ACC.role='none';if(CAT){await dbDel('kv','catalog');CAT=null;}}ACC.v=16;delete ACC.approved;await saveAcc();}
  if(APP_STAGE==='PERSONAL'&&ACC.role!=='owner'){ACC.role='owner';await saveAcc();}
  ROLE=ACC.role;if(!ACC.board)ACC.board={};GR=ACC.grants||{};MYRQ=ACC.myrq||{};}
const saveAcc=()=>dbPut('kv',{key:'access',value:ACC});
const catExpired=()=>!!(CAT&&CAT.validUntil&&Date.now()>CAT.validUntil);
const teamOk=()=>ROLE==='team'&&!ACC.locked;
const myName=()=>ROLE==='owner'?(S.dev.myName||(FBU&&FBU.name)||'Me'):(ACC.name||(FBU&&FBU.name)||'Me');
async function fbStart(){if(APP_STAGE==='PERSONAL'){AUTH_READY=true;return;}let f;try{f=fb();}catch(e){console.warn('firebase',e);AUTH_READY=true;return;}
  try{if(f.isLink(location.href)){let em=localStorage.getItem('mhsLinkEmail');if(!em)em=prompt('Confirm your email to finish signing in');if(em){await f.completeLink(lc(em),location.href);localStorage.removeItem('mhsLinkEmail');}history.replaceState(null,'',location.pathname);}}catch(e){toast('Sign-in link: '+fbErr(e),6000);history.replaceState(null,'',location.pathname);}
  f.redirect();f.onAuth(u=>{FBU=u;AUTH_READY=true;onAuthChange(u);});}
async function onAuthChange(u){
  if(ROLE==='owner'){if(u&&isOwnerUser())await cloudRestore();if(u)schedulePush(1500);if(S.view==='set'||S.view==='game')render();return;}
  if(!u){if(ROLE==='team'&&navigator.onLine){ACC.locked=true;await saveAcc();}if(S.unlocked)render();return;}
  if(u.email===OWNER_EMAIL&&ROLE!=='owner'){ACC.role='owner';ROLE='owner';ACC.locked=false;await saveAcc();document.body.classList.remove('gate','team');buildNav();S.view='dash';render();toast('✅ Signed in as owner on this device.',4000);setTimeout(()=>projSwitch(true),300);return;}
  await verifyMember(true);}
async function verifyMember(fromSignIn){if(!FBU)return;let m;try{m=await fb().get('members/'+FBU.email);}catch(e){if(fbErr(e)==='no internet'){if(ROLE==='team'&&!ACC.locked)return;toast('No internet. Try again when online.',4000);return;}m=null;}
  if(!m){const was=ROLE==='team';ACC.role='none';ROLE='none';ACC.locked=false;ACC.denied=FBU.email;await saveAcc();if(was&&CAT){for(const d of CAT.docs)if(d.fileId)await dbDel('files','cat_'+d.fileId);await dbDel('kv','catalog');CAT=null;}try{await fb().signOut();}catch(e){}render();if(was)toast('Your access to the team library was removed.',6000);return;}
  const first=ROLE!=='team';ACC.role='team';ROLE='team';ACC.locked=false;ACC.denied='';ACC.email=FBU.email;ACC.name=m.name||FBU.name||FBU.email;ACC.canShare=!!m.canShare;
  try{const k=await fb().get('team/key');if(k&&k.k)ACC.key=k.k;}catch(e){}await saveAcc();await cloudRestore();schedulePush(1500);setTimeout(()=>{cloudCatalog();teamSync(true);},300);if(first){S.view=CAT?'lib':'game';toast(`👋 Welcome ${ACC.name}`,3500);}render();}

/* ---- gate & team screens ---- */
function teamRender(){const ok=teamOk();document.body.classList.toggle('team',ok);document.body.classList.toggle('gate',!ok);
  if(!ok){document.body.classList.remove('appnav','athome');return renderGate();}
  $('#projBar').innerHTML=`<span>👥</span><span class="pn">HSE team · ${esc(ACC.name||'')}</span><button data-act="nav" data-v="set">My account</button>`;
  if(S.view==='dash')S.view='home';if(!['home','lib','game','law','chat','ask','set'].includes(S.view))S.view='home';document.body.classList.add('appnav');document.body.classList.toggle('athome',S.view==='home');document.querySelectorAll('[data-act=nav]').forEach(b=>b.classList.toggle('on',b.dataset.v===S.view));
  if(S.view!=='game')stopGameTimers();
  if(S.view==='home')return teamHome();
  if(S.view==='chat')return renderChat();
  if(S.view==='ask')return renderAsk();
  if(S.view==='lib'){if(CAT&&!catExpired()){S.lib.folder='__cat';return renderCatalog();}main.innerHTML=`<div class="card empty"><div style="font-size:30px">📚</div><b>${CAT?'Your team catalogue has expired':'No team catalogue yet'}</b><div class="small" style="margin-top:6px">It appears here automatically when your HSE Coordinator shares it (you need internet). You can also open a catalogue file sent on WhatsApp.</div><div class="btnrow" style="justify-content:center"><button class="btn primary" data-act="axOpen">📥 Open catalogue file</button><button class="btn" data-act="nav" data-v="game">🎮 Games</button></div></div>`;return;}
  if(S.view==='game')return renderGames();if(S.view==='law')return renderLaw();return renderTeamSet();}
function teamHome(){const nCat=CAT&&!catExpired()?CAT.docs.length:0;const nGr=CAT&&!catExpired()?CAT.docs.filter(d=>d.fileId||(GR&&GR[d.id])).length:0;const lv=(typeof J==='function'&&G.st)?J().lv:null;if(!G.st&&typeof loadG==='function')loadG().then(()=>{if(S.view==='home'&&ROLE==='team')teamRender();});
  main.innerHTML=`<h1 style="margin-bottom:2px">Hello ${esc((ACC.name||'').split(' ')[0]||'')} 👋</h1><div class="small muted" style="margin-bottom:12px">DOPET HSE team library</div>
  <div class="appgrid">${emoTile('exLib','','📚','Library',nCat?nCat+' docs':'catalogue',['#4fa3e0','#1f5f99'],0)}${emoTile('exShared','','📂','Shared with me',nGr+' doc'+(nGr===1?'':'s'),['#2ec4a6','#0f7d68'],0)}${emoTile('nav','data-v="game"','🎮','Safety Saga',lv?'Level '+lv:'play',['#ff9f43','#e0561b'],0)}${emoTile('nav','data-v="law"','⚖️','Qatar Law','read & search',['#a78bfa','#6d3fd6'],0)}${emoTile('askGo','','🤖','Ask HSE','find in procedures',['#5ee7df','#2b7bd6'],0)}${emoTile('chGo','','💬','Chat','team & feedback',['#ff9f68','#e2582b'],typeof chUnreadTotal==='function'?chUnreadTotal():0)}${emoTile('nav','data-v="set"','👤','My account','',['#9aa9bb','#5d6d80'],0)}</div>${typeof presListHtml==='function'?presListHtml():''}
  <div class="small muted" style="margin-top:14px">🙋 Need a procedure? Open Library and tap Request. Your HSE Coordinator shares it here, view only.</div>`;}
function renderGate(){$('#projBar').innerHTML='<span>🔒</span><span class="pn">Mini HSE Library · invite only</span>';
  const busy=!AUTH_READY;const denied=ACC.denied;const relog=ROLE==='team'&&ACC.locked;
  main.innerHTML=`<div class="gatebox"><div style="font-size:42px">🔒</div><h1 style="margin:4px 0">Invite only</h1>
  <div class="small muted">${relog?'Please sign in again to continue.':'Sign in with the email address your HSE Coordinator invited.'}</div>
  ${denied?`<div class="panel bad small" style="margin-top:10px"><b>${esc(denied)}</b> is not invited. Ask your HSE Coordinator to invite this email, or sign in with another one.</div>`:''}
  <div class="panel" style="margin-top:14px">${busy?'<div class="small muted">Checking sign-in…</div>':`
   <button class="btn primary gbtn" data-act="axGoogle"><span class="gmark">G</span> Sign in with Google</button>
   <div class="small muted" style="margin:12px 0 6px">No Google account (e.g. Hotmail)? Get a sign-in link by email:</div>
   <div style="display:flex;gap:6px"><input id="gEmail" type="email" placeholder="your@email.com" value="${esc(localStorage.getItem('mhsLinkEmail')||'')}" style="flex:1"><button class="btn" data-act="axLink">Send link</button></div>`}</div>
  ${APP_STAGE==='TEST'?'<div class="btnrow" style="justify-content:center"><button class="btn sm" data-act="axTestOwner">🧪 TEST only: continue as owner (no sign-in)</button></div>':''}</div>`;}
function renderTeamSet(){const left=CAT&&CAT.validUntil?Math.ceil((CAT.validUntil-Date.now())/864e5):null;
  main.innerHTML=`<h1>⚙ My account</h1>
  <div class="panel"><div class="kv"><div>Name</div><div>${esc(ACC.name||'-')}</div><div>Signed in as</div><div>${esc((FBU&&FBU.email)||ACC.email||'-')}${FBU?'':' <span class="muted">(offline)</span>'}</div>
   <div>Catalogue</div><div>${CAT?`${CAT.docs.length} documents · ${fmtTs(CAT.created)}${left!==null?` · ${left>0?left+' days left':'expired'}`:''}`:'Not received yet'}</div></div>
   <div class="small muted" style="margin-top:8px">Your game levels and the team catalogue update automatically when you're online.</div>
   <div class="btnrow"><button class="btn primary" data-act="axCatNow">⟳ Check for updates</button><button class="btn" data-act="axOpen">📥 Open file</button><button class="btn" data-act="axSignOut">Sign out</button></div></div>
  ${themeHtml()}
  <div class="small muted" style="text-align:center">Mini HSE Library v${APP_VERSION}${APP_STAGE==='LIVE'?'':' '+APP_STAGE}</div>`;}

/* ---- team key & locked catalogue (only invited, signed-in people get the key) ---- */
const TMAGIC='MHST1';
async function aesKey(b64,use){return SUB().importKey('raw',unb64u(b64),{name:'AES-GCM'},false,[use]);}
async function lockTeam(bytes,kb64){const iv=rnd(12);const ct=new Uint8Array(await SUB().encrypt({name:'AES-GCM',iv},await aesKey(kb64,'encrypt'),bytes));const out=new Uint8Array(5+12+ct.length);out.set(new TextEncoder().encode(TMAGIC),0);out.set(iv,5);out.set(ct,17);return out;}
async function unlockTeam(u8,kb64){return new Uint8Array(await SUB().decrypt({name:'AES-GCM',iv:u8.slice(5,17)},await aesKey(kb64,'decrypt'),u8.slice(17)));}
const isTeamFile=u8=>u8.length>17&&new TextDecoder().decode(u8.slice(0,5))===TMAGIC;
async function ownerKeyEnsure(){if(!isOwnerUser())return null;try{let k=await fb().get('team/key');if(!k||!k.k){k={k:b64u(rnd(32)),created:Date.now()};await fb().set('team/key',k);}ACC.key=k.k;await saveAcc();return k.k;}catch(e){toast('Team key: '+fbErr(e),5000);return null;}}
async function rotateKey(){const k={k:b64u(rnd(32)),created:Date.now()};await fb().set('team/key',k);ACC.key=k.k;await saveAcc();}
function pickInvite(){let i=$('#axIn');if(!i){i=document.createElement('input');i.type='file';i.id='axIn';i.hidden=true;document.body.appendChild(i);i.onchange=async()=>{const f=i.files[0];i.value='';if(f)openInvite(f);};}i.click();}
async function openInvite(file){const u8=new Uint8Array(await file.arrayBuffer());
  if(!isTeamFile(u8)){const h=new TextDecoder().decode(u8.slice(0,5));return toast(h==='MHSL1'||(await isCatalogZip(file))?'This is an old catalogue. Ask your HSE Coordinator for a new one.':'This is not a Mini HSE Library catalogue file.',6000);}
  if(ROLE!=='owner'&&!teamOk())return toast('Sign in first. The catalogue only opens for invited team members.',5000);
  let plain=null;const tryK=async k=>{try{plain=k?await unlockTeam(u8,k):null;}catch(e){plain=null;}};
  await tryK(ACC.key);if(!plain&&FBU){try{const k=await fb().get('team/key');if(k&&k.k){ACC.key=k.k;await saveAcc();await tryK(k.k);}}catch(e){}}
  if(!plain)return showModal2(`<div style="text-align:center"><div style="font-size:36px">⛔</div><h3>Can't open this catalogue</h3><div class="small">${navigator.onLine?'This file is not for your team account, or it is out of date. Ask your HSE Coordinator for a new one.':'Connect to the internet once so the app can get your team key, then open the file again.'}</div><div class="btnrow" style="justify-content:center"><button class="btn" data-act="close2">OK</button></div></div>`);
  const z=await JSZip.loadAsync(plain);if(!z.file('catalog.json'))return toast('Catalogue file is damaged.',4000);
  if(ROLE==='owner'&&!(await confirmBox('This is a team catalogue. Open it on your owner device as a preview?','Open')))return;
  await importCatalog(new File([plain],'catalog.zip'),z);}

/* ---- owner: team members ---- */
function teamPanelHtml(){if(!AUTH_READY)return '<div class="small muted" style="margin-top:8px">Checking sign-in…</div>';
  if(!FBU)return `<div class="small" style="margin-top:10px">Sign in as owner (<b>${OWNER_EMAIL}</b>) to invite your team, see live levels and create team catalogues.</div><div class="btnrow"><button class="btn primary gbtn" data-act="axGoogle"><span class="gmark">G</span> Sign in with Google</button></div>`;
  if(!isOwnerUser())return `<div class="small warn" style="margin-top:10px">Signed in as <b>${esc(FBU.email)}</b>, which is not the owner account (${OWNER_EMAIL}).</div><div class="btnrow"><button class="btn" data-act="axSignOut">Sign out</button></div>`;
  if(TEAM_LIST===null)setTimeout(()=>loadTeamList(),30);const L=TEAM_LIST;const prog=ACC.board||{};const last=em=>{const p=Object.values(prog).find(x=>x.email===em);return p?'played '+fmtTs(p.t):'not signed in yet';};
  return `<div class="small" style="margin-top:8px">✅ Signed in as owner <b>${esc(FBU.email)}</b> <button class="btn sm" data-act="axSignOut">Sign out</button></div>
  <div class="small" style="margin-top:10px;font-weight:600">👥 Invited (${L?L.length:'…'})</div><div class="small muted">Documents open <b>view only</b> for your team. Tap 👁 View only to let a person save and share (⬇↗ ON).</div>
  ${L===null?'<div class="small muted">Loading…</div>':L.length?`<div class="aplist">${L.sort((a,b)=>(a.name||'').localeCompare(b.name||'')).map(x=>`<div class="aprow"><div><b>${esc(x.name||x.id)}</b><div class="small muted">${esc(x.id)} · ${last(x.id)}</div></div><div class="btnrow" style="margin:0;flex-wrap:nowrap"><button class="btn sm ${x.canShare?'primary':''}" data-act="axShareTog" data-id="${esc(x.id)}" title="Can save and share documents">${x.canShare?'⬇↗ ON':'👁 View only'}</button><button class="btn sm danger" data-act="axDel" data-id="${esc(x.id)}">Remove</button></div></div>`).join('')}</div>`:'<div class="small muted">Nobody invited yet.</div>'}
  ${requestsHtml()}${typeof extraOwnerHtml==='function'?extraOwnerHtml():''}
  <div class="btnrow"><button class="btn" data-act="axInvite">➕ Invite</button>${L&&L.length?'<button class="btn" data-act="axInvMsg">↗ Send invite message</button>':''}</div>`;}
async function loadTeamList(force){if(!isOwnerUser())return;if(TEAM_LIST&&!force)return;try{TEAM_LIST=(await fb().list('members'));}catch(e){TEAM_LIST=TEAM_LIST||[];toast('Team list: '+fbErr(e),4000);}if(S.view==='set')render();}
function parseInvites(text){const out=[];for(const line of String(text).split(/\n/)){const m=line.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);if(!m)continue;let name=line.slice(0,m.index).replace(/[|·\-–—:,\t]+\s*$/,'').replace(/^\s*[|·\-–—\d.)]+\s*/,'').replace(/\s*\(.*?\)\s*$/,'').trim();out.push({email:lc(m[0]),name:name||m[0].split('@')[0]});}return out;}
function inviteModal(){showModal(`<div class="mhead"><h2>➕ Invite team members</h2><button class="x" data-act="close">✕</button></div>
  <div class="small">One person per line: <b>Name – email</b>. You can paste a whole list.</div>
  <textarea id="invT" rows="7" style="width:100%;margin-top:8px" placeholder="Ali Ismail Ali – ismailalikaka@gmail.com&#10;Ram Kumar – mar_ramuk@hotmail.com"></textarea><div id="invP" class="small muted"></div>
  <div class="btnrow"><button class="btn primary" data-act="axInvSave">Invite</button><button class="btn" data-act="close">Cancel</button></div>`);
  const t=$('#invT');t.oninput=()=>{const p=parseInvites(t.value);$('#invP').innerHTML=p.length?`${p.length} to invite: `+p.map(x=>esc(x.name)).join(', '):'';};}
async function saveInvites(){const p=parseInvites($('#invT').value);if(!p.length){toast('No email addresses found.');return;}let ok=0;
  for(const x of p){try{await fb().set('members/'+x.email,{name:x.name,added:Date.now()});ok++;}catch(e){toast(x.email+': '+fbErr(e),5000);}}
  closeModal();await loadTeamList(true);toast(`✅ ${ok} invited. Now send them the invite message.`,4500);if(ok)inviteMsg();}
function inviteText(){return `👋 You're invited to the HSE team in Mini HSE Library (procedures, search and HSE games).\n\n1. Open in Chrome: ${APP_LINK}\n2. Tap "Sign in with Google" using the email I invited (or "Send link" for non-Gmail).\n3. Chrome ⋮ › Add to Home screen.\n\nYour game level shows on the team map automatically.`;}
async function inviteMsg(){const t=inviteText();try{if(navigator.share){await navigator.share({text:t});return;}}catch(e){if(e.name==='AbortError')return;}window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank');}
async function delMember(email){if(!(await confirmBox(`Remove ${email}? They lose access as soon as their app is online, and new catalogues won't open for them.`,'Remove',true)))return;
  try{await fb().del('members/'+email);const p=Object.entries(ACC.board||{}).find(([k,v])=>v.email===email);if(p){try{await fb().del('progress/'+p[0]);}catch(e){}delete ACC.board[p[0]];}await rotateKey();await loadTeamList(true);toast('Removed. Send a new team catalogue to the others.',5000);}catch(e){toast('Remove: '+fbErr(e),5000);}}

/* ---- automatic progress & live board ---- */
const totStars=st=>Object.values(st.stars||{}).reduce((a,b)=>a+(b||0),0);
let pushT=null;function schedulePush(ms){clearTimeout(pushT);pushT=setTimeout(pushProgress,ms||2500);}
async function pushProgress(){if(!FBU||!G.st)return;if(!(ROLE==='owner'?isOwnerUser():teamOk()))return;const p={email:FBU.email,name:myName(),lv:G.st.levels,st:totStars(G.st),jl:(G.st.jt&&G.st.jt.mix?G.st.jt.mix.lv:J().lv),js:(G.st.jt&&G.st.jt.mix?Object.values(G.st.jt.mix.stars||{}).reduce((x,y)=>x+(y||0),0):jStarsTotal()),c:G.st.correct,b:G.st.badges.length,ans:G.st.answered,tp:Object.assign({},G.st.tp||{},window.JTPX||{}),t:Date.now()};
  const sig=JSON.stringify([p.lv,p.st,p.jl,p.js,p.c,p.b,p.name,G.st.games,G.st.answered,G.st.lastDaily,(G.st.flash&&JSON.stringify(G.st.flash).length)||0]);if(ACC.lastPush===sig)return;try{p.save=JSON.stringify(G.st);p.saveAt=Date.now();await fb().set('progress/'+FBU.uid,p);delete p.save;ACC.lastPush=sig;ACC.board[FBU.uid]=p;await saveAcc();}catch(e){console.warn('push',e);}}
/* security: data written by team members is cleaned before it is shown */
const sNum=(v,mx)=>{v=Number(v);return isFinite(v)&&v>=0?Math.min(Math.floor(v),mx||1e7):0;};const sStr=(v,n)=>String(v==null?'':v).slice(0,n||80);
function sanBoard(p){const o={email:sStr(p.email,120),name:sStr(p.name,60),st:sNum(p.st),jl:Math.max(1,sNum(p.jl,J_MAX)),js:sNum(p.js),c:sNum(p.c),b:sNum(p.b,999),ans:sNum(p.ans),t:sNum(p.t,9e15),lv:{},tp:{}};
  if(p.lv&&typeof p.lv==='object')for(const k of Object.keys(p.lv).slice(0,20))o.lv[sStr(k,20)]=sNum(p.lv[k],999);
  if(p.tp&&typeof p.tp==='object')for(const k of Object.keys(p.tp).slice(0,120)){const a=p.tp[k];if(Array.isArray(a))o.tp[sStr(k,60)]=[sNum(a[0]),sNum(a[1])];}
  if(typeof p.save==='string'&&p.save.length<600000)o.save=p.save;return o;}
async function refreshBoard(force){if(!FBU)return;if(!force&&Date.now()-BOARD_AT<25000)return;BOARD_AT=Date.now();
  try{const [pr,mem]=await Promise.all([fb().list('progress'),fb().list('members')]);const ok=new Set(mem.map(m=>m.id).concat(OWNER_EMAIL));const nb={};
    for(const p of pr)if(ok.has(p.email)){const m=mem.find(x=>x.id===p.email);nb[p.id]=sanBoard({...p,name:p.email===OWNER_EMAIL?p.name:((m&&m.name)||p.name)});}
    const changed=JSON.stringify(nb)!==JSON.stringify(ACC.board);ACC.board=nb;await saveAcc();if(changed&&S.view==='game'&&!S.gv)renderGames();}catch(e){console.warn('board',e);}}
setInterval(()=>{if(S.view==='game'&&!S.gv&&document.visibilityState==='visible')refreshBoard();},30000);
function boardList(){const L=[];const meId=FBU?FBU.uid:'me';for(const k in (ACC.board||{}))if(k!==meId)L.push({id:k,...sanBoard(ACC.board[k]||{})});
  L.push({id:meId,name:myName(),lv:G.st.levels,st:totStars(G.st),jl:J().lv,js:jStarsTotal(),c:G.st.correct,t:Date.now(),me:true});return L;}
async function shareBoard(){const L=boardList().sort((a,b)=>(b.jl||1)-(a.jl||1)||(b.js||0)-(a.js||0));
  const msg=`🏆 HSE Safety Saga – team board\n`+L.map((x,i)=>`${['🥇','🥈','🥉'][i]||(i+1)+'.'} ${x.name} – Level ${x.jl||1} (${jWorld(Math.ceil((x.jl||1)/10))[1]} ${jWorld(Math.ceil((x.jl||1)/10))[0]}) · ⭐ ${x.js||0}`).join('\n');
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
function boardHtml(src){setTimeout(()=>refreshBoard(),50);const L=boardList().sort((a,b)=>(b.jl||1)-(a.jl||1)||(b.js||0)-(a.js||0));const live=!!FBU&&(ROLE==='owner'?isOwnerUser():true);
  return `<div class="panel"><h3 style="margin-top:0">🏆 Team board · Safety Saga ${live?'<span class="chip ok">● live</span>':''}</h3>
  ${L.map((x,i)=>{const w=jWorld(Math.ceil(Math.min(J_MAX,x.jl||1)/10));return `<div class="brow ${x.me?'me':''}"><span class="brk">${['🥇','🥈','🥉'][i]||i+1}</span><span class="bav" style="background:${avCol(x.id)}">${esc(initials(x.name))}</span><span class="bnm">${esc(x.name)}${x.me?' <span class="muted">(you)</span>':''}<span class="small muted">${w[1]} ${esc(w[0])} · ${x.me?'live':'updated '+fmtTs(x.t)}</span></span><span class="blv">Lv ${x.jl||1}</span><span class="bst">⭐ ${x.js||0}</span></div>`;}).join('')}
  ${L.length<2?`<div class="small muted" style="margin-top:6px">${live?'Your team appears here as soon as they sign in and play.':ROLE==='owner'?'Sign in as owner in Settings › Team sharing to see your team live.':'Your team appears here when you are online.'}</div>`:''}
  <div class="btnrow"><button class="btn" data-act="axShareBoard">↗ Share board</button>${live?'<button class="btn" data-act="axRefresh">⟳ Refresh</button>':''}</div>
  <div class="small muted">Levels update automatically when each person is online.</div></div>`;}

/* ---- events ---- */
async function accessAct(act,a){switch(act){
  case 'axGoogle':try{await fb().google();}catch(e){const m=fbErr(e);if(m!=='cancelled')toast('Sign-in: '+m,6000);}return true;
  case 'axLink':{const em=lc($('#gEmail')&&$('#gEmail').value);if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){toast('Enter your email address');return true;}try{await fb().sendLink(em);localStorage.setItem('mhsLinkEmail',em);showModal2(`<div style="text-align:center"><div style="font-size:36px">📧</div><h3>Check your email</h3><div class="small">We sent a sign-in link to <b>${esc(em)}</b>. Open it on this phone, in Chrome. (Check Junk/Spam too.)</div><div class="btnrow" style="justify-content:center"><button class="btn" data-act="close2">OK</button></div></div>`);}catch(e){toast('Send link: '+fbErr(e),6000);}return true;}
  case 'axSignOut':if(!(await confirmBox('Sign out?','Sign out')))return true;try{await fb().signOut();}catch(e){}if(ROLE==='team'){ACC.locked=true;await saveAcc();}TEAM_LIST=null;render();return true;
  case 'axOpen':pickInvite();return true;
  case 'axShareTog':{const x=(TEAM_LIST||[]).find(y=>y.id===a.dataset.id);if(!x)return true;const v=!x.canShare;try{await fb().set('members/'+x.id,{canShare:v});x.canShare=v;render();toast(v?`${x.name}: can save & share`:`${x.name}: view only`,2500);}catch(e){toast(fbErr(e),4000);}return true;}
  case 'axCatNow':{const before=CAT&&CAT.cloudId;toast('Checking…',1200);await cloudCatalog(true);if((CAT&&CAT.cloudId)===before)toast('Your catalogue is up to date.',2500);return true;}
  case 'axTestOwner':ACC.role='owner';ROLE='owner';await saveAcc();document.body.classList.remove('gate','team');S.view='dash';render();setTimeout(()=>projSwitch(true),200);return true;
  case 'axInvite':inviteModal();return true;case 'axInvSave':saveInvites();return true;case 'axInvMsg':inviteMsg();return true;case 'axDel':delMember(a.dataset.id);return true;
  case 'axShareBoard':shareBoard();return true;case 'axRefresh':BOARD_AT=0;refreshBoard(true);toast('Refreshing…',1200);return true;
 }return false;}

/* ---- cloud copy of game progress: restored after a new phone / cleared data ---- */
function mergeG(L,R){const mx=(a,b)=>Math.max(a||0,b||0);const o=JSON.parse(JSON.stringify(L));
  for(const k of['answered','correct','docCorrect','games','perfect','teams','wsDone'])o[k]=mx(L[k],R[k]);
  o.tp={...(L.tp||{})};for(const k in (R.tp||{})){const a=o.tp[k]||[0,0],b=R.tp[k];if(b&&b[0]>a[0])o.tp[k]=b;}
  o.levels={...L.levels};for(const k in (R.levels||{}))o.levels[k]=mx(L.levels&&L.levels[k],R.levels[k]);
  o.stars={...L.stars};for(const k in (R.stars||{}))o.stars[k]=mx(L.stars&&L.stars[k],R.stars[k]);
  o.best={...(R.best||{}),...(L.best||{})};
  o.badges=[...new Set([...(L.badges||[]),...(R.badges||[])])];o.hidden=[...new Set([...(L.hidden||[]),...(R.hidden||[])])];
  o.flash={...(R.flash||{})};for(const k in (L.flash||{}))o.flash[k]=[...new Set([...(o.flash[k]||[]),...L.flash[k]])];
  if((R.lastDaily||'')>(L.lastDaily||'')){o.lastDaily=R.lastDaily;o.streak=R.streak;}
  o.seen=[...new Set([...(R.seen||[]),...(L.seen||[])])].slice(-9000);
  if(R.j){const lj=L.j||{lv:1,stars:{},lives:J_LIVES,lifeAt:0};o.j={...lj,lv:mx(lj.lv,R.j.lv),stars:{...lj.stars}};for(const k in (R.j.stars||{}))o.j.stars[k]=mx(lj.stars[k],R.j.stars[k]);}
  return o;}
async function cloudRestore(){if(!FBU)return;try{if(!G.st)await loadG();const r=await fb().get('progress/'+FBU.uid);if(!r||!r.save)return;const R=JSON.parse(r.save);
  const before=JSON.stringify([J().lv,jStarsTotal(),G.st.correct,G.st.badges.length]);const m=mergeG(G.st,R);
  const after=JSON.stringify([(m.j||{}).lv||1,Object.values((m.j||{}).stars||{}).reduce((a,b)=>a+b,0),m.correct,m.badges.length]);
  if(before!==after){G.st=m;await dbPut('kv',{key:'games',value:G.st});toast(`☁️ Game progress restored: Level ${(m.j||{}).lv||1} · ⭐ ${Object.values((m.j||{}).stars||{}).reduce((a,b)=>a+b,0)}`,5000);if(S.view==='game'&&!S.gv)renderGames();}}catch(e){console.warn('restore',e);}}

/* ---- catalogue in the cloud (encrypted with the team key): team phones update themselves ---- */
const CHUNK=900000;
async function uploadCatalog(u8,info){if(!isOwnerUser())return {err:'not signed in as owner'};const f=fb();const old=await f.get('team/catalog').catch(()=>null);const n=Math.ceil(u8.length/CHUNK);
  for(let i=0;i<n;i++){await f.putBytes('team/catpart_'+i,u8.slice(i*CHUNK,(i+1)*CHUNK));setProgress(99,`Uploading ${i+1}/${n}…`);}
  const id=Date.now().toString(36)+Math.random().toString(36).slice(2,6);await f.set('team/catalog',{id,parts:n,size:u8.length,created:Date.now(),docs:info.docs,from:info.from});
  if(old&&old.parts>n)for(let i=n;i<old.parts;i++){try{await f.del('team/catpart_'+i);}catch(e){}}return {id,parts:n};}
let CC_BUSY=false,CC_AT=0;
async function cloudCatalog(force){if(ROLE!=='team'||!teamOk()||!FBU||CC_BUSY)return;if(!force&&Date.now()-CC_AT<5*60e3)return;CC_BUSY=true;CC_AT=Date.now();
  try{const f=fb();const m=await f.get('team/catalog');if(!m||!m.id||(CAT&&CAT.cloudId===m.id))return;const parts=[];let tot=0;
    for(let i=0;i<m.parts;i++){const b=await f.getBytes('team/catpart_'+i);if(!b)throw new Error('missing part');parts.push(b);tot+=b.length;}
    const u8=new Uint8Array(tot);let o=0;for(const p of parts){u8.set(p,o);o+=p.length;}
    let k=ACC.key;let plain=null;try{plain=await unlockTeam(u8,k);}catch(e){const kk=await f.get('team/key');if(kk&&kk.k){ACC.key=kk.k;await saveAcc();plain=await unlockTeam(u8,kk.k);}}
    const z=await JSZip.loadAsync(plain);if(!z.file('catalog.json'))return;await importCatalog(new File([plain],'catalog.zip'),z,{cloudId:m.id});}
  catch(e){console.warn('cloud catalogue',e);}finally{CC_BUSY=false;}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')cloudCatalog();});
setInterval(()=>cloudCatalog(),10*60e3);

document.addEventListener('visibilitychange',async()=>{if(document.visibilityState==='visible'&&ROLE==='team'&&FBU){try{const m=await fb().get('members/'+FBU.email);if(m){ACC.canShare=!!m.canShare;await saveAcc();}}catch(e){}}});
