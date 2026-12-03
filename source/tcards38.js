/* ===== v3.8: Third Party Training Cards – photo → find cards → read → name → course folders (owner only) ===== */
const TC_F='Third Party Training Cards';
const TESS={js:'https://cdn.jsdelivr.net/npm/tesseract.js@7/dist/tesseract.min.js',worker:'https://cdn.jsdelivr.net/npm/tesseract.js@7/dist/worker.min.js',core:'https://cdn.jsdelivr.net/npm/tesseract.js-core@7',lang:'https://cdn.jsdelivr.net/npm/@tesseract.js-data/eng/4.0.0_best_int'};
let CRD=null;
const CRD_COURSES=[['H2S',/\bh\s*2\s*s\b|hydrogen\s+sul/i],['First Aid',/first\s*aid|\bcpr\b|\baed\b/i],['Fire Warden',/fire\s*(warden|marshal)/i],['Fire Watch',/fire\s*watch/i],['Fire Fighting',/fire\s*fight|fire\s*extinguish/i],
 ['Working at Height',/work(ing)?\s*(at|@)\s*height|fall\s*(arrest|protection)/i],['Standby Man',/stand\s*-?\s*by\s*man|hole\s*watch|confined\s*space\s*attendant/i],['Confined Space',/confined\s*space/i],['Rigging & Slinging',/rigg(er|ing)|sling(er|ing)/i],['Banksman',/banks\s*man|signal\s*man|signaller|flag\s*man/i],
 ['Scaffold Inspection',/scaffold\w*\s*inspect/i],['Scaffolding',/scaffold/i],['Gas Testing',/gas\s*test/i],['Permit to Work',/permit\s*to\s*work|\bptw\b|permit\s*(receiver|issuer|holder|applicant)/i],['Defensive Driving',/defensive\s*driv/i],['Forklift',/fork\s*-?\s*lift/i],
 ['Lifting Supervisor',/lifting\s*supervis/i],['Crane Operator',/crane\s*operat|mobile\s*crane|overhead\s*crane/i],['MEWP',/\bmewp\b|boom\s*lift|scissor\s*lift|man\s*lift|aerial\s*work/i],['Excavation',/excavat/i],['LOTO',/\bloto\b|lock\s*-?\s*out|tag\s*-?\s*out/i],['Electrical Safety',/electric/i],
 ['Hot Work',/hot\s*work/i],['Manual Handling',/manual\s*handl/i],['SCBA',/\bscba\b|breathing\s*apparatus/i],['BOSIET',/bosiet|offshore\s*(safety\s*)?induction/i],['HUET',/\bhuet\b|helicopter\s*underwater/i],['NEBOSH',/nebosh/i],['IOSH',/\biosh\b/i],
 ['JHA',/\bjha\b|job\s*hazard|job\s*safety\s*analys/i],['Hazard Identification',/hazard\s*(identif|recogn|awareness)|\bhira\b/i],['Emergency Response',/emergency\s*(response|evacuation)/i],['Spill Response',/spill/i],['Asbestos',/asbestos/i],['Radiation Safety',/radiation|radiograph/i],['Supervisor Safety',/supervisor\s*safety|safety\s*supervis|safety\s*leadership/i],['Behaviour Based Safety',/behaviou?r\s*based|\bbbs\b/i],['Environmental Awareness',/environment/i],['Food Hygiene',/food\s*(hygiene|safety|handl)/i],['Hand Tools & Power Tools',/power\s*tool|hand\s*tool|grinder/i],['Pressure Testing',/hydro\s*test|pressure\s*test/i],['Welding Safety',/weld/i],['Traffic Management',/traffic|flag\s*man/i], ['Abrasive Blasting',/blast(ing|er)/i],['Chemical Handling',/chemical|hazmat|coshh/i],['Heat Stress',/heat\s*stress/i],['Defensive Driving',/driv(ing|er)\s*safety/i],['Risk Assessment',/risk\s*assess/i],['Accident Investigation',/(accident|incident)\s*investig/i],['Fire Safety',/fire\s*safety/i],['Induction',/induction/i]];
const crdCKey=s=>String(s||'').toLowerCase().replace(/\(.*?\)/g,' ').replace(/\b(basic|advanced|awareness|training|course|certificate|certified|of|completion|program+e?|level\s*\d*|the|and|&|for|in|safety)\b/g,' ').replace(/[^a-z0-9]+/g,'');
function crdCourseFolders(){return [...new Set(liveDocs().filter(d=>d.type===TC_F&&d.dept).map(d=>d.dept))];}
function crdMatchCourse(name){name=String(name||'').replace(/\s+/g,' ').trim();if(!name)return '';const k=crdCKey(name);if(!k)return name;const ex=crdCourseFolders().concat(CRD&&CRD.cards?CRD.cards.map(c=>c.course).filter(Boolean):[]);
  const hit=ex.find(e=>crdCKey(e)===k)||ex.find(e=>{const q=crdCKey(e);return q.length>=4&&k.length>=4&&(q.includes(k)||k.includes(q));});return hit||name;}
