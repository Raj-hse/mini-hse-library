/* ===== v3.9.4: keep the area around each card from the original photo, so ✂ Crop always shows the whole card ===== */
function crdRotPts(q,W,H,deg){deg=((deg%360)+360)%360;let w=W,h=H;let r=q.map(p=>p.slice());while(deg>0){r=r.map(([x,y])=>[h-y,x]);[w,h]=[h,w];deg-=90;}return r;}
async function crdSrcCut(p,b){const q=b.q||qOfBox(b);const xs=q.map(c=>c[0]),ys=q.map(c=>c[1]);let x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);const mx=(x1-x0)*0.2,my=(y1-y0)*0.25;
  x0=Math.max(0,Math.floor(x0-mx));y0=Math.max(0,Math.floor(y0-my));x1=Math.min(p.w,Math.ceil(x1+mx));y1=Math.min(p.h,Math.ceil(y1+my));const sw=x1-x0,sh=y1-y0,sc=Math.min(1,1400/Math.max(sw,sh));
  const c=document.createElement('canvas');c.width=Math.max(2,Math.round(sw*sc));c.height=Math.max(2,Math.round(sh*sc));c.getContext('2d').drawImage(p.cv,x0,y0,sw,sh,0,0,c.width,c.height);
  return {blob:await crdJpg(c,0.78),q:q.map(([x,y])=>[(x-x0)*sc,(y-y0)*sc]),w:c.width,h:c.height};}
{const _co=crdCompose;crdCompose=async function(c){await _co(c);try{c.srcF=await crdSrcCut(c.f.p,c.f.b);c.srcB=c.b?await crdSrcCut(c.b.p,c.b.b):null;}catch(e){console.warn('src cut',e);}};}
async function crdSrcSave(c){const one=async(s,rot)=>{if(!s)return null;const fid=uid();await dbPut('files',{id:fid,blob:s.blob,name:'card-source.jpg',type:'image/jpeg',size:s.blob.size,src:1});return {fid,q:s.q,w:s.w,h:s.h,rot:rot||0};};
  return {f:await one(c.srcF,c.fRot),b:await one(c.srcB,c.bRot)};}
async function crdSrcDel(d){if(!d||!d.crdSrc)return;for(const k of ['f','b'])if(d.crdSrc[k]&&d.crdSrc[k].fid)await dbDel('files',d.crdSrc[k].fid);}
{const _dd=delDoc;delDoc=async function(d){const before=S.docs.find(x=>x.id===d.id);await _dd.apply(this,arguments);const after=S.docs.find(x=>x.id===d.id);if(before&&after&&after.deleted)await crdSrcDel(before);};}
/* the crop editor opens on the source photo (whole card + margin) when it is there */
{const _e2=crdEdit2;crdEdit2=async function(id){const d=S.docs.find(x=>x.id===id);if(!d||!d.crdSrc||!d.crdSrc.f)return _e2.apply(this,arguments);
  const load=async s=>{if(!s)return null;const r=await dbGet('files',s.fid);if(!r)return null;const bmp=await createImageBitmap(r.blob);let c=document.createElement('canvas');c.width=bmp.width;c.height=bmp.height;c.getContext('2d').drawImage(bmp,0,0);
    const rot=s.rot||0;const q=crdRotPts(s.q,c.width,c.height,rot);c=crdRotC(c,rot);return {src:c,img:c,q:qOrderPts(q),q0:qOrderPts(q.map(p=>p.slice())),rot:0,base:rot,s};};
  const parts=[await load(d.crdSrc.f),await load(d.crdSrc.b)].filter(Boolean);if(!parts.length)return _e2.apply(this,arguments);CRE={d,parts,k:0,src:true};crdEdit2Draw();};}
{const _rs=crdAct;crdAct=async function(act,a){if(act==='crdE2Reset'&&CRE&&CRE.src){const P=CRE.parts[CRE.k];P.img=P.src;P.rot=0;P.q=P.q0.map(p=>p.slice());crdEdit2Draw();return true;}
  if(act==='crdFixDel'){const d=S.docs.find(x=>x.id===a.dataset.id);const r=await _rs(act,a);if(d&&!S.docs.find(x=>x.id===d.id))await crdSrcDel(d);return r;}return _rs(act,a);};}
/* remember the new corners after saving, so the next edit starts from them */
{const _sv=crdE2Save;crdE2Save=async function(){const C=CRE;const keep=C&&C.src?C.parts.map(P=>({rot:((P.base||0)+(P.rot||0))%360,q:P.q.map(p=>p.slice()),W:P.img.width,H:P.img.height})):null;const id=C&&C.d&&C.d.id;await _sv.apply(this,arguments);
  if(keep&&id){const d=S.docs.find(x=>x.id===id);if(d&&d.crdSrc){const ks=['f','b'].filter(k=>d.crdSrc[k]);const ns={...d.crdSrc};ks.forEach((k,i)=>{const K=keep[i];if(!K)return;/* store corners in the un-rotated photo's frame */let q=K.q,W=K.W,H=K.H,r=K.rot;let back=(360-r)%360;q=crdRotPts(q,W,H,back);ns[k]={...ns[k],q,rot:r};});const rec={...d,crdSrc:ns};await dbPut('docs',rec);upsert(S.docs,rec);}}};}
{const _dr=crdEdit2Draw;crdEdit2Draw=function(){_dr.apply(this,arguments);if(CRE&&!CRE.src){const t=document.querySelector('#modal2Body .small.muted');if(t)t.insertAdjacentHTML('afterend','<div class="small" style="color:#b26a00;margin-top:4px">This card was saved before v3.9.4, so only the cropped picture is kept. If part of the card is cut off, add the photo again.</div>');}};}
