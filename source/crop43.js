/* ===== v3.9.3: easy cropping – drag 4 big corners onto the card's corners; the app straightens it ===== */
function qOfBox(b){if(b.q)return b.q;const ca=Math.cos(b.a||0),sa=Math.sin(b.a||0);return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[b.cx+(u*b.w/2)*ca-(v*b.h/2)*sa,b.cy+(u*b.w/2)*sa+(v*b.h/2)*ca]);}
const qD=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
function qSync(b){const q=b.q;b.cx=(q[0][0]+q[1][0]+q[2][0]+q[3][0])/4;b.cy=(q[0][1]+q[1][1]+q[2][1]+q[3][1])/4;b.w=(qD(q[0],q[1])+qD(q[3],q[2]))/2;b.h=(qD(q[0],q[3])+qD(q[1],q[2]))/2;b.a=Math.atan2(q[1][1]-q[0][1],q[1][0]-q[0][0]);}
function qOrderPts(q){const c=[q.reduce((s,p)=>s+p[0],0)/4,q.reduce((s,p)=>s+p[1],0)/4];const s=q.slice().sort((a,b)=>Math.atan2(a[1]-c[1],a[0]-c[0])-Math.atan2(b[1]-c[1],b[0]-c[0]));let k=0,best=1e18;s.forEach((p,i)=>{const v=p[0]+p[1];if(v<best){best=v;k=i;}});return [0,1,2,3].map(i=>s[(k+i)%4]);}
function qInside(q,x,y){let ins=false;for(let i=0,j=3;i<4;j=i++){const [xi,yi]=q[i],[xj,yj]=q[j];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))ins=!ins;}return ins;}
/* perspective warp of a 4-point area into a straight rectangle */
function crdWarp(src,q,maxSide){q=qOrderPts(q);const [p0,p1,p2,p3]=q;let W=(qD(p0,p1)+qD(p3,p2))/2,H=(qD(p0,p3)+qD(p1,p2))/2;const sc=Math.min(1,(maxSide||1400)/Math.max(W,H));W=Math.max(2,Math.round(W*sc));H=Math.max(2,Math.round(H*sc));
  const x0=p0[0],y0=p0[1],x1=p1[0],y1=p1[1],x2=p2[0],y2=p2[1],x3=p3[0],y3=p3[1];const dx1=x1-x2,dx2=x3-x2,dx3=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,dy3=y0-y1+y2-y3;let a,b,c,d,e,f,g,h;
  if(Math.abs(dx3)<1e-9&&Math.abs(dy3)<1e-9){a=x1-x0;b=x2-x1;c=x0;d=y1-y0;e=y2-y1;f=y0;g=0;h=0;}else{const den=dx1*dy2-dx2*dy1;g=(dx3*dy2-dx2*dy3)/den;h=(dx1*dy3-dx3*dy1)/den;a=x1-x0+g*x1;b=x3-x0+h*x3;c=x0;d=y1-y0+g*y1;e=y3-y0+h*y3;f=y0;}
  if(!src._d){src._d=src.getContext('2d').getImageData(0,0,src.width,src.height);}const S=src._d.data,SW=src.width,SH=src.height;const o=document.createElement('canvas');o.width=W;o.height=H;const ox=o.getContext('2d'),od=ox.createImageData(W,H),D=od.data;
  for(let yy=0;yy<H;yy++){const v=(yy+0.5)/H;for(let xx=0;xx<W;xx++){const u=(xx+0.5)/W;const z=g*u+h*v+1;let sx=(a*u+b*v+c)/z-0.5,sy=(d*u+e*v+f)/z-0.5;const k=(yy*W+xx)*4;
    if(sx<0||sy<0||sx>=SW-1||sy>=SH-1){D[k]=D[k+1]=D[k+2]=255;D[k+3]=255;continue;}const ix=sx|0,iy=sy|0,fx=sx-ix,fy=sy-iy,i00=(iy*SW+ix)*4,i10=i00+4,i01=i00+SW*4,i11=i01+4;
    for(let ch=0;ch<3;ch++)D[k+ch]=(S[i00+ch]*(1-fx)+S[i10+ch]*fx)*(1-fy)+(S[i01+ch]*(1-fx)+S[i11+ch]*fx)*fy;D[k+3]=255;}}
  ox.putImageData(od,0,0);return o;}