const crdCourseOf=s=>{for(const [n,r] of CRD_COURSES)if(r.test(s))return n;return '';};
/* ---------- image helpers ---------- */
async function crdLoad(file){const bmp=await createImageBitmap(file);const sc=Math.min(1,2400/Math.max(bmp.width,bmp.height));const w=Math.round(bmp.width*sc),h=Math.round(bmp.height*sc);const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(bmp,0,0,w,h);if(bmp.close)bmp.close();
  const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',0.9));return {id:uid(),blob,w,h,url:URL.createObjectURL(blob),boxes:null,cv:c};}
function crdBox(cx,cy,w,h,a){return {cx,cy,w,h,a:a||0,id:uid()};}
/* find cards: background colour from the photo edges, Otsu threshold, clean-up, components, rotated rectangle */
function crdDetect(p){const s0=Math.min(1,700/Math.max(p.w,p.h)),w=Math.max(2,Math.round(p.w*s0)),h=Math.max(2,Math.round(p.h*s0));const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(p.cv,0,0,w,h);const D=x.getImageData(0,0,w,h).data,N=w*h;
  const bw=Math.max(3,Math.round(Math.min(w,h)*0.03)),R=[],G=[],B=[];for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){if(xx<bw||yy<bw||xx>=w-bw||yy>=h-bw){const i=(yy*w+xx)*4;R.push(D[i]);G.push(D[i+1]);B.push(D[i+2]);}}
  const med=a=>{a.sort((m,n)=>m-n);return a[a.length>>1];};const br=med(R),bg=med(G),bb=med(B);
  const dist=new Uint8Array(N);const hist=new Array(256).fill(0);for(let i=0;i<N;i++){const r=D[i*4]-br,g=D[i*4+1]-bg,b=D[i*4+2]-bb;const v=Math.min(255,Math.round(Math.sqrt(r*r+g*g+b*b)/1.73));dist[i]=v;hist[v]++;}
  let sum=0;for(let i=0;i<256;i++)sum+=i*hist[i];let sB=0,wB=0,best=0,T=40;for(let t=0;t<256;t++){wB+=hist[t];if(!wB)continue;const wF=N-wB;if(!wF)break;sB+=t*hist[t];const mB=sB/wB,mF=(sum-sB)/wF,v=wB*wF*(mB-mF)*(mB-mF);if(v>best){best=v;T=t;}}
  T=Math.max(T,28);let m=new Uint8Array(N);for(let i=0;i<N;i++)m[i]=dist[i]>T?1:0;
  const box=(src,r,mode)=>{const I=new Int32Array((w+1)*(h+1));for(let yy=0;yy<h;yy++){let rs=0;for(let xx=0;xx<w;xx++){rs+=src[yy*w+xx];I[(yy+1)*(w+1)+xx+1]=I[yy*(w+1)+xx+1]+rs;}}const o=new Uint8Array(N);
    for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){const x0=Math.max(0,xx-r),x1=Math.min(w,xx+r+1),y0=Math.max(0,yy-r),y1=Math.min(h,yy+r+1);const s=I[y1*(w+1)+x1]-I[y0*(w+1)+x1]-I[y1*(w+1)+x0]+I[y0*(w+1)+x0];o[yy*w+xx]=mode?(s>0?1:0):(s===(x1-x0)*(y1-y0)?1:0);}return o;};
  const r1=Math.max(2,Math.round(Math.min(w,h)*0.012)),r2=Math.max(2,Math.round(Math.min(w,h)*0.02));m=box(box(m,r1,1),r1,0);m=box(box(m,r2,0),r2,1);
  const seen=new Uint8Array(N),st=[];for(let i=0;i<N;i++){const xx=i%w,yy=(i/w)|0;if((xx===0||yy===0||xx===w-1||yy===h-1)&&!m[i]){seen[i]=1;st.push(i);}}
  while(st.length){const i=st.pop(),xx=i%w;for(const j of [i-1,i+1,i-w,i+w]){if(j<0||j>=N||seen[j]||m[j])continue;if((j===i-1&&xx===0)||(j===i+1&&xx===w-1))continue;seen[j]=1;st.push(j);}}
  for(let i=0;i<N;i++)if(!m[i]&&!seen[i])m[i]=1;
  const lab=new Int32Array(N),out=[];let L=0;for(let i=0;i<N;i++){if(!m[i]||lab[i])continue;L++;const px=[];lab[i]=L;st.push(i);while(st.length){const k=st.pop();px.push(k);const xx=k%w;for(const j of [k-1,k+1,k-w,k+w]){if(j<0||j>=N||!m[j]||lab[j])continue;if((j===k-1&&xx===0)||(j===k+1&&xx===w-1))continue;lab[j]=L;st.push(j);}}
    if(px.length<N*0.012)continue;let sx=0,sy=0;for(const k of px){sx+=k%w;sy+=(k/w)|0;}const mx=sx/px.length,my=sy/px.length;let cxx=0,cyy=0,cxy=0;for(const k of px){const dx=k%w-mx,dy=((k/w)|0)-my;cxx+=dx*dx;cyy+=dy*dy;cxy+=dx*dy;}
    let a=0.5*Math.atan2(2*cxy,cxx-cyy);if(a>Math.PI/4)a-=Math.PI/2;if(a<-Math.PI/4)a+=Math.PI/2;const ca=Math.cos(a),sa=Math.sin(a);let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const k of px){const dx=k%w-mx,dy=((k/w)|0)-my,u=dx*ca+dy*sa,v=-dx*sa+dy*ca;if(u<u0)u0=u;if(u>u1)u1=u;if(v<v0)v0=v;if(v>v1)v1=v;}
    const bw2=u1-u0+1,bh2=v1-v0+1,fill=px.length/(bw2*bh2);if(fill<0.6)continue;const cu=(u0+u1)/2,cv=(v0+v1)/2;const ccx=mx+cu*ca-cv*sa,ccy=my+cu*sa+cv*ca;
    const asp=Math.max(bw2,bh2)/Math.min(bw2,bh2);const k2=asp>2.3?Math.min(4,Math.round(asp/1.58)):1;
    for(let q=0;q<k2;q++){let W=bw2,H=bh2,ox=0,oy=0;if(k2>1){if(bw2>bh2){W=bw2/k2;ox=-bw2/2+W*(q+0.5);}else{H=bh2/k2;oy=-bh2/2+H*(q+0.5);}}
      out.push(crdBox((ccx+ox*ca-oy*sa)/s0,(ccy+ox*sa+oy*ca)/s0,W*1.005/s0,H*1.005/s0,Math.abs(a)<0.012?0:a));}}
  if(!out.length)out.push(crdBox(p.w/2,p.h/2,p.w*0.96,p.h*0.96,0));return crdOrder(out);}
function crdOrder(bs){bs=bs.slice().sort((a,b)=>a.cy-b.cy);const rows=[];for(const b of bs){const r=rows.find(r=>Math.abs(r.cy-b.cy)<Math.min(r.h,b.h)*0.5);if(r){r.items.push(b);}else rows.push({cy:b.cy,h:b.h,items:[b]});}return rows.flatMap(r=>r.items.sort((a,b)=>a.cx-b.cx));}
async function crdCrop(p,b,rot,maxSide=1400){const sc=Math.min(1,maxSide/Math.max(b.w,b.h));let W=Math.round(b.w*sc),H=Math.round(b.h*sc);const c=document.createElement('canvas');const r=((rot||0)%360+360)%360,sw=r===90||r===270;c.width=sw?H:W;c.height=sw?W:H;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
  x.translate(c.width/2,c.height/2);x.rotate(r*Math.PI/180);x.scale(sc,sc);x.rotate(-b.a);x.drawImage(p.cv,-b.cx,-b.cy);return c;}
const crdJpg=(c,q)=>new Promise(r=>c.toBlob(r,'image/jpeg',q||0.72));
/* ---------- OCR (Tesseract, runs on the phone; engine downloaded once) ---------- */
function crdScript(src){return new Promise((ok,no)=>{if(window.Tesseract)return ok();const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('Could not download the card reader. Connect to the internet once and try again.'));document.head.appendChild(s);});}
async function crdWorker(){if(CRD.worker)return CRD.worker;await crdScript(TESS.js);CRD.worker=await Tesseract.createWorker('eng',1,{workerPath:TESS.worker,corePath:TESS.core,langPath:TESS.lang,logger:m=>{if(m.status&&/load|init/i.test(m.status))setProgress((m.progress||0)*100,'Preparing card reader (first time needs internet)… '+m.status);}});return CRD.worker;}
async function crdOcrCanvas(c,mono){const w=await crdWorker();let src=c;if(c.width<1300){const s=1300/c.width;const u=document.createElement('canvas');u.width=1300;u.height=Math.round(c.height*s);const x=u.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,u.width,u.height);src=u;}if(mono){const m=document.createElement('canvas');m.width=src.width;m.height=src.height;const x=m.getContext('2d');x.drawImage(src,0,0);const id=x.getImageData(0,0,m.width,m.height),d=id.data;for(let i=0;i<d.length;i+=4){const v=Math.min(d[i],d[i+1],d[i+2]);const e=v<150?Math.max(0,v*0.6):Math.min(255,150*0.6+(v-150)*1.65);d[i]=d[i+1]=d[i+2]=e;}x.putImageData(id,0,0);src=m;}const r=await w.recognize(src);return {text:r.data.text||'',conf:r.data.confidence||0};}
async function crdOcrSide(p,b,fixedRot){if(fixedRot!=null){const o=await crdOcrCanvas(await crdCrop(p,b,fixedRot,1600));return {...o,rot:fixedRot};}
  const tries=b.h>b.w*1.15?[90,270]:[0];let best=null;for(const r of tries){const o=await crdOcrCanvas(await crdCrop(p,b,r,1600));if(!best||o.conf>best.conf)best={...o,rot:r};}
  if(best.conf<55){const r2=(best.rot+180)%360;const o=await crdOcrCanvas(await crdCrop(p,b,r2,1600));if(o.conf>best.conf+5)best={...o,rot:r2};}return best;}
