/* ===== v3.1: short names, who is online, feedback chat ===== */
/* ---------- short names ---------- */
function shortName(n,all){const w=String(n||'?').trim().split(/\s+/).filter(x=>/^[A-Za-z؀-ۿ]/.test(x));if(!w.length)return '?';let s=w[0];if(s.length>9)s=s.slice(0,8)+'…';
  if(all&&w[1]){const first=w[0].toLowerCase();const dup=all.filter(x=>String(x||'').trim().split(/\s+/)[0].toLowerCase()===first).length>1;if(dup)s+=' '+w[1][0].toUpperCase()+'.';}return s;}
function namePill(cx,cy,q,anchor,all){const t=shortName(q.name,all)+(q.me?' (you)':'');const w=Math.round(12+t.length*6.3);const x=anchor==='end'?cx-w:cx;const on=presOn(q.id);
  return `<g><rect x="${x}" y="${cy-10}" width="${w}" height="20" rx="10" fill="${avCol(q.id)}" stroke="${q.me?'#111':'#fff'}" stroke-width="${q.me?2.5:1.5}"/><text x="${x+w/2}" y="${cy+4}" text-anchor="middle" class="mpn">${esc(t)}</text>${on?`<circle cx="${anchor==='end'?x+4:x+w-4}" cy="${cy-8}" r="4.5" fill="${on==='playing'?'#2ecc71':'#a3e635'}" stroke="#fff" stroke-width="1.5"/>`:''}<title>${esc(q.name)}${q.me?' (you)':''}${on?' · '+(on==='playing'?'playing now':'online'):''}</title></g>`;}

/* ---------- presence (who is online / playing) ---------- */
let PRES={},PRES_AT=0,PRES_W={st:'',at:0};const PRES_ONLINE=3*60*1000;
function presMe(){return FBU&&(ROLE==='owner'?isOwnerUser():teamOk());}
function presState(){if(document.visibilityState!=='visible')return 'away';if(S.view==='game'&&S.gv)return 'playing';return S.view==='game'?'games':'online';}
async function presBeat(force){if(!presMe())return;const st=presState();const now=Date.now();if(!force&&st===PRES_W.st&&now-PRES_W.at<90000)return;PRES_W={st,at:now};
  try{await fb().set(`presence/${FBU.uid}`,{name:sStr(myName(),60),email:sStr(FBU.email,120),st,lv:(G.st&&typeof J==='function')?J().lv:0,at:now});}catch(e){}}
async function presLoad(force){if(!presMe())return;if(!force&&Date.now()-PRES_AT<55000)return;PRES_AT=Date.now();
  try{const L=await fb().list('presence');const n={};const now=Date.now();L.forEach(p=>{if(FBU&&p.id===FBU.uid)return;const at=sNum(p.at,9e15);n[p.id]={name:sStr(p.name,60),email:sStr(p.email,120),st:sStr(p.st,12),lv:sNum(p.lv,J_MAX),at};});
    const ch=JSON.stringify(Object.keys(n).filter(k=>presOn(k,n)).map(k=>k+n[k].st))!==JSON.stringify(Object.keys(PRES).filter(k=>presOn(k)).map(k=>k+PRES[k].st));PRES=n;
    if(ch&&S.view==='game'&&!S.gv)render();if(ch&&ROLE==='team'&&S.view==='home')teamRender();}catch(e){}}
function presOn(id,M){const p=(M||PRES)[id];if(!p||Date.now()-p.at>PRES_ONLINE||p.st==='away')return '';return p.st==='playing'?'playing':'online';}
function presListHtml(){if(!presMe())return '';const on=Object.keys(PRES).filter(k=>presOn(k));setTimeout(()=>presLoad(),50);const all=on.map(k=>PRES[k].name);
  if(!on.length)return `<div class="presbar small muted">⚪ Nobody else is online right now</div>`;
  return `<div class="presbar small">${on.map(k=>{const p=PRES[k],pl=presOn(k)==='playing';return `<span class="preschip"><span class="pdot ${pl?'pl':''}"></span>${esc(shortName(p.name,all))}${pl?' · 🎮 playing':p.st==='games'?' · 🎮 games':' · online'}${p.lv?' · Lv '+p.lv:''}</span>`;}).join('')}</div>`;}
setInterval(()=>presBeat(),20000);document.addEventListener('visibilitychange',()=>presBeat(true));
setInterval(()=>{if(document.visibilityState==='visible'&&(S.view==='game'||(ROLE==='team'&&S.view==='home')))presLoad();},30000);

