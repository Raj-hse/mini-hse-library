/* ===== v3.9.6: Training cards – better reading, staff list matching, clear fields, Training Matrix export (same layout as the Training master) ===== */
const TC_BADNAME=/delegate|assessed|has been|\bbeen\b|operations|inspection|third\s*party|induction|warden|certif|training|course|candidate|holder|successfully|completed|attended|awarded|signature|instructor|trainer|valid|expir|^gi\b|^ane seph|^i\s/i;
const TC_FORMNO=/^21[01]04100$/;
const tcIsQid=v=>/^[23]\d{10}$/.test(String(v||'').replace(/\s/g,''));
const tcIsCert=v=>{v=String(v||'').trim();return /^(opito|l0\d|cled|qisc|tuv|rs\d)/i.test(v)||/^[A-Z]{2,6}[-\/]\d{2}[-\/]\d{3,}/i.test(v)||(/^\d{9,}$/.test(v)&&!tcIsQid(v))||/^\d{6}$/.test(v)&&/^29\d{4}$/.test(v);};
const tcClean=v=>String(v||'').trim().replace(/\.0+$/,'').replace(/[^A-Za-z0-9]/g,'').toUpperCase().replace(/^EX(?=\d)/,'');
const tcNk=s=>String(s||'').toLowerCase().replace(/[^a-z]/g,'');
const TC_NSTOP=new Set(['the','md','mohd','muhammad','mohammed','mohammad','mohamed','kumar','singh','bin','abdul','khan','ali','sk','shaikh']);
/* ---------- staff list (from the Training master Excel or any Excel with Name / Ex Code / Work ID) ---------- */
let TCSTAFF=null;
async function tcStaff(){if(TCSTAFF)return TCSTAFF;try{const r=await dbGet('kv','crdStaff');TCSTAFF=r&&r.value||{list:[],at:0,name:''};}catch(e){TCSTAFF={list:[],at:0,name:''};}return TCSTAFF;}
function tcStaffFind(o){const L=(TCSTAFF&&TCSTAFF.list)||[];if(!L.length)return null;
  for(const v of [o.ex,o.id,o.work,o.cert]){const c=tcClean(v);if(!c||c.length<2)continue;const h=L.filter(p=>tcClean(p[0])===c||tcClean(p[1])===c);if(h.length===1)return {p:h[0],how:'id'};}
  for(const v of [o.ex,o.id]){const c=tcClean(v);if(!/^\d{5,6}$/.test(c))continue;const h=L.filter(p=>tcClean(p[0]).startsWith(c)&&tcClean(p[0]).length===c.length+1&&tcNk(o.name).slice(0,3)&&tcNk(p[2]).includes(tcNk(o.name).slice(0,3)));if(h.length===1)return {p:h[0],how:'id'};}
  const nm=String(o.name||'');if(!nm||TC_BADNAME.test(nm))return null;const toks=[...new Set(nm.toLowerCase().split(/[^a-z]+/).filter(t=>t.length>=3&&!TC_NSTOP.has(t)))];if(!toks.length)return null;
  let best=[],bs=0;for(const p of L){const pn=tcNk(p[2]);const s=toks.reduce((a,t)=>a+(pn.includes(t)?t.length:0),0);if(s>bs){bs=s;best=[p];}else if(s===bs&&s)best.push(p);}
  if(bs>=4&&best.length===1)return {p:best[0],how:'name',full:toks.every(t=>tcNk(best[0][2]).includes(t))};return null;}
