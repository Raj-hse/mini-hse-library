const J_BOSS_PASS=85;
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
const J_TYPES={quiz:['❓','Quiz'],tf:['⚡','True or False'],match:['🔗','Match pairs'],un:['🔤','Unscramble'],mem:['🃏','Memory'],gw:['🔠','Guess the word'],spot:['⚠️','Spot the hazard'],boss:['👑','Boss level']};
const J_PATTERN=['quiz','tf','match','quiz','un','mem','quiz','gw','spot','boss'];
const J_MAX=100000,J_LIVES=5,J_REFILL=15*60e3,J_NW=10000;
function jWorld(w){const b=WORLDS[(w-1)%WORLDS.length];const se=Math.floor((w-1)/WORLDS.length);return se?[b[0]+(['',' II',' III'][se]||' '+(se+1)),b[1],b[2],b[3],b[4],se+1]:[b[0],b[1],b[2],b[3],b[4],1];}
function J(){if(!G.st)return {lv:1,stars:{},lives:J_LIVES,lifeAt:0};if(!G.st.j)G.st.j={lv:1,stars:{},lives:J_LIVES,lifeAt:0};return G.st.j;}
function jCfg(l){const w=Math.ceil(l/10),type=J_PATTERN[(l-1)%10];const c={l,w,type,world:jWorld(w)};
  if(type==='quiz'){c.n=Math.min(12,5+Math.ceil(w/2));c.time=w>=3?Math.max(10,Math.round(32-w*1.2)):0;c.diff=Math.min(10,w);c.goal=`Answer ${c.n} questions${c.time?` · ${c.time}s each`:''}`;}
  else if(type==='boss'){c.n=w>30?15:w>10?12:10;c.diff=Math.min(10,w+1);c.time=Math.max(10,Math.round(28-w*0.5));c.goal=`Beat the boss: ${c.n} hard questions · ${c.time}s each · ${J_BOSS_PASS}% opens the next world`;}
  else if(type==='tf'){c.time=w<=3?90:w<=10?75:60;c.goal_n=Math.min(20,4+w);c.maxLen=w<=5?120:140;c.goal=`Get ${c.goal_n} right in ${c.time} seconds`;}
  else if(type==='spot'){c.goal='Spot the hazards in the picture';}
  else if(type==='match'){c.n=Math.min(8,4+Math.floor(w/3));c.goal=`Match ${c.n} pairs with few mistakes`;}
  else if(type==='mem'){c.n=Math.min(8,4+Math.floor(w/3));c.goal=`Find ${c.n} pairs in as few moves as possible`;}
  else if(type==='un'){c.n=Math.min(10,4+Math.floor(w/2));c.goal=`Unscramble ${c.n} HSE words`;}
  else if(type==='gw'){c.n=Math.min(8,3+Math.floor(w/3));c.goal=`Guess ${c.n} HSE words letter by letter`;}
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
  if(c.type==='quiz'||c.type==='boss'){let qs=pickForLevel(src,c.diff,c.n);if(qs.length<4){toast(`Not enough questions in the ${SRC_LBL[src]||src} track yet. Add documents, or play another track.`,5000);return;}
    startQuiz({mode:'journey',jl:l,src,title:`${c.type==='boss'?'👑 Boss · ':''}Level ${l}`,questions:qs,time:c.time});return;}
  if(c.type==='tf'){startTF({time:c.time,maxLen:c.maxLen});S.gv.jl=l;S.gv.goal=c.goal_n;render();return;}
  if(c.type==='spot'){startSpot({jl:l});return;}
  if(c.type==='un'){startUn();S.gv.words=S.gv.words.slice(0,c.n);S.gv.jl=l;render();return;}
  if(c.type==='gw'){startGW();S.gv.words=S.gv.words.slice(0,c.n);S.gv.jl=l;render();return;}
  const sets=pairSets();const keys=Object.keys(sets);const set=keys[(l*7)%keys.length];const ps=shuffle(fresh(sets[set],p=>'P:'+p[0],c.n)).slice(0,c.n);markSeen(ps.map(p=>'P:'+p[0]));
  if(c.type==='match'){S.gv={type:'match',set,ps,left:shuffle(ps.map((p,i)=>({t:p[0],i}))),right:shuffle(ps.map((p,i)=>({t:p[1],i}))),selL:null,done:[],miss:0,wrong:null,jl:l,render:renderMatch};render();return;}
  S.gv={type:'mem',set,cards:shuffle(ps.flatMap((p,i)=>[{t:p[0],i,side:0},{t:p[1],i,side:1}])),open:[],done:[],moves:0,lock:false,jl:l,render:renderMem};render();}

