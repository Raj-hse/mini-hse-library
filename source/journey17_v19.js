/* ===== v1.7: Safety Saga – 100-level journey, 10 worlds, lives, team on the map ===== */
const WORLDS=[
 ['Site Induction','🦺','#e3f5e8','#2e7d32',['🦺','🪪','📋','🚶']],
 ['PPE Park','⛑️','#e2f3f7','#00838f',['⛑️','🥽','🧤','👢']],
 ['Permit Plaza','📋','#e7eefb','#1565c0',['📋','🖊️','🔐','🏷️']],
 ['Hot Work Hills','🔥','#fdebe0','#e65100',['🔥','🧯','⚡','🛠️']],
 ['Heights Tower','🪜','#efe8fb','#6a1b9a',['🪜','🧗','🏗️','🪢']],
 ['Confined Space Caves','🕳️','#eceff2','#455a64',['🕳️','🌬️','📟','🔦']],
 ['Lifting Yard','🏗️','#fff4d6','#b26a00',['🏗️','⛓️','📦','🚧']],
 ['Road & Vehicle Safety','🚚','#e6f1ff','#0d47a1',['🚚','🚦','🛑','🦺']],
 ['Emergency Base','🚨','#fde6e9','#c62828',['🚨','🚑','🧯','📢']],
 ['Refinery Masters','🛢️','#fff0bd','#8d6e00',['🛢️','🏆','⭐','👑']],
 ['Excavation Valley','⛏️','#f3ebe2','#795548',['⛏️','🚧','🪨','🦺']],
 ['Electrical Zone','⚡','#fffbd6','#9e7c00',['⚡','🔌','🔒','🧤']],
 ['Chemical Lab','🧪','#e8f7f1','#00796b',['🧪','☣️','🥽','📄']],
 ['Fire Station','🧯','#fde4e1','#b71c1c',['🧯','🔥','🚒','🚪']],
 ['Environment Garden','🌿','#e6f6e3','#388e3c',['🌿','💧','♻️','🌍']],
 ['Heat Stress Oasis','☀️','#fff1dc','#ef6c00',['☀️','💧','🧢','🌡️']],
 ['Manual Handling Market','📦','#efeae4','#6d4c41',['📦','🏋️','🛒','🦵']],
 ['Housekeeping Hub','🧹','#e9eef5','#37474f',['🧹','🗑️','♻️','✨']],
 ['Audit & Inspection Office','🔍','#ebeefb','#283593',['🔍','📋','✅','🗂️']],
 ['HSE Legends Hall','🏆','#fff3c4','#a67c00',['🏆','👑','⭐','🎖️']]];
const J_TYPES={quiz:['❓','Quiz'],tf:['⚡','True or False'],match:['🔗','Match pairs'],un:['🔤','Unscramble'],mem:['🃏','Memory'],gw:['🔠','Guess the word'],boss:['👑','Boss level']};
const J_PATTERN=['quiz','tf','match','quiz','un','mem','quiz','gw','tf','boss'];
const J_MAX=200,J_LIVES=5,J_REFILL=15*60e3;
function J(){if(!G.st)return {lv:1,stars:{},lives:J_LIVES,lifeAt:0};if(!G.st.j)G.st.j={lv:1,stars:{},lives:J_LIVES,lifeAt:0};return G.st.j;}
function jCfg(l){const w=Math.ceil(l/10),type=J_PATTERN[(l-1)%10];const c={l,w,type,world:WORLDS[w-1]};
  if(type==='quiz'){c.n=Math.min(10,5+Math.ceil(w/2));c.time=w>=3?Math.max(14,Math.round(32-w*1.5)):0;c.diff=Math.min(10,w);c.goal=`Answer ${c.n} questions${c.time?` · ${c.time}s each`:''}`;}
  else if(type==='boss'){c.n=w>10?12:10;c.diff=Math.min(10,w+1);c.time=Math.max(12,28-w);c.goal=`Beat the boss: ${c.n} hard questions · ${c.time}s each`;}
  else if(type==='tf'){c.goal_n=Math.min(22,6+w);c.goal=`Get ${c.goal_n} right in 60 seconds`;}
  else if(type==='match'){c.n=Math.min(8,4+Math.floor(w/3));c.goal=`Match ${c.n} pairs with few mistakes`;}
  else if(type==='mem'){c.n=Math.min(8,4+Math.floor(w/3));c.goal=`Find ${c.n} pairs in as few moves as possible`;}
  else if(type==='un'){c.n=Math.min(8,4+Math.floor(w/2));c.goal=`Unscramble ${c.n} HSE words`;}
  else if(type==='gw'){c.n=Math.min(6,3+Math.floor(w/3));c.goal=`Guess ${c.n} HSE words letter by letter`;}
  return c;}