/* read an .xlsx without extra libraries: first sheet that has a Name column + Ex Code or Work ID */
async function tcReadStaffXlsx(file){const z=await JSZip.loadAsync(await file.arrayBuffer());const txt=async p=>{const f=z.file(p);return f?f.async('string'):'';};
  const ss=[];const sx=await txt('xl/sharedStrings.xml');sx.replace(/<si>([\s\S]*?)<\/si>/g,(m,b)=>{let t='';b.replace(/<t[^>]*>([\s\S]*?)<\/t>/g,(m2,v)=>{t+=v;});ss.push(t.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'"));});
  const wbx=await txt('xl/workbook.xml'),rel=await txt('xl/_rels/workbook.xml.rels');const sheets=[];wbx.replace(/<sheet\b[^>]*?name="([^"]*)"[^>]*?r:id="([^"]*)"/g,(m,n,id)=>{const t=(rel.match(new RegExp('Id="'+id+'"[^>]*Target="([^"]+)"'))||rel.match(new RegExp('Target="([^"]+)"[^>]*Id="'+id+'"'))||[])[1];if(t)sheets.push({n,p:'xl/'+t.replace(/^\/?xl\//,'').replace(/^\//,'')});});
  sheets.sort((a,b)=>(/employee/i.test(b.n)?1:0)-(/employee/i.test(a.n)?1:0));
  const colN=s=>{let n=0;for(const ch of s)n=n*26+ch.charCodeAt(0)-64;return n-1;};
  for(const sh of sheets){const x=await txt(sh.p);if(!x)continue;const rows=[];let cnt=0;
    x.replace(/<row\b[^>]*>([\s\S]*?)<\/row>/g,(m,b)=>{if(cnt++>6000)return;const r=[];b.replace(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g,(m2,at,inner)=>{const ref=(at.match(/r="([A-Z]+)\d+"/)||[])[1];if(!ref||!inner)return;const t=(at.match(/t="(\w+)"/)||[])[1];let v=(inner.match(/<v>([\s\S]*?)<\/v>/)||[])[1];if(t==='s')v=ss[+v];else if(t==='inlineStr')v=((inner.match(/<t[^>]*>([\s\S]*?)<\/t>/)||[])[1]||'');r[colN(ref)]=v==null?'':String(v).trim();});rows.push(r);});
    const hi=rows.findIndex((r,i)=>i<25&&r.some(c=>/^name$/i.test(c||''))&&r.some(c=>/^(ex\s*code|excode|work\s*id|emp\.?\s*(id|no))$/i.test(c||'')));if(hi<0)continue;
    const H=rows[hi].map(c=>String(c||'').toLowerCase().replace(/\s+/g,' ').trim());const f=re=>H.findIndex(c=>re.test(c));const ci={ex:f(/^(ex ?code|excode)$/),w:f(/^(work id|emp\.? ?(id|no))$/),n:f(/^name$/),co:f(/^company name$|^company$/)};
    const L=[];for(const r of rows.slice(hi+1)){const n=String(r[ci.n]||'').trim();if(!n||n.length<3)continue;L.push([ci.ex>=0?String(r[ci.ex]||''):'',ci.w>=0?String(r[ci.w]||''):'',n.replace(/\s+/g,' '),ci.co>=0?String(r[ci.co]||''):'']);}
    if(L.length)return {list:L,sheet:sh.n};}
  throw new Error('No sheet with Name and Ex Code / Work ID columns was found.');}
async function tcStaffLoad(file){progressBox('Reading staff list…');try{const o=await tcReadStaffXlsx(file);TCSTAFF={list:o.list,at:Date.now(),name:file.name};await dbPut('kv',{key:'crdStaff',value:TCSTAFF});closeModal2();
  const n=await tcRematchAll();await tcLearn();toast(`✅ Staff list loaded: ${o.list.length} people. ${n} card${n===1?'':'s'} updated with the right name / ID.`,6000);render();}
  catch(e){closeModal2();toast(e.message||'Could not read the file',6000);}}
/* ---------- fields of a saved card (new cards keep them; older ones are worked out from the title / notes) ---------- */
function tcFields(d){const t=String(d.title||'').replace(/ \(\d+\)$/,'');const parts=t.split('-');const after=parts.slice(1).join('-');const nm0=(after.split(' - ')[0]||'').trim(),id0=(after.split(' - ')[1]||'').trim();
  const nt=String(d.notes||'');const cert0=(nt.match(/Certificate no:\s*([^·]+)/)||[])[1]||'',sid0=(nt.match(/Staff ID(?: \/ cert no)?:\s*([^·]+)/)||[])[1]||id0;
  const o={name:d.crdName!=null?d.crdName:(/^To check /.test(t)||TC_BADNAME.test(nm0)?'':nm0),ex:d.crdEx||'',work:d.crdWork||'',id:d.crdStaff!=null?d.crdStaff:'',cert:d.crdCert||'',qid:d.crdQid||''};
  if(d.crdStaff==null){for(const v0 of [sid0.trim(),cert0.trim()]){const v=v0.replace(/\s+/g,'');if(!v||TC_FORMNO.test(v))continue;if(tcIsQid(v)){o.qid=o.qid||v;continue;}if(tcIsCert(v)||/^opito/i.test(v)){o.cert=o.cert&&o.cert!==v?o.cert:v;continue;}if(!o.id)o.id=v;}
    if(o.cert===o.id)o.cert='';}
  return o;}
function tcNotes(o){return [o.id?'Staff ID: '+o.id:'',o.ex?'Ex Code: '+o.ex:'',o.work&&o.work!==o.id?'Work ID: '+o.work:'',o.cert?'Certificate no: '+o.cert:'',o.qid?'QID: '+o.qid:''].filter(Boolean).join(' · ');}
/* apply the staff list to one card's fields */
function tcMatch(o){const m=tcStaffFind(o);if(!m)return {o,m:null};const p=m.p;return {o:{...o,name:p[2],ex:p[0]||o.ex,work:p[1]||o.work,id:o.id&&(tcClean(o.id)===tcClean(p[0])||tcClean(o.id)===tcClean(p[1]))?o.id:(p[1]||p[0]||o.id),cert:o.cert||(o.id&&tcClean(o.id)!==tcClean(p[0])&&tcClean(o.id)!==tcClean(p[1])&&!tcIsQid(o.id)?o.id:''),co:p[3]||''},m};}
async function tcSaveFields(d,o,extra){const title0=crdFileTitle({course:d.dept,name:o.name||'Unknown',id:o.ex||o.id||o.cert});let title=title0,k=2;const used=new Set(liveDocs().filter(x=>x.type===TC_F&&x.id!==d.id).map(x=>String(x.title).toLowerCase()));while(used.has(title.toLowerCase()))title=title0+' ('+(k++)+')';
  const ext=/pdf/.test(d.fileType||'')?'pdf':'jpg';const rec={...d,title,fileName:title+'.'+ext,crdName:o.name||'',crdStaff:o.id||'',crdEx:o.ex||'',crdWork:o.work||'',crdCert:o.cert||'',crdQid:o.qid||'',crdCo:o.co||d.crdCo||'',notes:tcNotes(o),crdV:2,updatedAt:Date.now(),...(extra||{})};
  if(d.fileId&&rec.fileName!==d.fileName){try{const fr=await dbGet('files',d.fileId);if(fr){fr.name=rec.fileName;await dbPut('files',fr);}}catch(e){}}
  rec.text=((o.name||'')+' '+(d.dept||'')+' '+[o.id,o.ex,o.work,o.cert].filter(Boolean).join(' ')+'\n'+String(d.text||'').replace(/^.*\n/,'')).slice(0,20000);await dbPut('docs',rec);upsert(S.docs,rec);return rec;}
/* once: tidy all saved cards (names, numbers, dates) and flag the ones that need a look */
async function tcMigrate(){if(typeof ROLE!=='undefined'&&ROLE!=='owner')return;await tcStaff();const L=S.docs.filter(d=>!d.deleted&&d.type===TC_F&&(d.crdV||0)<2);if(!L.length)return;let n=0;
  for(const d of L){let o=tcFields(d);const r=tcMatch(o);o=r.o;const ex={};
    if(!d.expiryDate&&d.issueDate&&d.issueDate>todayStr()){ex.expiryDate=d.issueDate;ex.issueDate='';}
    const why=!o.name?'Name could not be read – please type it':(!r.m&&TCSTAFF.list.length?'Not found in the staff list – check the name / ID':'');
    if(why&&!d.crdChk){ex.crdChk=1;ex.crdWhy=why;}
    try{await tcSaveFields(d,o,ex);n++;}catch(e){console.warn(e);}}
  await tcLearn();if(n&&S.view==='lib'&&S.lib.folder===TC_F)render();}
/* cards with no name: take it from another card that has the same QID / certificate / staff number; flag names not in the staff list */
async function tcLearn(){const L=S.docs.filter(x=>!x.deleted&&x.type===TC_F);const key=v=>{const c=tcClean(v);return c.length>=5?c:'';};const M=new Map();
  for(const d of L){const o=tcFields(d);if(!o.name)continue;for(const v of [o.qid,o.cert,o.id,o.ex]){const k=key(v);if(!k)continue;const cur=M.get(k);M.set(k,cur&&tcNk(cur.name)!==tcNk(o.name)?{bad:1}:o);}}
  let n=0;for(const d of L){const o=tcFields(d);if(o.name)continue;for(const v of [o.qid,o.cert,o.id]){const h=M.get(key(v));if(!h||h.bad)continue;await tcSaveFields(d,{...o,name:h.name,ex:h.ex,work:h.work,co:h.co||''},{crdChk:1,crdWhy:`Name taken from another card with the same number (${v}) – please confirm`});n++;break;}}
  if(TCSTAFF&&TCSTAFF.list.length)for(const d of S.docs.filter(x=>!x.deleted&&x.type===TC_F&&!x.crdChk)){const o=tcFields(d);if(o.name&&!o.ex&&!o.work&&!tcStaffFind(o)){await tcSaveFields(d,o,{crdChk:1,crdWhy:'Not found in the staff list – check the name / ID'});n++;}}
  return n;}
async function tcRematchAll(){let n=0;for(const d of S.docs.filter(x=>!x.deleted&&x.type===TC_F)){const o0=tcFields(d);const r=tcMatch(o0);if(!r.m)continue;const o=r.o;
  const same=o.name===o0.name&&o.ex===o0.ex&&o.work===o0.work&&o.id===o0.id&&o.cert===o0.cert;if(same&&d.crdV>=2)continue;const base={...d};if(d.crdChk&&/name|staff list/i.test(d.crdWhy||'')&&(r.m.how==='id'||r.m.full)){delete base.crdChk;delete base.crdWhy;}
  await tcSaveFields(base,o);n++;}return n;}
/* ---------- reading: wrap the reader so names / numbers / dates come out clean ---------- */
{const _p=crdParse;crdParse=function(front,back){const o=_p(front,back);const T=(front||'')+'\n'+(back||'');
  if(o.name&&TC_BADNAME.test(o.name))o.name='';
  const vals=[o.id,o.cert].map(v=>String(v||'').trim()).filter(Boolean);let staff='',cert='',qid='';
  const exm=T.match(/\bEX[\s\-.:]*?(\d{4,7})\b/i);if(exm)staff='EX-'+exm[1];
  const qm=T.match(/\b[23]\d{10}\b/);if(qm)qid=qm[0];
  for(const v of vals){const c=v.replace(/\s+/g,'');if(TC_FORMNO.test(c))continue;if(tcIsQid(c)){qid=qid||c;continue;}if(tcIsCert(c)){cert=cert||c;continue;}if(!staff)staff=c;}
  if(!cert){const m=T.match(/\bOPITO[A-Za-z0-9]{6,}\b/i);if(m)cert=m[0];}
  o.id=staff;o.cert=cert&&cert!==staff?cert:'';o.qid=qid;
  if(!o.expiry&&o.issue&&o.issue>todayStr()){o.expiry=o.issue;o.issue='';}
  if(!o.issue&&!o.expiry){const ds=[...new Set(crdDates(T).map(x=>x.v))];if(ds.length===1){if(ds[0]>todayStr())o.expiry=ds[0];else o.issue=ds[0];}}
  if(TCSTAFF&&TCSTAFF.list.length){const r=tcMatch(o);if(r.m){Object.assign(o,r.o);o.staffHit=r.m.how;}}
  return o;};}
/* keep the clean fields when a card is saved (Add cards, background reading) */
async function tcPost(d){try{let o=tcFields(d);const r=TCSTAFF&&TCSTAFF.list.length?tcMatch(o):{o,m:null};o=r.o;const ex={};
  if(!o.name&&!d.crdChk){ex.crdChk=1;ex.crdWhy='Name could not be read – please type it';}
  if(!d.expiryDate&&d.issueDate&&d.issueDate>todayStr()){ex.expiryDate=d.issueDate;ex.issueDate='';}
  await tcSaveFields(d,o,ex);}catch(e){console.warn(e);}}
const tcNewCards=async(before)=>{for(const d of S.docs.filter(x=>!before.has(x.id)&&x.type===TC_F&&!x.deleted))await tcPost(d);};
{const _so=crdSaveOne;crdSaveOne=async function(){const before=new Set(S.docs.map(d=>d.id));const r=await _so.apply(this,arguments);await tcNewCards(before);return r;};}
{const _sv=crdSave;crdSave=async function(){const before=new Set(S.docs.map(d=>d.id));const r=await _sv.apply(this,arguments);await tcNewCards(before);if(S.view==='lib')render();return r;};}
/* Check card screen: separate Staff ID and Certificate no. fields, staff list suggestion */
{const _fx=crdFix;crdFix=async function(id){await _fx(id);const d=S.docs.find(x=>x.id===id);const f=$('#crdFixF');if(!d||!f)return;const o=tcFields(d);
  f.name.value=o.name||'';f.id.value=o.ex||o.id||'';const lab=f.id.closest('label');if(lab&&lab.firstChild)lab.firstChild.textContent='Staff ID / Ex Code';
  if(!f.cert){const l=document.createElement('label');l.className='small';l.innerHTML=`Certificate / card no.<input name="cert" value="${esc(o.cert||'')}">`;lab.insertAdjacentElement('afterend',l);}
  const hint=document.createElement('div');hint.className='small';hint.id='tcHint';lab.parentElement.insertBefore(hint,lab.nextSibling.nextSibling);
  const sug=()=>{const r=tcStaffFind({name:f.name.value,id:f.id.value,ex:f.id.value,cert:f.cert.value});hint.innerHTML=r?`👥 Staff list: <b>${esc(r.p[2])}</b> · Ex ${esc(r.p[0]||'–')} · Work ID ${esc(r.p[1]||'–')} <button type="button" class="btn sm" id="tcUse">Use</button>`:(TCSTAFF&&TCSTAFF.list.length?'<span class="muted">Not found in the staff list</span>':'');const u=$('#tcUse');if(u)u.onclick=()=>{f.name.value=r.p[2];f.id.value=r.p[0]||r.p[1];f.oninput&&f.oninput();sug();};};
  const oi=f.oninput;f.oninput=()=>{oi&&oi();sug();};f.oninput();
  f.onsubmit=async e=>{e.preventDefault();const course=f.course.value.trim(),name=f.name.value.trim();if(!course||!name){toast('Course and name are needed');return;}
    const sid=f.id.value.trim(),cert=f.cert.value.trim();const hit=tcStaffFind({name,id:sid,ex:sid});const o={name,id:sid,ex:'',work:'',cert,qid:tcFields(d).qid,co:''};
    if(hit&&(hit.how==='id'||tcNk(hit.p[2])===tcNk(name))){o.ex=hit.p[0];o.work=hit.p[1];o.co=hit.p[3];}
    const base={...d,dept:crdMatchCourse(crdTitleKeep(course)),issueDate:f.issue.value,expiryDate:f.expiry.value};delete base.crdChk;delete base.crdWhy;await tcSaveFields(base,o);try{await autoLink(S.docs.find(x=>x.id===d.id));}catch(e){}
    toast('✅ Card saved in '+base.dept);crdChkList();};};}
/* ---------- Excel: Training Matrix (one row per person, like the Training master) + card list + summary ---------- */
function tcRows(docs){const t=todayStr();return docs.map(d=>{const o=tcFields(d);const e=d.expiryDate||'';const st=!e?'Card held':e<t?'Expired':daysUntil(e)<=30?'Expiring':'Valid';
  const pk=o.name?(o.ex?'x'+tcClean(o.ex):o.work?'w'+tcClean(o.work):'n'+tcNk(o.name)):'u'+d.id;
  const chk=[!o.name?'Name not read':'',d.crdChk?(d.crdWhy||'Needs check'):'',!e&&!/induction/i.test(d.dept||'')?'Expiry not read':''].filter(Boolean);
  return {d,o,course:d.dept||'Other',iss:d.issueDate||'',exp:e,st,pk,chk:[...new Set(chk)].join('; '),proj:d.projectId};});}
function tcX(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
async function tcXlsx(rows,projName){const z=new JSZip();const t=todayStr();
  const people=[];const byP=new Map();rows.forEach(r=>{if(!byP.has(r.pk)){byP.set(r.pk,[]);people.push(r);}byP.get(r.pk).push(r);});
  people.sort((a,b)=>(!a.o.name)-(!b.o.name)||String(a.o.name||a.course).localeCompare(String(b.o.name||b.course)));
  const courses=[...new Set(rows.map(r=>r.course))].sort((a,b)=>a.localeCompare(b));
  /* styles: 0 normal,1 group(purple),2 sub(dark red),3 cell,4 date grey italic,5 exp green,6 exp orange,7 exp red,8 grey empty,9 st green,10 st orange,11 st red,12 st navy,13 remark small,14 title,15 cell left,16 remark warn */
  const fills=['<fill><patternFill patternType="none"/></fill>','<fill><patternFill patternType="gray125"/></fill>',...['5B2C8F','8B0000','00B050','ED7D31','C00000','D9D9D9','002060','FFF2CC'].map(c=>`<fill><patternFill patternType="solid"><fgColor rgb="FF${c}"/></patternFill></fill>`)];
  const F={pur:2,red:3,grn:4,org:5,rd:6,gry:7,nav:8,yel:9};
  const fonts=['<font><sz val="10"/><name val="Calibri"/></font>','<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>','<font><i/><sz val="10"/><color rgb="FF595959"/><name val="Calibri"/></font>','<font><b/><i/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>','<font><sz val="8"/><color rgb="FF404040"/><name val="Calibri"/></font>','<font><b/><sz val="14"/><color rgb="FF1F3864"/><name val="Calibri"/></font>','<font><sz val="8"/><color rgb="FF9C5700"/><name val="Calibri"/></font>'];
  const bd='<border><left style="thin"><color rgb="FFBFBFBF"/></left><right style="thin"><color rgb="FFBFBFBF"/></right><top style="thin"><color rgb="FFBFBFBF"/></top><bottom style="thin"><color rgb="FFBFBFBF"/></bottom><diagonal/></border>';
  const X=(font,fill,fmt,al,wrap)=>`<xf numFmtId="${fmt||0}" fontId="${font}" fillId="${fill}" borderId="1" applyFont="1" applyFill="1" applyBorder="1"${fmt?' applyNumberFormat="1"':''} applyAlignment="1"><alignment horizontal="${al||'center'}" vertical="center"${wrap?' wrapText="1"':''}/></xf>`;
  const xfs=['<xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>',X(1,F.pur,0,'center',1),X(1,F.red,0,'center',1),X(0,0),X(2,0,164),X(3,F.grn,164),X(3,F.org,164),X(3,F.rd,164),X(0,F.gry),X(3,F.grn),X(3,F.org),X(3,F.rd),X(3,F.nav),X(4,0,0,'left',1),'<xf numFmtId="0" fontId="5" fillId="0" borderId="0"/>',X(0,0,0,'left'),X(6,F.yel,0,'left',1),X(3,F.gry,164)];
  z.file('xl/styles.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="dd-mmm-yyyy"/></numFmts><fonts count="${fonts.length}">${fonts.join('')}</fonts><fills count="${fills.length}">${fills.join('')}</fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>${bd}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${xfs.length}">${xfs.join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`);
  const cell=(c,r,v,s,type)=>{const ref=colL(c)+r;if(v===''||v==null)return `<c r="${ref}" s="${s||0}"/>`;if(type==='d')return `<c r="${ref}" s="${s}"><v>${dnum(v)+25569}</v></c>`;if(typeof v==='number')return `<c r="${ref}" s="${s||0}"><v>${v}</v></c>`;return `<c r="${ref}" t="inlineStr" s="${s||0}"><is><t xml:space="preserve">${tcX(v)}</t></is></c>`;};
  const sheet=(rowsXml,cols,merges,freeze,filter)=>`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetViews><sheetView workbookViewId="0">${freeze||''}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>${cols.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${rowsXml}</sheetData>${filter?`<autoFilter ref="${filter}"/>`:''}${merges.length?`<mergeCells count="${merges.length}">${merges.map(m=>`<mergeCell ref="${m}"/>`).join('')}</mergeCells>`:''}<pageMargins left="0.3" right="0.3" top="0.4" bottom="0.4" header="0.2" footer="0.2"/><pageSetup orientation="landscape" fitToHeight="0"/></worksheet>`;
  /* 1 Training Matrix */
  let x='',merges=[],cols=[5,28,10,10,14];let r1=`<row r="1" ht="24" customHeight="1">${cell(0,1,'Employee details',1)}${[1,2,3,4].map(c=>cell(c,1,'',1)).join('')}`,r2=`<row r="2" ht="52" customHeight="1">${['S/No','Name','Ex Code','Work ID','Company'].map((h,c)=>cell(c,2,h,2)).join('')}`;merges.push('A1:E1');
  courses.forEach((cs,k)=>{const c0=5+k*4;r1+=cell(c0,1,cs,1)+[1,2,3].map(j=>cell(c0+j,1,'',1)).join('');merges.push(`${colL(c0)}1:${colL(c0+3)}1`);['Date of Training','Expiry Date','Status','Remarks'].forEach((h,j)=>{r2+=cell(c0+j,2,cs+'\n'+h,2);});cols.push(12,12,11,22);});
  x+=r1+'</row>'+r2+'</row>';
  people.forEach((p,i)=>{const n=i+3,o=p.o;let row=`<row r="${n}">`+cell(0,n,i+1,3)+cell(1,n,o.name||('⚠ Name not read – '+p.course+(o.cert||o.id?' card '+(o.cert||o.id):'')),15)+cell(2,n,o.ex||'',3)+cell(3,n,o.work||(o.ex?'':o.id)||'',3)+cell(4,n,o.co||p.d.crdCo||'',15);
    courses.forEach((cs,k)=>{const c0=5+k*4;const L=byP.get(p.pk).filter(r=>r.course===cs).sort((a,b)=>String(b.exp||b.iss).localeCompare(String(a.exp||a.iss)));
      if(!L.length){row+=[0,1,2,3].map(j=>cell(c0+j,n,'',8)).join('');return;}const r=L[0];const se={Valid:[5,9],Expiring:[6,10],Expired:[7,11],'Card held':[17,12]}[r.st];
      const rem=[r.o.cert?'Card no '+r.o.cert:'',L.length>1?`+${L.length-1} older card`:'',r.chk?'⚠ '+r.chk:''].filter(Boolean).join('; ');
      row+=(r.iss?cell(c0,n,r.iss,4,'d'):cell(c0,n,'',3))+(r.exp?cell(c0+1,n,r.exp,se[0],'d'):cell(c0+1,n,'',8))+cell(c0+2,n,r.st,se[1])+cell(c0+3,n,rem,r.chk?16:13);});
    x+=row+'</row>';});
  const s1=sheet(x,cols,merges,'<pane xSplit="2" ySplit="2" topLeftCell="C3" activePane="bottomRight" state="frozen"/>',`A2:${colL(4+courses.length*4)}${people.length+2}`);
  /* 2 Training Cards (one row per card – the HSE Suite imports this sheet) */
  const H2=['S/No','Name','Ex Code','Work ID','Company','Training / Course','Card / Certificate No','Issue Date','Expiry Date','Days Left','Status','Please check','QID','File name'];
  let y=`<row r="1" ht="30" customHeight="1">${H2.map((h,c)=>cell(c,1,h,2)).join('')}</row>`;const R2=rows.slice().sort((a,b)=>(!a.o.name)-(!b.o.name)||String(a.o.name).localeCompare(String(b.o.name))||a.course.localeCompare(b.course));
  R2.forEach((r,i)=>{const n=i+2,se={Valid:9,Expiring:10,Expired:11,'Card held':12}[r.st];y+=`<row r="${n}">`+cell(0,n,i+1,3)+cell(1,n,r.o.name,15)+cell(2,n,r.o.ex,3)+cell(3,n,r.o.work||(r.o.ex?'':r.o.id),3)+cell(4,n,r.o.co||r.d.crdCo||'',15)+cell(5,n,r.course,15)+cell(6,n,r.o.cert,3)+(r.iss?cell(7,n,r.iss,4,'d'):cell(7,n,'',3))+(r.exp?cell(8,n,r.exp,4,'d'):cell(8,n,'',3))+cell(9,n,r.exp?daysUntil(r.exp):'',3)+cell(10,n,r.st,se)+cell(11,n,r.chk,r.chk?16:13)+cell(12,n,r.o.qid,3)+cell(13,n,r.d.fileName||'',13)+'</row>';});
  const s2=sheet(y,[5,28,10,10,14,18,18,12,12,8,11,30,13,40],[],'<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>',`A1:N${R2.length+1}`);
  /* 3 Summary */
  let u=`<row r="1" ht="30" customHeight="1">${['Training / Course','Cards','Valid','Expiring ≤30 days','Expired','Card held (no expiry)','Need checking'].map((h,c)=>cell(c,1,h,2)).join('')}</row>`;
  courses.forEach((cs,i)=>{const L=rows.filter(r=>r.course===cs);const n=i+2;u+=`<row r="${n}">`+cell(0,n,cs,15)+[L.length,L.filter(r=>r.st==='Valid').length,L.filter(r=>r.st==='Expiring').length,L.filter(r=>r.st==='Expired').length,L.filter(r=>r.st==='Card held').length,L.filter(r=>r.chk).length].map((v,c)=>cell(c+1,n,v,3)).join('')+'</row>';});
  const nT=courses.length+2;u+=`<row r="${nT}">`+cell(0,nT,'Total',2)+[rows.length,rows.filter(r=>r.st==='Valid').length,rows.filter(r=>r.st==='Expiring').length,rows.filter(r=>r.st==='Expired').length,rows.filter(r=>r.st==='Card held').length,rows.filter(r=>r.chk).length].map((v,c)=>cell(c+1,nT,v,2)).join('')+'</row>';
  u+=`<row r="${nT+2}">${cell(0,nT+2,`${projName} · exported ${t} from Mini HSE Library v${APP_VERSION} · status as on the export date`,13)}</row>`;
  const s3=sheet(u,[26,8,8,12,9,14,13],[],'','');
  const names=['Training Matrix','Training Cards','Summary'],S3=[s1,s2,s3];
  z.file('[Content_Types].xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${S3.map((s,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`);
  z.file('_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>');
  z.file('xl/workbook.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${names.map((n,i)=>`<sheet name="${n}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets>${`<definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">'Training Matrix'!$A$2:$${colL(4+courses.length*4)}$${people.length+2}</definedName><definedName name="_xlnm.Print_Titles" localSheetId="0">'Training Matrix'!$1:$2</definedName></definedNames>`}</workbook>`);
  z.file('xl/_rels/workbook.xml.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${S3.map((s,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${S3.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
  S3.forEach((s,i)=>z.file(`xl/worksheets/sheet${i+1}.xml`,s));
  return z.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',compression:'DEFLATE'});}
async function tcExport(all){await tcMigrate();const projs=(all?liveProjects():[curProject()]).filter(Boolean),pids=new Set(projs.map(p=>p.id));
  const docs=allLiveDocs().filter(d=>pids.has(d.projectId)&&d.type===TC_F&&effStatus(d)!=='Superseded');if(!docs.length){toast('No training cards yet.');return;}
  progressBox('Making the Excel…');try{const rows=tcRows(docs);const pn=all?'All projects':(projs[0].code||projs[0].name||'Project');const blob=await tcXlsx(rows,pn);
    const nm=`Training Cards Matrix_${String(pn).replace(/[^A-Za-z0-9-]+/g,'_')}_${stamp()}.xlsx`;const f=new File([blob],nm,{type:blob.type});pendingBackup=f;closeModal2();const chk=rows.filter(r=>r.chk).length;
    showModal2(`<h3 style="margin-top:0">✅ Training cards Excel ready</h3><div class="small"><b>${esc(nm)}</b><br>${rows.length} cards · ${new Set(rows.map(r=>r.pk)).size} people · same layout as the Training master (Date of Training · Expiry Date · Status · Remarks).${chk?`<br><span style="color:#b26a00">⚠ ${chk} card${chk===1?'':'s'} marked “Please check”.</span>`:''}<br><br>To update the Training master: open <b>HSE Suite → Training Matrix → 🪪 Import training cards</b> and choose this file.</div><div class="btnrow"><button class="btn primary" data-act="bkDl">⬇ ${IS_MOBILE?'Save to phone':'Save file'}</button><button class="btn" data-act="close2">Close</button></div>`);}
  catch(e){closeModal2();console.error(e);toast('Excel failed: '+e.message,6000);}}
/* the Register button for the training cards folder makes this Excel */
{const _rg=registerGo;registerGo=async function(){const f=$('#rgF');if(f&&f.value===TC_F){const all=$('#rgS').value==='all';closeModal2();return tcExport(all);}return _rg.apply(this,arguments);};}
/* buttons inside the training cards folder */
{const _rl=renderLib;renderLib=function(){const r=_rl.apply(this,arguments);if(S.lib.folder===TC_F&&(typeof ROLE==='undefined'||ROLE==='owner')){const ban=document.getElementById('crdBanner');if(ban&&!document.getElementById('tcBar')){const d=document.createElement('div');d.id='tcBar';d.className='card';d.style.cssText='margin:8px 0;display:flex;gap:8px;flex-wrap:wrap;align-items:center';
    const st=TCSTAFF;d.innerHTML=`<button class="btn sm primary" data-act="crdTcXl">📊 Excel – Training Matrix</button><label class="btn sm">👥 ${st&&st.list.length?'Update':'Load'} staff list<input type="file" id="tcStaffIn" accept=".xlsx,.xlsm" hidden></label><span class="small muted" style="flex:1;min-width:160px">${st&&st.list.length?`Staff list: ${st.list.length} people · ${esc(st.name||'')} · ${new Date(st.at).toLocaleDateString('en-GB')}`:'Load your Training master Excel once: cards then get the right name, Ex Code and Work ID by themselves.'}</span>`;
    ban.insertAdjacentElement('afterend',d);const fi=$('#tcStaffIn');if(fi)fi.onchange=()=>{const f=fi.files[0];fi.value='';if(f)tcStaffLoad(f);};}}return r;};}
{const _ca=crdAct;crdAct=async function(act,a){if(act==='crdTcXl'){await tcExport(false);return true;}return _ca(act,a);};}
setTimeout(async()=>{try{await tcStaff();await tcMigrate();}catch(e){console.warn(e);}},2500);