/* ---- result ---- */
async function journeyEnd(v,pct){const l=v.jl,j=J(),c=jCfg(l);const stars=pct>=90?3:pct>=75?2:pct>=60?1:0;const before=j.stars[l]||0;j.stars[l]=Math.max(before,stars);let unlocked=false;
  const isBoss=c.type==='boss',pass=isBoss?pct>=J_BOSS_PASS:stars>0;if(pass&&l===j.lv&&l<J_MAX){j.lv=l+1;unlocked=true;}if(!stars){jLives();if(j.lives>=J_LIVES)j.lifeAt=Date.now();j.lives=Math.max(0,j.lives-1);}
  await checkBadges();const nextW=unlocked&&(l%10===0)?jWorld(l/10+1):null;
  main.innerHTML=gHead(`${c.world[1]} Level ${l}`)+`<div class="panel result jres" style="--wc:${c.world[3]}">
   <div class="jstars">${[1,2,3].map(k=>`<span class="${stars>=k?'on':''}" style="animation-delay:${k*0.25}s">★</span>`).join('')}</div>
   <div class="score">${isBoss&&stars&&!pass?'Almost!':stars?(stars===3?'Perfect!':stars===2?'Great job!':'Level passed!'):'Not passed'}</div>${isBoss&&!pass&&l>=j.lv?`<div class="small" style="margin-top:4px">🔒 Score <b>${J_BOSS_PASS}%</b> or more on the boss to open the next world.</div>`:''}<div class="small muted">${pct}% · ${J_TYPES[c.type][1]}</div>
   ${nextW?`<div class="jnew">🎉 New world unlocked: ${nextW[1]} <b>${esc(nextW[0])}</b></div>`:''}${l===J_MAX&&stars?'<div class="jnew">🏆 You completed Safety Saga!</div>':''}
   ${!stars?`<div class="small" style="margin-top:6px">You lost a life: ${jHearts()}</div>`:''}</div>
   <div class="btnrow" style="justify-content:center">${(pass||l<j.lv)&&l<J_MAX?`<button class="btn primary" data-act="gJOpen" data-l="${l+1}">${isBoss?'Next world ›':'Next level ›'}</button>`:''}<button class="btn ${stars?'':'primary'}" data-act="gJOpen" data-l="${l}">${stars?'Replay':'Try again'}</button><button class="btn" data-act="gBack">🗺️ Map</button></div>
   ${v.answers&&v.answers.some(a=>!a.ok)?`<h3>Review your mistakes</h3><div class="list">${v.answers.filter(a=>!a.ok).map(a=>`<div class="card"><div class="small">${esc(a.q.q).replace(/\n/g,'<br>')}</div><div class="small bad">Your answer: ${esc(a.picked)}</div><div class="small okc">Correct: ${esc(a.q.a)}</div><div class="small muted">${esc(a.q.ex)}${a.q.ref?' · 📄 '+esc(a.q.ref):''}</div></div>`).join('')}</div>`:''}`;
  S.gv.render=()=>{};S.gv.ended=true;if(stars)celebrate({l,stars,nextW,done:l===J_MAX});else sfxFail();}

