/* ===== v3.9.2: Training cards in the background – take photos, Save, the app crops / reads / files the cards by itself ===== */
let CBG={busy:false,done:0,total:0,cur:'',flag:0};
const crdJobsGet=async()=>((await dbGet('kv','crdJobs'))||{value:[]}).value||[];
const crdJobsPut=async v=>dbPut('kv',{key:'crdJobs',value:v});
async function crdQueue(){const C=CRD;if(!C||!C.fronts.length){toast('Add the front photo first');return;}
  progressBox('Saving photos…');const save=async p=>{const id=uid();await dbPut('files',{id,blob:p.blob,name:'card-photo.jpg',type:'image/jpeg',size:p.blob.size,tmp:1});return id;};
  const job={id:uid(),at:Date.now(),projectId:S.dev.activeProject,fmt:C.fmt,noBack:C.noBack,fronts:[],backs:[],done:0,cards:null};
  for(const p of C.fronts)job.fronts.push(await save(p));if(!C.noBack)for(const p of C.backs)job.backs.push(await save(p));
  const J=await crdJobsGet();J.push(job);await crdJobsPut(J);closeModal2();crdFree();closeModal();
  toast('✅ Photos saved. The app is cropping and reading the cards in the background; you can carry on using the app.',5000);render();crdRun();}
async function crdPhoto(fid){const r=await dbGet('files',fid);if(!r)return null;return crdLoad(r.blob);}
/* faster reading: fewer retries */
async function crdOcrFast(p,b){const tries=b.h>b.w*1.15?[90,270]:[0];let best=null;for(const r of tries){const o=await crdOcrCanvas(await crdCrop(p,b,r,1600));if(!best||o.conf>best.conf)best={...o,rot:r};}
  if(best.conf<40){const r2=(best.rot+180)%360;const o=await crdOcrCanvas(await crdCrop(p,b,r2,1600));if(o.conf>best.conf+5)best={...o,rot:r2};}return best;}
async function crdRun(){if(CBG.busy||ROLE!=='owner')return;CBG.busy=true;
  try{let J=await crdJobsGet();while(J.length){const job=J[0];
      const F=[],B=[];for(const fid of job.fronts){const p=await crdPhoto(fid);if(p){p.boxes=crdDetect(p);p.boxes.forEach(b=>F.push({p,b}));}}
      if(!job.noBack)for(const fid of job.backs){const p=await crdPhoto(fid);if(p){p.boxes=crdDetect(p);p.boxes.forEach(b=>B.push({p,b}));}}
      const mismatch=!job.noBack&&F.length!==B.length;CBG.total=F.length;CBG.done=job.done||0;CBG.flag=0;crdBgPaint();
      for(let i=job.done||0;i<F.length;i++){CBG.done=i;CBG.cur=`Reading card ${i+1} of ${F.length}`;crdBgPaint();
        const c={f:F[i],b:B[i]||null,fRot:0,bRot:0};let o={course:'',name:'',id:'',cert:'',issue:'',expiry:''},conf=0,text='',readOk=true;
        try{const f=await crdOcrFast(c.f.p,c.f.b);c.fRot=f.rot;let bt={text:'',conf:null};if(c.b){bt=await crdOcrFast(c.b.p,c.b.b);c.bRot=bt.rot;}
          o=crdParse(f.text,bt.text);if(!o.name||!o.course||!o.id||f.conf<80){const f2=await crdOcrCanvas(await crdCrop(c.f.p,c.f.b,c.fRot,1600),1);f.text+='\n'+f2.text;o=crdParse(f.text,bt.text);}
          conf=bt.conf!=null?(f.conf+bt.conf)/2:f.conf;text=(f.text+'\n'+bt.text).trim();}
        catch(e){console.warn(e);if(/download|internet|network|fetch/i.test(String(e.message||e))){CBG.cur='Waiting for internet to download the card reader (first time only)';crdBgPaint();throw e;}readOk=false;}
        await crdCompose(c);o.course=crdMatchCourse(o.course);const need=!readOk||!o.course||!o.name||!o.id||conf<60||mismatch;
        await crdSaveOne({...o,blob:c.blob,w:c.w,h:c.h,conf,text,split:c.split,srcF:c.srcF,srcB:c.srcB,fRot:c.fRot,bRot:c.bRot},job,need,mismatch);if(need)CBG.flag++;
        job.done=i+1;J[0]=job;await crdJobsPut(J);if(S.view==='lib'&&S.lib.folder===TC_F)render();}
      if(!job.noBack&&B.length>F.length){for(let k=F.length;k<B.length;k++){const c={f:B[k],b:null,fRot:0};await crdCompose(c);await crdSaveOne({course:'',name:'',id:'',cert:'',issue:'',expiry:'',blob:c.blob,w:c.w,h:c.h,conf:0,text:'',srcF:c.srcF,fRot:c.fRot},job,true,true,'Back side without a front');CBG.flag++;}}
      for(const fid of [...job.fronts,...job.backs])await dbDel('files',fid);J=(await crdJobsGet()).filter(x=>x.id!==job.id);await crdJobsPut(J);
      const n=F.length;toast(`✅ ${n} training card${n===1?'':'s'} filed${CBG.flag?` · ⚠ ${CBG.flag} need${CBG.flag===1?'s':''} your check`:''}`,6000);}
  }catch(e){console.warn('card queue paused',e);}
  CBG.busy=false;CBG.cur='';crdBgPaint();if(S.view==='lib'&&S.lib.folder===TC_F)render();}