function crdRotC(cv,rot){const r=((rot||0)%360+360)%360;if(!r)return cv;const o=document.createElement('canvas');const sw=r===90||r===270;o.width=sw?cv.height:cv.width;o.height=sw?cv.width:cv.height;const x=o.getContext('2d');x.translate(o.width/2,o.height/2);x.rotate(r*Math.PI/180);x.drawImage(cv,-cv.width/2,-cv.height/2);return o;}
{const _cc=crdCrop;crdCrop=async function(p,b,rot,maxSide){if(b&&b.q)return crdRotC(crdWarp(p.cv,b.q,maxSide||1400),rot);return _cc.apply(this,arguments);};}
/* ---------- the box screen (check each card): 4 big corners per card ---------- */
const CR_HANDLE=16,CR_HIT=34;
crdCanvas=function(cv){const C=CRD,p=C[cv.dataset.s][+cv.dataset.i];const dw=Math.min(640,(cv.parentElement.clientWidth||640));const sc=dw/p.w;cv.width=Math.round(p.w*sc);cv.height=Math.round(p.h*sc);const x=cv.getContext('2d');const front=cv.dataset.s==='fronts';
  p.boxes.forEach(b=>{if(!b.q){b.q=qOfBox(b);}});
  const paint=()=>{x.clearRect(0,0,cv.width,cv.height);x.drawImage(p.cv,0,0,cv.width,cv.height);const off=crdIndexOffset(cv.dataset.s,+cv.dataset.i);
    p.boxes.forEach((b,k)=>{const q=b.q,on=C.sel&&C.sel.b===b;x.lineWidth=on?4:3;x.strokeStyle=on?'#ffb300':(front?'#2ea043':'#2b7bd6');x.fillStyle=on?'rgba(255,179,0,.12)':'rgba(46,160,67,.06)';x.beginPath();q.forEach(([px,py],j)=>j?x.lineTo(px*sc,py*sc):x.moveTo(px*sc,py*sc));x.closePath();x.fill();x.stroke();
      const lab=[b.cx*sc,b.cy*sc];x.fillStyle=front?'#2ea043':'#2b7bd6';x.beginPath();x.arc(lab[0],lab[1],15,0,7);x.fill();x.fillStyle='#fff';x.font='bold 15px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(String(off+k+1),lab[0],lab[1]);
      if(on)q.forEach(([px,py])=>{x.beginPath();x.arc(px*sc,py*sc,CR_HANDLE,0,7);x.fillStyle='rgba(255,179,0,.35)';x.fill();x.lineWidth=3;x.strokeStyle='#ffb300';x.stroke();x.beginPath();x.arc(px*sc,py*sc,4,0,7);x.fillStyle='#ffb300';x.fill();});});};
  paint();cv._paint=paint;let drag=null;
  const pt=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*(cv.width/r.width),(e.clientY-r.top)*(cv.height/r.height)];};
  cv.onpointerdown=e=>{const d=pt(e),q=[d[0]/sc,d[1]/sc];C.lastP=p;const s=C.sel&&C.sel.p===p?C.sel.b:null;
    if(s){let ci=-1,bd=CR_HIT;s.q.forEach((c,i)=>{const dd=Math.hypot(c[0]*sc-d[0],c[1]*sc-d[1]);if(dd<bd){bd=dd;ci=i;}});if(ci>=0){cv.setPointerCapture(e.pointerId);drag={t:'c',b:s,i:ci};e.preventDefault();return;}}
    const hit=p.boxes.slice().reverse().find(b=>qInside(b.q,q[0],q[1]));
    if(hit){cv.setPointerCapture(e.pointerId);const was=C.sel&&C.sel.b===hit;C.sel={p,b:hit};drag={t:'m',b:hit,q0:q,o:hit.q.map(c=>c.slice())};if(!was){crdToolbar();document.querySelectorAll('.crdcv').forEach(c=>c._paint&&c._paint());}e.preventDefault();}
    else if(C.sel){C.sel=null;crdToolbar();document.querySelectorAll('.crdcv').forEach(c=>c._paint&&c._paint());}};
  cv.onpointermove=e=>{if(!drag)return;const d=pt(e),q=[Math.max(0,Math.min(p.w,d[0]/sc)),Math.max(0,Math.min(p.h,d[1]/sc))];if(drag.t==='c'){drag.b.q[drag.i]=q;}else{const dx=q[0]-drag.q0[0],dy=q[1]-drag.q0[1];drag.b.q=drag.o.map(c=>[c[0]+dx,c[1]+dy]);}qSync(drag.b);paint();e.preventDefault();};
  cv.onpointerup=cv.onpointercancel=()=>{if(!drag)return;drag.b.q=qOrderPts(drag.b.q);qSync(drag.b);p.boxes=crdOrder(p.boxes);drag=null;paint();};};