/* ---- the map ---- */
function journeyHeader(){const j=J();return `<div class="jhead"><div><b>❤️ ${jLives()}/${J_LIVES}</b><span class="small muted">${jLives()<J_LIVES?'next in '+jNextLife():'full'}</span></div><div><b>⭐ ${jStarsTotal()}</b><span class="small muted">stars</span></div><div><b>🏁 ${Math.min(j.lv,J_MAX)}</b><span class="small muted">level · no end ♾️</span></div></div>`;}
let J_ALL=false;
function journeyMapHtml(){const j=J(),W=340,GAP=88,BAN=96,BLOCK=10*GAP+BAN,NW=Math.min(J_NW,Math.max(Math.ceil(Math.min(j.lv,J_MAX)/10),...boardList().map(p=>Math.ceil((p.jl||1)/10)))+1);const cw=Math.min(NW,Math.ceil(Math.min(j.lv,J_MAX)/10));
  const wFrom=J_ALL?1:Math.max(1,cw-1),wTo=J_ALL?NW:Math.min(NW,cw+1),NB=wTo-wFrom+1,H=BLOCK*NB+40;const pts=[];
  for(let l=(wFrom-1)*10+1;l<=wTo*10;l++){const w=Math.ceil(l/10)-wFrom,i=(l-1)%10;pts.push({l,x:Math.round(W/2+100*Math.sin(l*0.85)),y:H-30-w*BLOCK-BAN-40-i*GAP});}
  let d=`M${pts[0].x},${pts[0].y}`;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],my=(a.y+b.y)/2;d+=` C${a.x},${my} ${b.x},${my} ${b.x},${b.y}`;}
  const crowd={};const ahead=[],behind=[];for(const p of boardList()){const l=Math.min(J_MAX,Math.max(1,p.jl||1));if(l>wTo*10)ahead.push(p);else if(l<(wFrom-1)*10+1)behind.push(p);else (crowd[l]=crowd[l]||[]).push(p);}
  let bg='',ban='',deco='';
  for(let w=wFrom-1;w<wTo;w++){const wk=w-(wFrom-1),wd=jWorld(w+1),yB=H-30-wk*BLOCK,yT=yB-BLOCK,reached=j.lv>w*10;const ws=[...Array(10)].reduce((a,_,k)=>a+(j.stars[w*10+k+1]||0),0);
    bg+=`<rect x="0" y="${yT}" width="${W}" height="${BLOCK+(w===0?30:0)}" fill="${wd[2]}"/>`;
    const by=yB-BAN+14;ban+=`<g class="jban ${reached?'':'dim'}"><rect x="40" y="${by}" width="${W-80}" height="56" rx="16" fill="${wd[3]}"/><text x="${W/2}" y="${by+24}" class="jbt">${wd[1]} World ${w+1}${wd[5]>1?' · Season '+wd[5]:''}${reached?'':' 🔒'}</text><text x="${W/2}" y="${by+44}" class="jbn">${esc(wd[0])} · ⭐ ${ws}/30</text></g>`;
    for(let k=0;k<10;k++){const p=pts[wk*10+k];const side=p.x<W/2?1:-1;deco+=`<text x="${side>0?W-24:24}" y="${p.y+((k%2)?-18:22)}" class="jdeco">${wd[4][k%4]}</text>`;}}
  const nodes=pts.map(p=>{const l=p.l,c=jCfg(l),unl=l<=j.lv,cur=l===j.lv,st=j.stars[l]||0,boss=c.type==='boss',r=boss?29:22,wc=c.world[3];const right=p.x<W/2;
    const ppl=(crowd[l]||[]).sort((a,b)=>(b.me?1:0)-(a.me?1:0));const show=ppl.slice(0,2),more=ppl.length-show.length;const ax=right?p.x+r+8:p.x-r-8,dir=right?1:-1;const allN=Object.values(crowd).flat().map(x=>x.name);
    const av=show.map((q,k)=>namePill(ax,p.y-(show.length>1?11:0)+k*22,q,right?'start':'end',allN)).join('')+(more>0?`<text x="${ax}" y="${p.y+(show.length>1?36:24)}" class="mmore" text-anchor="${right?'start':'end'}">+${more} more</text>`:'');
    return `${cur?`<circle cx="${p.x}" cy="${p.y}" r="${r+9}" class="mpulse" style="fill:${wc}"/>`:''}<g class="jn ${unl?'':'lock'} ${cur?'cur':''}" ${unl?`data-act="gJOpen" data-l="${l}"`:''}>
      <circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${unl?(st?wc:'#fff'):'#c3cad4'}" stroke="${unl?wc:'#fff'}" stroke-width="${boss?6:4}" class="jc"/>
      <text x="${p.x}" y="${p.y+(boss?7:6)}" class="jnum" style="fill:${unl&&!st?wc:'#fff'};font-size:${boss?20:16}px">${unl?(boss?'👑':l):'🔒'}</text>
      ${unl&&!boss?`<circle cx="${p.x+r-3}" cy="${p.y-r+3}" r="10" fill="#fff" stroke="${wc}" stroke-width="1.5"/><text x="${p.x+r-3}" y="${p.y-r+7}" class="jti">${J_TYPES[c.type][0]}</text>`:''}
      ${unl?`<text x="${p.x}" y="${p.y+r+15}" class="mst"><tspan class="${st>0?'on':''}">★</tspan><tspan class="${st>1?'on':''}">★</tspan><tspan class="${st>2?'on':''}">★</tspan></text>`:''}${boss&&unl?`<text x="${p.x}" y="${p.y+r+29}" class="jbl">Level ${l}</text>`:''}</g>${av}`;}).join('');
  const pl=a=>a.slice(0,4).map(x=>esc(x.name.split(' ')[0])+' ('+(x.jl||1)+')').join(', ')+(a.length>4?` +${a.length-4}`:'');
  return `${!J_ALL&&wTo<NW?`<div class="jcap">🔒 More worlds ahead · learning never ends ♾️${ahead.length?` · 👥 ahead: ${pl(ahead)}`:''}</div>`:''}<div class="jmap" id="jmap"><svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;max-width:440px;margin:0 auto">${bg}<path d="${d}" class="mroad"/><path d="${d}" class="mdash"/>${deco}${ban}${nodes}</svg></div>${behind.length&&!J_ALL?`<div class="jcap">👥 behind: ${pl(behind)}</div>`:''}<div style="text-align:center;margin-top:6px"><button class="btn sm" data-act="gJAll">${J_ALL?'Show my area only':'🗺️ Show all reached worlds'}</button></div>`;}