async function crdSaveOne(c,job,need,mismatch,why){const now=Date.now();const title=need&&!c.name?`To check ${new Date(now).toLocaleDateString('en-GB')} #${(job.done||0)+1}`:crdFileTitle(c);
  let blob=c.blob,type='image/jpeg',ext='jpg';if(job.fmt==='pdf'){blob=await imagesToPdf([{blob:c.blob,w:c.w,h:c.h}]);type='application/pdf';ext='pdf';}
  const file=new File([blob],title+'.'+ext,{type});const fid=uid();await dbPut('files',{id:fid,blob:file,name:file.name,type,size:file.size});
  const course=c.course?crdMatchCourse(crdTitleKeep(c.course.trim())):'';const notes=[c.cert&&c.cert!==c.id?'Certificate no: '+c.cert:'',c.id?'Staff ID / cert no: '+c.id:''].filter(Boolean).join(' · ');
  const reason=why||(!c.course||!c.name||!c.id?'Some details could not be read':mismatch?'Number of fronts and backs did not match: check front and back belong together':'Low reading confidence');
  const rec={id:uid(),createdAt:now,updatedAt:now,projectId:job.projectId||S.dev.activeProject,type:TC_F,dept:course,docNo:'',title,rev:'',status:'Current',issueDate:c.issue||'',expiryDate:c.expiry||'',notes,alert:'',fileId:fid,fileName:file.name,fileType:type,fileSize:file.size,text:((c.name||'')+' '+(c.course||'')+' '+(c.id||'')+'\n'+(c.text||'')).slice(0,20000),textV:4,crd:1,crdCert:c.cert||'',crdSplit:c.split||null};
  if(need){rec.crdChk=1;rec.crdWhy=reason;}rec.family=rec.id;if(typeof crdSrcSave==='function'){try{rec.crdSrc=await crdSrcSave(c);}catch(e){}}await dbPut('docs',rec);upsert(S.docs,rec);if(!need){try{await autoLink(rec);}catch(e){}}}
function crdBgPaint(){const el=document.getElementById('crdBg');if(!el)return;el.innerHTML=crdBgHtml();}
function crdBgHtml(){const chk=liveDocs().filter(d=>d.type===TC_F&&d.crdChk);let h='';
  if(CBG.busy&&CBG.total)h+=`<div class="card" style="margin:8px 0;border-left:4px solid #2b7bd6"><b>⏳ ${esc(CBG.cur||'Working…')}</b><div class="small muted">Cards are saved one by one as they are read. You can leave this screen.</div><div class="pbar" style="height:6px;background:var(--line);border-radius:4px;margin-top:6px"><div style="height:6px;border-radius:4px;background:#2b7bd6;width:${Math.round(CBG.done/Math.max(1,CBG.total)*100)}%"></div></div></div>`;
  else if(CBG.busy)h+=`<div class="card" style="margin:8px 0;border-left:4px solid #2b7bd6"><b>⏳ ${esc(CBG.cur||'Finding cards in your photos…')}</b></div>`;
  if(chk.length)h+=`<div class="card" style="margin:8px 0;border-left:4px solid #f9a825"><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><b style="flex:1">⚠ ${chk.length} card${chk.length===1?'':'s'} need${chk.length===1?'s':''} your check</b><button class="btn sm" data-act="crdChkList">Check now</button></div><div class="small muted">Do it whenever you are free. Until then they are saved as they are.</div></div>`;
  return h;}
