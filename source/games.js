/* ===== HSE GAMES ENGINE ===== */
const mkQ=(r,src)=>({id:r[0],src,topic:r[1],lvl:r[2],q:r[3],a:r[4],w:r[5],ex:r[6],ref:r[7],s:r[8]||''});
const QE_BANK=QE_ROWS.map(r=>mkQ(r,'QE')),GEN_BANK=GEN_ROWS.map(r=>mkQ(r,'GEN'));
const SRC_LBL={mix:'Mixed',gen:'General HSE',qe:'QatarEnergy',docs:'My documents',neb:'NEBOSH'};
const hasNeb=()=>{try{return docQuestions().some(q=>q.neb);}catch(e){return false;}};
function dqTag(d){const h=[d.type,d.dept,d.title,d.fileName].join(' ');if(!/nebosh|\bigc\b|\bidip\b/i.test(h))return '';return /idip|diploma/i.test(h)?'NEBOSH IDip':/\bigc\b|international\s*general/i.test(h)?'NEBOSH IGC':'NEBOSH';}
const dqIsStudy=d=>/study|q\s*&\s*a|question\s*(and|&)\s*answer/i.test([d.type,d.dept,d.title].join(' '));
const LEVEL_NAMES=['Beginner','Starter','Learner','Aware','Competent','Skilled','Proficient','Advanced','Expert','Master'];
const G={st:null,docCache:null,docKey:'',timer:null};
const GDEF={levels:{mix:1,gen:1,qe:1,docs:1},stars:{},best:{},answered:0,correct:0,docCorrect:0,streak:0,lastDaily:'',badges:[],hidden:[],timerOn:true,flash:{},games:0,perfect:0,teams:0,wsDone:0};
async function loadG(){const r=await dbGet('kv','games');G.st=Object.assign(JSON.parse(JSON.stringify(GDEF)),r?r.value:{});['levels','stars','best','flash'].forEach(k=>G.st[k]=Object.assign({},GDEF[k],G.st[k]||{}));}
const saveG=()=>dbPut('kv',{key:'games',value:G.st}).then(r=>{try{schedulePush();}catch(e){}return r;});
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function seeded(seed){let x=0;for(const c of seed)x=(x*31+c.charCodeAt(0))>>>0;return ()=>{x^=x<<13;x>>>=0;x^=x>>17;x^=x<<5;x>>>=0;return x/4294967296;};}
const seededShuffle=(a,seed)=>{const r=seeded(seed);a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function stopGameTimers(){if(G.timer){clearInterval(G.timer);G.timer=null;}}

/* ---- questions from the user's documents ---- */
const STOP=new Set('about above after again against shall should would could their there these those which while where whilst within without being other under until before during every through between because following including include includes provide provided ensure ensures required require requires according section page procedure document revision approved prepared reviewed project contractor company personnel person persons people activity activities where applicable general however always never shall must also such only than then they them this that with from have been will into onto your more most less used using use upon each when what whom whose very same both either neither around along among across against towards toward behind below beside besides beyond inside outside further number dated date issue issued title rev'.split(' '));
let DT={key:'',terms:[]};
function docTerms(){const docs=dqDocs();const key=dqKeyOf(docs);if(DT.key===key)return DT.terms;
  const ready=docs.every(d=>DQ.per['v3:'+d.id+':'+(d.updatedAt||0)+':'+d.text.length]);if(!ready){docQuestions();if(!docs.every(d=>DQ.per['v3:'+d.id+':'+(d.updatedAt||0)+':'+d.text.length]))return DT.terms||[];}
  const cnt={},ctx={};const kw=new Set(DOC_KW);
  for(const d of docs){const p=dqOne(d);for(const w in p.wc){cnt[w]=(cnt[w]||0)+p.wc[w];if(!ctx[w]&&p.wctx[w])ctx[w]={s:p.wctx[w],d};}}
  const words=Object.keys(cnt).filter(w=>ctx[w]&&(kw.has(w)||kw.has(w.replace(/s$/,''))||cnt[w]>=3)).sort((a,b)=>(kw.has(b)?1000:0)+cnt[b]-((kw.has(a)?1000:0)+cnt[a])).slice(0,300);
  const terms=words.map(w=>{const c=ctx[w];return [w.toUpperCase(),c.s.replace(new RegExp('\\b'+w+'\\b','i'),'_____'),'My documents',docLabel(c.d)];});
  DT={key,terms};return terms;}
const curSrc=()=>G.st&&G.st.src||S.gSrc||'mix';
function termsFor(){const src=curSrc();const dt=docTerms();if(src==='docs')return dt.length>=8?dt:dt.concat(TERMS);if(src==='mix')return TERMS.concat(dt);return TERMS;}
function docPairs(){const out=[],seen=new Set();for(const q of docQuestions()){if(q.lvl!==3||!q.s)continue;const a=q.a.trim();if(seen.has(a.toLowerCase()))continue;const t=q.s.replace('{A}','___');const i=t.indexOf('___');let ctx=t.slice(Math.max(0,i-55),i+25).trim();if(i>55)ctx='…'+ctx;if(i+25<t.length)ctx+='…';seen.add(a.toLowerCase());out.push([ctx,a]);}return out;}
const DOC_KW=[...new Set(TERMS.map(t=>t[0].toLowerCase()).filter(w=>w.length>3).concat(['permit','harness','isolation','supervisor','extinguisher','scaffold','excavation','barricade','standby','lanyard','toolbox','competent','authorised','authorized','inspection','emergency','evacuation','assembly','helmet','goggles','gloves','respirator','ventilation','detector','ladder','crane','rigger','banksman','sling','shackle','oxygen','hydrogen','nitrogen','welding','grinding','cutting','fire','alarm','spill','waste','training','induction','barrier','signage','lighting','guardrail','handrail','platform','trench','shoring','cable','isolation','lockout','tag','hazard','risk','control','incident','injury','report','first aid','stretcher','eyewash','medical','fatigue','seatbelt','speed','vehicle','forklift','scaffolder','foreman','engineer','operator','driver','flagman','watchman']))];
const escR=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const KW_RE=new RegExp('\\b('+DOC_KW.slice().sort((a,b)=>b.length-a.length).map(escR).join('|')+')(s|es)?\\b','gi');
const NUM_RE=/\b(\d+(?:[.,]\d+)?)\s?(%|mm|cm|km\/h|kph|kg|tonnes?|tons?|m|metres?|meters?|ft|feet|hours?|hrs?|minutes?|mins?|seconds?|secs?|days?|weeks?|months?|years?|ppm|dba|db|°c|volts?|v|bar|psi|persons?|people|workers?)\b/i;
function numDistractors(numStr,unit){const v=parseFloat(numStr.replace(',','.'));const dec=(numStr.split(/[.,]/)[1]||'').length;const f=x=>(dec?x.toFixed(dec):String(Math.round(x)));
  const c=new Set();[v*2,v/2,v+(v<10?1:v<100?5:50),v-(v<10?1:v<100?5:50),v*3,v*1.5,v+2].forEach(x=>{if(x>0){const s=f(x);if(s!==f(v)&&parseFloat(s)>0)c.add(s);}});
  return shuffle([...c]).slice(0,3).map(s=>s+(unit?(/^[%°]/.test(unit)?'':' ')+unit:''));}
function splitSentences(text){const t=String(text||'').replace(/\f/g,'\n\n').replace(/\r/g,'').replace(/[ \t]+/g,' ').replace(/(\w)-\n(?=[a-z])/g,'$1')
    .replace(/\n(?!\n|\s*[•\-–*▪●o]\s|\s*\(?[a-z0-9ivx]{1,4}[.)]\s|\s*\d+(\.\d+)+\s)/gi,' ');
  return t.split(/\n+|(?<=[.;!?])\s+(?=[A-Z0-9(•\-])/).map(s=>s.replace(/^[\s•\-–*\d.)]+/,'').trim())
  .filter(s=>s.length>=40&&s.length<=260&&s.split(/\s+/).length>=6&&/[a-z]{3}/.test(s)&&(s.match(/[A-Za-z]/g)||[]).length/s.length>0.6&&s!==s.toUpperCase());}
const docLabel=d=>(d.docNo?d.docNo+' · ':'')+d.title;
/* v1.9: fast document question engine — per-document cache, background build, more question types */
const DQ={per:{},key:'',all:null,busy:false,buildKey:'',done:0,total:0,stats:{}};
function dqReset(){DQ.key='';DQ.all=null;G.docCache=null;}
const dqNorm=x=>x.toLowerCase().replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
const DEF_RE=/^([A-Z][A-Za-z0-9 \-\/()&]{2,45}?)\s*(?:means|is defined as|refers to|shall mean|is the|are the)\s+(.{20,170}?)[.;]?$/;
const ACR_RE=/\b([A-Z][a-z]+(?:\s+(?:and|of|to|for|&|[A-Z][a-z]+)){1,6})\s*\(([A-Z][A-Z0-9]{1,6})\)/g;
/* question quality: plain, self-contained sentences only (v3.0.1) */
const DQ_BAD=/[<>\[\]{}|_•▪●■□☐✓✔]|\b(table|tables|figure|fig\.|appendix|appendices|annex|annexure|attachment|exhibit|schedule [a-z0-9]|below|above|following|as follows|aforementioned|herein|hereunder|thereof|section|clause|paragraph|para\.|sub-?section|item \d|refer to|referred to|see |shown in|listed in|prefix|suffix|format|template|placeholder|example|e\.g|i\.e|etc|dukhan|tbd|tba|n\/a|rev(ision)? ?\d|page \d|form [a-z0-9-]*\d)\b/i;
function dqGood(s){if(!s)return false;s=s.trim();if(s.length<40||s.length>190)return false;if(!/^[A-Z]/.test(s)||/[:;,\-–]$/.test(s))return false;if(DQ_BAD.test(s))return false;
  const w=s.split(/\s+/);if(w.length<7||w.length>28)return false;if((s.match(/\b[A-Z]{2,}\b/g)||[]).length>3)return false;if((s.match(/\d/g)||[]).length>8)return false;if((s.match(/\(/g)||[]).length>1)return false;
  if(w.filter(x=>/^[A-Z]/.test(x)).length>w.length*.45)return false;if(/\b(this|these|the said) (procedure|document|plan|manual|standard|guideline|section)\b/i.test(s))return false;return true;}
function dqText(d){let t=d.text||'';const m=t.slice(Math.floor(t.length*.3)).search(/\n\s*(APPENDIX|APPENDICES|ANNEX(URE)?|ATTACHMENT)S?\b/i);if(m>=0)t=t.slice(0,Math.floor(t.length*.3)+m);return t;}
const dqSkipDoc=d=>/dukhan|appendix|annex|attachment/i.test((d.title||'')+' '+(d.docNo||''));
function dqOne(d){const ck='v3:'+d.id+':'+(d.updatedAt||0)+':'+(d.text||'').length;if(DQ.per[ck])return DQ.per[ck];
  if(dqSkipDoc(d)){return DQ.per[ck]={qs:[],cand:[],defs:[],acr:[],norms:new Set(),wc:{},wctx:{},d,lab:docLabel(d),ref:'',type:d.type,id:d.id,n:0};}
  const ref=(d.docNo?d.docNo+(d.rev?' Rev '+d.rev:''):'')+(d.docNo?' — ':'')+d.title;const tag=dqTag(d);const lab=tag?tag+' · '+docLabel(d):docLabel(d);
  const txt=dqText(d);let sents=splitSentences(txt).map(x=>x.replace(/^\s*(?:\d+(?:\.\d+)*\.?\)?\s+)?(?:[A-Z][A-Z&\/-]+\s+){1,6}(?=[A-Z][a-z])/,'').replace(/^\s*\d+(?:\.\d+)*\.?\)?\s+/,'').trim()).filter(dqGood);const prio=sents.filter(s=>NUM_RE.test(s)||/\b(shall|must|required|minimum|maximum|not be|prohibited|only|ensure|responsible)\b/i.test(s));
  sents=prio.concat(sents).filter((s,i,a)=>a.indexOf(s)===i);const qs=[],seen=new Set(),norms=new Set(),cand=[],defs=[],acr=[];
  const wc={},wctx={};for(const s of sents){norms.add(dqNorm(s));const ws=s.match(/\b[A-Za-z]{5,11}\b/g)||[];for(const w0 of ws){const w=w0.toLowerCase();if(STOP.has(w))continue;wc[w]=(wc[w]||0)+1;if(!wctx[w]&&s.length<=200)wctx[w]=s;}}
  const CAP=Math.max(260,Math.min(2500,Math.round(sents.length*0.9)));for(let i=0;i<sents.length&&qs.length<CAP;i++){const s=sents[i];const ns=dqNorm(s);if(seen.has(ns))continue;seen.add(ns);
    const dm=s.match(DEF_RE);if(dm){const tt=dm[1].replace(/^(?:\d+(?:\.\d+)*\.?\s+)?(?:[A-Z]{3,}[A-Z ]*\s+)+(?=[A-Z][a-z])/,'').replace(/^\d+(?:\.\d+)*\.?\s+/,'').trim();if(tt.length>=3&&tt.split(' ').length<=6&&!/^(The|This|It|All|Each|Any)$/i.test(tt))defs.push({t:tt,def:dm[2].trim()});}
    const m=s.match(NUM_RE);let blank,wr,lvl;
    if(m){blank=m[0];wr=numDistractors(m[1],m[2]);lvl=3;}
    else{const ms=s.match(KW_RE);if(!ms)continue;blank=ms.sort((a,b)=>b.length-a.length)[0];const k=blank.toLowerCase().replace(/(es|s)$/,'').length>=3&&DOC_KW.includes(blank.toLowerCase().replace(/(es|s)$/,''))?blank.toLowerCase().replace(/(es|s)$/,''):blank.toLowerCase();
      const pl=blank.length>k.length;wr=shuffle(DOC_KW.filter(x=>x!==k.toLowerCase()&&!x.includes(' ')&&Math.abs(x.length-k.length)<5)).slice(0,3).map(x=>pl&&!x.endsWith('s')?x+(/(ch|sh|x)$/.test(x)?'es':'s'):x);if(/^[A-Z]/.test(blank))wr=wr.map(x=>x[0].toUpperCase()+x.slice(1));lvl=2;}
    if(wr.length<3)continue;
    qs.push({id:'D:'+d.id+':'+i,src:'DOC',topic:d.type,lvl,q:'Fill in the blank:\n“'+s.replace(blank,'_____')+'”',a:blank,w:wr,ex:(tag?'From '+tag+': ':'From your document: ')+lab,ref,s:s.replace(blank,'{A}'),neb:tag||'',tag});
    if(m&&s.length<=110&&i%2===0){const vs=wr.slice(0,3).map(x=>s.replace(blank,x));if(vs.every(x=>x!==s))qs.push({id:'C:'+d.id+':'+i,src:'DOC',topic:d.type,lvl:2,q:'Which statement is correct?',a:s,w:vs,ex:(tag?tag+': ':'')+lab,ref,s:'',neb:tag||'',tag});}
    if(cand.length<8&&s.length>40&&s.length<220)cand.push({s,ns,i});}
  let mm;const full=txt.slice(0,400000);ACR_RE.lastIndex=0;const seenA=new Set();while((mm=ACR_RE.exec(full))&&acr.length<15){const ab=mm[2];if(seenA.has(ab))continue;let ws=mm[1].trim().split(/\s+/);while(ws.length>1&&(ws[0][0]!==ab[0]||/^(The|A|An)$/.test(ws[0])))ws.shift();const nm=ws.join(' ');if(ws.length<2||ws[0][0]!==ab[0])continue;seenA.add(ab);acr.push({ab,nm});}
  if(dqIsStudy(d)){const st=dqStudy(d,txt,lab,ref,tag);qs.unshift(...st);}
  const r={qs,cand,defs:defs.slice(0,25),acr,norms,wc,wctx,d,lab,ref,type:d.type,id:d.id,n:sents.length,tag};DQ.per[ck]=r;return r;}
