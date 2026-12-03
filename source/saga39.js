/* ===== v3.9: Safety Saga tracks (one level per "Play using" option), game records for everyone ===== */
const J_TRACKS=['mix','gen','qe','docs','neb'];
const jTk=()=>{const s=curSrc();return J_TRACKS.includes(s)?s:'mix';};
function jBase(){if(!G.st.j)G.st.j={lv:1,stars:{},lives:J_LIVES,lifeAt:0};return G.st.j;}
function jTracks(){const b=jBase();if(!G.st.jt){G.st.jt={mix:{lv:Math.max(1,b.lv||1),stars:Object.assign({},b.stars||{})}};}return G.st.jt;}
function jTrack(k){const T=jTracks();k=k||jTk();if(!T[k])T[k]={lv:1,stars:{}};return T[k];}
const JPX=new Proxy({},{get:(_,p)=>{if(!G.st)return p==='lv'?1:p==='stars'?{}:undefined;return (p==='lv'||p==='stars')?jTrack()[p]:jBase()[p];},set:(_,p,v)=>{((p==='lv'||p==='stars')?jTrack():jBase())[p]=v;return true;},has:(_,p)=>true});
J=function(){if(!G.st)return {lv:1,stars:{},lives:J_LIVES,lifeAt:0};jTracks();return JPX;};
function jTrackBar(){const k=jTk(),T=jTracks();return `<div class="seg" style="margin:8px 0 0">${J_TRACKS.filter(t=>t!=='neb'||hasNeb()).map(t=>`<button class="${t===k?'on':''}" data-act="gSrc" data-s="${t}">${t==='neb'?'🎓 ':t==='docs'?'📚 ':''}${SRC_LBL[t]} <span class="small">· L${(T[t]&&T[t].lv)||1}</span></button>`).join('')}</div><div class="small muted" style="margin-top:4px">Each option is its own track with its own level. Lives ❤️ are shared.</div>`;}
/* others' level in the track you are looking at (old app versions only know one level = Mixed) */
function jOtherLv(p,k){const t=p.tp&&p.tp['J:'+k];if(t&&t[0])return Math.max(1,t[0]);if(p.tp&&Object.keys(p.tp).some(x=>/^J:/.test(x)))return 1;return k==='mix'?Math.max(1,p.jl||1):1;}
function jOtherSt(p,k){const t=p.tp&&p.tp['J:'+k];if(t)return t[1]||0;return k==='mix'?(p.js||0):0;}
{const _bl=boardList;boardList=function(){const k=jTk();return _bl().map(p=>p.me?{...p,jl:J().lv,js:jStarsTotal(),tk:k}:{...p,jl:jOtherLv(p,k),js:jOtherSt(p,k),tk:k});};}
/* game records */
function grSet(key,score,higherBetter=true){if(!G.st)return;const g=G.st.gr=G.st.gr||{};const r=g[key]||[0,0];r[0]++;r[1]=r[1]?(higherBetter?Math.max(r[1],score):Math.min(r[1],score)):score;g[key]=r;}
const GR_COLS=[['saga','🗺️ Saga (Mixed)'],['quiz','❓ Quiz level'],['tf','⚡ True/False best'],['un','🔤 Unscramble best'],['gw','🔠 Guess word best'],['match','🔗 Match done'],['mem','🃏 Memory done'],['ws','🔍 Word search done'],['spot','⚠️ Hazards found'],['flash','📇 Flashcards known'],['ans','✍️ Answered'],['badge','🏅 Badges']];
function grMine(){const g=G.st.gr||{},T=jTracks();const flash=Object.values(G.st.flash||{}).reduce((a,x)=>a+(x?x.length:0),0);
  return {saga:(T.mix&&T.mix.lv)||1,quiz:Math.max(...Object.values(G.st.levels||{1:1})),tf:(g.tf||[])[1]||0,un:(g.un||[])[1]||0,gw:(g.gw||[])[1]||0,match:(g.match||[])[0]||0,mem:(g.mem||[])[0]||0,ws:G.st.wsDone||0,spot:(g.spot||[])[1]||0,spotN:(g.spot||[])[0]||0,flash,ans:G.st.answered||0,badge:(G.st.badges||[]).length};}
{const _pp=pushProgress;pushProgress=async function(){if(G.st){const T=jTracks();const extra={};for(const k of J_TRACKS){const t=T[k];if(t)extra['J:'+k]=[t.lv||1,Object.values(t.stars||{}).reduce((a,b)=>a+(b||0),0)];}
    const m=grMine();for(const [k] of GR_COLS)if(k!=='saga'&&k!=='ans'&&k!=='badge')extra['R:'+k]=[m[k]||0,k==='spot'?m.spotN:0];window.JTPX=extra;}return _pp.apply(this,arguments);};}