function crdChkList(){const L=liveDocs().filter(d=>d.type===TC_F&&d.crdChk).sort((a,b)=>a.createdAt-b.createdAt);if(!L.length){closeModal();toast('All cards checked ✅');render();return;}
  showModal(`<div class="mhead"><h2>⚠ Cards to check (${L.length})</h2><button class="x" data-act="close">✕</button></div><div class="small muted">Tap a card to fix it.</div><div class="list" style="margin-top:8px">${L.map(d=>`<div class="card" style="display:flex;gap:10px;align-items:center;cursor:pointer;margin:6px 0" data-act="crdFix" data-id="${d.id}"><img data-crdth="${d.id}" alt="" style="width:64px;height:80px;object-fit:cover;border-radius:6px;background:#eef"><div style="flex:1;min-width:0"><b>${esc(d.title)}</b><div class="small muted">${esc(d.crdWhy||'')}</div></div><span>›</span></div>`).join('')}</div>`);
  L.forEach(async d=>{const b=await crdImgOf(d);const im=document.querySelector(`[data-crdth="${d.id}"]`);if(b&&im)im.src=URL.createObjectURL(b);});}
async function crdFix(id){const d=S.docs.find(x=>x.id===id);if(!d)return;const blob=await crdImgOf(d);const url=blob?URL.createObjectURL(blob):'';const idv=(String(d.notes||'').match(/Staff ID \/ cert no: ([^·]+)/)||[])[1]||'';const nm=d.crdChk&&/^To check /.test(d.title)?'':(d.title.split('-').slice(1).join('-').split(' - ')[0]||'').trim();
  const courses=[...new Set([...CRD_COURSES.map(c=>c[0]),...crdCourseFolders()])].sort();
  showModal(`<div class="mhead"><h2>🪪 Check card</h2><button class="x" data-act="crdChkList">‹</button></div>${d.crdWhy?`<div class="small" style="color:#b26a00;margin-bottom:6px">⚠ ${esc(d.crdWhy)}</div>`:''}
   <img src="${url}" alt="" style="width:100%;max-height:420px;object-fit:contain;background:#f3f5f7;border-radius:8px;border:1px solid var(--line)">
   <form id="crdFixF" style="margin-top:8px"><datalist id="crdCL2">${courses.map(c=>`<option value="${esc(c)}">`).join('')}</datalist>
   <label class="small">Course (folder)<input name="course" list="crdCL2" value="${esc(d.dept||'')}" placeholder="e.g. H2S"></label>
   <label class="small">Name of the candidate<input name="name" value="${esc(nm)}"></label>
   <label class="small">Staff ID / certificate no.<input name="id" value="${esc(idv.trim())}"></label>
   <div style="display:flex;gap:6px"><label class="small" style="flex:1">Issue date<input type="date" name="issue" value="${esc(d.issueDate||'')}"></label><label class="small" style="flex:1">Expiry date<input type="date" name="expiry" value="${esc(d.expiryDate||'')}"></label></div>
   <div class="small" style="margin-top:4px">📄 <b id="crdFixFn"></b></div>
   <div class="btnrow"><button type="button" class="btn sm" data-act="crdEdit" data-id="${d.id}">✂ Crop / rotate</button><button type="button" class="btn sm" data-act="crdFixRead" data-id="${d.id}">🔍 Read again</button><button type="button" class="btn sm danger" data-act="crdFixDel" data-id="${d.id}">🗑</button><span style="flex:1"></span><button class="btn primary">💾 Save</button></div></form>`);
  const f=$('#crdFixF'),upd=()=>{$('#crdFixFn').textContent=crdFileTitle({course:f.course.value,name:f.name.value,id:f.id.value})+'.'+(/pdf/.test(d.fileType)?'pdf':'jpg');};f.oninput=upd;upd();
  f.onsubmit=async e=>{e.preventDefault();const v={course:f.course.value.trim(),name:f.name.value.trim(),id:f.id.value.trim()};if(!v.course||!v.name){toast('Course and name are needed');return;}
    const title=crdFileTitle(v),ext=/pdf/.test(d.fileType)?'pdf':'jpg';const fr=await dbGet('files',d.fileId);if(fr){fr.name=title+'.'+ext;await dbPut('files',fr);}
    const rec={...d,title,dept:crdMatchCourse(crdTitleKeep(v.course)),fileName:title+'.'+ext,issueDate:f.issue.value,expiryDate:f.expiry.value,notes:[d.crdCert&&d.crdCert!==v.id?'Certificate no: '+d.crdCert:'',v.id?'Staff ID / cert no: '+v.id:''].filter(Boolean).join(' · '),updatedAt:Date.now()};delete rec.crdChk;delete rec.crdWhy;
    rec.text=(v.name+' '+v.course+' '+v.id+'\n'+(d.text||'')).slice(0,20000);await dbPut('docs',rec);upsert(S.docs,rec);try{await autoLink(rec);}catch(e){}toast('✅ Card saved in '+rec.dept);crdChkList();};}