/* ---------- feedback chat (officer ↔ HSE Coordinator) ---------- */
let CH={threads:null,at:0,open:null,thread:null,tat:0};
const chPath=em=>`chat/${em}`;
function chSeen(){return ACC.chatSeen=ACC.chatSeen||{};}
function chMsgs(doc){const m=(doc&&doc.m)||{};return Object.keys(m).map(id=>{const x=m[id]||{};return {id,f:x.f==='o'?'o':'m',n:sStr(x.n,60),t:sStr(x.t,600),at:sNum(x.at,9e15)};}).filter(x=>x.t).sort((a,b)=>a.at-b.at);}
function chUnread(doc,em){if(!doc)return 0;const seen=chSeen()[em]||0;const mine=ROLE==='owner'?'o':'m';return chMsgs(doc).filter(x=>x.f!==mine&&x.at>seen).length;}
async function chLoadThreads(force){if(!presMe())return;if(!force&&CH.threads&&Date.now()-CH.at<25000)return;CH.at=Date.now();
  try{if(ROLE==='owner'){const L=await fb().list('chat');CH.threads={};L.forEach(d=>CH.threads[d.id]=d);}else{const d=await fb().get(chPath(FBU.email));CH.threads={[FBU.email]:d||null};}}catch(e){console.warn('chat',e);}}
function chUnreadTotal(){const p=CH.threads?Object.keys(CH.threads).reduce((a,em)=>a+chUnread(CH.threads[em],em),0):0;return p+tcUnread();}
async function chSend(){const ta=$('#chIn');if(!ta)return;const t=ta.value.trim().slice(0,600);if(!t)return;const em=ROLE==='owner'?CH.open:FBU.email;if(!em)return;
  const id=Date.now().toString(36)+Math.random().toString(36).slice(2,6);const at=Date.now();const me=ROLE==='owner'?'o':'m';
  const rec={m:{[id]:{f:me,n:sStr(myName(),60),t,at}},lastAt:at,lastFrom:me==='o'?'owner':'member'};if(me==='m'){rec.name=sStr(ACC.name||myName(),60);rec.email=FBU.email;}
  ta.disabled=true;try{await fb().set(chPath(em),rec);const th=CH.threads&&CH.threads[em]||{m:{}};th.m=th.m||{};th.m[id]=rec.m[id];th.lastAt=at;th.lastFrom=rec.lastFrom;(CH.threads=CH.threads||{})[em]=th;chSeen()[em]=at;await saveAcc();ta.value='';renderChat();}
  catch(e){toast('Could not send: '+fbErr(e),5000);ta.disabled=false;}}
function chBubbles(doc,em){const ms=chMsgs(doc);const mine=ROLE==='owner'?'o':'m';if(!ms.length)return `<div class="small muted" style="text-align:center;padding:20px 6px">${ROLE==='owner'?'No messages yet. Write the first message below.':'Share your feedback, ideas or questions with your HSE Coordinator. Only you and the coordinator can see this chat.'}</div>`;
  let last='';return ms.map(x=>{const d=new Date(x.at),day=d.toDateString();const sep=day!==last?`<div class="chday">${fmtDate(d.toISOString().slice(0,10))}</div>`:'';last=day;
    return sep+`<div class="chb ${x.f===mine?'me':'them'}"><div class="cht">${esc(x.t).replace(/\n/g,'<br>')}</div><div class="chm">${x.f===mine?'You':esc(x.f==='o'?'HSE Coordinator':(x.n||'Officer'))} · ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}</div></div>`;}).join('');}