function jLives(){const j=J();if(j.lives<J_LIVES&&j.lifeAt){const n=Math.floor((Date.now()-j.lifeAt)/J_REFILL);if(n>0){j.lives=Math.min(J_LIVES,j.lives+n);j.lifeAt=j.lives>=J_LIVES?0:j.lifeAt+n*J_REFILL;}}return j.lives;}
function jNextLife(){const j=J();if(j.lives>=J_LIVES||!j.lifeAt)return '';const ms=J_REFILL-((Date.now()-j.lifeAt)%J_REFILL);const m=Math.floor(ms/60000),s=Math.floor(ms%60000/1000);return `${m}:${String(s).padStart(2,'0')}`;}
const jStarsTotal=()=>Object.values(J().stars).reduce((a,b)=>a+(b||0),0);
const jHearts=()=>{const n=jLives();return '❤️'.repeat(n)+'🤍'.repeat(J_LIVES-n);};

/* ---- level popup & start ---- */
async function jOpen(l){if(!G.st)await loadG();const c=jCfg(l),j=J(),st=j.stars[l]||0,t=J_TYPES[c.type];const n=jLives();
  showModal(`<div class="jpop" style="--wc:${c.world[3]};--wb:${c.world[2]}"><button class="x" data-act="close">✕</button>
  <div class="jpw">${c.world[1]} World ${c.w} · ${esc(c.world[0])}</div><div class="jpl">Level ${l}</div>
  <div class="jpt">${t[0]} ${t[1]}</div><div class="jps">${[1,2,3].map(k=>`<span class="${st>=k?'on':''}">★</span>`).join('')}</div>
  <div class="small" style="margin:8px 0">🎯 ${esc(c.goal)}</div>
  <div class="small muted">${jHearts()}${n<J_LIVES?` · next life in ${jNextLife()}`:''}</div>
  ${n>0?`<button class="btn primary jplay" data-act="gJPlay" data-l="${l}">▶ Play</button>`:`<div class="small warn" style="margin-top:10px">No lives left. Practise with flashcards while you wait, or come back in ${jNextLife()}.</div><button class="btn jplay" data-act="gFlash">📇 Flashcards</button>`}
  <div class="small muted" style="margin-top:6px">You lose a life only if you don't pass (no stars).</div></div>`);}
async function jPlay(l){if(!G.st)await loadG();if(jLives()<=0){toast('No lives left. Next life in '+jNextLife(),4000);return;}closeModal();const c=jCfg(l);let src=curSrc();
  if(c.type==='quiz'||c.type==='boss'){let qs=pickForLevel(src,c.diff,c.n);if(qs.length<4){src='mix';qs=pickForLevel('mix',c.diff,c.n);}if(qs.length<4){toast('Not enough questions yet.');return;}
    startQuiz({mode:'journey',jl:l,src,title:`${c.type==='boss'?'👑 Boss · ':''}Level ${l}`,questions:qs,time:c.time});return;}
  if(c.type==='tf'){startTF();S.gv.jl=l;S.gv.goal=c.goal_n;render();return;}
  if(c.type==='un'){startUn();S.gv.words=S.gv.words.slice(0,c.n);S.gv.jl=l;render();return;}
  if(c.type==='gw'){startGW();S.gv.words=S.gv.words.slice(0,c.n);S.gv.jl=l;render();return;}
  const sets=pairSets();const keys=Object.keys(sets);const set=keys[(l*7)%keys.length];const ps=shuffle(sets[set]).slice(0,c.n);
  if(c.type==='match'){S.gv={type:'match',set,ps,left:shuffle(ps.map((p,i)=>({t:p[0],i}))),right:shuffle(ps.map((p,i)=>({t:p[1],i}))),selL:null,done:[],miss:0,wrong:null,jl:l,render:renderMatch};render();return;}
  S.gv={type:'mem',set,cards:shuffle(ps.flatMap((p,i)=>[{t:p[0],i,side:0},{t:p[1],i,side:1}])),open:[],done:[],moves:0,lock:false,jl:l,render:renderMem};render();}