async function crdFixRead(id){const d=S.docs.find(x=>x.id===id);const blob=await crdImgOf(d);if(!blob)return;progressBox('Reading card…');try{const bmp=await createImageBitmap(blob);const c=document.createElement('canvas');c.width=bmp.width;c.height=bmp.height;c.getContext('2d').drawImage(bmp,0,0);
  const r1=await crdOcrCanvas(c),r2=await crdOcrCanvas(c,1);const o=crdParse(r1.text+'\n'+r2.text,'');closeModal2();await crdFix(id);const f=$('#crdFixF');if(f){if(o.course&&!f.course.value)f.course.value=crdMatchCourse(o.course);if(o.name)f.name.value=o.name;if(o.id)f.id.value=o.id;if(o.issue)f.issue.value=o.issue;if(o.expiry)f.expiry.value=o.expiry;f.oninput();}}catch(e){closeModal2();toast(e.message||'Could not read',5000);}}
{const _ca=crdAct;crdAct=async function(act,a){switch(act){case 'crdQueue':await crdQueue();return true;case 'crdChkList':crdChkList();return true;case 'crdFix':await crdFix(a.dataset.id);return true;case 'crdFixRead':await crdFixRead(a.dataset.id);return true;
  case 'crdFixDel':if(await confirmBox('Delete this card?','Delete')){const d=S.docs.find(x=>x.id===a.dataset.id);if(d){await dbDel('docs',d.id);if(d.fileId)await dbDel('files',d.fileId);S.docs=S.docs.filter(x=>x.id!==d.id);}crdChkList();render();}return true;}
  return _ca(act,a);};}
/* the Add cards screen: Save immediately (background) is the main button */
{const _d=crdDraw;crdDraw=function(){_d.apply(this,arguments);if(CRD&&CRD.step==='photos'){const b=document.querySelector('[data-act="crdFind"]');if(b){b.textContent='🔍 Check each card now';b.classList.remove('primary');b.classList.add('sm');const q=document.createElement('button');q.className='btn primary';q.dataset.act='crdQueue';q.disabled=!CRD.fronts.length;q.textContent='💾 Save – read in background';b.parentElement.appendChild(q);const adj=document.getElementById('crdAdj');if(adj)adj.closest('label').style.display='none';}}};}
/* show progress + "needs your check" inside the training cards folder; card details in saved card */
{const _rl=renderLib;renderLib=function(){const r=_rl.apply(this,arguments);if(S.lib.folder===TC_F&&ROLE==='owner'){const ban=document.getElementById('crdBanner');if(ban&&!document.getElementById('crdBg')){const d=document.createElement('div');d.id='crdBg';d.innerHTML=crdBgHtml();ban.insertAdjacentElement('afterend',d);}}return r;};}
{const _od=openDoc;openDoc=async function(id){const d=S.docs.find(x=>x.id===id);if(d&&d.crdChk&&ROLE==='owner'&&!(typeof lselOn==='function'&&lselOn())){await crdFix(id);return;}return _od.apply(this,arguments);};}
/* resume unfinished work when the app opens or comes back online */
setTimeout(()=>{if(typeof ROLE!=='undefined'&&ROLE==='owner')crdRun();},4000);window.addEventListener('online',()=>{if(ROLE==='owner')crdRun();});