function chTeamName(em){const m=(TEAM_LIST||[]).find(x=>x.id===em);return m&&m.name||((CH.threads||{})[em]||{}).name||em;}
function renderPrivate(){
  const em=ROLE==='owner'?CH.open:FBU.email;
  if(ROLE==='owner'&&!em){const T=CH.threads||{};const mem=(TEAM_LIST||[]).map(m=>m.id);const ids=[...new Set([...Object.keys(T),...mem])].filter(e=>e!==OWNER_EMAIL);
    ids.sort((a,b)=>((T[b]||{}).lastAt||0)-((T[a]||{}).lastAt||0));
    main.innerHTML=`${chTabs()}<div class="small muted" style="margin:0 0 10px">Private chats with each team member. Only you and that person can see them.</div>${CH.threads===null?'<div class="small muted">Loading…</div>':''}
    <div class="chlist">${ids.map(e=>{const d=T[e];const ms=chMsgs(d);const lm=ms[ms.length-1];const un=chUnread(d,e);const on=Object.keys(PRES).find(k=>PRES[k].email===e&&presOn(k));
      return `<button class="chrow" data-act="chOpen" data-e="${esc(e)}"><span class="bav" style="background:${avCol(e)}">${esc(initials(chTeamName(e)))}</span><span class="chrt"><b>${esc(chTeamName(e))}</b>${on?' <span class="pdot pl"></span>':''}<span class="small muted">${lm?esc((lm.f==='o'?'You: ':'')+lm.t.slice(0,60)):'No messages yet'}</span></span>${un?`<span class="apbadge" style="position:static">${un}</span>`:lm?`<span class="small muted">${fmtTs(lm.at).slice(0,5)}</span>`:''}</button>`;}).join('')||'<div class="small muted">Invite team members first (Settings › Team sharing).</div>'}</div>`;
    setTimeout(()=>chLoadThreads().then(()=>{if(S.view==='chat'&&!CH.open)renderChat();}),60);return;}
  const d=(CH.threads||{})[em];const who=ROLE==='owner'?chTeamName(em):'HSE Coordinator';
  main.innerHTML=`${ROLE==='owner'?`<div class="crumb"><button class="btn sm" data-act="chBack">‹ All chats</button><b>🔒 ${esc(who)}</b></div>`:chTabs()+'<div class="small muted" style="margin:0 0 8px">🔒 Private: only you and the HSE Coordinator see this.</div>'}
  <div id="chBox" class="chbox">${chBubbles(d,em)}</div>
  ${emoBar()}<div class="chform"><textarea id="chIn" rows="2" maxlength="600" placeholder="${ROLE==='owner'?'Write a reply…':'Write your feedback…'}"></textarea><button class="btn primary" data-act="chSend">Send</button></div>`;
  const b=$('#chBox');if(b)b.scrollTop=b.scrollHeight;const ms=chMsgs(d);if(ms.length){chSeen()[em]=Math.max(chSeen()[em]||0,ms[ms.length-1].at);saveAcc();}
  if(Date.now()-CH.tat>15000){CH.tat=Date.now();setTimeout(async()=>{try{const nd=await fb().get(chPath(em));if(nd&&JSON.stringify(chMsgs(nd))!==JSON.stringify(chMsgs(d))){(CH.threads=CH.threads||{})[em]=nd;if(S.view==='chat'&&S.chTab==='private'&&(ROLE!=='owner'||CH.open===em)&&!($('#chIn')||{}).value)renderChat();}}catch(e){}},80);}}
async function socialAct(act,a){switch(act){case 'chTab':S.chTab=a.dataset.t;CH.open=null;if(S.chTab==='team')TC.at=0;else await chLoadThreads(true);renderChat();return true;case 'tcSend':tcSend();return true;case 'tcReact':tcReact(a.dataset.d,a.dataset.id,a.dataset.e);return true;case 'tcPick':{const el=document.getElementById('pk_'+a.dataset.id);if(el)el.classList.toggle('hide');return true;}case 'tcDel':if(confirm('Delete this message for everyone?'))tcDel(a.dataset.d,a.dataset.id);return true;case 'chEmo':{const t=$('#chIn')||$('#tcIn');if(t){const p=t.selectionStart??t.value.length;t.value=t.value.slice(0,p)+a.dataset.e+t.value.slice(p);t.focus();t.selectionStart=t.selectionEnd=p+a.dataset.e.length;}return true;}case 'chOpen':CH.open=a.dataset.e;CH.tat=0;renderChat();return true;case 'chBack':CH.open=null;await chLoadThreads(true);renderChat();return true;case 'chSend':chSend();return true;
  case 'chGo':CH.open=null;go('chat');return true;}return false;}
/* refresh unread badge / open chat */
setInterval(async()=>{if(document.visibilityState!=='visible'||!presMe())return;const before=chUnreadTotal();await chLoadThreads(S.view==='chat');const after=chUnreadTotal();
  if(S.view==='chat'&&S.chTab==='private'){const em=ROLE==='owner'?CH.open:FBU.email;if(!($('#chIn')||{}).value&&(ROLE!=='owner'||!em||CH.open)){CH.tat=0;renderChat();}}
  else if(after!==before&&((ROLE==='owner'&&S.view==='dash')||(ROLE==='team'&&S.view==='home')))render();
  if(after>before)toast('💬 New feedback message',3000);},45000);