/* ---------- read the fields ---------- */
const CRD_MON={jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,sept:9,oct:10,nov:11,dec:12};
function crdDates(s){const out=[];const p2=n=>String(n).padStart(2,'0');const ok=(y,m,d)=>{if(y<100)y+=2000;if(y<1990||y>2100||m<1||m>12||d<1||d>31)return null;return `${y}-${p2(m)}-${p2(d)}`;};let r;
  const re1=/\b(\d{1,2})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d{2,4})\b/g;while((r=re1.exec(s))){const v=ok(+r[3],+r[2],+r[1]);if(v)out.push({i:r.index,v});}
  const re2=/\b(\d{1,2})(?:st|nd|rd|th)?[\s\-\/.]*(jan|feb|mar|apr|may|jun|jul|aug|sept?|oct|nov|dec)[a-z]*[\s\-\/.,]*(\d{2,4})\b/gi;while((r=re2.exec(s))){const v=ok(+r[3],CRD_MON[r[2].toLowerCase()],+r[1]);if(v)out.push({i:r.index,v});}
  const re3=/\b(\d{4})-(\d{2})-(\d{2})\b/g;while((r=re3.exec(s))){const v=ok(+r[1],+r[2],+r[3]);if(v)out.push({i:r.index,v});}return out.sort((a,b)=>a.i-b.i);}