/* add the extra entries to the uploaded tp only (not to the stored topic progress) */
function grOf(p){if(p.me)return grMine();const t=p.tp||{},v=k=>(t['R:'+k]||[0])[0]||0;return {saga:jOtherLv(p,'mix'),quiz:Math.max(1,...Object.values(p.lv||{1:1}).map(x=>+x||1)),tf:v('tf'),un:v('un'),gw:v('gw'),match:v('match'),mem:v('mem'),ws:v('ws'),spot:v('spot'),flash:v('flash'),ans:p.ans||0,badge:p.b||0};}
function recordsHtml(){let L;try{const k0=jTk();L=boardList();}catch(e){return '';}if(!L.length)return '';L=L.map(p=>({p,r:grOf(p)})).sort((a,b)=>b.r.saga-a.r.saga||b.r.ans-a.r.ans);
  return `<div class="panel" style="margin-top:12px"><h3 style="margin:0 0 6px">🏅 Game records</h3><div class="small muted" style="margin-bottom:6px">What each person has completed in every game. Learning never ends: levels and questions keep going.</div>
  <div style="overflow-x:auto"><table class="grtab"><thead><tr><th>Name</th>${GR_COLS.map(c=>`<th>${c[1]}</th>`).join('')}</tr></thead><tbody>${L.map(({p,r})=>`<tr class="${p.me?'me':''}"><td><b>${esc(shortName?shortName(p.name,L.map(x=>x.p.name)):p.name)}</b>${p.me?' (you)':''}</td>${GR_COLS.map(c=>`<td>${r[c[0]]||0}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;}
{const _bh=boardHtml;boardHtml=function(){return _bh.apply(this,arguments)+recordsHtml();};}
/* hook game endings */
{const _t=tfEnd;tfEnd=async function(){const v=S.gv;if(v&&!v.jl)grSet('tf',v.score);return _t.apply(this,arguments);};}
{const _u=unEnd;unEnd=async function(){const v=S.gv;if(v&&!v.jl)grSet('un',v.score);return _u.apply(this,arguments);};}
{const _g=gwEnd;gwEnd=async function(){const v=S.gv;if(v&&!v.jl)grSet('gw',v.score);return _g.apply(this,arguments);};}
{const _m=renderMatch;renderMatch=function(){const v=S.gv;const r=_m.apply(this,arguments);if(v&&v.ps&&v.done&&v.done.length===v.ps.length&&!v._gr){v._gr=1;if(!v.jl){grSet('match',v.ps.length);saveG();}}return r;};}
{const _m=renderMem;renderMem=function(){const v=S.gv;const r=_m.apply(this,arguments);if(v&&v.cards&&v.done&&v.done.length*2===v.cards.length&&!v._gr){v._gr=1;if(!v.jl){grSet('mem',v.cards.length/2);saveG();}}return r;};}
{const _s=spotReview;spotReview=function(){const v=S.gv;if(v&&v.found&&!v.jl&&!v._gr){v._gr=1;const g=G.st.gr=G.st.gr||{};const r=g.spot||[0,0];r[0]++;r[1]+=v.found.length;g.spot=r;}return _s.apply(this,arguments);};}
/* merge tracks + records when restoring a backup or syncing */
{const _mg=mergeG;mergeG=function(L,R){const o=_mg(L,R);const T={};for(const src of [L.jt||(L.j?{mix:{lv:L.j.lv,stars:L.j.stars}}:{}),R.jt||(R.j?{mix:{lv:R.j.lv,stars:R.j.stars}}:{})])for(const k in src){const a=T[k]||{lv:1,stars:{}},b=src[k]||{};a.lv=Math.max(a.lv||1,b.lv||1);for(const l in (b.stars||{}))a.stars[l]=Math.max(a.stars[l]||0,b.stars[l]||0);T[k]=a;}o.jt=T;
  const g={};for(const src of [L.gr||{},R.gr||{}])for(const k in src){const a=g[k]||[0,0],b=src[k]||[0,0];g[k]=[Math.max(a[0],b[0]),Math.max(a[1],b[1])];}o.gr=g;return o;};}