/* Study materials: read "Q: … / Ans: …" or numbered questions with a) b) c) d) options */
function dqStudy(d,txt,lab,ref,tag){const L=String(txt).replace(/\r/g,'').split(/\n/).map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean);const items=[];let cur=null;
  const qRe=/^(?:q(?:uestion)?\s*\.?\s*\d{0,3}\s*[:.)\-]\s*|\d{1,3}\s*[.)]\s+)(.{8,})$/i,aRe=/^(?:a(?:ns(?:wer)?)?\s*\.?\s*[:.)\-]|answer\s*(?:is)?\s*[:\-]?)\s*(.*)$/i,oRe=/^\(?([a-dA-D])\s*[).]\s+(.{1,140})$/;
  for(const l of L){let m;if((m=l.match(aRe))&&cur&&!/^a\s*[).]\s/i.test(l)){cur.a=(m[1]||'').trim();cur.inA=true;continue;}
    if(cur&&!cur.inA&&(m=l.match(oRe))){cur.o[m[1].toLowerCase()]=m[2].trim();continue;}
    if((m=l.match(qRe))&&(/\?\s*$/.test(m[1])||/^q/i.test(l))){if(cur)items.push(cur);cur={q:m[1].trim(),o:{},a:'',inA:false};continue;}
    if(cur){if(cur.inA){if(cur.a.length<400)cur.a+=(cur.a?' ':'')+l;}else if(!Object.keys(cur.o).length&&cur.q.length<220&&!/\?\s*$/.test(cur.q))cur.q+=' '+l;}}
  if(cur)items.push(cur);const out=[];const shortA=items.filter(x=>x.a&&x.a.length<=90&&x.a.length>2&&!/^\(?[a-dA-D]\)?\.?$/.test(x.a.trim())).map(x=>x.a.replace(/[.;]\s*$/,''));
  items.forEach((x,k)=>{if(!x.q||!x.a)return;const id='S:'+d.id+':'+k;const keys=Object.keys(x.o);const letter=(x.a.match(/^\(?([a-dA-D])\b[).]?/)||[])[1];
    if(keys.length>=3&&letter&&x.o[letter.toLowerCase()]){const a=x.o[letter.toLowerCase()];out.push({id,src:'DOC',topic:d.type,lvl:2,q:x.q,a,w:keys.filter(c=>c!==letter.toLowerCase()).map(c=>x.o[c]).slice(0,3),ex:(tag?tag+' · ':'📖 Study materials · ')+lab,ref,s:'',neb:tag||'',tag:tag||'Study materials'});return;}
    const a=x.a.replace(/^\(?[a-dA-D]\)\s*/,'').replace(/[.;]\s*$/,'');
    if(a.length<=90){let w=shuffle(shortA.filter(y=>y!==a&&Math.abs(y.length-a.length)<=Math.max(12,a.length*0.7))).slice(0,3);if(w.length<3)w=w.concat(shuffle(shortA.filter(y=>y!==a&&!w.includes(y)))).slice(0,3);if(w.length===3){out.push({id,src:'DOC',topic:d.type,lvl:a.length<=40?1:2,q:x.q,a,w,ex:(tag?tag+' · ':'📖 Study materials · ')+lab,ref,s:'',neb:tag||'',tag:tag||'Study materials'});return;}}
    out.push({id,src:'DOC',topic:d.type,lvl:2,q:x.q,a:a.slice(0,400),w:[],fl:1,ex:lab,ref,s:'',neb:tag||'',tag:tag||'Study materials'});});
  return out;}