const CRD_NOTNAME=/certif|training|course|safety|card|valid|expir|issue|date|company|compan|petroleum|construction|w\.?l\.?l|llc|ltd|qatar|doha|centre|center|academy|approved|opito|qisc|t[uü]v|middle|east|awareness|basic|rigging|slinging|height|completion|instruction|street|email|phone|website|holder|candidate|signature|authori|passport|iqama|number|duration|days|assessed|standard|outcome|individual|below|named|attended|mentioned|successful|following|value|trust|inspire|add\b|of\b|the\b|and\b|for\b|has\b|been\b/i;
const crdTitle=s=>s.toLowerCase().replace(/(^|[\s\-'])([a-z])/g,(m,a,b)=>a+b.toUpperCase());
function crdCleanName(s){s=String(s||'').replace(/([A-Za-z])\](?=\s|$)/g,'$1J').replace(/[^A-Za-z .'\-]/g,' ').replace(/\s+/g,' ').trim();s=s.split(' ').filter(w=>w.length>1||/^[A-Za-z]\.?$/.test(w)).slice(0,5).join(' ');return s.length>=3?crdTitle(s):'';}
function crdParse(front,back){const T=(front||'')+'\n'+(back||'');const lines=T.split(/\n+/).map(l=>l.replace(/[|_~`]+/g,' ').replace(/\s+/g,' ').trim()).filter(Boolean);const o={course:'',courseRaw:'',name:'',id:'',cert:'',issue:'',expiry:''};
  /* course */
  for(let i=0;i<lines.length;i++){if(/course\s*of\s*instruction|certified\s*as|course\s*(title|name)?\s*:|has\s*(successfully\s*)?(completed|attended)/i.test(lines[i])){const after=lines[i].split(/:\s*/)[1];const c=(after&&after.length>3?after:lines[i+1])||'';if(c&&c.length<60){o.courseRaw=c;break;}}}
  o.course=crdCourseOf(o.courseRaw)||crdCourseOf(front||'')||crdCourseOf(T)||(o.courseRaw?crdTitle(o.courseRaw.replace(/\(.*?\)/g,' ').replace(/\b(basic|training|course|certificate\s*of|awareness)\b/gi,' ').replace(/[^A-Za-z0-9 &\-]/g,' ').replace(/\s+/g,' ').trim()).slice(0,40):'');
  /* name */
  for(let i=0;i<lines.length&&!o.name;i++){const l=lines[i];let m=l.match(/\b(?:name|trainee|participant|delegate)\s*[:;.\-]\s*(.+)/i);if(m&&!/(company|course|trainer|instructor|employer)\s*name/i.test(l)){o.name=crdCleanName(m[1].replace(/\b(staff|emp|id|no|company)\b.*$/i,''));continue;}
    if(/awarded\s*to|issued\s*to|certify\s*that|presented\s*to|this\s*is\s*to\s*certify/i.test(l)){const t=l.split(/awarded\s*to|issued\s*to|certify\s*that|presented\s*to/i)[1];o.name=crdCleanName(t&&t.trim().length>3?t:lines[i+1]);}}
  if(!o.name){for(const l of lines){const w=l.split(' ');if(w.length>=2&&w.length<=4&&/^[A-Za-z .'\-]+$/.test(l)&&!CRD_NOTNAME.test(l)&&l.replace(/[^A-Za-z]/g,'').length>=6){o.name=crdCleanName(l);break;}}}
  /* ids */
  const val=s=>{const m=String(s||'').match(/[:;#.\-]?\s*([A-Za-z0-9][A-Za-z0-9\-\/]{2,24})/);return m&&/\d/.test(m[1])?m[1].replace(/[.\-\/]+$/,''):'';};
  let staff='',idlike='',cert='';for(const l of lines){let m;
    if(!staff&&(m=l.match(/\b(?:staff|employee|emp|badge)\.?\s*(?:id|no|number|code|#)?\.?\s*[:;#\-]?\s*(.*)/i)))staff=val(m[1]);
    if(!idlike&&(m=l.match(/\b(?:passport\s*\/?\s*q\.?id|q\.?id|iqama(?:\s*no)?|id\s*iqama\s*no|id\s*no|i\.?d\.?\s*number)\.?\s*[:;#\-]?\s*(.*)/i))){const v=val(m[1]);if(/^\d{3,7}$/.test(v))idlike=v;}
    if(!cert&&(m=l.match(/\b(?:certificate|cert|card|registration|reg|serial|learner|ref(?:erence)?)\.?\s*(?:no|number|num|#|id)\.?\s*[:;#\-]?\s*(.*)/i)))cert=val(m[1]);}
  if(!cert){const m=T.match(/\b[A-Z]{2,6}[\-\/]?\d{2}[\-\/]\d{3,6}\b/);if(m)cert=m[0];}
  o.cert=cert;o.id=staff||idlike||cert;
  /* dates */
  for(const l of lines){const d=crdDates(l);if(!d.length)continue;if(!o.expiry&&/expir|valid\s*(until|till|to|up|thru)|\bexp\b|due/i.test(l))o.expiry=d[d.length-1].v;else if(!o.issue&&/issue|course\s*date|training\s*date|date\s*of|complet|conducted|attended/i.test(l))o.issue=d[0].v;}
  if(!o.expiry||!o.issue){const all=[...new Set(crdDates(T).map(x=>x.v))].sort();if(all.length>=2){if(!o.issue)o.issue=all[0];if(!o.expiry&&all[all.length-1]>o.issue)o.expiry=all[all.length-1];}}
  return o;}
const crdFileTitle=c=>{const s=`${(c.course||'Training').trim()}-${(c.name||'Unknown').trim()}${c.id?' - '+c.id.trim():''}`;return s.replace(/[\\/:*?"<>|]+/g,'-').replace(/\s+/g,' ').slice(0,90);};
/* ---------- flow ---------- */
function crdStart(){if(CRD)crdFree();CRD={step:'photos',fronts:[],backs:[],noBack:false,fmt:(S.dev.crdFmt||'jpg'),cards:[],sel:null,mode:'',worker:null};crdDraw();}
function crdFree(){if(!CRD)return;[...CRD.fronts,...CRD.backs].forEach(p=>URL.revokeObjectURL(p.url));CRD.cards.forEach(c=>c.url&&URL.revokeObjectURL(c.url));if(CRD.worker){try{CRD.worker.terminate();}catch(e){}}CRD=null;}
function crdThumbs(side){const L=CRD[side];return `<div class="scanpages" style="margin:6px 0">${L.map((p,i)=>`<div class="scanp"><img src="${p.url}" alt=""><div class="small">Photo ${i+1}</div><button class="btn sm danger" data-act="crdDelPh" data-s="${side}" data-i="${i}">✕</button></div>`).join('')}<button class="scanadd" data-act="crdCam" data-s="${side}">📷<br><b>Take photo</b></button><button class="scanadd" data-act="crdPick" data-s="${side}">🖼<br><b>Choose photos</b></button></div>`;}
function crdDraw(){const C=CRD;if(!C)return;let h=`<div class="mhead"><h2>🪪 Training cards</h2><button class="x" data-act="crdClose">✕</button></div><input type="file" id="crdIn" accept="image/*" multiple hidden><input type="file" id="crdCamIn" accept="image/*" capture="environment" hidden>`;
  if(C.step==='photos'){h+=`<div class="small muted">Lay the cards on a table, take one photo of the <b>fronts</b>, turn every card over <b>in the same place</b>, and take a photo of the <b>backs</b>. One card or many cards per photo is fine. The app finds each card, joins its front and back, reads the course, name and ID, and files it in a course folder.</div>
    <h3 style="margin:12px 0 2px">1️⃣ Front side</h3>${crdThumbs('fronts')}
    <label class="inline small"><input type="checkbox" id="crdNB" ${C.noBack?'checked':''}> Cards have no back side</label>
    ${C.noBack?'':`<h3 style="margin:12px 0 2px">2️⃣ Back side <span class="small muted">(same order as the fronts)</span></h3>${crdThumbs('backs')}`}
    <label class="small" style="display:block;margin-top:10px;font-weight:600">Save each card as <select id="crdFmt" style="width:auto"><option value="jpg" ${C.fmt==='jpg'?'selected':''}>Image JPG (smallest, about 100–200 KB)</option><option value="pdf" ${C.fmt==='pdf'?'selected':''}>PDF (one page, front and back)</option></select></label>
    <div class="btnrow"><span style="flex:1"></span><button class="btn primary" data-act="crdFind" ${C.fronts.length?'':'disabled'}>Find cards ›</button></div>`;}
  else if(C.step==='crop'){const nf=C.fronts.reduce((s,p)=>s+p.boxes.length,0),nb=C.backs.reduce((s,p)=>s+p.boxes.length,0);
    h+=`<div class="small muted">Check the boxes. <b>Tap a box</b> to select it, <b>drag</b> it to move, drag a <b>corner</b> to resize. Use ＋ Draw to add a missed card.</div>
    <div class="revsum" style="margin:6px 0"><span class="chip info">Fronts: ${nf} card${nf===1?'':'s'}</span>${C.noBack?'':`<span class="chip ${nb===nf?'ok':'warn'}">Backs: ${nb}${nb===nf?' ✓ match':' ⚠ not the same number'}</span>`}</div>
    <div class="btnrow" style="position:sticky;top:0;background:var(--card);z-index:2;padding:4px 0"><button class="btn sm ${C.mode==='draw'?'primary':''}" data-act="crdDrawMode">＋ Draw box</button><button class="btn sm danger" data-act="crdDelBox" ${C.sel?'':'disabled'}>🗑 Delete box</button><button class="btn sm" data-act="crdStraight" ${C.sel?'':'disabled'}>⊡ Straighten</button><span style="flex:1"></span><button class="btn sm" data-act="crdBackTo" data-s="photos">‹ Photos</button></div>
    ${[...C.fronts.map((p,i)=>['fronts',i,p,'Front photo '+(i+1)]),...(C.noBack?[]:C.backs.map((p,i)=>['backs',i,p,'Back photo '+(i+1)]))].map(([s,i,p,t])=>`<div class="small" style="font-weight:700;margin-top:10px">${t}</div><canvas class="crdcv" data-s="${s}" data-i="${i}" style="width:100%;max-width:640px;touch-action:none;border-radius:10px;border:1px solid var(--line)"></canvas>`).join('')}
    <div class="btnrow"><span style="flex:1"></span><button class="btn primary" data-act="crdRead" ${nf?'':'disabled'}>Read cards ›</button></div>`;}
  else if(C.step==='review'){const courses=[...new Set([...CRD_COURSES.map(c=>c[0]),...liveDocs().filter(d=>d.type===TC_F&&d.dept).map(d=>d.dept)])].sort();
    h+=`<div class="small muted">Check each card. Fix anything the app read wrongly; the file name updates as you type. Use ⟳ if a side is the wrong way round, ✂ to fix the crop.</div><datalist id="crdCL">${courses.map(c=>`<option value="${esc(c)}">`).join('')}</datalist>
    <div id="crdRows">${C.cards.map((c,i)=>crdRow(c,i)).join('')}</div>
    <div class="btnrow" style="position:sticky;bottom:0;background:var(--card);padding:8px 0"><button class="btn sm" data-act="crdBackTo" data-s="crop">‹ Crop</button><span style="flex:1"></span><button class="btn primary" data-act="crdSave" ${C.cards.length?'':'disabled'}>💾 Save ${C.cards.length} card${C.cards.length===1?'':'s'}</button></div>`;}
  showModal(h);crdBind();}
function crdRow(c,i){const C=CRD,nb=C.noBack?0:crdAll('backs').length;return `<div class="card crdrow" data-i="${i}" style="margin:10px 0;padding:10px"><div style="display:flex;gap:10px;flex-wrap:wrap"><img src="${c.url||''}" alt="" style="width:150px;max-height:220px;object-fit:contain;background:#f3f5f7;border-radius:8px;border:1px solid var(--line)">
  <div style="flex:1;min-width:200px"><div class="small" style="font-weight:800;margin-bottom:4px">Card ${i+1}${c.conf!=null?` <span class="muted" style="font-weight:400">· read ${Math.round(c.conf)}%</span>`:''}</div>
  <label class="small">Course (folder)<input data-k="course" list="crdCL" value="${esc(c.course)}" placeholder="e.g. H2S"></label>
  <label class="small">Name of the candidate<input data-k="name" value="${esc(c.name)}"></label>
  <label class="small">Staff ID / certificate no.<input data-k="id" value="${esc(c.id)}"></label>
  <div style="display:flex;gap:6px"><label class="small" style="flex:1">Issue date<input type="date" data-k="issue" value="${esc(c.issue)}"></label><label class="small" style="flex:1">Expiry date<input type="date" data-k="expiry" value="${esc(c.expiry)}"></label></div>
  <div class="small" style="margin-top:4px">📄 <b class="crdfn">${esc(crdFileTitle(c))}.${C.fmt}</b></div></div></div>
  <div class="btnrow" style="gap:4px;margin-top:6px"><button class="btn sm" data-act="crdRot" data-i="${i}" data-side="f">⟳ Front</button>${C.noBack?'':`<button class="btn sm" data-act="crdRot" data-i="${i}" data-side="b" ${c.b?'':'disabled'}>⟳ Back</button><label class="small" style="display:flex;align-items:center;gap:4px">Back: <select data-act2="crdBackSel" data-i="${i}" style="width:auto">${Array.from({length:nb},(_,k)=>`<option value="${k}" ${c.bIdx===k?'selected':''}>Back card ${k+1}</option>`).join('')}<option value="-1" ${c.bIdx<0?'selected':''}>No back</option></select></label>`}<button class="btn sm" data-act="crdRecrop" data-i="${i}">✂ Crop</button><button class="btn sm" data-act="crdReread" data-i="${i}">🔍 Read again</button><button class="btn sm danger" data-act="crdRm" data-i="${i}">🗑</button></div></div>`;}
function crdAll(side){const o=[];CRD[side].forEach(p=>p.boxes.forEach(b=>o.push({p,b})));return o;}
function crdBind(){const C=CRD;const fi=$('#crdIn'),fc=$('#crdCamIn');if(fi)fi.onchange=()=>{const f=[...fi.files];fi.value='';crdAdd(f);};if(fc)fc.onchange=()=>{const f=[...fc.files];fc.value='';crdAdd(f);};
  const nb=$('#crdNB');if(nb)nb.onchange=()=>{C.noBack=nb.checked;crdDraw();};const fm=$('#crdFmt');if(fm)fm.onchange=async()=>{C.fmt=fm.value;S.dev.crdFmt=fm.value;await saveDev();};
  document.querySelectorAll('.crdcv').forEach(cv=>crdCanvas(cv));
  document.querySelectorAll('.crdrow').forEach(r=>{const i=+r.dataset.i;r.querySelectorAll('input[data-k]').forEach(inp=>inp.oninput=()=>{C.cards[i][inp.dataset.k]=inp.value;r.querySelector('.crdfn').textContent=crdFileTitle(C.cards[i])+'.'+C.fmt;});
    const bs=r.querySelector('[data-act2=crdBackSel]');if(bs)bs.onchange=async()=>{C.cards[i].bIdx=+bs.value;const all=crdAll('backs');C.cards[i].b=C.cards[i].bIdx>=0?all[C.cards[i].bIdx]:null;C.cards[i].bRot=null;await crdCompose(C.cards[i]);crdDraw();};});}
async function crdAdd(files){const side=CRD.addSide||'fronts';progressBox('Preparing photos…');let k=0;for(const f of files){k++;setProgress(k/files.length*100);try{CRD[side].push(await crdLoad(f));}catch(e){console.warn(e);toast('Could not read one photo');}}closeModal2();crdDraw();}
/* crop canvas: draw photo + boxes, select / move / resize / draw */
function crdCanvas(cv){const C=CRD,p=C[cv.dataset.s][+cv.dataset.i];const dw=Math.min(640,(cv.parentElement.clientWidth||640));const sc=dw/p.w;cv.width=Math.round(p.w*sc);cv.height=Math.round(p.h*sc);const x=cv.getContext('2d');
  const corners=b=>{const ca=Math.cos(b.a),sa=Math.sin(b.a);return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[b.cx+(u*b.w/2)*ca-(v*b.h/2)*sa,b.cy+(u*b.w/2)*sa+(v*b.h/2)*ca]);};
  const front=cv.dataset.s==='fronts';
  const paint=(tmp)=>{x.clearRect(0,0,cv.width,cv.height);x.drawImage(p.cv,0,0,cv.width,cv.height);const off=crdIndexOffset(cv.dataset.s,+cv.dataset.i);
    p.boxes.forEach((b,k)=>{const pts=corners(b);const on=C.sel&&C.sel.b===b;x.lineWidth=on?4:3;x.strokeStyle=on?'#ffb300':(front?'#2ea043':'#2b7bd6');x.fillStyle=on?'rgba(255,179,0,.15)':'rgba(46,160,67,.08)';x.beginPath();pts.forEach(([px,py],j)=>j?x.lineTo(px*sc,py*sc):x.moveTo(px*sc,py*sc));x.closePath();x.fill();x.stroke();
      if(on){x.fillStyle='#ffb300';pts.forEach(([px,py])=>{x.beginPath();x.arc(px*sc,py*sc,9,0,7);x.fill();});}
      const [lx,ly]=pts[0];x.fillStyle=front?'#2ea043':'#2b7bd6';x.beginPath();x.arc(lx*sc+16,ly*sc+16,14,0,7);x.fill();x.fillStyle='#fff';x.font='bold 15px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(String(off+k+1),lx*sc+16,ly*sc+16);});
    if(tmp){x.strokeStyle='#ffb300';x.lineWidth=3;x.setLineDash([8,6]);x.strokeRect(tmp[0]*sc,tmp[1]*sc,(tmp[2]-tmp[0])*sc,(tmp[3]-tmp[1])*sc);x.setLineDash([]);}};
  paint();let drag=null;
  const pt=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*(cv.width/r.width)/sc,(e.clientY-r.top)*(cv.height/r.height)/sc];};
  const loc=(b,q)=>{const dx=q[0]-b.cx,dy=q[1]-b.cy,ca=Math.cos(b.a),sa=Math.sin(b.a);return [dx*ca+dy*sa,-dx*sa+dy*ca];};
  cv.onpointerdown=e=>{const q=pt(e);cv.setPointerCapture(e.pointerId);
    if(C.mode==='draw'){drag={t:'draw',q0:q,q1:q};return;}
    const s=C.sel&&C.sel.p===p?C.sel.b:null;const tol=16/sc;
    if(s){const l=loc(s,q);const cu=Math.sign(l[0])||1,cvv=Math.sign(l[1])||1;if(Math.abs(Math.abs(l[0])-s.w/2)<tol*1.5&&Math.abs(Math.abs(l[1])-s.h/2)<tol*1.5){drag={t:'rs',b:s,fu:-cu*s.w/2,fv:-cvv*s.h/2};return;}}
    const hit=p.boxes.slice().reverse().find(b=>{const l=loc(b,q);return Math.abs(l[0])<=b.w/2&&Math.abs(l[1])<=b.h/2;});
    if(hit){const was=C.sel&&C.sel.b===hit;C.sel={p,b:hit};drag={t:'mv',b:hit,q0:q,c0:[hit.cx,hit.cy]};if(!was)crdToolbar();paint();}else{if(C.sel){C.sel=null;crdToolbar();document.querySelectorAll('.crdcv').forEach(c=>c._paint&&c._paint());}}};
  cv.onpointermove=e=>{if(!drag)return;const q=pt(e);
    if(drag.t==='draw'){drag.q1=q;paint([Math.min(drag.q0[0],q[0]),Math.min(drag.q0[1],q[1]),Math.max(drag.q0[0],q[0]),Math.max(drag.q0[1],q[1])]);return;}
    const b=drag.b;if(drag.t==='mv'){b.cx=drag.c0[0]+q[0]-drag.q0[0];b.cy=drag.c0[1]+q[1]-drag.q0[1];}
    else{const ca=Math.cos(b.a),sa=Math.sin(b.a);const fx=b.cx+drag.fu*ca-drag.fv*sa,fy=b.cy+drag.fu*sa+drag.fv*ca;const dx=q[0]-fx,dy=q[1]-fy;const u=dx*ca+dy*sa,v=-dx*sa+dy*ca;if(Math.abs(u)>20&&Math.abs(v)>20){b.w=Math.abs(u);b.h=Math.abs(v);const mu=u/2,mv=v/2;b.cx=fx+mu*ca-mv*sa;b.cy=fy+mu*sa+mv*ca;drag.fu=-Math.sign(u)*b.w/2;drag.fv=-Math.sign(v)*b.h/2;}}
    paint();};
  cv.onpointerup=()=>{if(!drag)return;if(drag.t==='draw'){const [a,b2]=[drag.q0,drag.q1];const w=Math.abs(b2[0]-a[0]),h=Math.abs(b2[1]-a[1]);if(w>30&&h>30){const nb=crdBox((a[0]+b2[0])/2,(a[1]+b2[1])/2,w,h,0);p.boxes.push(nb);p.boxes=crdOrder(p.boxes);C.sel={p,b:nb};}C.mode='';drag=null;crdDraw();return;}
    if(drag.t==='mv'||drag.t==='rs'){p.boxes=crdOrder(p.boxes);}drag=null;paint();};
  cv._paint=()=>paint();}
function crdIndexOffset(side,pi){let o=0;for(let i=0;i<pi;i++)o+=CRD[side][i].boxes.length;return o;}
function crdToolbar(){const d=$('[data-act=crdDelBox]'),s=$('[data-act=crdStraight]');if(d)d.disabled=!CRD.sel;if(s)s.disabled=!CRD.sel;}
async function crdCompose(c){const C=CRD;const fc=await crdCrop(c.f.p,c.f.b,c.fRot||0,1000);let bc=null;if(c.b)bc=await crdCrop(c.b.p,c.b.b,c.bRot||0,1000);const W=1000,fh=Math.round(fc.height*W/fc.width),bh=bc?Math.round(bc.height*W/bc.width):0,gap=bc?16:0;
  const o=document.createElement('canvas');o.width=W;o.height=fh+gap+bh;const x=o.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,o.height);x.drawImage(fc,0,0,W,fh);if(bc)x.drawImage(bc,0,fh+gap,W,bh);
  c.blob=await crdJpg(o,0.72);c.w=W;c.h=o.height;if(c.url)URL.revokeObjectURL(c.url);c.url=URL.createObjectURL(c.blob);}
async function crdReadCard(c){const f=await crdOcrSide(c.f.p,c.f.b,c.fRotSet?c.fRot:null);c.fRot=f.rot;let b={text:'',conf:null};if(c.b){b=await crdOcrSide(c.b.p,c.b.b,c.bRotSet?c.bRot:null);c.bRot=b.rot;}
  let o=crdParse(f.text,b.text);if(!o.name||!o.course||!o.id){const f2=await crdOcrCanvas(await crdCrop(c.f.p,c.f.b,c.fRot,1600),1);f.text+='\n'+f2.text;o=crdParse(f.text,b.text);}Object.assign(c,{course:crdMatchCourse(o.course),name:o.name,id:o.id,cert:o.cert,issue:o.issue,expiry:o.expiry,text:(f.text+'\n'+b.text).trim(),conf:b.conf!=null?(f.conf+b.conf)/2:f.conf});await crdCompose(c);}
const crdKey=x=>x?[x.b.cx,x.b.cy,x.b.w,x.b.h,x.b.a].map(v=>Math.round(v*10)).join(','):'-';
async function crdReadAll(){const C=CRD;const F=crdAll('fronts'),B=C.noBack?[]:crdAll('backs');const old=C.cards||[];
  C.cards=F.map((f,i)=>{const b=B[i]||null;const o=old.find(c=>c.f.b===f.b);if(o&&o.fKey===crdKey(f)&&(o.b?o.b.b:null)===(b?b.b:null)&&o.bKey===crdKey(b))return o;if(o){[o.url&&URL.revokeObjectURL(o.url)];}return {f,b,bIdx:b?i:-1,fRot:0,bRot:0,todo:1};});
  progressBox('Reading cards…');try{for(let i=0;i<C.cards.length;i++){const c=C.cards[i];if(!c.todo)continue;setProgress(i/C.cards.length*100,`Reading card ${i+1} of ${C.cards.length}…`);await crdReadCard(c);c.todo=0;c.fKey=crdKey(c.f);c.bKey=crdKey(c.b);}}
  catch(e){console.error(e);for(const c of C.cards)if(!c.blob)await crdCompose(c);toast((e.message||'Card reader failed')+' You can type the details yourself.',7000);}
  closeModal2();C.step='review';crdDraw();}
async function crdSave(){const C=CRD;const bad=C.cards.findIndex(c=>!String(c.course||'').trim()||!String(c.name||'').trim());if(bad>=0){toast(`Card ${bad+1}: course and name are needed`,4000);return;}
  progressBox('Saving cards…');let n=0;const now=Date.now();const used=new Set();
  try{for(const c of C.cards){n++;setProgress(n/C.cards.length*100);let title=crdFileTitle(c),t2=title,k=2;while(used.has(t2.toLowerCase()))t2=title+' ('+(k++)+')';used.add(t2.toLowerCase());title=t2;
      let blob=c.blob,type='image/jpeg',ext='jpg';if(C.fmt==='pdf'){blob=await imagesToPdf([{blob:c.blob,w:c.w,h:c.h}]);type='application/pdf';ext='pdf';}
      const file=new File([blob],title+'.'+ext,{type});const fid=uid();await dbPut('files',{id:fid,blob:file,name:file.name,type,size:file.size});
      const course=crdMatchCourse(crdTitleKeep(c.course.trim()));const notes=[c.cert&&c.cert!==c.id?'Certificate no: '+c.cert:'',c.id?'Staff ID / cert no: '+c.id:''].filter(Boolean).join(' · ');
      const rec={id:uid(),createdAt:now,updatedAt:now,projectId:S.dev.activeProject,type:TC_F,dept:course,docNo:'',title,rev:'',status:'Current',issueDate:c.issue||'',expiryDate:c.expiry||'',notes,alert:'',fileId:fid,fileName:file.name,fileType:type,fileSize:file.size,text:(c.name+' '+c.course+' '+(c.id||'')+'\n'+(c.text||'')).slice(0,20000),textV:4,crd:1};rec.family=rec.id;
      await dbPut('docs',rec);upsert(S.docs,rec);try{await autoLink(rec);}catch(e){}}
    requestPersist();}catch(e){console.error(e);closeModal2();toast('Save failed: '+e.message,6000);return;}
  closeModal2();const cnt=C.cards.length;crdFree();closeModal();S.lib.folder=TC_F;S.lib.dept=null;S.lib.q='';go('lib');toast(`✅ ${cnt} card${cnt===1?'':'s'} saved in ${TC_F}, sorted into course folders`,4500);}
const crdTitleKeep=s=>/[A-Z]/.test(s)?s:crdTitle(s);
async function crdAct(act,a){const C=CRD;switch(act){
  case 'crdStart':crdStart();return true;
  case 'crdClose':if(C&&(C.fronts.length||C.cards.length)&&!(await confirmBox('Close without saving these cards?','Close')))return true;crdFree();closeModal();return true;
  case 'crdCam':C.addSide=a.dataset.s;$('#crdCamIn').click();return true;
  case 'crdPick':C.addSide=a.dataset.s;$('#crdIn').click();return true;
  case 'crdDelPh':{const L=C[a.dataset.s];URL.revokeObjectURL(L[+a.dataset.i].url);L.splice(+a.dataset.i,1);crdDraw();return true;}
  case 'crdFind':progressBox('Finding cards…');await new Promise(r=>setTimeout(r,30));for(const p of [...C.fronts,...(C.noBack?[]:C.backs)])if(!p.boxes)p.boxes=crdDetect(p);closeModal2();C.step='crop';C.sel=null;crdDraw();return true;
  case 'crdBackTo':C.step=a.dataset.s;C.sel=null;C.mode='';crdDraw();return true;
  case 'crdDrawMode':C.mode=C.mode==='draw'?'':'draw';C.sel=null;crdDraw();if(C.mode)toast('Drag on a photo to draw a box around a card',3000);return true;
  case 'crdDelBox':if(C.sel){C.sel.p.boxes=C.sel.p.boxes.filter(b=>b!==C.sel.b);C.sel=null;crdDraw();}return true;
  case 'crdStraight':if(C.sel){C.sel.b.a=0;crdDraw();}return true;
  case 'crdRead':await crdReadAll();return true;
  case 'crdRot':{const c=C.cards[+a.dataset.i];if(a.dataset.side==='f'){c.fRot=((c.fRot||0)+90)%360;c.fRotSet=1;}else{c.bRot=((c.bRot||0)+90)%360;c.bRotSet=1;}await crdCompose(c);crdDraw();return true;}
  case 'crdRecrop':C.step='crop';C.sel={p:C.cards[+a.dataset.i].f.p,b:C.cards[+a.dataset.i].f.b};crdDraw();toast('Adjust the box, then tap Read cards',3000);return true;
  case 'crdReread':{const c=C.cards[+a.dataset.i];progressBox('Reading card…');try{await crdReadCard(c);}catch(e){toast(e.message,5000);}closeModal2();crdDraw();return true;}
  case 'crdRm':C.cards.splice(+a.dataset.i,1);crdDraw();return true;
  case 'crdSave':await crdSave();return true;}
  return false;}
/* folder: add once to every project's library, owner only; button inside the folder */
async function crdEnsureFolder(){if(typeof ROLE!=='undefined'&&ROLE!=='owner')return;if(!S.settings||S.settings.crdAdded)return;if(!S.settings.docTypes.includes(TC_F))S.settings.docTypes.push(TC_F);S.settings.folderAlert=S.settings.folderAlert||{};if(!S.settings.folderAlert[TC_F])S.settings.folderAlert[TC_F]='dash';S.settings.crdAdded=1;await saveSettings();}
const _crdRenderLib=renderLib;renderLib=function(){if(S.settings&&!S.settings.crdAdded){crdEnsureFolder().then(()=>{if(S.view==='lib')render();});}_crdRenderLib.apply(this,arguments);
  if(S.lib.folder===TC_F){const tb=document.querySelector('#main .toolbar')||document.querySelector('.toolbar');if(tb&&!document.getElementById('crdBanner')){const d=document.createElement('div');d.id='crdBanner';d.className='card';d.style.cssText='margin:8px 0;border-left:4px solid #2b7bd6';
    if(S.lib.dept){d.innerHTML=`<div style="display:flex;gap:8px;align-items:center"><span style="font-size:22px">🪪</span><b style="flex:1">${esc(S.lib.dept==='__none'?'Other':S.lib.dept)} cards</b><button class="btn sm primary" data-act="crdStart">📷 Add cards</button></div>`;tb.insertAdjacentElement('afterend',d);return;}
    d.innerHTML=`<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><div style="font-size:30px">🪪</div><div style="flex:1;min-width:180px"><b>Add training cards from photos</b><div class="small muted">Photo of the fronts + photo of the backs (one or many cards). The app finds each card, joins front and back into one small file, names it <i>Course-Name - Staff ID</i> and files it in its course folder.</div></div><button class="btn primary" data-act="crdStart">📷 Add cards</button></div>
    <input id="crdQ" class="search" type="search" placeholder="🔍 Search cards: name, Staff ID, course, certificate no." style="margin-top:10px;width:100%" value="${esc(S.crdQ||'')}"><div class="small muted" style="margin-top:4px">${crdCourseFolders().length} course folder${crdCourseFolders().length===1?'':'s'} · ${liveDocs().filter(x=>x.type===TC_F&&effStatus(x)!=='Superseded').length} cards · <a href="#" id="crdExp">⏰ expired / expiring</a></div><div id="crdRes"></div>`;tb.insertAdjacentElement('afterend',d);
    if(!S.lib.dept){['.subs','.filters','#libCount','#libList','#ftRes','#drop'].forEach(k=>{const e=document.querySelector('#main '+k);if(e)e.style.display='none';});tb.style.display='none';
      const dm=deptStats(TC_F);const ks=Object.keys(dm).filter(k=>k!=='__none').sort();if(dm.__none)ks.push('__none');const g=document.createElement('div');g.id='crdFolders';
      g.innerHTML=`<h3 style="margin:12px 2px 4px">📂 Course folders <span class="muted small">(${ks.length})</span></h3>${ks.length?`<div class="appgrid libgrid">${ks.map(k=>{const ds=dm[k]||[];const n=ds.filter(d=>effStatus(d)!=='Superseded').length,bad=ds.filter(d=>effStatus(d)==='Expired'||isExpiring(d)).length;return emoTile('openDept',`data-d="${esc(k)}"`,'🎓',k==='__none'?'Other':k,`${n} card${n===1?'':'s'}`,palOf(k),bad);}).join('')}</div>`:'<div class="card empty small">No cards yet. Tap 📷 Add cards.</div>'}`;d.insertAdjacentElement('afterend',g);}
    const q=$('#crdQ'),run=()=>{S.crdQ=q.value;crdSearch(q.value);const f=$('#crdFolders');if(f)f.style.display=(q.value.trim()||S.crdExp)?'none':'';};q.oninput=run;$('#crdExp').onclick=e=>{e.preventDefault();q.value='';S.crdQ='';S.crdExp=1;crdSearch('',1);const f=$('#crdFolders');if(f)f.style.display='none';S.crdExp=0;};if(S.crdQ)run();}}};
function crdSearch(v,expOnly){const box=$('#crdRes');if(!box)return;const t=String(v||'').toLowerCase().split(/\s+/).filter(Boolean);if(!t.length&&!expOnly){box.innerHTML='';return;}
  const ds=liveDocs().filter(d=>d.type===TC_F&&effStatus(d)!=='Superseded');const hit=expOnly?ds.filter(d=>effStatus(d)==='Expired'||isExpiring(d)):ds.filter(d=>{const h=[d.title,d.dept,d.notes,d.fileName,(d.text||'').slice(0,3000)].join(' ').toLowerCase();return t.every(x=>h.includes(x));});
  const by={};hit.forEach(d=>(by[d.dept||'Other']=by[d.dept||'Other']||[]).push(d));
  box.innerHTML=`<div class="small" style="margin:8px 0 4px;font-weight:700">${hit.length} card${hit.length===1?'':'s'} found${expOnly?' (expired or expiring)':''}</div>`+(hit.length?Object.keys(by).sort().map(k=>`<div class="small muted" style="margin:6px 0 2px">📂 ${esc(k)} (${by[k].length})</div><div class="list">${by[k].map(d=>docCard(d)).join('')}</div>`).join(''):'<div class="small muted">No cards match.</div>');}
/* crop / rotate a saved card (JPG or the app's own PDF) */
async function crdImgOf(d){const r=await dbGet('files',d.fileId);if(!r)return null;const blob=r.blob;if(/pdf/i.test(d.fileType||r.type||'')){const b=new Uint8Array(await blob.arrayBuffer());const t=new TextDecoder('latin1').decode(b);const k=t.indexOf('/DCTDecode');if(k<0)return null;const s0=t.indexOf('stream\n',k)+7,s1=t.indexOf('\nendstream',s0);if(s0<7||s1<0)return null;return new Blob([b.slice(s0,s1)],{type:'image/jpeg'});}return /^image\//.test(r.type||d.fileType||'')?blob:null;}
let CRX=null;
async function crdEdit(id){const d=S.docs.find(x=>x.id===id);if(!d)return;const blob=await crdImgOf(d);if(!blob){toast('Crop works on cards saved by 🪪 Add cards (JPG or PDF)',4000);return;}
  const bmp=await createImageBitmap(blob);const c=document.createElement('canvas');c.width=bmp.width;c.height=bmp.height;c.getContext('2d').drawImage(bmp,0,0);CRX={d,src:c,img:c,r:[0,0,c.width,c.height]};crdEditDraw();}
function crdEditDraw(){showModal2(`<h3 style="margin-top:0">✂ Crop / rotate</h3><div class="small muted">Drag the corners (or inside to move) to crop. Rotate if needed, then Save.</div><canvas id="crxCv" style="width:100%;max-width:520px;touch-action:none;border-radius:8px;border:1px solid var(--line);margin-top:6px"></canvas>
  <div class="btnrow"><button class="btn sm" data-act="crdXRot" data-d="-90">⟲</button><button class="btn sm" data-act="crdXRot" data-d="90">⟳</button><button class="btn sm" data-act="crdXReset">↺ Reset</button><span style="flex:1"></span><button class="btn sm" data-act="close2">Cancel</button><button class="btn sm primary" data-act="crdXSave">💾 Save</button></div>`);
  const cv=$('#crxCv'),I=CRX.img;const dw=Math.min(520,cv.parentElement.clientWidth||520),sc=dw/I.width;cv.width=Math.round(I.width*sc);cv.height=Math.round(I.height*sc);const x=cv.getContext('2d');
  const paint=()=>{const r=CRX.r;x.drawImage(I,0,0,cv.width,cv.height);x.fillStyle='rgba(0,0,0,.45)';x.fillRect(0,0,cv.width,r[1]*sc);x.fillRect(0,r[3]*sc,cv.width,cv.height-r[3]*sc);x.fillRect(0,r[1]*sc,r[0]*sc,(r[3]-r[1])*sc);x.fillRect(r[2]*sc,r[1]*sc,cv.width-r[2]*sc,(r[3]-r[1])*sc);
    x.strokeStyle='#ffb300';x.lineWidth=3;x.strokeRect(r[0]*sc,r[1]*sc,(r[2]-r[0])*sc,(r[3]-r[1])*sc);x.fillStyle='#ffb300';[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]].forEach(([a,b])=>{x.beginPath();x.arc(a*sc,b*sc,10,0,7);x.fill();});};paint();
  let dg=null;const pt=e=>{const b=cv.getBoundingClientRect();return [(e.clientX-b.left)*(cv.width/b.width)/sc,(e.clientY-b.top)*(cv.height/b.height)/sc];};
  cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);const q=pt(e),r=CRX.r,t=22/sc;const cs=[[0,1],[2,1],[2,3],[0,3]];const ci=cs.findIndex(([a,b])=>Math.abs(q[0]-r[a])<t&&Math.abs(q[1]-r[b])<t);if(ci>=0)dg={c:cs[ci]};else if(q[0]>r[0]&&q[0]<r[2]&&q[1]>r[1]&&q[1]<r[3])dg={m:q,r0:r.slice()};};
  cv.onpointermove=e=>{if(!dg)return;const q=pt(e),r=CRX.r,W=I.width,H=I.height;const cl=(v,a,b)=>Math.max(a,Math.min(b,v));if(dg.c){r[dg.c[0]]=cl(q[0],0,W);r[dg.c[1]]=cl(q[1],0,H);}else{const dx=cl(q[0]-dg.m[0],-dg.r0[0],W-dg.r0[2]),dy=cl(q[1]-dg.m[1],-dg.r0[1],H-dg.r0[3]);CRX.r=[dg.r0[0]+dx,dg.r0[1]+dy,dg.r0[2]+dx,dg.r0[3]+dy];}paint();};
  cv.onpointerup=()=>{if(dg&&dg.c){const r=CRX.r;CRX.r=[Math.min(r[0],r[2]),Math.min(r[1],r[3]),Math.max(r[0],r[2]),Math.max(r[1],r[3])];}dg=null;paint();};}
function crdXRotate(deg){const I=CRX.img,c=document.createElement('canvas');c.width=I.height;c.height=I.width;const x=c.getContext('2d');x.translate(c.width/2,c.height/2);x.rotate(deg*Math.PI/180);x.drawImage(I,-I.width/2,-I.height/2);CRX.img=c;CRX.r=[0,0,c.width,c.height];crdEditDraw();}
async function crdXSave(){const {d,img,r}=CRX;const w=Math.round(r[2]-r[0]),h=Math.round(r[3]-r[1]);if(w<30||h<30){toast('Crop area is too small');return;}const sc=Math.min(1,1000/w);const c=document.createElement('canvas');c.width=Math.round(w*sc);c.height=Math.round(h*sc);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,r[0],r[1],w,h,0,0,c.width,c.height);
  let blob=await crdJpg(c,0.72),type='image/jpeg';if(/pdf/i.test(d.fileType||'')){blob=await imagesToPdf([{blob,w:c.width,h:c.height}]);type='application/pdf';}const file=new File([blob],d.fileName,{type});const fid=uid();await dbPut('files',{id:fid,blob:file,name:file.name,type,size:file.size});const old=d.fileId;
  const rec={...d,fileId:fid,fileSize:file.size,fileType:type,fileHash:'',updatedAt:Date.now()};await dbPut('docs',rec);upsert(S.docs,rec);if(old)await dbDel('files',old);CRX=null;closeModal2();toast('✂ Card updated',2500);closeModal();openDoc(d.id);render();}
const _crdAct0=crdAct;crdAct=async function(act,a){if(act==='crdEdit'){await crdEdit(a.dataset.id);return true;}if(act==='crdXRot'){crdXRotate(+a.dataset.d);return true;}if(act==='crdXReset'){CRX.img=CRX.src;CRX.r=[0,0,CRX.src.width,CRX.src.height];crdEditDraw();return true;}if(act==='crdXSave'){await crdXSave();return true;}return _crdAct0(act,a);};
const _crdOpenDoc=openDoc;openDoc=async function(id){await _crdOpenDoc.apply(this,arguments);const d=S.docs.find(x=>x.id===id);if(!d||!d.crd||ROLE!=='owner')return;const v=document.querySelector('#modalBody [data-act=exView]');if(v&&!document.querySelector('#modalBody [data-act=crdEdit]')){const b=document.createElement('button');b.className='btn';b.dataset.act='crdEdit';b.dataset.id=id;b.textContent='✂ Crop / rotate';v.parentElement.appendChild(b);}};