setTimeout(()=>{presBeat(true);chLoadThreads(true).then(()=>{if(chUnreadTotal()&&((ROLE==='owner'&&S.view==='dash')||(ROLE==='team'&&S.view==='home')))render();});},4000);

/* ---------- v3.2: team chat (everyone sees) with emoji reactions ---------- */
const TC_EMO=['👍','❤️','👏','✅','🙏','😂'];const EMO_BAR=['👍','🙏','✅','👏','🦺','⛑️','⚠️','🔥','💡','😊','😂','❤️'];
let TC={days:{},at:0};
const tcDay=t=>{const d=new Date(t);return d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0');};
function emoBar(){return `<div class="emobar">${EMO_BAR.map(e=>`<button class="emob" data-act="chEmo" data-e="${e}">${e}</button>`).join('')}</div>`;}
function chTabs(){const t=S.chTab||'team';const pu=CH.threads?Object.keys(CH.threads).reduce((a,em)=>a+chUnread(CH.threads[em],em),0):0;const tu=tcUnread();
  return `<h1>💬 Chat</h1><div class="seg" style="margin-bottom:10px"><button class="${t==='team'?'on':''}" data-act="chTab" data-t="team">👥 Team chat${tu?` <span class="apbadge" style="position:static">${tu}</span>`:''}</button><button class="${t==='private'?'on':''}" data-act="chTab" data-t="private">🔒 ${ROLE==='owner'?'Private chats':'Private to HSE Coordinator'}${pu?` <span class="apbadge" style="position:static">${pu}</span>`:''}</button></div>`;}
function renderChat(){if(!presMe()){main.innerHTML=`<h1>💬 Chat</h1><div class="card empty">Connect to the internet and sign in to use Chat.</div>`;return;}
  if((S.chTab||'team')==='private')return renderPrivate();return renderTeamChat();}
function tcMsgs(){const out=[];for(const day of Object.keys(TC.days)){const m=(TC.days[day]||{}).m||{};for(const id of Object.keys(m)){const x=m[id]||{};if(!x.t&&!x.del)continue;
  const r={};if(x.r&&typeof x.r==='object')for(const e of TC_EMO){const o=x.r[e];if(o&&typeof o==='object'){const us=Object.keys(o).filter(k=>o[k]===true);if(us.length)r[e]=us;}}
  out.push({day,id,u:sStr(x.u,60),e:sStr(x.e,120),n:sStr(x.n,60),f:x.f==='o'?'o':'m',t:sStr(x.t,600),at:sNum(x.at,9e15),del:!!x.del,r});}}return out.sort((a,b)=>a.at-b.at);}
function tcUnread(){if(!presMe())return 0;const seen=chSeen()['__team']||0;return tcMsgs().filter(x=>!x.del&&x.at>seen&&x.u!==FBU.uid).length;}
async function tcLoad(days){if(!presMe())return;const n=days||7;const now=Date.now();const ids=[...Array(n)].map((_,i)=>tcDay(now-i*864e5));
  await Promise.all(ids.map(async id=>{if(id!==tcDay(now)&&TC.days[id]!==undefined)return;try{TC.days[id]=await fb().get(`teamchat/${id}`)||null;}catch(e){}}));TC.at=Date.now();}
function tcName(x){if(x.f==='o')return 'HSE Coordinator';const m=(TEAM_LIST||[]).find(y=>y.id===x.e);return (m&&m.name)||x.n||'Team member';}
function renderTeamChat(){const ms=tcMsgs();const me=FBU.uid;let last='';const names=ms.map(tcName);
  const body=ms.length?ms.map(x=>{const d=new Date(x.at),day=d.toDateString();const sep=day!==last?`<div class="chday">${fmtDate(d.toISOString().slice(0,10))}</div>`:'';last=day;const mine=x.u===me;
    if(x.del)return sep+`<div class="chb ${mine?'me':'them'} deleted"><div class="cht"><i>🗑 Message deleted</i></div></div>`;
    const rx=Object.keys(x.r).map(e=>`<button class="rxc ${x.r[e].includes(me)?'on':''}" data-act="tcReact" data-d="${x.day}" data-id="${esc(x.id)}" data-e="${e}">${e} ${x.r[e].length}</button>`).join('');
    return sep+`<div class="chb ${mine?'me':'them'}">${mine?'':`<div class="chn" style="color:${avCol(x.u||x.e)}">${x.f==='o'?'⭐ HSE Coordinator':esc(shortName(tcName(x),names))}</div>`}<div class="cht">${esc(x.t).replace(/\n/g,'<br>')}</div>
      <div class="chm">${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')} <button class="rxadd" data-act="tcPick" data-id="${esc(x.id)}" title="React">☺+</button>${mine||ROLE==='owner'?`<button class="rxadd" data-act="tcDel" data-d="${x.day}" data-id="${esc(x.id)}" title="Delete">🗑</button>`:''}</div>
      ${rx?`<div class="rxrow">${rx}</div>`:''}<div id="pk_${esc(x.id)}" class="rxpick hide">${TC_EMO.map(e=>`<button data-act="tcReact" data-d="${x.day}" data-id="${esc(x.id)}" data-e="${e}">${e}</button>`).join('')}</div></div>`;}).join('')
    :`<div class="small muted" style="text-align:center;padding:20px 6px">👥 Team chat: everyone in the HSE team can read and reply here. Share safety tips and feedback, and react with 👍 to agree.</div>`;
  main.innerHTML=`${chTabs()}<div class="small muted" style="margin:0 0 8px">👥 Everyone in the team sees these messages. Last 7 days shown.</div><div id="chBox" class="chbox">${body}</div>${emoBar()}<div class="chform"><textarea id="tcIn" rows="2" maxlength="600" placeholder="Message the team…"></textarea><button class="btn primary" data-act="tcSend">Send</button></div>`;
  const b=$('#chBox');if(b)b.scrollTop=b.scrollHeight;if(ms.length){chSeen()['__team']=Math.max(chSeen()['__team']||0,ms[ms.length-1].at);saveAcc();}
  if(Date.now()-TC.at>12000){TC.at=Date.now();setTimeout(async()=>{const before=JSON.stringify(tcMsgs());await tcLoad();if(JSON.stringify(tcMsgs())!==before&&S.view==='chat'&&(S.chTab||'team')==='team'&&!($('#tcIn')||{}).value)renderTeamChat();},60);}}
async function tcSend(){const ta=$('#tcIn');if(!ta)return;const t=ta.value.trim().slice(0,600);if(!t)return;const at=Date.now(),day=tcDay(at),id=at.toString(36)+Math.random().toString(36).slice(2,6);
  const msg={u:FBU.uid,e:FBU.email,n:sStr(myName(),60),f:ROLE==='owner'?'o':'m',t,at};ta.disabled=true;
  try{await fb().set(`teamchat/${day}`,{m:{[id]:msg},lastAt:at});const d=TC.days[day]||{m:{}};d.m=d.m||{};d.m[id]=msg;d.lastAt=at;TC.days[day]=d;chSeen()['__team']=at;await saveAcc();ta.value='';renderTeamChat();}
  catch(e){toast('Could not send: '+fbErr(e),5000);ta.disabled=false;}}
async function tcReact(day,id,e){if(!TC_EMO.includes(e))return;const d=TC.days[day];const x=d&&d.m&&d.m[id];if(!x)return;const cur=!!(x.r&&x.r[e]&&x.r[e][FBU.uid]===true);
  try{await fb().set(`teamchat/${day}`,{m:{[id]:{r:{[e]:{[FBU.uid]:!cur}}}}});x.r=x.r||{};x.r[e]=x.r[e]||{};x.r[e][FBU.uid]=!cur;renderTeamChat();}catch(err){toast('Could not react: '+fbErr(err),4000);}}
async function tcDel(day,id){try{await fb().set(`teamchat/${day}`,{m:{[id]:{del:true,t:''}}});const x=TC.days[day]&&TC.days[day].m[id];if(x){x.del=true;x.t='';}renderTeamChat();}catch(e){toast('Could not delete: '+fbErr(e),4000);}}
setInterval(async()=>{if(document.visibilityState!=='visible'||!presMe())return;const before=tcUnread();await tcLoad(1);const after=tcUnread();
  if(S.view==='chat'&&(S.chTab||'team')==='team'){if(!($('#tcIn')||{}).value)renderTeamChat();}else if(after>before){toast('👥 New team chat message',3000);if((ROLE==='owner'&&S.view==='dash')||(ROLE==='team'&&S.view==='home'))render();}},40000);
setTimeout(()=>{tcLoad(7).then(()=>{if(tcUnread()&&((ROLE==='owner'&&S.view==='dash')||(ROLE==='team'&&S.view==='home')))render();});},5000);