function dqCombine(docs,parts){const out=[];const labels=[...new Set(parts.map(p=>p.lab))];const cnt=new Map();
  for(const p of parts)for(const c of p.cand){let n=0;for(const o of parts)if(o.norms.has(c.ns))n++;cnt.set(c.ns,n);}
  const uq=(arr,k)=>{const s=new Set();return arr.filter(x=>{const v=k(x).toLowerCase();if(s.has(v))return false;s.add(v);return true;});};
  const allDefs=uq(parts.flatMap(p=>p.defs.map(x=>({...x,p}))),x=>x.t);const allAcr=uq(parts.flatMap(p=>p.acr.map(x=>({...x,p}))),x=>x.ab);const usedD=new Set(),usedA=new Set();
  for(const p of parts){out.push(...p.qs);
    if(labels.length>=4)for(const c of p.cand)if(cnt.get(c.ns)===1)out.push({id:'W:'+p.id+':'+c.i,src:'DOC',topic:p.type,lvl:2,q:'Which document says this?\n“'+c.s+'”',a:p.lab,w:shuffle(labels.filter(l=>l!==p.lab)).slice(0,3),ex:'This sentence is from '+p.lab+'.',ref:p.ref,s:''});
    p.defs.forEach((x,k)=>{if(usedD.has(x.t.toLowerCase()))return;usedD.add(x.t.toLowerCase());const others=shuffle(allDefs.filter(y=>y.t.toLowerCase()!==x.t.toLowerCase())).slice(0,3).map(y=>y.t);if(others.length===3)out.push({id:'F:'+p.id+':'+k,src:'DOC',topic:p.type,lvl:1,q:'Which term is defined like this?\n“'+x.def+'”',a:x.t,w:others,ex:`${x.t}: ${x.def} (${p.lab})`,ref:p.ref,s:''});});
    p.acr.forEach((x,k)=>{if(usedA.has(x.ab))return;usedA.add(x.ab);const others=shuffle(allAcr.filter(y=>y.ab!==x.ab)).slice(0,3).map(y=>y.nm);if(others.length===3)out.push({id:'A:'+p.id+':'+k,src:'DOC',topic:p.type,lvl:1,q:`What does “${x.ab}” stand for?`,a:x.nm,w:others,ex:`${x.ab} = ${x.nm} (${p.lab})`,ref:p.ref,s:''});});}
  DQ.stats={docs:docs.length,withQ:parts.filter(p=>p.qs.length).length,defs:allDefs.length,acr:allAcr.length};return out;}
function docAdminHtml(){const all=liveDocs().filter(d=>effStatus(d)!=='Superseded');if(!all.length&&!catDocs().length)return '';
  const withText=all.filter(d=>d.text&&d.text.trim().length>200),noText=all.filter(d=>d.fileId&&d.textV===4&&(!d.text||d.text.trim().length<=200)),unread=all.filter(d=>d.fileId&&d.textV!==4),noFile=all.filter(d=>!d.fileId&&!d.text);
  const byDoc={};for(const q of (DQ.all||[]))if(q.src==='DOC'){const id=q.id.split(':')[1];byDoc[id]=(byDoc[id]||0)+1;}const st=DQ.stats||{};
  return `<details class="panel"><summary><b>📚 Documents for games</b> <span class="small muted">· ${withText.length} readable${noText.length?` · ⚠ ${noText.length} no text`:''}${unread.length?` · ${unread.length} not read yet`:''}</span></summary>
  <div class="small" style="margin-top:8px">Every readable document in this project (and your team catalogue) becomes questions: fill in the blank, numbers and limits, “which document says this”, definitions${st.defs?` (${st.defs})`:''} and abbreviations${st.acr?` (${st.acr})`:''}. True/False, Unscramble and Guess-the-word use them too. Choose <b>🎯 Play using › 📚 My documents</b> to play only these.</div>
  ${noText.length?`<div class="small warn" style="margin-top:8px">⚠ ${noText.length} document(s) have no readable text, usually scanned PDFs or photos, so no questions can be made: ${noText.slice(0,8).map(d=>esc(d.docNo||d.title)).join(', ')}${noText.length>8?' …':''}. Upload a text PDF or Word version to include them.</div>`:''}
  <div class="dqlist">${withText.sort((a,b)=>(byDoc[b.id]||0)-(byDoc[a.id]||0)).slice(0,80).map(d=>`<div class="dqrow"><span>${esc(d.docNo||'')} ${esc(d.title)}</span><b>${byDoc[d.id]||(dqBusy()?'…':0)}</b></div>`).join('')}${withText.length>80?`<div class="small muted">+${withText.length-80} more</div>`:''}</div>
  <div class="btnrow">${unread.length?`<button class="btn sm primary" data-act="gReadDocs">📚 Read ${unread.length} document(s)</button>`:''}<button class="btn sm" data-act="gRebuild">⟳ Rebuild questions</button></div></details>`;}
function dqDocs(){return liveDocs().concat(catDocs()).filter(d=>d.text&&effStatus(d)!=='Superseded');}
function dqKeyOf(docs){return S.dev.activeProject+'|'+docs.length+'|'+docs.reduce((m,d)=>Math.max(m,d.updatedAt||0),0)+'|'+docs.reduce((a,d)=>a+(d.text||'').length,0);}
function docQuestions(){const docs=dqDocs();const key=dqKeyOf(docs);if(DQ.key===key&&DQ.all)return DQ.all;
  const total=docs.reduce((a,d)=>a+d.text.length,0);const cached=docs.every(d=>DQ.per['v3:'+d.id+':'+(d.updatedAt||0)+':'+d.text.length]);
  if(total<600000||cached){DQ.all=dqCombine(docs,docs.map(dqOne));DQ.key=key;G.docCache=DQ.all;return DQ.all;}
  if(DQ.buildKey!==key)dqBuild(docs,key);return DQ.all||[];}
async function dqBuild(docs,key){DQ.buildKey=key;DQ.busy=true;DQ.done=0;DQ.total=docs.length;const parts=[];
  for(const d of docs){if(DQ.buildKey!==key)return;parts.push(dqOne(d));DQ.done++;const el=document.getElementById('dqProg');if(el)el.textContent=`${DQ.done}/${DQ.total}`;await new Promise(r=>setTimeout(r,0));}
  DQ.all=dqCombine(docs,parts);DQ.key=key;G.docCache=DQ.all;DQ.busy=false;DT.key='';if(S.view==='game'&&!S.gv)renderGames();}
const dqBusy=()=>DQ.busy&&DQ.buildKey!==DQ.key;
function pool(src,withFlash){const h=new Set(G.st.hidden);let p=[];if(src==='gen'||src==='mix')p.push(...GEN_BANK);if(src==='qe'||src==='mix')p.push(...QE_BANK);if(src==='docs'||src==='mix')p.push(...docQuestions());if(src==='neb')p.push(...docQuestions().filter(q=>q.neb));if(src==='study')p.push(...docQuestions().filter(q=>q.tag==='Study materials'));return p.filter(q=>!h.has(q.id)&&(withFlash||!q.fl));}
let SEEN_S=null,SEEN_REF=null;
function seenSet(){if(!G.st.seen)G.st.seen=[];if(!SEEN_S||SEEN_REF!==G.st.seen){SEEN_S=new Set(G.st.seen);SEEN_REF=G.st.seen;}return SEEN_S;}
function markSeen(ids){if(!G.st)return;const s=seenSet();for(const id of ids)if(!s.has(id)){s.add(id);G.st.seen.push(id);}if(G.st.seen.length>9000){G.st.seen.splice(0,G.st.seen.length-9000);SEEN_S=null;}}
function fresh(list,key,n){if(!G.st)return list;const s=seenSet();const un=list.filter(x=>!s.has(key(x)));if(un.length>=n)return un;const ids=new Set(list.map(key));G.st.seen=G.st.seen.filter(id=>!ids.has(id));SEEN_S=null;return list;}
const qLen=q=>String(q.q).length+Math.max(...[q.a,...(q.w||[])].map(x=>String(x).length));
function pickForLevel(src,level,n){const all=pool(src);const lim=level<=3?130:level<=6?170:220;const sh=all.filter(q=>qLen(q)<=lim);const p=fresh(sh.length>=n*3?sh:all,q=>q.id,n);const target=level<=3?1:level<=6?2:3;const by=d=>shuffle(p.filter(q=>q.lvl===d));
  let out=by(target);if(out.length<n)out=out.concat(by(target===1?2:target===3?2:3));if(out.length<n)out=out.concat(by(target===1?3:1));const seenT=new Set();out=out.filter(q=>{const k=q.q.replace(/\s+/g,' ').toLowerCase();if(seenT.has(k))return false;seenT.add(k);return true;}).slice(0,n);markSeen(out.map(q=>q.id));return out;}
const asMCQ=q=>({...q,opts:shuffle([q.a,...q.w.slice(0,3)])});
function levelTime(level){return level<=3?0:Math.max(12,34-level*2);}

/* ---- badges ---- */
const BADGES=[['first','🎯','First game','Play your first game',s=>s.games>=1],['perfect','💯','Perfect score','Get 100% in a quiz',s=>s.perfect>=1],['lvl5','🥈','Level 5','Reach level 5 in any quiz',s=>Object.values(s.levels).some(l=>l>=5)||!!(s.j&&s.j.lv>5)],['lvl10','🏆','Master','Reach level 10 in any quiz',s=>Object.values(s.levels).some(l=>l>=10)||!!(s.j&&s.j.lv>10)],
 ['s3','🔥','3-day streak','Daily challenge 3 days in a row',s=>s.streak>=3],['s7','⚡','7-day streak','Daily challenge 7 days in a row',s=>s.streak>=7],['c100','🧠','100 correct','Answer 100 questions correctly',s=>s.correct>=100],['c500','🎓','500 correct','Answer 500 questions correctly',s=>s.correct>=500],
 ['qe','🛢️','QatarEnergy pro','Reach level 5 in QatarEnergy',s=>s.levels.qe>=5],['doc','📚','Know my docs','10 correct answers from your own documents',s=>s.docCorrect>=10],['ws','🔍','Word hunter','Finish 5 word searches',s=>s.wsDone>=5],['team','👥','Team host','Run a team game',s=>s.teams>=1]];