/* ---- result ---- */
async function journeyEnd(v,pct){const l=v.jl,j=J(),c=jCfg(l);const stars=pct>=90?3:pct>=75?2:pct>=60?1:0;const before=j.stars[l]||0;j.stars[l]=Math.max(before,stars);let unlocked=false;
  if(stars&&l===j.lv&&l<J_MAX){j.lv=l+1;unlocked=true;}if(!stars){jLives();if(j.lives>=J_LIVES)j.lifeAt=Date.now();j.lives=Math.max(0,j.lives-1);}
  await checkBadges();const nextW=unlocked&&(l%10===0)?WORLDS[l/10]:null;
  main.innerHTML=gHead(`${c.world[1]} Level ${l}`)+`<div class="panel result jres" style="--wc:${c.world[3]}">
   <div class="jstars">${[1,2,3].map(k=>`<span class="${stars>=k?'on':''}" style="animation-delay:${k*0.25}s">★</span>`).join('')}</div>
   <div class="score">${stars?(stars===3?'Perfect!':stars===2?'Great job!':'Level passed!'):'Not passed'}</div><div class="small muted">${pct}% · ${J_TYPES[c.type][1]}</div>
   ${nextW?`<div class="jnew">🎉 New world unlocked: ${nextW[1]} <b>${esc(nextW[0])}</b></div>`:''}${l===J_MAX&&stars?'<div class="jnew">🏆 You completed Safety Saga!</div>':''}
   ${!stars?`<div class="small" style="margin-top:6px">You lost a life: ${jHearts()}</div>`:''}</div>
   <div class="btnrow" style="justify-content:center">${stars&&l<J_MAX?`<button class="btn primary" data-act="gJOpen" data-l="${l+1}">Next level ›</button>`:''}<button class="btn ${stars?'':'primary'}" data-act="gJOpen" data-l="${l}">${stars?'Replay':'Try again'}</button><button class="btn" data-act="gBack">🗺️ Map</button></div>
   ${v.answers&&v.answers.some(a=>!a.ok)?`<h3>Review your mistakes</h3><div class="list">${v.answers.filter(a=>!a.ok).map(a=>`<div class="card"><div class="small">${esc(a.q.q).replace(/\n/g,'<br>')}</div><div class="small bad">Your answer: ${esc(a.picked)}</div><div class="small okc">Correct: ${esc(a.q.a)}</div><div class="small muted">${esc(a.q.ex)}${a.q.ref?' · 📄 '+esc(a.q.ref):''}</div></div>`).join('')}</div>`:''}`;
  S.gv.render=()=>{};S.gv.ended=true;}

