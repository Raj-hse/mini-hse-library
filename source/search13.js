/* ===== v1.3: search inside documents ===== */
const QSTOP=new Set('the a an of for to in on at by and or is are was be what which who whom how when where why do does did about tell me show give details detail info information please any all with from that this it its as procedure procedures document documents'.split(' '));
const FT={key:'',lower:new Map(),vocab:null,timer:null,seq:0};
function ftDocs(folder,src){return (src==='cat'?catDocs():liveDocs()).filter(d=>d.text&&(!folder||d.type===folder));}
function ftPrepare(docs){const key=S.dev.activeProject+'|'+(docs[0]?docs[0].id:'')+'|'+docs.length+'|'+docs.reduce((m,d)=>m+(d.text||'').length+(d.updatedAt||0)%997,0);if(FT.key===key)return;FT.key=key;FT.lower=new Map();FT.vocab=new Map();
  for(const d of docs){const lo=d.text.replace(/\f/g,'\n').toLowerCase();FT.lower.set(d.id,lo);for(const w of lo.match(/[a-z][a-z0-9-]{2,}/g)||[])FT.vocab.set(w,(FT.vocab.get(w)||0)+1);}}
function lev(a,b,max){if(Math.abs(a.length-b.length)>max)return max+1;const v=Array(b.length+1).fill(0).map((_,i)=>i);for(let i=1;i<=a.length;i++){let prev=v[0];v[0]=i;let best=v[0];for(let j=1;j<=b.length;j++){const t=v[j];v[j]=Math.min(v[j]+1,v[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));prev=t;if(v[j]<best)best=v[j];}if(best>max)return max+1;}return v[b.length];}
function ftTerms(q){const raw=(q.toLowerCase().match(/[a-z0-9][a-z0-9.%/-]*/g)||[]).filter(w=>!QSTOP.has(w));const terms=[];let corrected=false;
  for(const w of raw){let use=w;if(FT.vocab&&!FT.vocab.has(w)&&![...FT.vocab.keys()].some(k=>k.startsWith(w))&&w.length>=5&&!/\d/.test(w)){const max=w.length>=11?4:w.length>=8?3:w.length>=6?2:1;let best=null,bd=max+1,bf=0;
      for(const [k,f] of FT.vocab){if(Math.abs(k.length-w.length)>max||k[0]!==w[0])continue;const dd=lev(w,k,max);if(dd<bd||(dd===bd&&f>bf)){bd=dd;best=k;bf=f;}}if(best&&bd<=max){use=best;corrected=true;}}
    const stem=use.length>5?use.replace(/(ing|ed|es|s|ly|al|ion|ions)$/,''):use;terms.push({w:use,stem:stem.length>=3?stem:use});}
  return {terms,corrected,shown:terms.map(t=>t.w).join(' ')};}
function pageAt(text,idx){let p=1;for(let i=text.indexOf('\f');i>=0&&i<idx;i=text.indexOf('\f',i+1))p++;return text.includes('\f')?p:0;}
function ftSearch(q,folder,src){const docs=ftDocs(folder,src);ftPrepare(docs);const T=ftTerms(q);if(!T.terms.length)return {T,hits:[]};const phrase=T.terms.map(t=>t.w).join(' ');const res=[];
  for(const d of docs){const lo=FT.lower.get(d.id);if(!lo)continue;const present=T.terms.filter(t=>lo.includes(t.stem));if(!present.length)continue;
    if(T.terms.length>=3&&present.length<Math.ceil(T.terms.length/2))continue;
    const wins=[];const positions=[];for(const t of present){let p=lo.indexOf(t.stem),g=0;while(p>=0&&g++<40){positions.push(p);p=lo.indexOf(t.stem,p+t.stem.length);}}positions.sort((a,b)=>a-b);
    for(const pos of positions.slice(0,160)){let s=pos;for(let k=0;k<220&&s>0;k++){const c=lo[s-1];if(c==='.'&&/\s/.test(lo[s]||'')||c==='\n'&&lo[s-2]==='\n')break;s--;}let e=pos;for(let k=0;k<320&&e<lo.length;k++){if(lo[e]==='.'&&/\s/.test(lo[e+1]||' ')){e++;break;}if(lo[e]==='\n'&&lo[e+1]==='\n')break;e++;}
      if(!wins.some(w=>Math.abs(w.s-s)<40)){const seg=lo.slice(s,e);let sc=0;for(const t of T.terms)if(seg.includes(t.stem))sc+=2+Math.min(t.w.length,8)/4;if(T.terms.length>1&&seg.includes(phrase))sc+=8;
        const nd=T.terms.filter(t=>seg.includes(t.stem)).length;sc+=nd*nd;for(let k=0;k+1<T.terms.length;k++)if(seg.includes(T.terms[k].w+' '+T.terms[k+1].w))sc+=4;
        if(/\b(means|is defined as|refers to|definition|shall|must|required)\b/.test(seg))sc+=1.5;if(/\b(means|is defined as|refers to)\b/.test(seg))sc+=3;if(effStatus(d)==='Superseded')sc*=0.5;wins.push({s,e,sc});}}
    wins.sort((a,b)=>b.sc-a.sc);const top=wins.slice(0,3);if(top.length)res.push({d,best:top[0].sc+present.length,wins:top.map(w=>({...w,page:pageAt(d.text,w.s),text:ftTrim(d.text.replace(/\f/g,'\n').slice(w.s,w.e).replace(/\s+/g,' ').trim(),T.terms)}))});}
  res.sort((a,b)=>b.best-a.best);return {T,hits:res.slice(0,25)};}