async function checkBadges(){const nw=[];for(const b of BADGES)if(!G.st.badges.includes(b[0])&&b[4](G.st)){G.st.badges.push(b[0]);nw.push(b);}await saveG();if(nw.length)toast('🏅 New badge: '+nw.map(b=>b[1]+' '+b[2]).join(', '),4000);}
async function recordAnswer(q,ok){G.st.answered++;if(ok){G.st.correct++;if(q.src==='DOC')G.st.docCorrect++;}}

/* ---- menu ---- */
async function renderGames(){if(!G.st)await loadG();stopGameTimers();if(S.gv)return S.gv.render();
  const L=G.st.levels;const t=todayStr();const dailyDone=G.st.lastDaily===t;const nDocText=liveDocs().filter(d=>d.text).length,nDocFile=liveDocs().filter(d=>d.fileId&&d.textV!==4).length;
  const src=curSrc();const lv=L[src]||1;const dq=docQuestions().length;const dt=docTerms().length;
  const GI=[['gSaga','🗺️','Safety Saga'],['hzStart','⚠️','Spot the Hazard'],...(APP_STAGE==='PERSONAL'?[]:[['hcStart','🕵️','Hazard Challenge']]),['gDaily','📅','Daily'],['gTF','⚡','True / False'],['gWS','🔍','Word Search'],['gUn','🔤','Unscramble'],['gGW','❓','Guess Word'],['gMatch','🔗','Match Pairs'],['gMem','🃏','Memory'],['gFlash','📇','Flashcards'],['gTeam','👥','Team Mode'],['gBadges','🏅','Badges'],['gBank','📚','Questions']].concat(ROLE==='owner'?[['mysOpen','📷','My pictures']]:[]).filter(g=>ROLE==='owner'||g[0]!=='gBank');
  main.innerHTML=`<h1>🎮 HSE Games</h1>
  <div class="appgrid gamegrid">${GI.map(([a,e,n],i)=>emoTile(a,'',e,n,a==='gDaily'&&dailyDone?'done ✓':'',TILE_PAL[i%TILE_PAL.length],a==='gDaily'&&!dailyDone?1:a==='hcStart'&&typeof hcPending==='function'?hcPending():0)).join('')}</div>
  <div class="gstats"><div><b>${G.st.correct}</b><span>correct answers</span></div><div><b>🔥 ${G.st.streak}</b><span>day streak</span></div><div><b>${G.st.badges.length}/${BADGES.length}</b><span>badges</span></div><div><b>${Math.round(G.st.answered?G.st.correct/G.st.answered*100:0)}%</b><span>accuracy</span></div></div>
  <div class="panel"><b>🎯 Play using</b><div class="small muted" style="margin:2px 0 6px">Applies to all games: quiz, daily challenge, True/False, word games and matching.</div>
   <div class="seg" style="margin-bottom:0">${Object.entries(SRC_LBL).filter(([k])=>k!=='neb'||hasNeb()).map(([k,v])=>`<button class="${src===k?'on':''}" data-act="gSrc" data-s="${k}">${k==='docs'?'📚 ':k==='neb'?'🎓 ':''}${v}</button>`).join('')}</div>
   ${dqBusy()?`<div class="small" style="margin-top:6px">⏳ Preparing questions from your documents… <b id="dqProg">${DQ.done}/${DQ.total}</b></div>`:src==='docs'?`<div class="small ${dq?'okc':'warn'}" style="margin-top:6px">${dq?`📚 ${dq} questions and ${dt} key words from your documents.`:'No questions from your documents yet: upload documents with readable text (not scans) in this project'+(nDocFile?', or tap “Read my documents” below.':'.')}</div>`:''}</div>
  ${ROLE==='owner'?docAdminHtml():''}
  <div class="panel gcard daily"><div><b>📅 Daily challenge</b><div class="small muted">5 mixed questions, new every day. Keep your streak going!</div></div>${dailyDone?'<span class="chip ok">✓ Done today</span>':'<button class="btn primary" data-act="gDaily">Play</button>'}</div>
  <div class="panel jpanel"><h3 style="margin-top:0">🗺️ Safety Saga <span class="small muted" style="font-weight:400">· one track per “Play using” option · no end ♾️</span></h3>
   ${typeof jTrackBar==='function'?jTrackBar():''}${journeyHeader()}${typeof presListHtml==='function'?presListHtml():''}
   ${src==='docs'&&!dq?`<div class="small warn" style="margin:6px 0">No questions from your documents yet. Add documents (with readable text) to play quiz levels in this track.</div>`:''}
   ${journeyMapHtml()}
   <div class="small muted" style="margin-top:6px">Tap a level to play. Each level is a different game, with a 👑 boss at the end of every world. Pass with ★ to unlock the next level. Questions come from: <b>${SRC_LBL[src]}</b>.</div>
   <div style="display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:6px"><label class="small" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="gTimer" ${G.st.timerOn?'checked':''}> Timers on quiz levels</label><label class="small" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="gSnd" ${G.st.sound!==false?'checked':''}> 🔊 Sound</label><label class="small" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="gFx" ${G.st.fx!==false?'checked':''}> 🎉 Celebrations</label></div></div>
  ${boardHtml(src)}
  <h3 id="gBadgesH">Badges</h3><div class="badges">${BADGES.map(b=>`<div class="badge ${G.st.badges.includes(b[0])?'got':''}" title="${esc(b[3])}"><span>${b[1]}</span><b>${esc(b[2])}</b><span class="small muted">${esc(b[3])}</span></div>`).join('')}</div>
`;
  const tm=$('#gTimer');if(tm)tm.onchange=async()=>{G.st.timerOn=tm.checked;await saveG();};const sn=$('#gSnd');if(sn)sn.onchange=async()=>{G.st.sound=sn.checked;await saveG();if(sn.checked)tone(784,0,0.25);};const fx=$('#gFx');if(fx)fx.onchange=async()=>{G.st.fx=fx.checked;await saveG();};setTimeout(scrollJourney,60);}
function gHead(title,extra){return `<div class="crumb"><button class="btn sm" data-act="gBack">‹ Games</button><b>${title}</b><span style="flex:1"></span>${extra||''}</div>`;}

/* ---- read documents for questions ---- */
async function readDocsForGames(){const todo=liveDocs().filter(d=>d.fileId&&d.textV!==4);progressBox('Reading documents for questions…');let n=0,ok=0;
  for(const d of todo){n++;setProgress(n/todo.length*100,`Reading ${n}/${todo.length}: ${d.fileName}`);try{const r=await dbGet('files',d.fileId);if(r){const t=await readText(new File([r.blob],d.fileName||r.name||'file',{type:d.fileType||''}));const x={...d,text:(t||'').slice(0,300000),textV:4};await dbPut('docs',x);upsert(S.docs,x);if(t)ok++;}}catch(e){console.warn(e);}}
  dqReset();closeModal2();toast(`${ok} of ${todo.length} documents had readable text. ${docQuestions().length} questions ready.`,5000);render();}