function crdAddBox(){const C=CRD;const p=C.lastP||C.fronts[0];if(!p)return;const w=p.w*0.6,h=Math.min(p.h*0.5,w/1.586);const b=crdBox(p.w/2,p.h/2,w,h,0);b.q=qOfBox(b);p.boxes.push(b);p.boxes=crdOrder(p.boxes);C.sel={p,b};crdDraw();toast('Drag the 4 round corners onto the corners of the card',3500);}
{const _d=crdDraw;crdDraw=function(){_d.apply(this,arguments);if(CRD&&CRD.step==='crop'){const m=document.querySelector('[data-act="crdDrawMode"]');if(m){m.dataset.act='crdAddBox';m.textContent='＋ Add a missed card';m.classList.remove('primary');}const st=document.querySelector('[data-act="crdStraight"]');if(st)st.remove();
    const tip=document.querySelector('#modal .small.muted');if(tip)tip.innerHTML='<b>Tap a card</b> to select it. Drag its <b>4 round corners</b> onto the corners of the card: the app straightens it for you. Drag inside to move it.';}};}
/* ---------- saved card: crop front and back separately, 4 corners, rotate, save ---------- */
let CRE=null;
async function crdEdit2(id){const d=S.docs.find(x=>x.id===id);if(!d)return;const blob=await crdImgOf(d);if(!blob){toast('Crop works on cards saved by 🪪 Add cards',4000);return;}
  const bmp=await createImageBitmap(blob);const full=document.createElement('canvas');full.width=bmp.width;full.height=bmp.height;full.getContext('2d').drawImage(bmp,0,0);
  let sp=d.crdSplit;if(!sp){/* older cards: find the white gap between front and back */const x=full.getContext('2d'),D=x.getImageData(0,0,full.width,full.height).data,W=full.width;let best=-1,run=0;for(let y=Math.round(full.height*0.3);y<full.height*0.7;y++){let wh=0;for(let xx=0;xx<W;xx+=4){const i=(y*W+xx)*4;if(D[i]>232&&D[i+1]>232&&D[i+2]>232)wh++;}if(wh>=W/4*0.97){run++;if(run>=6){best=y-run+1;}}else{if(best>=0)break;run=0;}}if(best>0)sp=[best,run];}
  const parts=sp?[[0,sp[0]],[sp[0]+sp[1],full.height]]:[[0,full.height]];
  CRE={d,parts:parts.map(([y0,y1])=>{const c=document.createElement('canvas');c.width=full.width;c.height=Math.max(2,y1-y0);c.getContext('2d').drawImage(full,0,-y0);const m=Math.round(Math.min(c.width,c.height)*0.0);return {src:c,img:c,q:[[m,m],[c.width-m,m],[c.width-m,c.height-m],[m,c.height-m]],rot:0};}),k:0};crdEdit2Draw();}
function crdEdit2Draw(){const P=CRE.parts[CRE.k];const two=CRE.parts.length>1;
  showModal2(`<h3 style="margin-top:0">✂ Crop / rotate</h3>${two?`<div class="seg" style="margin-bottom:6px">${CRE.parts.map((_,i)=>`<button class="${i===CRE.k?'on':''}" data-act="crdE2Part" data-k="${i}">${i?'Back side':'Front side'}</button>`).join('')}</div>`:''}
   <div class="small muted">Drag the <b>4 round corners</b> onto the corners of the card. The app straightens it.</div>
   <canvas id="cre" style="width:100%;max-width:520px;touch-action:none;border-radius:8px;border:1px solid var(--line);margin-top:6px;background:#f3f5f7"></canvas>
   <div class="btnrow"><button class="btn" data-act="crdE2Rot" data-d="-90">⟲</button><button class="btn" data-act="crdE2Rot" data-d="90">⟳</button><button class="btn" data-act="crdE2Auto">✨ Auto</button><button class="btn" data-act="crdE2Reset">↺ Reset</button></div>
   <div class="btnrow"><span style="flex:1"></span><button class="btn" data-act="close2">Cancel</button><button class="btn primary" data-act="crdE2Save">💾 Save</button></div>`);
  const cv=$('#cre'),I=P.img,PD=22;const dw=Math.min(520,cv.parentElement.clientWidth||520)-2*PD,sc=dw/I.width;cv.width=Math.round(I.width*sc)+2*PD;cv.height=Math.round(I.height*sc)+2*PD;const x=cv.getContext('2d');x.translate(PD,PD);
  const paint=()=>{const q=P.q;x.clearRect(-PD,-PD,cv.width,cv.height);x.drawImage(I,0,0,I.width*sc,I.height*sc);x.save();x.fillStyle='rgba(0,0,0,.45)';x.beginPath();x.rect(0,0,I.width*sc,I.height*sc);q.slice().reverse().forEach(([a,b],j)=>j?x.lineTo(a*sc,b*sc):x.moveTo(a*sc,b*sc));x.closePath();x.fill('evenodd');x.restore();
    x.strokeStyle='#ffb300';x.lineWidth=3;x.beginPath();q.forEach(([a,b],j)=>j?x.lineTo(a*sc,b*sc):x.moveTo(a*sc,b*sc));x.closePath();x.stroke();q.forEach(([a,b])=>{x.beginPath();x.arc(a*sc,b*sc,CR_HANDLE,0,7);x.fillStyle='rgba(255,179,0,.35)';x.fill();x.lineWidth=3;x.stroke();x.beginPath();x.arc(a*sc,b*sc,4,0,7);x.fillStyle='#ffb300';x.fill();});};paint();
  let dg=null;const pt=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*(cv.width/r.width)-PD,(e.clientY-r.top)*(cv.height/r.height)-PD];};
  cv.onpointerdown=e=>{const d=pt(e);let ci=-1,bd=CR_HIT+6;P.q.forEach((c,i)=>{const dd=Math.hypot(c[0]*sc-d[0],c[1]*sc-d[1]);if(dd<bd){bd=dd;ci=i;}});cv.setPointerCapture(e.pointerId);if(ci>=0)dg={i:ci};else if(qInside(P.q,d[0]/sc,d[1]/sc))dg={m:[d[0]/sc,d[1]/sc],o:P.q.map(c=>c.slice())};e.preventDefault();};
  cv.onpointermove=e=>{if(!dg)return;const d=pt(e),q=[Math.max(0,Math.min(I.width,d[0]/sc)),Math.max(0,Math.min(I.height,d[1]/sc))];if(dg.i!=null)P.q[dg.i]=q;else{const dx=q[0]-dg.m[0],dy=q[1]-dg.m[1];P.q=dg.o.map(c=>[c[0]+dx,c[1]+dy]);}paint();e.preventDefault();};
  cv.onpointerup=cv.onpointercancel=()=>{if(dg)P.q=qOrderPts(P.q);dg=null;paint();};}