function ftTrim(t,terms){const lo=t.toLowerCase();let first=lo.length;for(const x of terms){const i=lo.indexOf(x.stem);if(i>=0&&i<first)first=i;}const head=t.slice(0,first);let cut=0;const re=/(^|\s)(\d+(?:\.\d+)+\.?)\s/g;let m;while((m=re.exec(head)))cut=m.index+m[1].length;if(!cut){const r=head.match(/^.*\bRev\.?\s*[0-9A-Z]{1,3}\s+/);if(r&&r[0].length<first)cut=r[0].length;}return t.slice(cut).trim();}
function ftMark(text,terms){let h=esc(text);for(const t of terms.slice().sort((a,b)=>b.stem.length-a.stem.length)){h=h.replace(new RegExp('('+t.stem.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'[a-z]*)','gi'),'<mark>$1</mark>');}return h;}
function scheduleFT(q,folder,src,elId){elId=elId||'ftRes';clearTimeout(FT['t'+elId]);const el=$('#'+elId);if(!el)return;if(!q||q.trim().length<3){el.innerHTML='';return;}el.innerHTML='<div class="small muted" style="margin-top:12px">🔎 Searching inside documents…</div>';
  FT['s'+elId]=(FT['s'+elId]||0)+1;const my=FT['s'+elId];FT['t'+elId]=setTimeout(()=>{if(my!==FT['s'+elId])return;try{renderFT(q,folder,src,elId);}catch(e){console.error(e);el.innerHTML='';}},350);}
function renderFT(q,folder,src,elId){const el=$('#'+(elId||'ftRes'));if(!el)return;const cat=src==='cat';const {T,hits}=ftSearch(q,folder,src);const unread=cat?0:liveDocs().filter(d=>d.fileId&&d.textV!==4&&(!folder||d.type===folder)).length;
  const btns=(d,p)=>cat?(d.fileId?`<button class="btn sm primary" data-act="catOpen" data-id="${d.cid}">📂 Open${p?' (page '+p+')':''}</button>`:`<button class="btn sm primary" data-act="catReq" data-id="${d.cid}">🙋 Request${p?' (page '+p+')':''}</button>`)+`<button class="btn sm" data-act="catDet" data-id="${d.cid}">Details</button>`:`<button class="btn sm primary" data-act="ftOpen" data-id="${d.id}" data-p="${p||''}">📂 Open${p?' (page '+p+')':''}</button><button class="btn sm" data-open="${d.id}">Details</button>`;
  const ttl=cat?'👥 Found in team catalogue':'🔎 Found inside documents';
  const nm=hits.reduce((n,h)=>n+h.wins.length,0);const scope=folder?'in '+esc(folder):'in all folders';
  if(!hits.length){if(cat){el.innerHTML='';return;}el.innerHTML=`<h3>🔎 Inside documents</h3><div class="card empty small">No matches inside documents ${scope}${T.corrected?` (searched for “${esc(T.shown)}”)`:''}.</div>${unread?`<div class="small warn" style="margin-top:6px">${unread} document(s) haven't been read for search yet. <button class="btn sm" data-act="gReadDocs">📚 Read now</button></div>`:''}`;return;}
  const b=hits[0],bw=b.wins[0];
  el.innerHTML=`<h3>${ttl} <span class="muted small">(${nm} passage${nm===1?'':'s'} in ${hits.length} document${hits.length===1?'':'s'}, ${scope})</span></h3>
  ${T.corrected?`<div class="small muted" style="margin:-4px 0 8px">Showing results for: <b>${esc(T.shown)}</b></div>`:''}
  <div class="ftbest"><div class="small muted">⭐ Best match · ${esc(docLabel(b.d))}${bw.page?' · page '+bw.page:''}</div><div class="ftq">${ftMark(bw.text,T.terms)}</div>
   <div class="btnrow" style="margin-top:6px">${btns(b.d,bw.page)}</div></div>
  <div class="list">${hits.map(h=>`<div class="card ftdoc"><div class="row1"><div class="title">${esc(h.d.title)}</div>${chip(effStatus(h.d))}</div><div class="meta">${esc(h.d.docNo||'No doc no.')} · Rev ${esc(h.d.rev||'-')} · ${esc(h.d.type)}${h.d.dept?' › '+esc(h.d.dept):''}</div>
   ${h.wins.map(w=>`<div class="ftp"><span class="small muted">${w.page?'📄 Page '+w.page:'📄'}</span> ${ftMark(w.text,T.terms)}</div>`).join('')}
   <div class="btnrow" style="margin-top:6px">${btns(h.d,h.wins[0].page)}</div></div>`).join('')}</div>
  ${unread?`<div class="small warn" style="margin-top:8px">${unread} document(s) haven't been fully read for search yet. <button class="btn sm" data-act="gReadDocs">📚 Read now</button></div>`:''}`;}