function scrollJourney(){const m=$('#jmap');if(!m)return;const c=m.querySelector('.jn.cur')||[...m.querySelectorAll('.jn:not(.lock)')].pop();if(!c)return;const r=c.getBoundingClientRect(),mr=m.getBoundingClientRect();m.style.scrollBehavior='auto';m.scrollTop+=r.top-mr.top-m.clientHeight/2+30;m.style.scrollBehavior='';}
setInterval(()=>{const h=document.querySelector('.jhead');if(h&&S.view==='game'&&!S.gv)h.outerHTML=journeyHeader();},1000);

/* ---- celebrations & sound ---- */
const HSE_QUOTES=['Safe work today, home safe tonight.','Stop. Think. Then act.','Every permit protects a life.','Good habits make safe hands.','If it isn\'t safe, don\'t do it.','A clean site is a safe site.','Your family is waiting for you. Work safe.','PPE on, risk down.','Report it, fix it, prevent it.','Look up, look out, stay alive.','Isolate before you operate.','Gas test first, hot work second.','Safety is everyone\'s job, every day.','Small checks prevent big accidents.','Think ahead, stay ahead.','When in doubt, stop the job.','Zero harm starts with you.','In the heat: hydrate, rest, shade.','Barricade the hazard, protect the team.','A near miss today is a lesson for tomorrow.','Lift with your legs, plan with your head.','Know your muster point.','Tie off and go home.','Toolbox talk: five minutes that save lives.','Safety never takes a day off.','Check twice, work once.','Speak up. Silence can hurt.','Learn it, live it, lead it.','Your knowledge keeps the site safe.','Safe minds build safe sites.','The best tool on site is a safe mind.','No job is so urgent that it can\'t be done safely.'];
let AC=null;function ac(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC;}catch(e){return null;}}
const sndOn=()=>!G.st||G.st.sound!==false,fxOn=()=>!G.st||G.st.fx!==false;
function tone(f,t0,d,type,vol){const a=ac();if(!a)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+t0;o.type=type||'triangle';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol||0.2,t+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+0.05);}
function popSnd(t0){const a=ac();if(!a)return;const n=Math.floor(a.sampleRate*0.08),buf=a.createBuffer(1,n,a.sampleRate),ch=buf.getChannelData(0);for(let i=0;i<n;i++)ch[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);const src=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();src.buffer=buf;f.type='highpass';f.frequency.value=900;g.gain.value=0.5;src.connect(f);f.connect(g);g.connect(a.destination);src.start(a.currentTime+(t0||0));}
function sfxWin(stars,big){if(!sndOn())return;[523,659,784,1047].forEach((f,i)=>tone(f,i*0.11,0.32,'triangle',0.18));if(stars>=2)tone(1319,0.5,0.5,'triangle',0.16);if(stars===3||big){tone(1568,0.62,0.7,'triangle',0.16);tone(2093,0.78,0.8,'sine',0.1);}for(let k=0;k<(big?8:4);k++)popSnd(0.9+k*0.16+Math.random()*0.08);}
function sfxFail(){if(!sndOn())return;tone(330,0,0.28,'sine',0.12);tone(262,0.22,0.45,'sine',0.12);}
function sfxPop(){if(sndOn())popSnd(0);}
function sfxWorld(){if(!sndOn())return;const a=ac();if(!a)return;
  for(let k=0;k<10;k++)tone(98+(k%2)*4,k*0.06,0.08,'square',0.05);
  [[392,0.7],[523,0.85],[659,1.0],[784,1.15]].forEach(([f,t])=>{tone(f,t,0.28,'sawtooth',0.07);tone(f*2,t,0.28,'triangle',0.08);});
  [523,659,784,1047].forEach(f=>tone(f,1.45,1.6,'triangle',0.09));tone(1568,1.5,1.4,'sine',0.06);[784,1047,1319].forEach((f,i)=>tone(f,2.6+i*0.12,0.5,'triangle',0.1));}