function crdE2Rotate(deg){const P=CRE.parts[CRE.k];const I=P.img;const c=crdRotC(I,deg);/* rotate the corners too */const W=I.width,H=I.height;P.q=P.q.map(([x,y])=>deg===90||deg===-270?[H-y,x]:[y,W-x]);P.q=qOrderPts(P.q);P.img=c;P.img._d=null;P.rot=((P.rot||0)+deg+360)%360;crdEdit2Draw();}
function crdE2Auto(){const P=CRE.parts[CRE.k];const p={w:P.img.width,h:P.img.height,cv:P.img};let bs=crdDetect(p);const big=bs.sort((a,b)=>b.w*b.h-a.w*a.h)[0];if(big&&!(big.w>=p.w*0.95&&big.h>=p.h*0.95)){P.q=qOrderPts(qOfBox(big));toast('Card edges found',2000);}else toast('Could not find clearer edges: drag the corners yourself',3500);crdEdit2Draw();}
async function crdE2Save(){const {d,parts}=CRE;progressBox('Saving…');try{const outs=parts.map(P=>crdWarp(P.img,P.q,1400));const W=1000;const hs=outs.map(o=>Math.round(o.height*W/o.width));const gap=outs.length>1?16:0;
  const o=document.createElement('canvas');o.width=W;o.height=hs.reduce((a,b)=>a+b,0)+gap*(outs.length-1);const x=o.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,o.height);let y=0;outs.forEach((c,i)=>{x.drawImage(c,0,y,W,hs[i]);y+=hs[i]+gap;});
  let blob=await crdJpg(o,0.72),type='image/jpeg';if(/pdf/i.test(d.fileType||'')){blob=await imagesToPdf([{blob,w:o.width,h:o.height}]);type='application/pdf';}
  const file=new File([blob],d.fileName,{type});const fid=uid();await dbPut('files',{id:fid,blob:file,name:file.name,type,size:file.size});const old=d.fileId;
  const rec={...d,fileId:fid,fileSize:file.size,fileType:type,fileHash:'',crdSplit:outs.length>1?[hs[0],gap]:null,updatedAt:Date.now()};await dbPut('docs',rec);upsert(S.docs,rec);if(old)await dbDel('files',old);}catch(e){closeModal2();toast('Save failed: '+e.message,5000);return;}
  CRE=null;closeModal2();closeModal2();toast('✂ Card updated',2500);if(d.crdChk)await crdFix(d.id);else{closeModal();openDoc(d.id);}render();}
{const _ca=crdAct;crdAct=async function(act,a){switch(act){case 'crdAddBox':crdAddBox();return true;case 'crdEdit':await crdEdit2(a.dataset.id);return true;case 'crdE2Part':CRE.k=+a.dataset.k;crdEdit2Draw();return true;case 'crdE2Rot':crdE2Rotate(+a.dataset.d);return true;
  case 'crdE2Reset':{const P=CRE.parts[CRE.k];P.img=P.src;P.rot=0;P.q=[[0,0],[P.src.width,0],[P.src.width,P.src.height],[0,P.src.height]];crdEdit2Draw();return true;}case 'crdE2Auto':crdE2Auto();return true;case 'crdE2Save':await crdE2Save();return true;}return _ca(act,a);};}