/* ---- QUIZ (levels, daily, team, practice) ---- */
function startQuiz(opts){const qs=opts.questions.map(asMCQ);S.gv={type:'quiz',...opts,qs,i:0,score:0,answers:[],picked:null,players:opts.players||null,turn:0,pscore:(opts.players||[]).map(()=>0),render:renderQuiz};render();}
function renderQuiz(){const v=S.gv;stopGameTimers();if(v.i>=v.qs.length)return quizEnd();const q=v.qs[v.i];const ans=v.picked!==null;
  const pl=v.players?v.players[v.i%v.players.length]:null;const longQ=String(q.q).length>140||(String(q.q).length+q.opts.join('').length)>220;const tl=(!ans&&v.time&&G.st.timerOn&&!longQ)?v.time+Math.min(25,Math.round((String(q.q).length+q.opts.join('').length)/18)):0;
  main.innerHTML=gHead(esc(v.title),`<span class="small muted">${v.i+1}/${v.qs.length}</span>`)+`
  ${pl?`<div class="panel turn">👤 <b>${esc(pl)}</b>'s turn</div>`:''}
  <div class="qbar"><div style="width:${v.i/v.qs.length*100}%"></div></div>${tl?'<div class="tbar"><div id="tfill"></div></div><div class="small muted" id="tleft"></div>':''}
  <div class="panel qcard"><div class="small muted">${esc(q.topic)} · ${q.src==='QE'?'🛢️ QatarEnergy':q.src==='DOC'?'📚 My documents':'📘 General'}${q.tag?` <span class="chip ${q.neb?'info':'ok'}" style="font-weight:700">${q.neb?'🎓 '+esc(q.tag):'📖 '+esc(q.tag)}</span>`:''}${longQ&&v.time&&!ans?' · ⏳ no timer, take your time':''}</div><div class="qtext">${esc(q.q).replace(/\n/g,'<br>')}</div>
  <div class="opts">${q.opts.map((o,k)=>{let c='';if(ans){if(o===q.a)c='right';else if(k===v.picked)c='wrong';}return `<button class="opt ${c}" ${ans?'disabled':''} data-act="gAns" data-k="${k}">${esc(o)}</button>`;}).join('')}</div>
  ${ans?`<div class="expl ${q.opts[v.picked]===q.a?'ok':'no'}"><b>${v.picked===-1?'⏰ Time is up.':q.opts[v.picked]===q.a?'✅ Correct!':'❌ Not quite.'}</b> ${esc(q.ex)}${q.ref?`<div class="small muted" style="margin-top:4px">📄 ${esc(q.ref)}</div>`:''}</div>
   <div class="btnrow"><button class="btn primary" data-act="gNext">${v.i+1<v.qs.length?'Next ›':'See results'}</button><button class="btn sm" data-act="gHide" data-id="${esc(q.id)}" title="Hide this question in future">🚫 Hide question</button></div>`:''}</div>`;
  if(tl){let left=(v.tleft!=null&&v.tleft>0)?v.tleft:tl;const tick=()=>{const f=$('#tfill'),t=$('#tleft');if(!f){stopGameTimers();return;}v.tleft=left;f.style.width=(left/tl*100)+'%';t.textContent=left+'s';if(left<=0){stopGameTimers();answerQuiz(-1);}left--;};tick();G.timer=setInterval(tick,1000);}}
async function answerQuiz(k){const v=S.gv;if(!v||v.picked!==null)return;stopGameTimers();const q=v.qs[v.i];v.picked=k;const ok=k>=0&&q.opts[k]===q.a;if(ok){v.score++;if(v.players)v.pscore[v.i%v.players.length]++;}v.answers.push({q,ok,picked:k>=0?q.opts[k]:'(no answer)'});await recordAnswer(q,ok);renderQuiz();}
async function quizEnd(){const v=S.gv;const pct=Math.round(v.score/v.qs.length*100);G.st.games++;if(pct===100&&v.qs.length>=5)G.st.perfect++;if(v.mode==='journey')return journeyEnd(v,pct);let msg='';
  if(v.mode==='level'){const key=v.src+':'+v.level;const st=pct>=100?3:pct>=90?2:pct>=80?1:0;G.st.stars[key]=Math.max(G.st.stars[key]||0,st);if(st&&v.level>=(G.st.levels[v.src]||1)&&v.level<10){G.st.levels[v.src]=v.level+1;msg=`🔓 Level ${v.level+1} (${LEVEL_NAMES[v.level]}) unlocked!`;}else if(!st)msg='Score 80% or more to unlock the next level. Try again!';else if(v.level===10)msg='🏆 You completed the top level!';}
  if(v.mode==='daily'){const t=todayStr();if(G.st.lastDaily!==t){G.st.streak=(G.st.lastDaily===addDays(t,-1))?G.st.streak+1:1;G.st.lastDaily=t;}msg=`🔥 Streak: ${G.st.streak} day${G.st.streak===1?'':'s'}`;}
  if(v.mode==='team')G.st.teams++;
  const bk='quiz:'+(v.mode==='level'?v.src+':'+v.level:v.mode);G.st.best[bk]=Math.max(G.st.best[bk]||0,pct);await checkBadges();
  let teamHtml='';if(v.players){const rows=v.players.map((p,i)=>({p,s:v.pscore[i],n:v.qs.filter((_,k)=>k%v.players.length===i).length})).sort((a,b)=>b.s-a.s);
    teamHtml=`<div class="panel"><h3 style="margin-top:0">🏆 Scoreboard</h3>${rows.map((r,i)=>`<div class="line"><span>${['🥇','🥈','🥉'][i]||'▫️'} <b>${esc(r.p)}</b></span><span>${r.s}/${r.n}</span></div>`).join('')}</div>`;v.teamText='Mini HSE Library – Team quiz ('+fmtDate(todayStr())+')\n'+rows.map((r,i)=>`${i+1}. ${r.p}: ${r.s}/${r.n}`).join('\n');}
  main.innerHTML=gHead(esc(v.title))+`<div class="panel result"><div class="big">${v.players?'👥':pct>=80?'🎉':'💪'}</div><div class="score">${v.score}/${v.qs.length} · ${pct}%</div>${v.mode==='level'?`<div class="stars">${'★'.repeat(pct>=100?3:pct>=90?2:pct>=80?1:0)}${'☆'.repeat(3-(pct>=100?3:pct>=90?2:pct>=80?1:0))}</div>`:''}<div>${msg}</div></div>${teamHtml}
  <div class="btnrow">${v.mode==='level'?`<button class="btn primary" data-act="gQuiz" data-l="${Math.min(10,G.st.levels[v.src]||1)}">${(G.st.levels[v.src]||1)>v.level?'Next level ›':'Try again'}</button>`:''}${v.players?'<button class="btn primary" data-act="gTeamShare">↗ Share results</button>':''}<button class="btn" data-act="gBack">Back to games</button></div>
  ${v.answers.some(a=>!a.ok)?`<h3>Review your mistakes</h3><div class="list">${v.answers.filter(a=>!a.ok).map(a=>`<div class="card"><div class="small">${esc(a.q.q).replace(/\n/g,'<br>')}</div><div class="small bad">Your answer: ${esc(a.picked)}</div><div class="small okc">Correct: ${esc(a.q.a)}</div><div class="small muted">${esc(a.q.ex)}${a.q.ref?' · 📄 '+esc(a.q.ref):''}</div></div>`).join('')}</div>`:''}`;
  S.gv.render=()=>{};}
function levelQuiz(l){const src=curSrc();const qs=pickForLevel(src,l,10);if(qs.length<5){toast('Not enough questions for this source yet.',4000);return;}startQuiz({mode:'level',src,level:l,title:`${SRC_LBL[src]} · Level ${l} ${LEVEL_NAMES[l-1]}`,questions:qs,time:levelTime(l)});}
function dailyQuiz(){const t=todayStr();const src=curSrc();let p=pool(src);if(p.length<5)p=pool('mix');const qs=seededShuffle(p.sort((a,b)=>a.id.localeCompare(b.id)),t+src).slice(0,5);startQuiz({mode:'daily',title:'Daily challenge · '+fmtDate(t),questions:qs,time:0});}

/* ---- TEAM ---- */
function teamSetup(){S.gv={type:'teamset',render:()=>{main.innerHTML=gHead('👥 Team Mode')+`<div class="panel"><div class="small">Pass the phone around at a toolbox talk. Each player answers in turn; a scoreboard appears at the end.</div>
  <div class="form" style="margin-top:10px">${[1,2,3,4,5,6].map(i=>`<label>Player ${i}${i>2?' (optional)':''}<input id="tp${i}" value="${esc((S.gTeam||[])[i-1]||'')}" placeholder="Name"></label>`).join('')}
  <label>Questions from<select id="tsrc">${Object.entries(SRC_LBL).map(([k,v])=>`<option value="${k}" ${curSrc()===k?'selected':''}>${v}</option>`).join('')}</select></label>
  <label>Questions per player<select id="tn"><option>3</option><option selected>5</option><option>10</option></select></label>
  <label>Difficulty<select id="tl"><option value="2">Easy</option><option value="5" selected>Medium</option><option value="8">Hard</option></select></label></div>
  <div class="btnrow"><button class="btn primary" data-act="gTeamGo">Start team game</button></div></div>`;}};render();}
function teamGo(){const names=[1,2,3,4,5,6].map(i=>($('#tp'+i).value||'').trim()).filter(Boolean);if(names.length<2){toast('Enter at least 2 player names');return;}S.gTeam=names;
  const src=$('#tsrc').value,n=+$('#tn').value,l=+$('#tl').value;const qs=pickForLevel(src,l,names.length*n);if(qs.length<names.length){toast('Not enough questions for this source.');return;}
  const per=Math.floor(qs.length/names.length);startQuiz({mode:'team',title:'Team quiz',questions:qs.slice(0,per*names.length),players:names,time:0});}

/* ---- TRUE / FALSE RUSH ---- */
const fillT=(t,v)=>t.replace('{A}',(!t.startsWith('{A}')&&/^[A-Z][a-z]/.test(v))?v[0].toLowerCase()+v.slice(1):v);
function tfItems(maxLen){const okL=q=>!maxLen||(q.s.length+Math.max(String(q.a).length,...q.w.map(x=>String(x).length)))<=maxLen;let p=fresh(pool(curSrc()).filter(q=>q.s&&okL(q)),q=>'T'+q.id,30);if(p.length<15)p=p.concat(shuffle(pool('mix').filter(q=>q.s&&okL(q)&&q.src!=='DOC')).slice(0,30));if(p.length<5)p=pool('mix').filter(q=>q.s&&(q.src!=='DOC'||q.lvl===3));p=shuffle(p);markSeen(p.slice(0,30).map(q=>'T'+q.id));return p.map(q=>{const t=Math.random()<0.5;const val=t?q.a:q.w[Math.floor(Math.random()*q.w.length)];return {q,stmt:fillT(q.s,val),truth:t};});}
function startTF(o){o=o||{};const T=o.time||60;S.gv={type:'tf',items:tfItems(o.maxLen),i:0,score:0,left:T,total:T,fb:'',render:renderTF};render();}
function renderTF(){const v=S.gv;stopGameTimers();if(v.left<=0||v.i>=v.items.length)return tfEnd();const it=v.items[v.i];
  main.innerHTML=gHead('⚡ True or False Rush',`<b id="tfT">${v.left}s</b>`)+`<div class="tbar"><div id="tfill" style="width:${v.left/(v.total||60)*100}%"></div></div><div class="panel qcard center"><div class="small muted">Score: <b>${v.score}</b></div><div class="qtext big2">${esc(it.stmt)}</div>
  <div class="tfb"><button class="btn tfbtn yes" data-act="gTFA" data-v="1">✓ TRUE</button><button class="btn tfbtn no" data-act="gTFA" data-v="0">✗ FALSE</button></div><div class="small ${v.fbok?'okc':'bad'}" style="min-height:36px">${v.fb}</div></div>`;
  G.timer=setInterval(()=>{v.left--;const t=$('#tfT'),f=$('#tfill');if(!t){stopGameTimers();return;}t.textContent=v.left+'s';f.style.width=(v.left/(v.total||60)*100)+'%';if(v.left<=0){stopGameTimers();tfEnd();}},1000);}
async function answerTF(val){const v=S.gv;const it=v.items[v.i];const ok=(val==='1')===it.truth;if(ok)v.score++;v.fbok=ok;v.fb=ok?'✅ Correct':'❌ '+(it.truth?'It was TRUE.':'False. Correct: '+esc(fillT(it.q.s,it.q.a)));await recordAnswer(it.q,ok);v.i++;const l=v.left;renderTF();v.left=l;}
async function tfEnd(){const v=S.gv;if(v.jl){G.st.games++;return journeyEnd(v,Math.round(Math.min(1,v.score/(v.goal||10))*100));}G.st.games++;G.st.best.tf=Math.max(G.st.best.tf||0,v.score);await checkBadges();main.innerHTML=gHead('⚡ True or False Rush')+`<div class="panel result"><div class="big">⚡</div><div class="score">${v.score} correct</div><div class="small muted">Best: ${G.st.best.tf}</div></div><div class="btnrow"><button class="btn primary" data-act="gTF">Play again</button><button class="btn" data-act="gBack">Back</button></div>`;S.gv.render=()=>{};}

/* ---- WORD SEARCH ---- */
const topicsOfTerms=()=>[...new Set(termsFor().map(t=>t[2]))];
function startWS(topic){const N=11;const TL=termsFor();const cand=shuffle(TL.filter(t=>(!topic||t[2]===topic)&&t[0].length<=N&&t[0].length>=3));let words=cand.slice(0,topic?8:8);if(words.length<5)words=words.concat(shuffle(TL.filter(t=>t[0].length<=N&&!words.includes(t))).slice(0,8-words.length));
  const grid=Array.from({length:N},()=>Array(N).fill(''));const dirs=[[0,1],[1,0],[1,1],[-1,1]];const placed=[];
  for(const w of words){const W=w[0];let ok=false;for(let t=0;t<200&&!ok;t++){const[dr,dc]=dirs[Math.floor(Math.random()*dirs.length)];const r0=Math.floor(Math.random()*N),c0=Math.floor(Math.random()*N);const re=r0+dr*(W.length-1),ce=c0+dc*(W.length-1);if(re<0||re>=N||ce<0||ce>=N)continue;
      let fit=true;for(let k=0;k<W.length;k++){const ch=grid[r0+dr*k][c0+dc*k];if(ch&&ch!==W[k]){fit=false;break;}}if(!fit)continue;for(let k=0;k<W.length;k++)grid[r0+dr*k][c0+dc*k]=W[k];placed.push({w:W,h:w[1],cells:Array.from({length:W.length},(_,k)=>(r0+dr*k)*N+c0+dc*k)});ok=true;}}
  const AB='ABCDEFGHIJKLMNOPRSTUVWY';for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(!grid[r][c])grid[r][c]=AB[Math.floor(Math.random()*AB.length)];
  S.gv={type:'ws',N,grid,words:placed,found:[],sel:null,topic,t0:Date.now(),render:renderWS};render();}
function renderWS(){const v=S.gv;const foundCells=new Set(v.words.filter(w=>v.found.includes(w.w)).flatMap(w=>w.cells));
  main.innerHTML=gHead('🔍 Word Search'+(v.topic?' · '+esc(v.topic):''),`<span class="small muted">${v.found.length}/${v.words.length}</span>`)+`
  <div class="small muted" style="margin-bottom:6px">Tap the first letter, then the last letter of a word (across, down or diagonal).</div>
  <div class="wsgrid" style="grid-template-columns:repeat(${v.N},1fr)">${v.grid.flat().map((ch,i)=>`<button class="wsc ${foundCells.has(i)?'f':''} ${v.sel===i?'s':''}" data-act="gWSc" data-i="${i}">${ch}</button>`).join('')}</div>
  <div class="wswords">${v.words.map(w=>`<span class="${v.found.includes(w.w)?'done':''}" title="${esc(w.h)}">${w.w}</span>`).join('')}</div>
  <div class="btnrow"><select id="wsTopic" style="width:auto"><option value="">Random topics</option>${topicsOfTerms().map(t=>`<option ${t===v.topic?'selected':''}>${esc(t)}</option>`).join('')}</select><button class="btn sm" data-act="gWS">New puzzle</button></div>`;
  const ts=$('#wsTopic');ts.onchange=()=>startWS(ts.value||null);}
async function tapWS(i){const v=S.gv;if(v.sel===null){v.sel=i;return renderWS();}const a=v.sel,b=i;v.sel=null;if(a===b)return renderWS();const N=v.N;const r1=Math.floor(a/N),c1=a%N,r2=Math.floor(b/N),c2=b%N;const dr=Math.sign(r2-r1),dc=Math.sign(c2-c1);const len=Math.max(Math.abs(r2-r1),Math.abs(c2-c1))+1;
  if(!(r1===r2||c1===c2||Math.abs(r2-r1)===Math.abs(c2-c1))){toast('Select in a straight line');return renderWS();}
  const cells=Array.from({length:len},(_,k)=>(r1+dr*k)*N+c1+dc*k);const key=cells.join(','),rkey=[...cells].reverse().join(',');const w=v.words.find(w=>!v.found.includes(w.w)&&(w.cells.join(',')===key||w.cells.join(',')===rkey));
  if(w){v.found.push(w.w);toast('✅ '+w.w+': '+w.h,2500);if(v.found.length===v.words.length){G.st.games++;G.st.wsDone++;const s=Math.round((Date.now()-v.t0)/1000);G.st.best.ws=G.st.best.ws?Math.min(G.st.best.ws,s):s;await checkBadges();renderWS();setTimeout(()=>{if(S.gv===v)main.insertAdjacentHTML('afterbegin',`<div class="panel result"><div class="big">🎉</div><div class="score">All words found in ${s}s</div><div class="small muted">Best: ${G.st.best.ws}s</div></div>`);},50);return;}}else toast('Not a word from the list');renderWS();}

/* ---- UNSCRAMBLE ---- */
function startUn(){const wl=shuffle(fresh(termsFor().filter(t=>t[0].length>=4&&t[0].length<=10),t=>'U:'+t[0],10)).slice(0,10);markSeen(wl.map(t=>'U:'+t[0]));S.gv={type:'un',words:wl,i:0,score:0,built:[],render:renderUn};nextUn();}
function nextUn(){const v=S.gv;if(v.i>=v.words.length)return unEnd();const W=v.words[v.i][0];let sc;do{sc=shuffle(W.split(''));}while(sc.join('')===W&&W.length>1);v.tiles=sc.map((ch,k)=>({ch,k,used:false}));v.built=[];v.fb='';render();}
function renderUn(){const v=S.gv;const w=v.words[v.i];main.innerHTML=gHead('🔤 Unscramble',`<span class="small muted">${v.i+1}/${v.words.length} · Score ${v.score}</span>`)+`<div class="panel qcard center"><div class="small muted">Hint (${esc(w[3]||w[2])})</div><div class="qtext">${esc(w[1])}</div>
  <div class="ubuilt">${w[0].split('').map((_,k)=>`<span class="uslot">${v.built[k]!==undefined?v.tiles[v.built[k]].ch:''}</span>`).join('')}</div>
  <div class="utiles">${v.tiles.map((t,k)=>`<button class="utile" ${t.used?'disabled':''} data-act="gUnT" data-k="${k}">${t.ch}</button>`).join('')}</div>
  <div class="small ${v.fbok?'okc':'bad'}" style="min-height:22px">${v.fb||''}</div>
  <div class="btnrow" style="justify-content:center"><button class="btn sm" data-act="gUnB">⌫ Undo</button><button class="btn sm" data-act="gUnS">Show answer</button></div></div>`;}
async function tapUn(k){const v=S.gv;if(v.tiles[k].used)return;v.tiles[k].used=true;v.built.push(k);const W=v.words[v.i][0];
  if(v.built.length===W.length){const guess=v.built.map(x=>v.tiles[x].ch).join('');if(guess===W){v.score++;await recordAnswer({src:'GEN'},true);v.fbok=true;v.fb='✅ '+W;renderUn();setTimeout(()=>{if(S.gv===v){v.i++;nextUn();}},900);return;}v.fbok=false;v.fb='❌ Not quite, try again';v.tiles.forEach(t=>t.used=false);v.built=[];}renderUn();}
async function unEnd(){const v=S.gv;if(v.jl){G.st.games++;return journeyEnd(v,Math.round(v.score/v.words.length*100));}G.st.games++;G.st.best.un=Math.max(G.st.best.un||0,v.score);await checkBadges();main.innerHTML=gHead('🔤 Unscramble')+`<div class="panel result"><div class="big">🔤</div><div class="score">${v.score}/${v.words.length}</div></div><div class="btnrow"><button class="btn primary" data-act="gUn">Play again</button><button class="btn" data-act="gBack">Back</button></div>`;S.gv.render=()=>{};}

/* ---- GUESS THE WORD ---- */
function startGW(){const wl=shuffle(fresh(termsFor().filter(t=>t[0].length>=4),t=>'G:'+t[0],8)).slice(0,8);markSeen(wl.map(t=>'G:'+t[0]));S.gv={type:'gw',words:wl,i:0,score:0,render:renderGW};nextGW();}
function nextGW(){const v=S.gv;if(v.i>=v.words.length)return gwEnd();v.guessed=[];v.miss=0;v.over=false;render();}
function renderGW(){const v=S.gv;const W=v.words[v.i][0];const shown=W.split('').map(ch=>v.guessed.includes(ch)||v.over?ch:'_');const won=!shown.includes('_')&&!v.over;const lost=v.miss>=6;
  main.innerHTML=gHead('❓ Guess the Word',`<span class="small muted">${v.i+1}/${v.words.length} · Score ${v.score}</span>`)+`<div class="panel qcard center"><div class="small muted">Hint (${esc(v.words[v.i][3]||v.words[v.i][2])})</div><div class="qtext">${esc(v.words[v.i][1])}</div>
  <div class="gwword">${shown.map(c=>`<span>${c}</span>`).join('')}</div>
  <div class="small">Safety meter</div><div class="meter"><div style="width:${(6-v.miss)/6*100}%;background:${v.miss>=4?'var(--bad)':v.miss>=2?'#E0A400':'var(--ok)'}"></div></div>
  ${won||v.over?`<div class="${won?'okc':'bad'}" style="margin:8px 0">${won?'✅ Well done!':'❌ The word was '+W}</div><button class="btn primary" data-act="gGWN">Next ›</button>`:`<div class="kbd">${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(ch=>`<button ${v.guessed.includes(ch)?'disabled':''} class="${v.guessed.includes(ch)?(W.includes(ch)?'hit':'miss'):''}" data-act="gGWL" data-c="${ch}">${ch}</button>`).join('')}</div>`}</div>`;}
async function tapGW(ch){const v=S.gv;if(v.over||v.guessed.includes(ch))return;v.guessed.push(ch);const W=v.words[v.i][0];if(!W.includes(ch))v.miss++;
  const won=W.split('').every(c=>v.guessed.includes(c));if(won){v.score++;await recordAnswer({src:'GEN'},true);}else if(v.miss>=6){v.over=true;await recordAnswer({src:'GEN'},false);}renderGW();}
async function gwEnd(){const v=S.gv;if(v.jl){G.st.games++;return journeyEnd(v,Math.round(v.score/v.words.length*100));}G.st.games++;G.st.best.gw=Math.max(G.st.best.gw||0,v.score);await checkBadges();main.innerHTML=gHead('❓ Guess the Word')+`<div class="panel result"><div class="big">❓</div><div class="score">${v.score}/${v.words.length}</div></div><div class="btnrow"><button class="btn primary" data-act="gGW">Play again</button><button class="btn" data-act="gBack">Back</button></div>`;S.gv.render=()=>{};}

/* ---- MATCH PAIRS & MEMORY ---- */
function pairSets(){const src=curSrc();const s={};const dp=docPairs();if(src!=='gen'&&src!=='qe'&&dp.length>=6)s['My rules → Numbers']=dp;if(src!=='docs'||!Object.keys(s).length)Object.assign(s,PAIRS);const docs=liveDocs().filter(d=>d.docNo&&effStatus(d)!=='Superseded');if(docs.length>=6)s['My doc no. → Title']=docs.map(d=>[d.docNo,d.title.slice(0,40)]);if(src!=='docs')s['HSE word → Meaning']=TERMS.map(t=>[t[0],t[1]]);return s;}
function startMatch(set){const sets=pairSets();set=set||S.gMatchSet;if(!sets[set])set=Object.keys(sets)[0];S.gMatchSet=set;const ps=shuffle(sets[set]).slice(0,6);
  S.gv={type:'match',set,ps,left:shuffle(ps.map((p,i)=>({t:p[0],i}))),right:shuffle(ps.map((p,i)=>({t:p[1],i}))),selL:null,done:[],miss:0,wrong:null,render:renderMatch};render();}
function renderMatch(){const v=S.gv;const sets=Object.keys(pairSets());const fin=v.done.length===v.ps.length;
  main.innerHTML=gHead('🔗 Match Pairs',`<span class="small muted">Mistakes: ${v.miss}</span>`)+`<div class="btnrow" style="margin-top:0;${v.jl?'display:none':''}"><select id="mSet" style="width:auto">${sets.map(s=>`<option ${s===v.set?'selected':''}>${esc(s)}</option>`).join('')}</select><button class="btn sm" data-act="gMatch">New round</button></div>
  ${fin?`<div class="panel result"><div class="big">🎉</div><div class="score">All matched with ${v.miss} mistake${v.miss===1?'':'s'}</div></div>`:'<div class="small muted" style="margin:6px 0">Tap an item on the left, then its match on the right.</div>'}
  <div class="mgrid"><div>${v.left.map(x=>`<button class="mitem ${v.done.includes(x.i)?'ok':''} ${v.selL===x.i?'sel':''} ${v.wrong&&v.wrong[0]===x.i?'bad':''}" ${v.done.includes(x.i)?'disabled':''} data-act="gML" data-i="${x.i}">${esc(x.t)}</button>`).join('')}</div>
  <div>${v.right.map(x=>`<button class="mitem ${v.done.includes(x.i)?'ok':''} ${v.wrong&&v.wrong[1]===x.i?'bad':''}" ${v.done.includes(x.i)?'disabled':''} data-act="gMR" data-i="${x.i}">${esc(x.t)}</button>`).join('')}</div></div>`;
  const ms=$('#mSet');ms.onchange=()=>startMatch(ms.value);}
async function tapMatch(side,i){const v=S.gv;v.wrong=null;if(side==='L'){v.selL=i;return renderMatch();}if(v.selL===null){toast('Tap the left item first');return;}
  if(v.selL===i){v.done.push(i);await recordAnswer({src:'GEN'},true);}else{v.miss++;v.wrong=[v.selL,i];await recordAnswer({src:'GEN'},false);}v.selL=null;
  if(v.done.length===v.ps.length){G.st.games++;if(v.jl){renderMatch();setTimeout(()=>{if(S.gv===v)journeyEnd(v,v.miss<=1?100:v.miss<=3?85:v.miss<=6?70:50);},600);return;}await checkBadges();}renderMatch();if(v.wrong)setTimeout(()=>{if(S.gv===v){v.wrong=null;renderMatch();}},700);}
function startMem(set){const sets=pairSets();set=set||S.gMemSet;if(!sets[set])set=Object.keys(sets)[0];S.gMemSet=set;const ps=shuffle(sets[set]).slice(0,6);
  S.gv={type:'mem',set,cards:shuffle(ps.flatMap((p,i)=>[{t:p[0],i,side:0},{t:p[1],i,side:1}])),open:[],done:[],moves:0,lock:false,render:renderMem};render();}
function renderMem(){const v=S.gv;const sets=Object.keys(pairSets());const fin=v.done.length*2===v.cards.length;
  main.innerHTML=gHead('🃏 Memory Cards',`<span class="small muted">Moves: ${v.moves}</span>`)+`<div class="btnrow" style="margin-top:0;${v.jl?'display:none':''}"><select id="memSet" style="width:auto">${sets.map(s=>`<option ${s===v.set?'selected':''}>${esc(s)}</option>`).join('')}</select><button class="btn sm" data-act="gMem">New game</button></div>
  ${fin?`<div class="panel result"><div class="big">🎉</div><div class="score">Done in ${v.moves} moves</div><div class="small muted">Best: ${G.st.best.mem||v.moves}</div></div>`:''}
  <div class="memgrid">${v.cards.map((c,k)=>{const up=v.open.includes(k)||v.done.includes(c.i);return `<button class="memc ${up?'up':''} ${v.done.includes(c.i)?'ok':''}" data-act="gMemC" data-k="${k}">${up?esc(c.t):'🦺'}</button>`;}).join('')}</div>`;
  const ms=$('#memSet');ms.onchange=()=>startMem(ms.value);}
async function tapMem(k){const v=S.gv;const c=v.cards[k];if(v.lock||v.open.includes(k)||v.done.includes(c.i))return;v.open.push(k);
  if(v.open.length===2){v.moves++;const[a,b]=v.open.map(x=>v.cards[x]);if(a.i===b.i){v.done.push(a.i);v.open=[];if(v.done.length*2===v.cards.length){G.st.games++;if(v.jl){const r=v.moves/(v.cards.length/2);renderMem();setTimeout(()=>{if(S.gv===v)journeyEnd(v,r<=1.6?100:r<=2.2?85:r<=3?70:50);},700);return;}G.st.best.mem=G.st.best.mem?Math.min(G.st.best.mem,v.moves):v.moves;await checkBadges();}}
    else{v.lock=true;renderMem();setTimeout(()=>{if(S.gv===v){v.open=[];v.lock=false;renderMem();}},900);return;}}renderMem();}

/* ---- FLASHCARDS ---- */
function startFlash(deck){deck=deck||S.gDeck||({docs:'docs',gen:'gen',qe:'qe',mix:'qe'})[curSrc()];S.gDeck=deck;let cards;if(deck==='terms')cards=termsFor().map(t=>({id:'T:'+t[0],front:t[1],back:t[0],ref:t[3]||t[2]}));else cards=pool(deck,1).map(q=>({id:q.id,front:q.q,back:q.a,ex:q.ex,ref:q.ref}));
  const known=G.st.flash[deck]||[];cards=shuffle(cards.filter(c=>!known.includes(c.id))).concat(shuffle(cards.filter(c=>known.includes(c.id))));S.gv={type:'flash',deck,cards,i:0,flip:false,render:renderFlash};render();}
function renderFlash(){const v=S.gv;const decks={qe:'QatarEnergy',gen:'General HSE',docs:'My documents',terms:'HSE words'};if(pool('study',1).length)decks.study='📖 Study materials';if(pool('neb',1).length)decks.neb='🎓 NEBOSH';const known=(G.st.flash[v.deck]||[]).length;
  if(!v.cards.length){main.innerHTML=gHead('📇 Flashcards')+'<div class="card empty">No cards in this deck yet.</div>';return;}const c=v.cards[v.i%v.cards.length];
  main.innerHTML=gHead('📇 Flashcards',`<span class="small muted">Known ${known}/${v.cards.length}</span>`)+`<div class="seg">${Object.entries(decks).map(([k,n])=>`<button class="${v.deck===k?'on':''}" data-act="gFlashD" data-d="${k}">${n}</button>`).join('')}</div>
  <button class="fcard ${v.flip?'back':''}" data-act="gFlip">${v.flip?`<div class="fa">${esc(c.back)}</div>${c.ex?`<div class="small">${esc(c.ex)}</div>`:''}${c.ref?`<div class="small muted" style="margin-top:6px">📄 ${esc(c.ref)}</div>`:''}`:`<div>${esc(c.front).replace(/\n/g,'<br>')}</div><div class="small muted" style="margin-top:10px">Tap to see the answer</div>`}</button>
  <div class="btnrow" style="justify-content:center"><button class="btn" data-act="gFlashA">↻ Again</button><button class="btn primary" data-act="gFlashK">✓ I know it</button></div>`;}
async function flashMark(knew){const v=S.gv;const c=v.cards[v.i%v.cards.length];const arr=G.st.flash[v.deck]=G.st.flash[v.deck]||[];if(knew&&!arr.includes(c.id))arr.push(c.id);if(!knew){const j=arr.indexOf(c.id);if(j>=0)arr.splice(j,1);}await saveG();v.i++;v.flip=false;renderFlash();}

/* ---- question bank browser & export ---- */
function renderBank(){const v=S.gv;const all=[...QE_BANK,...GEN_BANK,...docQuestions()];const h=new Set(G.st.hidden);const q=(v.q||'').toLowerCase();
  const list=all.filter(x=>(v.src==='all'||x.src===v.src)&&(!q||(x.q+' '+x.a+' '+x.topic+' '+x.ref).toLowerCase().includes(q)));
  const nDF=liveDocs().filter(d=>d.fileId&&d.textV!==4).length;main.innerHTML=gHead('📋 Question bank',`<span class="small muted">${list.length} questions</span>`)+`<div class="panel"><div class="small">Built-in: <b>${QE_BANK.length}</b> QatarEnergy (QP-REG-S-001) · <b>${GEN_BANK.length}</b> general HSE &amp; Qatar law · <b>${docQuestions().length}</b> from your documents${G.st.hidden.length?` · ${G.st.hidden.length} hidden`:''}. Hide any question that doesn't match your site procedures.</div><div class="btnrow"><button class="btn sm" data-act="gBankX">Export questions to Excel</button>${nDF?`<button class="btn sm primary" data-act="gReadDocs">📚 Read my documents (${nDF})</button>`:''}</div></div><div class="toolbar"><input id="bq" class="search" placeholder="🔍 Search questions…" value="${esc(v.q||'')}"><select id="bsrc" style="width:auto">${[['all','All'],['QE','QatarEnergy'],['GEN','General'],['DOC','My documents']].map(([k,n])=>`<option value="${k}" ${v.src===k?'selected':''}>${n}</option>`).join('')}</select></div>
  <div class="list">${list.slice(0,150).map(x=>`<div class="card ${h.has(x.id)?'older':''}"><div class="small muted">${esc(x.topic)} · Level ${x.lvl===1?'easy':x.lvl===2?'medium':'hard'}${h.has(x.id)?' · <b>hidden</b>':''}</div><div class="small"><b>${esc(x.q).replace(/\n/g,'<br>')}</b></div><div class="small okc">✓ ${esc(x.a)}</div>${x.ref?`<div class="small muted">📄 ${esc(x.ref)}</div>`:''}<div class="btnrow" style="margin-top:6px"><button class="btn sm" data-act="gHideT" data-id="${esc(x.id)}">${h.has(x.id)?'Show again':'🚫 Hide'}</button></div></div>`).join('')}${list.length>150?'<div class="small muted">Showing first 150. Use search to narrow down.</div>':''}</div>`;
  const bq=$('#bq');bq.oninput=()=>{v.q=bq.value;const pos=bq.selectionStart;renderBank();const n=$('#bq');n.focus();n.setSelectionRange(pos,pos);};$('#bsrc').onchange=e=>{v.src=e.target.value;renderBank();};}
async function exportBank(){const all=[...QE_BANK,...GEN_BANK,...docQuestions()];const h=new Set(G.st.hidden);
  const rows=all.map(x=>({tone:h.has(x.id)?'old':'none',v:[x.id,x.src==='QE'?'QatarEnergy':x.src==='DOC'?'My documents':'General',x.topic,x.lvl===1?'Easy':x.lvl===2?'Medium':'Hard',x.q,x.a,x.w[0]||'',x.w[1]||'',x.w[2]||'',x.ex,x.ref,h.has(x.id)?'Hidden':'']}));
  const blob=await buildXlsx([{name:'Questions',cols:[{h:'ID',w:12},{h:'Source',w:13},{h:'Topic',w:16},{h:'Difficulty',w:10},{h:'Question',w:60},{h:'Correct answer',w:30},{h:'Wrong 1',w:24},{h:'Wrong 2',w:24},{h:'Wrong 3',w:24},{h:'Explanation',w:50},{h:'Reference',w:45},{h:'Status',w:9}],rows}]);
  const f=new File([blob],`MiniHSE_Questions_${stamp()}.xlsx`,{type:blob.type});pendingBackup=f;showModal2(`<h3 style="margin-top:0">✅ Question bank ready</h3><div class="small">${rows.length} questions</div><div class="btnrow"><button class="btn primary" data-act="bkDl">⬇ Save file</button><button class="btn" data-act="close2">Close</button></div>`);}

/* ---- resume games after leaving the app ---- */
const GV_RENDER=()=>({quiz:renderQuiz,tf:renderTF,ws:renderWS,un:renderUn,gw:renderGW,match:renderMatch,mem:renderMem,flash:renderFlash});
let saving=false;
async function saveSession(){if(saving)return;saving=true;try{const v=S.gv,map=GV_RENDER();
  if(v&&map[v.type]&&v.render===map[v.type]){const data={};for(const k in v)if(typeof v[k]!=='function')data[k]=v[k];await dbPut('kv',{key:'gameSession',value:{at:Date.now(),view:S.view,src:S.gSrc||'mix',project:S.dev.activeProject,gv:data}});}
  else await dbDel('kv','gameSession');}catch(e){console.warn('save game',e);}saving=false;}
async function restoreSession(){try{const r=await dbGet('kv','gameSession');if(!r||!r.value||Date.now()-r.value.at>14*864e5)return false;const x=r.value,map=GV_RENDER();
  if(!x.gv||!map[x.gv.type]||(x.project&&x.project!==S.dev.activeProject))return false;if(!G.st)await loadG();x.gv.render=map[x.gv.type];S.gv=x.gv;S.gSrc=x.src;if(x.view==='game')S.view='game';return true;}catch(e){console.warn('restore game',e);return false;}}
setInterval(()=>{if(S.gv&&S.unlocked)saveSession();},5000);
window.addEventListener('pagehide',()=>{if(S.gv)saveSession();});

/* ---- game actions ---- */
async function gameAct(act,a){const r=await gameAct0(act,a);if(r)setTimeout(saveSession,500);return r;}
async function gameAct0(act,a){switch(act){
  case 'gJOpen':jOpen(+a.dataset.l);return true;case 'gSaga':{const p=document.querySelector('.jpanel');if(p)p.scrollIntoView({behavior:'smooth',block:'start'});return true;}case 'gBadges':{const h=$('#gBadgesH');if(h)h.scrollIntoView({behavior:'smooth',block:'start'});return true;}case 'gJAll':J_ALL=!J_ALL;renderGames();return true;case 'gJPlay':jPlay(+a.dataset.l);return true;
  case 'gBack':S.gv=null;render();return true;
  case 'gSrc':S.gSrc=a.dataset.s;G.st.src=a.dataset.s;await saveG();render();return true;
  case 'gQuiz':levelQuiz(+a.dataset.l);return true;
  case 'gDaily':dailyQuiz();return true;
  case 'gAns':answerQuiz(+a.dataset.k);return true;
  case 'gNext':S.gv.i++;S.gv.picked=null;S.gv.tleft=null;renderQuiz();window.scrollTo(0,0);return true;
  case 'gHide':case 'gHideT':{const id=a.dataset.id;const i=G.st.hidden.indexOf(id);if(i>=0)G.st.hidden.splice(i,1);else G.st.hidden.push(id);await saveG();toast(i>=0?'Question shown again':'Question hidden. It won\'t appear in games');if(act==='gHideT')renderBank();return true;}
  case 'gTF':startTF();return true;case 'gTFA':answerTF(a.dataset.v);return true;
  case 'gWS':startWS(($('#wsTopic')||{}).value||null);return true;case 'gWSc':tapWS(+a.dataset.i);return true;
  case 'gUn':startUn();return true;case 'gUnT':tapUn(+a.dataset.k);return true;
  case 'gUnB':{const v=S.gv;const k=v.built.pop();if(k!==undefined)v.tiles[k].used=false;v.fb='';renderUn();return true;}
  case 'gUnS':{const v=S.gv;v.fbok=false;v.fb='Answer: '+v.words[v.i][0];renderUn();await recordAnswer({src:'GEN'},false);setTimeout(()=>{if(S.gv===v){v.i++;nextUn();}},1500);return true;}
  case 'gGW':startGW();return true;case 'gGWL':tapGW(a.dataset.c);return true;case 'gGWN':S.gv.i++;nextGW();return true;
  case 'gMatch':startMatch(($('#mSet')||{}).value);return true;case 'gML':tapMatch('L',+a.dataset.i);return true;case 'gMR':tapMatch('R',+a.dataset.i);return true;
  case 'gMem':startMem(($('#memSet')||{}).value);return true;case 'gMemC':tapMem(+a.dataset.k);return true;
  case 'gFlash':startFlash();return true;case 'gFlashD':startFlash(a.dataset.d);return true;case 'gFlip':S.gv.flip=!S.gv.flip;renderFlash();return true;
  case 'gFlashK':flashMark(true);return true;case 'gFlashA':flashMark(false);return true;
  case 'gTeam':teamSetup();return true;case 'gTeamGo':teamGo();return true;
  case 'gTeamShare':{const t=S.gv.teamText||'';try{if(navigator.share){await navigator.share({title:'Team quiz results',text:t});return true;}}catch(e){if(e.name==='AbortError')return true;}try{await navigator.clipboard.writeText(t);toast('Results copied. Paste in WhatsApp');}catch(e){showModal2(`<textarea rows="8">${esc(t)}</textarea><div class="btnrow"><button class="btn" data-act="close2">Close</button></div>`);}return true;}
  case 'gBank':if(ROLE!=='owner')return true;S.gv={type:'bank',src:'all',q:'',render:renderBank};render();return true;
  case 'gBankX':if(ROLE!=='owner')return true;exportBank();return true;
  case 'gReadDocs':readDocsForGames();return true;
  case 'gRebuild':DQ.per={};dqReset();DT.key='';renderGames();toast('Rebuilding questions…',2000);return true;}
  return false;}