function sfxFirework(){if(!sndOn())return;tone(300+Math.random()*500,0,0.35,'sine',0.04);for(let k=0;k<5;k++)popSnd(0.32+k*0.05+Math.random()*0.05);}
const CEL_C=['#e53935','#fb8c00','#fdd835','#43a047','#1e88e5','#8e24aa','#00acc1','#f06292'];
function celBalloon(layer,big){const R=n=>Math.random()*n;const b=document.createElement('div');const L='HSE'[R(3)|0];b.className='bal';b.dataset.l=L;
  b.style.cssText=`left:${R(88)+2}%;--c:${CEL_C[R(CEL_C.length)|0]};--dl:0s;--dur:${(7+R(4)).toFixed(2)}s;--sw:${(R(90)-45)|0}px;--s:${(big?1:.9)+R(.35)}`;b.innerHTML=`<b>${L}</b>`;layer.appendChild(b);setTimeout(()=>b.remove(),12000);}
function celBurst(x,y,L,col,host){const R=n=>Math.random()*n;const w=document.createElement('div');w.className='burst';w.style.left=x+'px';w.style.top=y+'px';
  w.innerHTML=`<span class="bltr" style="--c:${col}">${L}</span><span class="bpop">POP!</span>`+[...Array(14)].map((_,i)=>{const a=i/14*Math.PI*2,d=50+R(60);return `<i style="--x:${Math.cos(a)*d|0}px;--y:${Math.sin(a)*d|0}px;--c:${CEL_C[i%CEL_C.length]}"></i>`;}).join('');host.appendChild(w);setTimeout(()=>w.remove(),1600);}
function celFirework(host){const R=n=>Math.random()*n;const W=host.clientWidth,H=host.clientHeight;const x=W*(.12+R(.76)),y=H*(.1+R(.35));const col=CEL_C[R(CEL_C.length)|0];const f=document.createElement('div');f.className='fw';f.style.left=x+'px';f.style.top=y+'px';
  f.innerHTML=[...Array(26)].map((_,i)=>{const a=i/26*Math.PI*2,d=70+R(50);return `<i style="--x:${Math.cos(a)*d|0}px;--y:${Math.sin(a)*d|0}px;--c:${i%3?col:'#fff59d'}"></i>`;}).join('');host.appendChild(f);sfxFirework();setTimeout(()=>f.remove(),1800);}
