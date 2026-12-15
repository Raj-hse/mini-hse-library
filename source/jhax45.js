/* ===== v3.9.5: Export for JHA Builder – text of chosen folders (procedures, method statements, JHAs) in one small file (owner only) ===== */
const JX={sel:null,all:false};
function jxDocs(){const L=(JX.all?allLiveDocs():liveDocs()).filter(d=>typeof effStatus!=='function'||effStatus(d)!=='Superseded');return L;}
function jxFolders(){const m=new Map();for(const d of jxDocs()){const f=d.type||'Other';const o=m.get(f)||{n:0,t:0};o.n++;if(d.text&&d.text.trim().length>=50)o.t++;m.set(f,o);}return [...m.entries()].sort((a,b)=>a[0].localeCompare(b[0]));}
function jxDefault(f){return /proc|method|\bms\b|jha|jsa|risk|work instr|hira/i.test(f);}
function jxPanel(){if(typeof ROLE!=='undefined'&&ROLE==='team')return '';const F=jxFolders();if(!JX.sel)JX.sel=new Set(F.filter(([f])=>jxDefault(f)).map(([f])=>f));
  return `<div class="panel setsec" id="jxPanel"><h3>📤 Export for JHA Builder</h3>
   <div class="small muted">Makes <b>one small text file</b> from the documents in the folders you tick (procedures, method statements, JHAs). Only the <b>words</b> are exported — no files, photos or personal data. Upload that file in <b>HSE Suite</b>, so Claude can prepare JHAs from <b>your company procedures</b>.</div>
   <label class="small" style="display:flex;gap:6px;align-items:center;margin:8px 0"><input type="checkbox" id="jxAllProj" ${JX.all?'checked':''}> All projects (not only <b>${esc(projLabel(curProject()))}</b>)</label>
   <div class="jxl">${F.length?F.map(([f,o])=>`<label class="jxr"><input type="checkbox" data-jxf="${esc(f)}" ${JX.sel.has(f)?'checked':''}><span>${esc(f)}</span><i>${o.n} doc${o.n===1?'':'s'}${o.n-o.t?` · <b class="jxw">${o.n-o.t} no text</b>`:''}</i></label>`).join(''):'<div class="small muted">No documents yet.</div>'}</div>
   <div class="small muted" style="margin-top:6px">“No text” = scanned PDFs or pictures: their words cannot be read, so they are left out.</div>
   <div class="btnrow"><button class="btn primary" data-act="jxGo">📤 Export file</button></div><div id="jxMsg" class="small" style="margin-top:6px"></div></div>`;}
{const _rs=renderSet;renderSet=async function(){await _rs.apply(this,arguments);if(typeof ROLE!=='undefined'&&ROLE==='team')return;const m=$('#main');if(m&&!$('#jxPanel'))m.insertAdjacentHTML('beforeend',jxPanel());};}
document.addEventListener('change',e=>{const t=e.target;if(!t)return;if(t.dataset&&t.dataset.jxf!=null){JX.sel=JX.sel||new Set();t.checked?JX.sel.add(t.dataset.jxf):JX.sel.delete(t.dataset.jxf);}else if(t.id==='jxAllProj'){JX.all=t.checked;JX.sel=null;const p=$('#jxPanel');if(p)p.outerHTML=jxPanel();}});
async function jxGo(){const sel=JX.sel||new Set(),L=jxDocs().filter(d=>sel.has(d.type||'Other')&&d.text&&d.text.trim().length>=50);const msg=$('#jxMsg');
  if(!L.length){if(msg)msg.innerHTML='<b class="errc">Tick at least one folder that has readable documents.</b>';return;}
  const P=new Map(liveProjects().map(p=>[p.id,projLabel(p)]));
  const out={app:'Mini HSE Library',kind:'jha-knowledge',v:1,exported:new Date().toISOString(),by:'owner',folders:[...sel],count:L.length,
    docs:L.map(d=>({title:d.title||d.fileName||'',docNo:d.docNo||'',rev:d.rev||'',folder:d.type||'',dept:d.dept||'',project:P.get(d.projectId)||'',issueDate:d.issueDate||'',text:String(d.text).replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim()}))};
  const json=JSON.stringify(out),blob=new Blob([json],{type:'application/json'}),name=`MiniHSE_JHA_Knowledge_${typeof stamp==='function'?stamp():Date.now()}.json`;
  if(msg)msg.innerHTML=`✅ <b>${L.length}</b> documents · ${fmtSize(blob.size)} — saving…`;
  const f=new File([blob],name,{type:'application/json'});let shared=false;
  try{if(navigator.canShare&&navigator.canShare({files:[f]})&&/Android|iPhone|iPad/i.test(navigator.userAgent)){await navigator.share({files:[f],title:name});shared=true;}}catch(e){}
  if(!shared)downloadBlob(blob,name);
  if(msg)msg.innerHTML=`✅ <b>${L.length}</b> documents · ${fmtSize(blob.size)} · <b>${esc(name)}</b>${shared?'':' saved in Downloads'}. Upload it in HSE Suite → JHA Builder.`;}
async function jxAct(act,a){if(act==='jxGo'){await jxGo();return true;}return false;}