/* ---- the map ---- */
function journeyHeader(){const j=J();return `<div class="jhead"><div><b>❤️ ${jLives()}/${J_LIVES}</b><span class="small muted">${jLives()<J_LIVES?'next in '+jNextLife():'full'}</span></div><div><b>⭐ ${jStarsTotal()}</b><span class="small muted">of ${J_MAX*3}</span></div><div><b>🏁 ${Math.min(j.lv,J_MAX)}</b><span class="small muted">of ${J_MAX} levels</span></div></div>`;}
let J_ALL=false;
function journeyMapHtml(){const j=J(),W=340,GAP=88,BAN=96,BLOCK=10*GAP+BAN,NW=WORLDS.length;const cw=Math.min(NW,Math.ceil(Math.min(j.lv,J_MAX)/10));
  const wFrom=J_ALL?1:Math.max(1,cw-1),wTo=J_ALL?NW:Math.min(NW,cw+1),NB=wTo-wFrom+1,H=BLOCK*NB+40;const pts=[];
  for(let l=(wFrom-1)*10+1;l<=wTo*10;l++){const w=Math.ceil(l/10)-wFrom,i=(l-1)%10;pts.push({l,x:Math.round(W/2+100*Math.sin(l*0.85)),y:H-30-w*BLOCK-BAN-40-i*GAP});}
  let d=`M${pts[0].x},${pts[0].y}`;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],my=(a.y+b.y)/2;d+=` C${a.x},${my} ${b.x},${my} ${b.x},${b.y}`;}
  const crowd={};const ahead=[],behind=[];for(const p of boardList()){const l=Math.min(J_MAX,Math.max(1,p.jl||1));if(l>wTo*10)ahead.push(p);else if(l<(wFrom-1)*10+1)behind.push(p);else (crowd[l]=crowd[l]||[]).push(p);}
  let bg='',ban='',deco='';
  for(let w=wFrom-1;w<wTo;w++){const wk=w-(wFrom-1),wd=WORLDS[w],yB=H-30-wk*BLOCK,yT=yB-BLOCK,reached=j.lv>w*10;const ws=[...Array(10)].reduce((a,_,k)=>a+(j.stars[w*10+k+1]||0),0);
    bg+=`<rect x="0" y="${yT}" width="${W}" height="${BLOCK+(w===0?30:0)}" fill="${wd[2]}"/>`;
    const by=yB-BAN+14;ban+=`<g class="jban ${reached?'':'dim'}"><rect x="40" y="${by}" width="${W-80}" height="56" rx="16" fill="${wd[3]}"/><text x="${W/2}" y="${by+24}" class="jbt">${wd[1]} World ${w+1}${reached?'':' 🔒'}</text><text x="${W/2}" y="${by+44}" class="jbn">${esc(wd[0])} · ⭐ ${ws}/30</text></g>`;
    for(let k=0;k<10;k++){const p=pts[wk*10+k];const side=p.x<W/2?1:-1;deco+=`<text x="${side>0?W-24:24}" y="${p.y+((k%2)?-18:22)}" class="jdeco">${wd[4][k%4]}</text>`;}}
  const nodes=pts.map(p=>{const l=p.l,c=jCfg(l),unl=l<=j.lv,cur=l===j.lv,st=j.stars[l]||0,boss=c.type==='boss',r=boss?29:22,wc=c.world[3];const right=p.x<W/2;
    const ppl=(crowd[l]||[]).sort((a,b)=>(b.me?1:0)-(a.me?1:0));const show=ppl.slice(0,3),more=ppl.length-show.length;const ax=right?p.x+r+18:p.x-r-18,dir=right?1:-1;
    const av=show.map((q,k)=>{const cx=ax+dir*k*21,cy=p.y;return `<g><circle cx="${cx}" cy="${cy}" r="13" fill="${avCol(q.id)}" stroke="${q.me?'#111':'#fff'}" stroke-width="${q.me?3:2}"/><text x="${cx}" y="${cy+4}" class="mai">${esc(initials(q.name))}</text><title>${esc(q.name)}${q.me?' (you)':''} · Level ${l}</title></g>`;}).join('')+(more>0?`<text x="${ax+dir*show.length*21}" y="${p.y+4}" class="mmore" text-anchor="${right?'start':'end'}">+${more}</text>`:'');
    return `${cur?`<circle cx="${p.x}" cy="${p.y}" r="${r+9}" class="mpulse" style="fill:${wc}"/>`:''}<g class="jn ${unl?'':'lock'} ${cur?'cur':''}" ${unl?`data-act="gJOpen" data-l="${l}"`:''}>
      <circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${unl?(st?wc:'#fff'):'#c3cad4'}" stroke="${unl?wc:'#fff'}" stroke-width="${boss?6:4}" class="jc"/>
      <text x="${p.x}" y="${p.y+(boss?7:6)}" class="jnum" style="fill:${unl&&!st?wc:'#fff'};font-size:${boss?20:16}px">${unl?(boss?'👑':l):'🔒'}</text>
      ${unl&&!boss?`<circle cx="${p.x+r-3}" cy="${p.y-r+3}" r="10" fill="#fff" stroke="${wc}" stroke-width="1.5"/><text x="${p.x+r-3}" y="${p.y-r+7}" class="jti">${J_TYPES[c.type][0]}</text>`:''}
      ${unl?`<text x="${p.x}" y="${p.y+r+15}" class="mst"><tspan class="${st>0?'on':''}">★</tspan><tspan class="${st>1?'on':''}">★</tspan><tspan class="${st>2?'on':''}">★</tspan></text>`:''}${boss&&unl?`<text x="${p.x}" y="${p.y+r+29}" class="jbl">Level ${l}</text>`:''}</g>${av}`;}).join('');
  const pl=a=>a.slice(0,4).map(x=>esc(x.name.split(' ')[0])+' ('+(x.jl||1)+')').join(', ')+(a.length>4?` +${a.length-4}`:'');
  return `${!J_ALL&&wTo<NW?`<div class="jcap">🔒 ${NW-wTo} more world${NW-wTo===1?'':'s'} ahead (up to Level ${J_MAX})${ahead.length?` · 👥 ahead: ${pl(ahead)}`:''}</div>`:''}<div class="jmap" id="jmap"><svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;max-width:440px;margin:0 auto">${bg}<path d="${d}" class="mroad"/><path d="${d}" class="mdash"/>${deco}${ban}${nodes}</svg></div>${behind.length&&!J_ALL?`<div class="jcap">👥 behind: ${pl(behind)}</div>`:''}<div style="text-align:center;margin-top:6px"><button class="btn sm" data-act="gJAll">${J_ALL?'Show my area only':'🗺️ Show all '+NW+' worlds'}</button></div>`;}
function scrollJourney(){const m=$('#jmap');if(!m)return;const c=m.querySelector('.jn.cur')||[...m.querySelectorAll('.jn:not(.lock)')].pop();if(!c)return;const r=c.getBoundingClientRect(),mr=m.getBoundingClientRect();m.style.scrollBehavior='auto';m.scrollTop+=r.top-mr.top-m.clientHeight/2+30;m.style.scrollBehavior='';}
setInterval(()=>{const h=document.querySelector('.jhead');if(h&&S.view==='game'&&!S.gv)h.outerHTML=journeyHeader();},1000);