function celebrate(o){if(!fxOn()){(o.nextW||o.done)?sfxWorld():sfxWin(o.stars,false);return;}const old=document.querySelector('.celeb');if(old){clearInterval(old._t);old.remove();}
  const big=!!(o.nextW||o.done);const R=n=>Math.random()*n;
  const L=['H','S','E','H','S','E','⛑️','🦺','★','✔','🧯','H','S','E'];const spl=[...Array(big?60:40)].map((_,i)=>{const a=R(Math.PI*2),dist=120+R(240);return `<span class="spl" style="--x:${Math.cos(a)*dist|0}px;--y:${Math.sin(a)*dist-60|0}px;--r:${(R(540)-270)|0}deg;--c:${CEL_C[i%CEL_C.length]};--dl:${(0.05+R(0.9)).toFixed(2)}s;font-size:${22+R(26)|0}px">${L[i%L.length]}</span>`;}).join('');
  const q=HSE_QUOTES[R(HSE_QUOTES.length)|0];const msg=o.done?'🏆 You completed Safety Saga!':o.nextW?`World complete!`:o.stars===3?'Perfect level!':o.stars===2?'Great job!':'Level passed!';
  const d=document.createElement('div');d.className='celeb'+(big?' world':'');
  d.innerHTML=`<div class="celhse">${['H','S','E'].map((c,i)=>`<span style="animation-delay:${0.15+i*0.18}s">${c}</span>`).join('')}</div>
   ${big?`<div class="celworld">🏆 ${o.done?'SAFETY SAGA CHAMPION':'WORLD COMPLETE'}</div>`:''}<div class="balls"></div><div class="celsp">${spl}</div><div class="celfx"></div>
   <div class="celcard"><div class="celstars">${[1,2,3].map(k=>`<span class="${o.stars>=k?'on':''}" style="animation-delay:${0.3+k*0.2}s">★</span>`).join('')}</div><div class="cellv">Level ${o.l}</div><h2>${msg}</h2>${o.nextW&&!o.done?`<div class="celnext">Next world unlocked: <b>${o.nextW[1]} ${esc(o.nextW[0])}</b></div>`:''}<div class="celq">“${esc(q)}”</div><button class="btn primary celgo" data-act="celClose">Continue</button><div class="celpopc small">🎈 Tap the balloons! <b>0</b> popped</div></div>`;
  document.body.appendChild(d);d._pop=0;const layer=d.querySelector('.balls'),fx=d.querySelector('.celfx');
  if(big)sfxWorld();else sfxWin(o.stars,false);try{navigator.vibrate&&navigator.vibrate(big?[100,60,100,60,250]:[60,40,60]);}catch(e){}
  for(let n=0;n<(big?14:10);n++)setTimeout(()=>celBalloon(layer,big),n*180);
  let ticks=0;d._t=setInterval(()=>{if(!document.body.contains(d)){clearInterval(d._t);return;}ticks++;if(ticks<=(big?40:28))celBalloon(layer,big);if(big&&ticks%2===0&&ticks<=44)celFirework(fx);if(ticks>(big?44:30))clearInterval(d._t);},500);
  if(big)for(let n=0;n<4;n++)setTimeout(()=>celFirework(fx),300+n*350);}
document.addEventListener('click',e=>{const b=e.target.closest('.bal');if(b&&!b.classList.contains('popped')){e.stopPropagation();const c=b.closest('.celeb');const r=b.getBoundingClientRect();b.classList.add('popped');sfxPop();if(c){celBurst(r.left+r.width/2,r.top+r.height/2,b.dataset.l||'H',getComputedStyle(b).getPropertyValue('--c'),c);c._pop=(c._pop||0)+1;const pc=c.querySelector('.celpopc b');if(pc)pc.textContent=c._pop;}setTimeout(()=>b.remove(),250);return;}if(b)return;if(e.target.closest('[data-act=celClose]')){const c=document.querySelector('.celeb');if(c){clearInterval(c._t);c.classList.add('out');setTimeout(()=>c.remove(),350);}}},true);
