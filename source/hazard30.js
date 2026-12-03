/* ===== v3.0: Spot the Hazard (picture game) – drawing engine v2 ===== */
const HZ_DEFS=`<defs><linearGradient id="hzSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc9f2"/><stop offset="1" stop-color="#eaf6ff"/></linearGradient>
<linearGradient id="hzSand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3d1a6"/><stop offset="1" stop-color="#c7ab74"/></linearGradient>
<linearGradient id="hzAsph" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d8f92"/><stop offset="1" stop-color="#5d6064"/></linearGradient>
<linearGradient id="hzFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9cdd2"/><stop offset="1" stop-color="#9fa4ab"/></linearGradient>
<linearGradient id="hzWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f3ec"/><stop offset="1" stop-color="#e2dccf"/></linearGradient>
<linearGradient id="hzConc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfcfcf"/><stop offset="1" stop-color="#a9a9a9"/></linearGradient>
<linearGradient id="hzShH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient>
<linearGradient id="hzShV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".4"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient>
<radialGradient id="hzShadow"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>`;
const HZ_POSE={
 stand:{hip:[0,-34],sh:[0,-56],hd:[1,-65],lk:[-3,-17],lf:[-3,0],rk:[3,-17],rf:[4,0],le:[-4,-45],lh:[-5,-35],re:[5,-45],rh:[6,-35]},
 walk:{hip:[0,-34],sh:[1,-56],hd:[2,-65],lk:[-5,-17],lf:[-10,0],rk:[5,-18],rf:[9,0],le:[-5,-46],lh:[-9,-37],re:[6,-46],rh:[11,-38]},
 work:{hip:[0,-34],sh:[2,-56],hd:[3,-65],lk:[-3,-17],lf:[-4,0],rk:[4,-17],rf:[5,0],le:[7,-48],lh:[16,-46],re:[9,-47],rh:[18,-44]},
 reach:{hip:[0,-34],sh:[0,-56],hd:[1,-65],lk:[-3,-17],lf:[-3,0],rk:[3,-17],rf:[4,0],le:[-3,-66],lh:[-4,-77],re:[4,-66],rh:[5,-77]},
 phone:{hip:[0,-34],sh:[0,-56],hd:[1,-65],lk:[-3,-17],lf:[-3,0],rk:[3,-17],rf:[4,0],le:[-4,-45],lh:[-5,-35],re:[8,-50],rh:[6,-63]},
 bend:{hip:[0,-34],sh:[16,-47],hd:[25,-49],lk:[-1,-17],lf:[-2,0],rk:[2,-17],rf:[3,0],le:[17,-37],lh:[18,-26],re:[20,-37],rh:[22,-26]},
 kneel:{hip:[-2,-20],sh:[1,-42],hd:[2,-51],lk:[-3,-4],lf:[-13,0],rk:[9,-20],rf:[9,0],le:[8,-34],lh:[16,-32],re:[10,-33],rh:[18,-30]},
 carry:{hip:[0,-34],sh:[0,-56],hd:[1,-65],lk:[-4,-17],lf:[-7,0],rk:[4,-17],rf:[7,0],le:[6,-47],lh:[12,-43],re:[8,-47],rh:[14,-43]},
 point:{hip:[0,-34],sh:[0,-56],hd:[1,-65],lk:[-3,-17],lf:[-3,0],rk:[3,-17],rf:[4,0],le:[-4,-45],lh:[-5,-35],re:[10,-55],rh:[20,-60]}};
const shd=(c,k)=>{const n=parseInt(c.slice(1),16);const f=v=>Math.max(0,Math.min(255,Math.round(v*k)));return '#'+[(n>>16)&255,(n>>8)&255,n&255].map(f).map(v=>v.toString(16).padStart(2,'0')).join('');};
function P(x,y,o){o=o||{};const s=o.s||1,fl=o.flip?-1:1,p=HZ_POSE[o.pose||'stand'];const cov=o.cov||'#24476e',dk=shd(cov,.75),skin='#c58c5e',glove=o.gloves===false?skin:'#e9b949';
  const pl=(a,b,c,w,col)=>`<polyline points="${a} ${b} ${c}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const mid=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];const g=[];
  g.push(`<g transform="translate(${x} ${y}) scale(${fl*s} ${s})"><ellipse cx="0" cy="0" rx="13" ry="2.8" fill="url(#hzShadow)"/>`);
  if(!o.half){g.push(pl(p.hip,p.lk,p.lf,7,dk)+`<rect x="${p.lf[0]-3}" y="${p.lf[1]-3}" width="9" height="4" rx="2" fill="#222"/>`);}
  g.push(pl(p.sh,p.le,p.lh,6,dk)+`<circle cx="${p.lh[0]}" cy="${p.lh[1]}" r="2.7" fill="${glove}"/>`);
  g.push(`<line x1="${p.hip[0]}" y1="${p.hip[1]}" x2="${p.sh[0]}" y2="${p.sh[1]}" stroke="${cov}" stroke-width="14" stroke-linecap="round"/>`);
  const c1=mid(p.hip,p.sh,.45),c2=mid(p.hip,p.sh,.52);
  if(o.vest){const a=mid(p.hip,p.sh,.1),b=mid(p.hip,p.sh,.95);g.push(`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#ff7a00" stroke-width="14.5" stroke-linecap="round"/>`);}
  g.push(`<line x1="${c1[0]}" y1="${c1[1]}" x2="${c2[0]}" y2="${c2[1]}" stroke="#eeeeee" stroke-width="14.6"/>`);
  if(o.harness)g.push(`<path d="M${p.sh[0]-6} ${p.sh[1]+1} L${p.hip[0]+6} ${p.hip[1]-1} M${p.sh[0]+6} ${p.sh[1]+1} L${p.hip[0]-6} ${p.hip[1]-1}" stroke="#111" stroke-width="2"/>`);
  if(!o.half){const k1=mid(p.rk,p.rf,.05),k2=mid(p.rk,p.rf,.2);g.push(pl(p.hip,p.rk,p.rf,7,cov)+`<line x1="${k1[0]}" y1="${k1[1]}" x2="${k2[0]}" y2="${k2[1]}" stroke="#eeeeee" stroke-width="7.4"/><rect x="${p.rf[0]-3}" y="${p.rf[1]-3}" width="9.5" height="4" rx="2" fill="#1a1a1a"/>`);}
  g.push(pl(p.sh,p.re,p.rh,6,cov)+`<circle cx="${p.rh[0]}" cy="${p.rh[1]}" r="2.8" fill="${glove}"/>`);
  if(o.carry)g.push(`<rect x="${p.rh[0]-3}" y="${p.rh[1]-14}" width="18" height="16" fill="#b98a55" stroke="#7a5630"/><line x1="${p.rh[0]-3}" y1="${p.rh[1]-8}" x2="${p.rh[0]+15}" y2="${p.rh[1]-8}" stroke="#d9b48a"/>`);
  if(o.tool==='grinder')g.push(`<rect x="${p.rh[0]-1}" y="${p.rh[1]-4}" width="14" height="6" rx="2" fill="#1f7a36"/><circle cx="${p.rh[0]+15}" cy="${p.rh[1]-1}" r="6" fill="#a9a9a9" stroke="#555"/>`+(o.guard?`<path d="M${p.rh[0]+9} ${p.rh[1]-7} A7 7 0 0 1 ${p.rh[0]+21} ${p.rh[1]-5}" stroke="#333" stroke-width="3" fill="none"/>`:''));
  if(o.tool==='torch')g.push(`<line x1="${p.rh[0]}" y1="${p.rh[1]}" x2="${p.rh[0]+14}" y2="${p.rh[1]+6}" stroke="#666" stroke-width="3"/><path d="M${p.rh[0]+14} ${p.rh[1]+6} l6 2 l-6 2z" fill="#4fc3f7"/>`);
  if(o.tool==='spray')g.push(`<rect x="${p.rh[0]-1}" y="${p.rh[1]-5}" width="9" height="5" fill="#555"/><path d="M${p.rh[0]+8} ${p.rh[1]-3} l26 -10 l0 16 z" fill="${o.mist||'#90a4ae'}" opacity=".45"/>`);
  if(o.tool==='nozzle')g.push(`<line x1="${p.rh[0]}" y1="${p.rh[1]}" x2="${p.rh[0]+16}" y2="${p.rh[1]-2}" stroke="#333" stroke-width="4"/><path d="M${p.rh[0]+16} ${p.rh[1]-2} l40 -12 l0 26 z" fill="#d7ccc8" opacity=".55"/>`);
  if(o.tool==='wrench')g.push(`<line x1="${p.rh[0]}" y1="${p.rh[1]}" x2="${p.rh[0]+12}" y2="${p.rh[1]-8}" stroke="#777" stroke-width="3"/>`);
  if(o.phone)g.push(`<rect x="${p.rh[0]-1}" y="${p.rh[1]-5}" width="4" height="8" rx="1" fill="#111"/>`);
  const h=p.hd;g.push(`<circle cx="${h[0]}" cy="${h[1]}" r="6.3" fill="${skin}"/><circle cx="${h[0]+4}" cy="${h[1]-1}" r=".9" fill="#222"/>`);
  if(o.helmet===false)g.push(`<path d="M${h[0]-6} ${h[1]-1} Q${h[0]-1} ${h[1]-10} ${h[0]+5} ${h[1]-4}" stroke="#2b1a10" stroke-width="3.5" fill="none" stroke-linecap="round"/>`);
  else{const hc=o.hat||'#ffffff';g.push(`<path d="M${h[0]-7} ${h[1]-1.5} A7 7.5 0 0 1 ${h[0]+7} ${h[1]-1.5} Z" fill="${hc}" stroke="${shd(hc,.7)}" stroke-width=".6"/><line x1="${h[0]-8.5}" y1="${h[1]-1.5}" x2="${h[0]+9.5}" y2="${h[1]-1.5}" stroke="${shd(hc,.85)}" stroke-width="2.2" stroke-linecap="round"/><path d="M${h[0]-3} ${h[1]-6.5} A4 3 0 0 1 ${h[0]+2} ${h[1]-7.5}" stroke="#fff" stroke-opacity=".7" stroke-width="1.2" fill="none"/>`);}
  if(o.face==='shield')g.push(`<rect x="${h[0]+3}" y="${h[1]-4}" width="5" height="11" rx="1.5" fill="#455a64" opacity=".85"/>`);
  if(o.face==='goggles')g.push(`<rect x="${h[0]+1}" y="${h[1]-2.5}" width="7" height="3" rx="1" fill="#80deea" stroke="#333" stroke-width=".6"/>`);
  if(o.face==='mask')g.push(`<rect x="${h[0]+2}" y="${h[1]+1}" width="6" height="5" rx="1.5" fill="#cfd8dc" stroke="#555" stroke-width=".6"/>`);
  if(o.face==='hood')g.push(`<path d="M${h[0]-9} ${h[1]+8} L${h[0]-9} ${h[1]-5} Q${h[0]} ${h[1]-15} ${h[0]+9} ${h[1]-5} L${h[0]+9} ${h[1]+8} Z" fill="#8d6e63"/><rect x="${h[0]+2}" y="${h[1]-4}" width="6" height="5" fill="#90caf9"/>`);
  if(o.cig)g.push(`<line x1="${h[0]+5}" y1="${h[1]+2.5}" x2="${h[0]+12}" y2="${h[1]+2}" stroke="#fff" stroke-width="1.6"/><circle cx="${h[0]+12.5}" cy="${h[1]+2}" r="1.3" fill="#ff5a00"/><path d="M${h[0]+13} ${h[1]-1} q3 -4 0 -8 q-3 -4 1 -8" stroke="#bbb" fill="none" stroke-width="1"/>`);
  if(o.ear)g.push(`<path d="M${h[0]-6} ${h[1]-2} A7 7 0 0 1 ${h[0]+6} ${h[1]-2}" stroke="#d32f2f" stroke-width="2" fill="none"/>`);
  g.push('</g>');
  if(o.lanyard){const sx=x+p.sh[0]*fl*s,sy=y+(p.sh[1]+4)*s;g.push(`<path d="M${sx} ${sy} Q${(sx+o.lanyard[0])/2} ${Math.max(sy,o.lanyard[1])+12} ${o.lanyard[0]} ${o.lanyard[1]}" stroke="#ffb300" stroke-width="1.6" fill="none"/>`);}
  return g.join('');}
/* scenery helpers */
const H={
 out:(gy,o)=>{o=o||{};return `<rect width="400" height="260" fill="url(#hzSky)"/>${o.sky?HZ_SKY():''}<rect y="${gy}" width="400" height="${260-gy}" fill="url(#${o.ground||'hzSand'})"/><line x1="0" y1="${gy}" x2="400" y2="${gy}" stroke="#000" stroke-opacity=".12"/>`;},
 in:(fy,o)=>{o=o||{};return `<rect width="400" height="260" fill="url(#hzWall)"/><rect y="${fy}" width="400" height="${260-fy}" fill="url(#hzFloor)"/>${[...Array(9)].map((_,i)=>`<line x1="${200+(i-4)*30}" y1="${fy}" x2="${200+(i-4)*110}" y2="260" stroke="#000" stroke-opacity=".06"/>`).join('')}<rect y="${fy-6}" width="400" height="6" fill="#b8b2a4"/>`;},
 vcyl:(x,y,w,h,c,rx)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx==null?w/2.6:rx}" fill="${c}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx==null?w/2.6:rx}" fill="url(#hzShH)"/>`,
 hpipe:(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c||'#8d99a6'}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#hzShV)"/>`,
 flange:(x,y,h)=>`<rect x="${x}" y="${y}" width="6" height="${h}" rx="1" fill="#6b7682"/><rect x="${x}" y="${y}" width="6" height="${h}" fill="url(#hzShH)"/>${[.2,.5,.8].map(t=>`<circle cx="${x+3}" cy="${y+h*t}" r="1.3" fill="#333"/>`).join('')}`,
 drum:(x,y,c,lab,w,h)=>{w=w||26;h=h||36;return `${H.vcyl(x,y,w,h,c,3)}<rect x="${x}" y="${y+h*.3}" width="${w}" height="2.5" fill="#000" opacity=".2"/><rect x="${x}" y="${y+h*.7}" width="${w}" height="2.5" fill="#000" opacity=".2"/>${lab?`<text x="${x+w/2}" y="${y+h*.56}" text-anchor="middle" font-size="6.5" font-weight="800" fill="#fff" font-family="sans-serif">${lab}</text>`:''}`;},
 gcyl:(x,y,c,lay)=>lay?`<g transform="rotate(${lay} ${x} ${y})">${H.vcyl(x-5,y-36,10,36,c,4)}<rect x="${x-3}" y="${y-41}" width="6" height="6" rx="1" fill="#555"/></g>`:`${H.vcyl(x-5,y-36,10,36,c,4)}<rect x="${x-3}" y="${y-41}" width="6" height="6" rx="1" fill="#555"/>`,
 sign:(x,y,t,c,tc)=>`<rect x="${x}" y="${y}" width="${t.length*5.6+10}" height="14" rx="2" fill="${c||'#ffd400'}" stroke="#222" stroke-width=".8"/><text x="${x+5}" y="${y+10}" font-size="9" font-weight="800" font-family="sans-serif" fill="${tc||'#111'}">${t}</text>`,
 barrier:(x,y,w,rot)=>`<g ${rot?`transform="rotate(${rot} ${x} ${y})"`:''}><line x1="${x+3}" y1="${y}" x2="${x+3}" y2="${y+18}" stroke="#555" stroke-width="2"/><line x1="${x+w-3}" y1="${y}" x2="${x+w-3}" y2="${y+18}" stroke="#555" stroke-width="2"/><rect x="${x}" y="${y}" width="${w}" height="6" fill="#e53935"/>${[...Array(Math.floor(w/12))].map((_,i)=>`<rect x="${x+6+i*12}" y="${y}" width="6" height="6" fill="#fff"/>`).join('')}</g>`,
 cone:(x,y,lay)=>`<g ${lay?`transform="rotate(${lay} ${x} ${y})"`:''}><path d="M${x-7} ${y} L${x} ${y-20} L${x+7} ${y} Z" fill="#ff6d00"/><rect x="${x-4}" y="${y-12}" width="8" height="3" fill="#fff"/><rect x="${x-9}" y="${y-1}" width="18" height="2.5" fill="#e65100"/></g>`,
 smoke:(x,y,n,c)=>[...Array(n||4)].map((_,i)=>`<circle cx="${x+i*7}" cy="${y-i*8}" r="${4+i*2.2}" fill="${c||'#9e9e9e'}" opacity="${.55-i*.1}"/>`).join(''),
 vapour:(x,y)=>`<g opacity=".55">${[[0,0,16],[12,-8,12],[-12,-6,11],[4,-18,10],[18,4,9]].map(a=>`<circle cx="${x+a[0]}" cy="${y+a[1]}" r="${a[2]}" fill="#e0f2f1"/>`).join('')}</g>`,
 sparks:(x,y,dir)=>`<g stroke="#ffb300" stroke-width="1.6">${[...Array(9)].map((_,i)=>{const a=(dir||0)+(i-4)*0.22;return `<line x1="${x}" y1="${y}" x2="${x+Math.cos(a)*(16+i%3*8)}" y2="${y+Math.sin(a)*(16+i%3*8)}"/>`;}).join('')}</g><circle cx="${x}" cy="${y}" r="3" fill="#fff59d"/>`,
 flame:(x,y,s)=>{s=s||1;return `<path d="M${x} ${y} q${-8*s} ${-10*s} ${0} ${-24*s} q${3*s} ${8*s} ${7*s} ${4*s} q${5*s} ${10*s} ${-7*s} ${20*s}z" fill="#ff7043"/><path d="M${x} ${y} q${-4*s} ${-6*s} ${0} ${-13*s} q${4*s} ${6*s} ${0} ${13*s}z" fill="#ffee58"/>`;},
 puddle:(x,y,w,c)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w/5}" fill="${c||'#4fc3f7'}" opacity=".7"/>`,
 truck:(x,y,c,flip)=>`<g transform="translate(${x} ${y}) scale(${flip?-1:1} 1)"><rect x="0" y="-40" width="74" height="30" rx="2" fill="#e0e0e0" stroke="#9e9e9e"/><rect x="74" y="-34" width="28" height="24" rx="5" fill="${c||'#1976d2'}"/><rect x="80" y="-30" width="16" height="10" rx="2" fill="#bfe3ff"/><rect x="0" y="-12" width="104" height="5" fill="#424242"/><circle cx="18" cy="-5" r="8" fill="#222"/><circle cx="18" cy="-5" r="3.5" fill="#9e9e9e"/><circle cx="86" cy="-5" r="8" fill="#222"/><circle cx="86" cy="-5" r="3.5" fill="#9e9e9e"/></g>`,
 car:(x,y,c,flip)=>`<g transform="translate(${x} ${y}) scale(${flip?-1:1} 1)"><path d="M0 -10 L4 -22 Q8 -24 20 -24 L30 -34 Q36 -36 52 -36 Q62 -36 68 -24 L82 -22 Q88 -20 88 -10 Z" fill="${c||'#c62828'}"/><path d="M33 -32 L50 -32 L50 -24 L26 -24 Z" fill="#bfe3ff"/><path d="M53 -32 Q60 -32 64 -24 L53 -24 Z" fill="#bfe3ff"/><circle cx="20" cy="-8" r="8" fill="#222"/><circle cx="20" cy="-8" r="3.5" fill="#bbb"/><circle cx="70" cy="-8" r="8" fill="#222"/><circle cx="70" cy="-8" r="3.5" fill="#bbb"/></g>`,
 ladder:(x1,y1,x2,y2)=>{const n=Math.round(Math.hypot(x2-x1,y2-y1)/10);let r='';for(let i=1;i<n;i++){const t=i/n;r+=`<line x1="${x1+(x2-x1)*t}" y1="${y1+(y2-y1)*t}" x2="${x1+(x2-x1)*t+12}" y2="${y1+(y2-y1)*t}" stroke="#9e8455" stroke-width="2"/>`;}return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#9e8455" stroke-width="3"/><line x1="${x1+12}" y1="${y1}" x2="${x2+12}" y2="${y2}" stroke="#9e8455" stroke-width="3"/>${r}`;},
 ext:(x,y)=>`${H.vcyl(x,y,10,22,'#d32f2f',3)}<rect x="${x+2}" y="${y-5}" width="6" height="5" fill="#333"/><path d="M${x+8} ${y-3} q8 2 6 12" stroke="#222" stroke-width="1.5" fill="none"/>`,
 panel:(x,y,w,h,open)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#b0bec5" stroke="#78909c"/>${open?`<rect x="${x+3}" y="${y+3}" width="${w-6}" height="${h-6}" fill="#263238"/>${[...Array(4)].map((_,i)=>`<rect x="${x+7}" y="${y+8+i*((h-16)/4)}" width="${w-14}" height="${(h-16)/4-3}" fill="#37474f" stroke="#ffca28" stroke-width=".8"/>`).join('')}<path d="M${x+w} ${y} L${x+w+16} ${y+6} L${x+w+16} ${y+h-6} L${x+w} ${y+h}Z" fill="#cfd8dc" stroke="#78909c"/>`:`<line x1="${x+w-6}" y1="${y+h/2-6}" x2="${x+w-6}" y2="${y+h/2+6}" stroke="#555" stroke-width="2"/>`}`,
 rack:(x,y,w,h)=>`<g stroke="#7d8a96" stroke-width="5"><line x1="${x}" y1="${y}" x2="${x}" y2="${y+h}"/><line x1="${x+w}" y1="${y}" x2="${x+w}" y2="${y+h}"/></g><rect x="${x-4}" y="${y}" width="${w+8}" height="6" fill="#7d8a96"/>`,
 crate:(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#c49a6c" stroke="#8d6e3f"/><line x1="${x}" y1="${y+h/2}" x2="${x+w}" y2="${y+h/2}" stroke="#a37a4c"/>`};
function HZ_SKY(){return `<g fill="#9fb3c2" opacity=".85"><rect x="18" y="128" width="10" height="70"/><rect x="34" y="150" width="22" height="48"/><rect x="60" y="112" width="7" height="86"/><rect x="72" y="160" width="40" height="38"/><circle cx="92" cy="160" r="20"/><rect x="330" y="136" width="9" height="62"/><rect x="345" y="156" width="30" height="42"/><rect x="380" y="100" width="5" height="98"/></g>${H.flame(382,100,.8)}`;}
const HZ_SCENES=[
 {id:'scaf',title:'Scaffold work',draw:()=>`${H.out(222,{sky:1})}<g stroke="#8a96a3" stroke-width="4"><line x1="140" y1="222" x2="140" y2="58"/><line x1="252" y1="222" x2="252" y2="58"/><line x1="140" y1="152" x2="252" y2="152"/><line x1="140" y1="95" x2="252" y2="95"/><line x1="140" y1="222" x2="252" y2="152" stroke-width="3"/></g>
  <g fill="#6d7a86">${[[140,152],[252,152],[140,95],[252,95]].map(a=>`<rect x="${a[0]-4}" y="${a[1]-4}" width="8" height="8" rx="1.5"/>`).join('')}</g><rect x="136" y="90" width="120" height="6" fill="#8d6e3f"/><rect x="136" y="147" width="120" height="6" fill="#8d6e3f"/><rect x="136" y="141" width="120" height="6" fill="#a17c4d"/>
  <g stroke="#e8590c" stroke-width="3"><line x1="140" y1="70" x2="200" y2="70"/><line x1="140" y1="81" x2="200" y2="81"/></g><line x1="200" y1="66" x2="200" y2="90" stroke="#8a96a3" stroke-width="4"/>
  <g fill="#b5543c" stroke="#7a2e1d" stroke-width=".7"><rect x="146" y="82" width="13" height="7"/><rect x="152" y="75" width="13" height="7"/><rect x="159" y="82" width="13" height="7"/></g>
  ${P(212,90,{pose:'work',vest:1})}${H.ladder(270,222,256,150)}<g fill="#4caf50"><rect x="120" y="186" width="16" height="12" rx="2"/></g>${P(104,222,{helmet:false,cov:'#5c7f4c',pose:'walk'})}`,
  hz:[{x:213,y:56,r:20,t:'Worker at height with no harness',c:'Work inside full guardrails, or wear a full body harness tied off 100%.',k:['harness','height','tie']},
      {x:240,y:80,r:15,t:'Guardrail missing on the open edge',c:'Do not use the scaffold until top rail, mid rail and toe board are fitted and it is green-tagged.',k:['guardrail','handrail','scaffold','edge']},
      {x:159,y:82,r:18,t:'Bricks at the edge, no toe board',c:'Keep materials away from edges; fit toe boards and brick guards.',k:['toe board','material','scaffold']},
      {x:268,y:186,r:22,t:'Ladder not tied and not 1 m above the landing',c:'Tie the ladder at the top and extend it 1 m above the landing.',k:['ladder','secured','tied']},
      {x:104,y:188,r:24,t:'Person under overhead work with no hard hat',c:'Barricade the area below overhead work; hard hat for everyone on site.',k:['overhead','barricade','hard hat']}]},
 {id:'tower',title:'Mobile scaffold tower',draw:()=>`${H.in(214)}<rect x="300" y="60" width="90" height="70" fill="#cfe8f7" stroke="#b0bec5"/><g stroke="#90a4ae" stroke-width="3"><line x1="140" y1="208" x2="140" y2="80"/><line x1="200" y1="208" x2="200" y2="80"/>${[200,170,140,110,80].map(y=>`<line x1="140" y1="${y}" x2="200" y2="${y}"/>`).join('')}<line x1="140" y1="200" x2="200" y2="170"/><line x1="140" y1="140" x2="200" y2="110"/></g>
  <rect x="136" y="78" width="68" height="5" fill="#8d6e3f"/>${[140,200].map(x=>`<circle cx="${x}" cy="${x===200?214:212}" r="5" fill="#333"/>`).join('')}<rect x="194" y="214" width="14" height="8" fill="#b5543c"/>${H.sign(212,190,'BRAKE OFF','#ffd400')}
  ${P(170,78,{pose:'reach',vest:1})}<path d="M230 222 l20 -6 l20 0 l20 6z" fill="#9e9e9e"/>${P(260,214,{pose:'point',flip:1})}<path d="M232 205 l-18 0" stroke="#d32f2f" stroke-width="2" marker-end=""/><text x="214" y="202" font-size="9" fill="#d32f2f">⟵ push</text>`,
  hz:[{x:170,y:42,r:24,t:'Worker on the platform with no guardrails',c:'Fit guardrails and toe boards on the working platform before use.',k:['guardrail','tower','platform']},
      {x:228,y:200,r:22,t:'Tower being moved with a person on it',c:'Never move a tower with anyone on it; lock all castor brakes before climbing.',k:['mobile','tower','move']},
      {x:201,y:216,r:16,t:'Wheel packed with a brick on uneven floor',c:'Use the tower only on firm, level ground; use adjustable legs, never bricks.',k:['level','tower','base']},
      {x:140,y:206,r:18,t:'No outriggers / stabilisers fitted',c:'Fit outriggers as per the manufacturer’s instructions; check the height-to-base ratio.',k:['outrigger','stabiliser','tower']}]},
 {id:'hot',title:'Hot work area',draw:()=>`${H.in(212)}${H.hpipe(176,190,92,12,'#7b8794')}${H.flange(266,186,20)}${P(156,212,{pose:'kneel',helmet:false,cov:'#37506e',gloves:true})}${H.sparks(178,192,-1.2)}
  ${H.drum(218,160,'#c62828','FLAM')}${H.gcyl(70,214,'#2e7d32',-86)}${H.gcyl(82,204,'#6d1b1b',-80)}<path d="M108 204 C150 232 250 236 320 226 L400 224" stroke="#111" stroke-width="3" fill="none"/>${P(332,224,{pose:'walk',vest:1})}
  <rect x="352" y="118" width="40" height="12" fill="#d32f2f"/><text x="355" y="127" font-size="7" fill="#fff" font-family="sans-serif" font-weight="700">FIRE EXT.</text><rect x="362" y="134" width="20" height="40" rx="6" fill="none" stroke="#d32f2f" stroke-width="2" stroke-dasharray="4 3"/>`,
  hz:[{x:158,y:160,r:22,t:'Welding without a face shield or welding helmet',c:'Welding helmet/face shield with the correct filter, plus hard hat and leather gloves.',k:['welding','shield','helmet']},
      {x:231,y:178,r:22,t:'Flammable drum close to the sparks',c:'Remove combustibles from the area (typically 11 m) or cover with fire blankets.',k:['combustible','flammable','hot work']},
      {x:80,y:206,r:28,t:'Gas cylinders lying loose on the ground',c:'Keep cylinders upright and chained in a trolley or rack.',k:['cylinder','upright','secured']},
      {x:292,y:229,r:22,t:'Hose across the walkway',c:'Route hoses away from walkways or protect them with covers.',k:['hose','walkway','trip']},
      {x:372,y:150,r:22,t:'Fire extinguisher missing',c:'A charged fire extinguisher and fire watch must be at every hot work site.',k:['fire extinguisher','fire watch','hot work']}]},
 {id:'weld',title:'Welding, cutting & grinding',draw:()=>`${H.out(216,{ground:'hzConc'})}<rect x="0" y="80" width="400" height="136" fill="#eceff1" opacity=".6"/>
  ${H.hpipe(60,180,80,10,'#8d99a6')}${P(70,216,{pose:'work',tool:'grinder',vest:1,face:'goggles'})}${H.sparks(91,172,0)}${P(150,216,{pose:'stand',cov:'#455a64'})}
  ${H.drum(212,178,'#37474f','DIESEL',30,38)}${P(258,216,{pose:'kneel',tool:'torch',face:'goggles'})}<path d="M268 186 l-6 -2" stroke="#ff7043"/>
  ${H.gcyl(318,214,'#2e7d32')}${H.gcyl(332,214,'#6d1b1b')}<path d="M320 178 C300 196 290 200 272 190" stroke="#c62828" stroke-width="2.5" fill="none"/><path d="M332 178 C312 200 296 206 274 192" stroke="#1565c0" stroke-width="2.5" fill="none"/><rect x="296" y="196" width="10" height="5" fill="#212121"/>
  ${H.puddle(360,236,26)}<path d="M330 236 L398 238" stroke="#111" stroke-width="3"/>`,
  hz:[{x:120,y:172,r:24,t:'Grinding sparks hitting a co-worker, no screen',c:'Put up welding/grinding screens; keep others out of the spark path.',k:['screen','grinding','spark']},
      {x:84,y:178,r:12,t:'Grinder used without its guard',c:'Always keep the guard fitted; correct disc for the grinder speed.',k:['guard','grinder','disc']},
      {x:227,y:196,r:22,t:'Cutting a used diesel drum',c:'Never cut/weld containers that held flammables until cleaned, gas-freed and tested.',k:['container','drum','gas free']},
      {x:301,y:198,r:16,t:'Damaged gas hoses taped up',c:'Replace damaged hoses; check hoses, regulators and flashback arrestors before use.',k:['hose','flashback','damaged']},
      {x:360,y:234,r:22,t:'Welding cable lying in water',c:'Keep welding cables dry, undamaged and off walkways.',k:['cable','water','welding']}]},
 {id:'exc',title:'Excavation',draw:()=>`${H.out(150)}<rect x="120" y="150" width="140" height="110" fill="#8b6b45"/><rect x="120" y="150" width="6" height="110" fill="#6e5234"/><rect x="254" y="150" width="6" height="110" fill="#6e5234"/>
  ${P(196,258,{pose:'work',vest:1})}${P(134,208,{pose:'reach',vest:1})}<path d="M262 150 Q292 104 334 150 Z" fill="#a3825a"/>
  <g transform="translate(26 0)"><rect x="10" y="122" width="80" height="24" rx="10" fill="#333"/><rect x="22" y="92" width="46" height="32" rx="3" fill="#f2b705"/><rect x="22" y="92" width="46" height="32" rx="3" fill="url(#hzShH)"/><rect x="40" y="98" width="20" height="14" fill="#bfe3ff"/><path d="M66 104 L98 80 L114 120" stroke="#f2b705" stroke-width="7" fill="none"/><path d="M108 116 l12 8 l-6 10 l-12 -4 z" fill="#555"/></g>
  ${H.barrier(334,138,40,78)}${H.sign(336,116,'DANGER','#ffd400')}`,
  hz:[{x:85,y:118,r:30,t:'Excavator working right at the trench edge',c:'Keep plant back from the edge with stop blocks and a banksman.',k:['excavation','edge','plant']},
      {x:134,y:175,r:22,t:'Worker climbing out up the trench wall',c:'Provide a secured ladder for safe access and egress.',k:['ladder','access','excavation']},
      {x:250,y:206,r:22,t:'Deep trench with no shoring or sloping',c:'Shore, slope or bench the sides, or use a trench box; inspect daily.',k:['shoring','sloping','collapse']},
      {x:298,y:134,r:22,t:'Spoil pile right at the edge',c:'Keep spoil at least 1 m back from the edge.',k:['spoil','edge','excavation']},
      {x:350,y:150,r:22,t:'Barrier fallen: open edge unprotected',c:'Hard barricades and signs around the whole excavation.',k:['barricade','excavation','sign']}]},
 {id:'civil',title:'Civil works',draw:()=>`${H.out(214,{sky:1})}<rect x="40" y="170" width="120" height="44" fill="url(#hzConc)"/>${[50,64,78,92,106,120,134,148].map(x=>`<line x1="${x}" y1="170" x2="${x}" y2="140" stroke="#8d4a2b" stroke-width="2.5"/>`).join('')}
  <rect x="200" y="120" width="80" height="12" fill="#a1887f"/><g stroke="#795548" stroke-width="3"><line x1="210" y1="132" x2="210" y2="214"/><line x1="240" y1="132" x2="252" y2="214"/><line x1="270" y1="132" x2="270" y2="214"/></g>
  <rect x="285" y="214" width="70" height="46" fill="#5d4037"/><rect x="282" y="210" width="76" height="4" fill="#a1887f"/>${P(318,210,{pose:'carry',vest:1})}<path d="M330 198 l16 0 l-4 10 l-14 0z" fill="#607d8b"/>
  <g transform="translate(360 214)"><ellipse cx="0" cy="-30" rx="18" ry="14" fill="#f57c00" transform="rotate(-25 0 -30)"/><rect x="-6" y="-14" width="12" height="14" fill="#555"/></g>${P(176,214,{pose:'work',gloves:false})}`,
  hz:[{x:100,y:142,r:30,t:'Rebar starter bars with no protective caps',c:'Fit mushroom caps or bend over exposed rebar ends.',k:['rebar','cap','impale']},
      {x:246,y:170,r:26,t:'Formwork prop leaning / not plumb',c:'Install props plumb on firm base plates; inspect formwork before the pour.',k:['formwork','prop','falsework']},
      {x:320,y:212,r:24,t:'Wheelbarrow on a single plank over a pit',c:'Use proper walkways or bridges with handrails over pits and trenches.',k:['walkway','plank','trench']},
      {x:186,y:170,r:20,t:'Handling concrete with bare hands',c:'Wear gloves, goggles and long sleeves: wet cement causes burns.',k:['concrete','cement','gloves']},
      {x:360,y:184,r:20,t:'Mixer drum turning with no guard',c:'Keep guards on rotating parts; stop and isolate before cleaning.',k:['guard','mixer','rotating']}]},
 {id:'lift',title:'Crane lifting',draw:()=>`${H.out(226,{sky:1})}<line x1="360" y1="20" x2="360" y2="226" stroke="#7a5c3a" stroke-width="5"/><path d="M150 30 Q255 44 360 32 Q385 30 400 34" stroke="#222" stroke-width="1.5" fill="none"/>
  <rect x="20" y="186" width="96" height="28" rx="4" fill="#f2b705"/><rect x="20" y="186" width="96" height="28" rx="4" fill="url(#hzShV)"/><rect x="24" y="166" width="34" height="22" fill="#f2b705"/><rect x="28" y="170" width="24" height="12" fill="#bfe3ff"/><circle cx="40" cy="218" r="9" fill="#222"/><circle cx="96" cy="218" r="9" fill="#222"/>
  <line x1="80" y1="186" x2="290" y2="48" stroke="#e0a800" stroke-width="7"/><line x1="290" y1="48" x2="290" y2="104" stroke="#222" stroke-width="1.5"/><path d="M290 104 L276 120 M290 104 L304 120" stroke="#444" stroke-width="2"/><g stroke="#d32f2f" stroke-width="2"><line x1="300" y1="111" x2="306" y2="108"/><line x1="301" y1="114" x2="308" y2="114"/></g>
  <rect x="266" y="120" width="48" height="30" fill="#7a8b99" stroke="#4c5a66"/><rect x="266" y="120" width="48" height="30" fill="url(#hzShV)"/><line x1="116" y1="214" x2="128" y2="230" stroke="#555" stroke-width="5"/><ellipse cx="129" cy="232" rx="7" ry="3" fill="#a3825a"/>
  ${P(290,226,{vest:1})}${P(196,226,{pose:'phone',phone:1,vest:1})}`,
  hz:[{x:290,y:192,r:24,t:'Worker standing under the suspended load',c:'Keep everyone out of the area under the load; control it with tag lines.',k:['suspended load','tag line','lifting']},
      {x:128,y:226,r:18,t:'Outrigger on soft ground without a pad',c:'Fully extend outriggers on firm ground with spreader pads.',k:['outrigger','pad','crane']},
      {x:262,y:40,r:24,t:'Boom too close to overhead power lines',c:'Keep minimum clearance from power lines, or isolate; use a spotter.',k:['power line','overhead','clearance']},
      {x:302,y:112,r:16,t:'Damaged sling in use',c:'Inspect lifting gear before use; remove damaged or uncertified gear.',k:['sling','inspection','colour code']},
      {x:196,y:190,r:22,t:'Signaller distracted on the phone',c:'One competent banksman/signaller, fully focused, using agreed signals.',k:['banksman','signal','rigger']}]},
 {id:'rig',title:'Rigging & lifting gear',draw:()=>`${H.in(214)}<rect x="0" y="40" width="400" height="10" fill="#78909c"/>${H.hpipe(40,70,140,8,'#90a4ae')}<line x1="110" y1="78" x2="110" y2="130" stroke="#555" stroke-width="2"/><rect x="102" y="96" width="16" height="16" rx="3" fill="#ffb300"/><path d="M110 130 q-5 6 0 10" stroke="#555" stroke-width="2.5" fill="none"/>
  <rect x="86" y="140" width="50" height="34" fill="#607d8b"/><rect x="86" y="140" width="50" height="34" fill="url(#hzShV)"/>${P(150,214,{pose:'work',gloves:true,vest:1})}
  <line x1="290" y1="50" x2="290" y2="92" stroke="#333" stroke-width="2"/><path d="M290 92 q-7 2 -6 10 q2 6 8 4" stroke="#333" stroke-width="3" fill="none"/><path d="M290 104 L262 130 M292 104 L318 130" stroke="#7b1fa2" stroke-width="4"/><rect x="258" y="130" width="64" height="30" fill="#8d6e63"/><path d="M258 130 l4 4 M322 130 l-4 4" stroke="#fff"/>
  <g transform="translate(300 214)"><rect x="0" y="-36" width="44" height="30" fill="#ffb300"/><rect x="4" y="-32" width="18" height="14" fill="#bfe3ff"/><line x1="-30" y1="-8" x2="0" y2="-8" stroke="#555" stroke-width="4"/><line x1="-30" y1="-20" x2="0" y2="-20" stroke="#555" stroke-width="4" opacity="0"/><circle cx="10" cy="-4" r="7" fill="#222"/><circle cx="36" cy="-4" r="7" fill="#222"/><rect x="-4" y="-80" width="5" height="76" fill="#555"/></g>${P(282,206,{s:.85,vest:1})}`,
  hz:[{x:110,y:76,r:22,t:'Chain block hung from a pipe (not a rated anchor)',c:'Rig only from certified lifting points/beams of known safe working load.',k:['anchor','lifting point','chain block']},
      {x:148,y:168,r:20,t:'Hand placed at a pinch point under the load',c:'Keep hands clear; use push sticks/tag lines; never put hands under a load.',k:['pinch','hand','load']},
      {x:290,y:98,r:16,t:'Hook without a safety latch',c:'Use hooks with working safety latches; inspect before each lift.',k:['hook','latch','safety']},
      {x:290,y:132,r:18,t:'Sling on sharp edges with no packing',c:'Protect slings from sharp edges with packing or edge protectors.',k:['sling','sharp edge','packing']},
      {x:282,y:178,r:20,t:'Person riding on the forklift forks',c:'Never ride on forks or loads; use a certified man-basket/MEWP.',k:['forklift','fork','ride']}]},
 {id:'manual',title:'Manual handling',draw:()=>`${H.in(214)}${[0,1,2,3,4,5].map(i=>`<rect x="${250+i*18}" y="${214-i*16}" width="150" height="16" fill="#b0a99a"/>`).join('')}
  ${P(60,214,{pose:'bend',vest:1})}${H.crate(76,194,26,20)}${H.sign(46,118,'35 kg','#ffd400')}
  ${P(286,182,{pose:'carry',carry:1,vest:1,flip:1})}${P(160,197,{pose:'reach',vest:1,s:1})}<rect x="150" y="214" width="22" height="3" fill="#795548"/><path d="M150 214 l-2 0" />
  <rect x="146" y="196" width="28" height="4" fill="#8d6e63"/><line x1="150" y1="200" x2="148" y2="214" stroke="#6d4c41" stroke-width="2"/><line x1="170" y1="200" x2="172" y2="214" stroke="#6d4c41" stroke-width="2"/><rect x="130" y="48" width="70" height="8" fill="#9e9e9e"/>${H.crate(150,28,26,20)}
  ${H.gcyl(214,214,'#455a64')}${P(232,214,{pose:'bend',flip:1,s:.95})}`,
  hz:[{x:76,y:178,r:26,t:'Lifting a heavy box with a bent back',c:'Bend the knees, keep the back straight and the load close; get help or a trolley.',k:['lifting','back','manual handling']},
      {x:276,y:150,r:24,t:'Carrying a box on stairs that blocks the view',c:'Keep a clear view and one hand on the handrail; use a lift or two people.',k:['stairs','carry','handrail']},
      {x:160,y:150,r:24,t:'Standing on a chair to reach overhead',c:'Use a proper step platform; store heavy items at waist height.',k:['step','chair','reach']},
      {x:222,y:190,r:24,t:'One person lifting a gas cylinder alone',c:'Use a cylinder trolley; never roll or lift cylinders alone.',k:['cylinder','trolley','lift']}]},
 {id:'hydro',title:'Hydrotesting',draw:()=>`${H.out(214,{ground:'hzConc',sky:1})}${H.hpipe(40,168,260,18,'#8d99a6')}${H.flange(298,162,30)}<rect x="304" y="162" width="6" height="30" fill="#455a64"/>${H.sign(250,140,'TEST 150 bar','#ff7043','#fff')}
  <g transform="translate(70 168)"><line x1="0" y1="0" x2="0" y2="-20" stroke="#555" stroke-width="3"/><circle cx="0" cy="-28" r="9" fill="#fff" stroke="#333" stroke-width="2"/><path d="M-6 -33 L6 -23 M-5 -24 L2 -32" stroke="#d32f2f" stroke-width="1.5"/></g>
  <rect x="20" y="196" width="30" height="18" fill="#1565c0"/><path d="M50 205 C70 214 90 196 110 186" stroke="#111" stroke-width="3" fill="none"/>
  ${P(330,214,{vest:1})}${H.flange(184,162,30)}${P(166,214,{pose:'kneel',tool:'wrench',vest:1})}${H.barrier(190,196,40,72)}`,
  hz:[{x:330,y:180,r:24,t:'Standing in front of the blind flange (line of fire)',c:'Stay out of the line of fire; set an exclusion zone during the test.',k:['line of fire','exclusion','pressure test']},
      {x:70,y:140,r:18,t:'Cracked / uncalibrated pressure gauge',c:'Use calibrated gauges in good condition, rated for the test pressure.',k:['gauge','calibrated','pressure']},
      {x:80,y:200,r:18,t:'Test hose with no whip check',c:'Fit whip checks/restraints on hoses and use rated fittings.',k:['whip','hose','restraint']},
      {x:178,y:180,r:20,t:'Tightening bolts while the line is pressurised',c:'Depressurise before any bolt tightening or repair.',k:['depressurise','pressure','bolt']},
      {x:206,y:210,r:20,t:'Exclusion barrier down',c:'Barricade the test area and post “PRESSURE TEST IN PROGRESS” signs.',k:['barricade','pressure test','sign']}]},
 {id:'comm',title:'Commissioning',draw:()=>`${H.in(214)}<rect x="30" y="170" width="150" height="10" fill="#546e7a"/>${H.vcyl(44,140,40,30,'#1e88e5',6)}<rect x="84" y="148" width="20" height="14" fill="#9e9e9e"/><circle cx="94" cy="155" r="5" fill="#333"/>${H.vcyl(104,138,60,32,'#2e7d32',6)}
  ${H.panel(220,110,50,90,true)}<rect x="240" y="102" width="12" height="8" fill="#d32f2f"/>${H.sign(214,92,'LIVE 415V','#ffd400')}
  ${H.hpipe(300,140,100,10)}<path d="M300 150 q-20 10 -36 38" stroke="#4fc3f7" stroke-width="5" fill="none" opacity=".8"/>${H.puddle(266,212,22)}
  ${H.sign(30,110,'105 dB(A)','#ff7043','#fff')}${P(150,214,{vest:1})}${P(330,214,{vest:1,ear:false})}`,
  hz:[{x:94,y:155,r:16,t:'Pump coupling turning with no guard',c:'Fit coupling guards before running; never run with guards removed.',k:['guard','coupling','rotating']},
      {x:248,y:150,r:26,t:'Live panel open, no lock-out / tag-out',c:'Apply LOTO and test for dead before work; keep panels closed.',k:['lockout','isolation','panel']},
      {x:282,y:170,r:22,t:'Flushing water spraying onto the floor near the panel',c:'Route flushing to a drain with secured hoses; keep water away from electrics.',k:['flushing','hose','drain']},
      {x:150,y:150,r:20,t:'No hearing protection in a 105 dB(A) area',c:'Wear ear plugs/muffs above 85 dB(A); post noise signs.',k:['hearing','noise','ear']}]},
 {id:'elec',title:'Electrical work',draw:()=>`${H.in(214)}${H.panel(60,90,70,120,true)}${H.sign(60,72,'DANGER 415V','#ffd400')}${P(150,214,{pose:'work',gloves:false,helmet:true})}
  ${H.puddle(250,226,34)}<path d="M200 210 C230 226 270 230 300 220 L330 214" stroke="#111" stroke-width="3" fill="none"/><rect x="330" y="160" width="26" height="18" rx="2" fill="#fff" stroke="#999"/><rect x="334" y="164" width="18" height="10" fill="#eee"/>
  <rect x="300" y="208" width="28" height="12" rx="2" fill="#fbc02d"/>${[0,1,2].map(i=>`<rect x="${302+i*9}" y="200" width="7" height="8" fill="#333"/>`).join('')}<path d="M306 200 q-6 -20 4 -40 M315 200 q4 -20 18 -32" stroke="#111" stroke-width="2" fill="none"/>
  <rect x="356" y="196" width="18" height="10" fill="#fff" stroke="#999"/><path d="M360 206 l2 6 l4 -4" stroke="#c62828" stroke-width="2"/><rect x="358" y="198" width="14" height="4" fill="#9e9e9e" opacity=".6"/>`,
  hz:[{x:95,y:150,r:30,t:'Live panel open with no barrier',c:'Isolate and lock out; if live work is unavoidable it needs a permit and barriers.',k:['live','panel','isolation']},
      {x:166,y:170,r:22,t:'Working on electrics with bare hands, no arc PPE',c:'Insulated gloves, arc-rated clothing and face shield as per the permit.',k:['insulated','gloves','arc']},
      {x:250,y:224,r:26,t:'Extension cable running through water',c:'Keep cables out of water and off walkways; use RCD protection.',k:['cable','water','rcd']},
      {x:312,y:204,r:18,t:'Overloaded multi-socket adaptor',c:'Do not overload sockets; use proper distribution boards.',k:['socket','overload','adaptor']},
      {x:365,y:202,r:16,t:'Damaged plug held together with tape',c:'Remove damaged plugs/cables from use and tag them out.',k:['damaged','plug','inspection']}]},
 {id:'inst',title:'Instrumentation',draw:()=>`${H.out(220,{ground:'hzConc',sky:1})}${H.rack(60,90,250,130)}${H.hpipe(56,110,262,9)}${H.hpipe(56,134,262,9,'#a1887f')}
  <rect x="150" y="146" width="16" height="22" rx="3" fill="#1565c0"/><line x1="158" y1="143" x2="158" y2="146" stroke="#555" stroke-width="3"/><path d="M168 158 l16 -4 l0 10z" fill="#e0f7fa" opacity=".8"/>${P(190,220,{pose:'work',tool:'wrench',vest:1})}
  ${H.drum(242,196,'#455a64','',22,24)}${P(253,196,{pose:'reach',vest:1})}${H.gcyl(340,220,'#8e24aa')}<rect x="336" y="178" width="8" height="3" fill="#fff"/>${P(110,110,{pose:'walk',vest:1,s:.9})}`,
  hz:[{x:170,y:156,r:20,t:'Opening an impulse line fitting under pressure',c:'Isolate, vent and depressurise instrument lines before breaking fittings.',k:['isolate','vent','instrument']},
      {x:252,y:150,r:26,t:'Standing on a drum to reach the instrument',c:'Use a proper ladder, platform or scaffold for work at height.',k:['ladder','platform','height']},
      {x:340,y:196,r:18,t:'Calibration gas cylinder standing loose',c:'Secure cylinders upright with a chain or stand.',k:['cylinder','secured','calibration']},
      {x:110,y:70,r:22,t:'Walking on the pipe rack with no harness',c:'No walking on pipes/racks; use proper access and fall protection.',k:['pipe rack','harness','access']}]},
 {id:'og',title:'Oil & gas wellsite',draw:()=>`${H.out(224,{sky:1})}<rect x="96" y="120" width="26" height="104" fill="#c62828"/><rect x="96" y="120" width="26" height="104" fill="url(#hzShH)"/>${[134,160,186].map(y=>`<circle cx="109" cy="${y}" r="9" fill="none" stroke="#555" stroke-width="3"/>`).join('')}
  ${H.hpipe(122,168,278,12)}${[180,260,340].map(x=>`<rect x="${x}" y="180" width="6" height="44" fill="#78909c"/>`).join('')}${H.flange(210,164,20)}${H.vapour(214,156)}
  ${H.car(250,224,'#eeeeee')}${H.smoke(244,214,4,'#757575')}${P(52,224,{cig:true,vest:1})}${P(362,168,{pose:'walk',vest:1})}<ellipse cx="160" cy="236" rx="24" ry="5" fill="#212121"/>${H.sign(12,196,'H2S ZONE','#ffd400')}`,
  hz:[{x:214,y:160,r:24,t:'Gas leaking from a flange',c:'Stop work, raise the alarm, isolate and repair; move upwind to the muster point.',k:['leak','gas','flange']},
      {x:54,y:162,r:22,t:'Smoking in an H2S / hydrocarbon zone',c:'No smoking or ignition sources; designated smoking areas only.',k:['smoking','ignition','hazardous area']},
      {x:362,y:132,r:22,t:'Walking on top of the pipeline',c:'Never walk on pipes; use crossovers and walkways.',k:['pipeline','crossover','walk']},
      {x:250,y:208,r:24,t:'Vehicle engine running in the gas area',c:'No vehicles in hazardous zones without a permit; spark arrestors fitted.',k:['vehicle','hazardous area','spark']},
      {x:160,y:234,r:20,t:'Open oily pit / spill not covered',c:'Cover or barricade pits; clean spills and report them.',k:['spill','pit','barricade']}]},
 {id:'cse',title:'Confined space entry',draw:()=>`${H.out(200,{sky:1})}<ellipse cx="200" cy="214" rx="30" ry="8" fill="#222"/>${P(200,230,{half:true,pose:'reach',vest:1})}<ellipse cx="200" cy="214" rx="30" ry="8" fill="none" stroke="#555" stroke-width="3"/>
  <rect x="80" y="176" width="46" height="30" rx="3" fill="#d84315"/><rect x="80" y="176" width="46" height="30" rx="3" fill="url(#hzShV)"/><rect x="86" y="182" width="16" height="10" fill="#333"/>${H.smoke(130,184,4,'#8d8d8d')}
  ${P(330,214,{pose:'phone',phone:1,vest:1})}${H.cone(252,222,80)}${P(48,214,{cig:true,cov:'#5d4037'})}${H.sign(20,150,'H2S AREA','#ffd400')}`,
  hz:[{x:200,y:196,r:22,t:'Entrant with no harness, lifeline or rescue tripod',c:'Harness and lifeline on a rescue tripod; gas test; trained entrant with monitor.',k:['confined space','rescue','harness']},
      {x:142,y:178,r:26,t:'Generator exhaust next to the manhole',c:'Keep engines away and downwind; continuous gas monitoring.',k:['exhaust','gas test','ventilation']},
      {x:330,y:180,r:24,t:'Standby man has walked away, on the phone',c:'The attendant stays at the entry at all times and keeps contact.',k:['standby','attendant','watch']},
      {x:254,y:220,r:16,t:'Barrier cone knocked over: opening unprotected',c:'Barricade the opening and post signs.',k:['barricade','opening','sign']},
      {x:52,y:166,r:22,t:'Smoking in an H2S / gas area',c:'No smoking or ignition sources; designated smoking areas only.',k:['smoking','ignition','h2s']}]},
 {id:'chem',title:'Chemical handling',draw:()=>`${H.in(214)}<g fill="#90a4ae"><rect x="20" y="70" width="140" height="5"/><rect x="20" y="120" width="140" height="5"/></g>${[30,52,74,96,118,140].map((x,i)=>`<rect x="${x}" y="${i%2?50:52}" width="14" height="20" rx="2" fill="${['#ffca28','#81c784','#e57373','#64b5f6','#ba68c8','#ffb74d'][i]}"/><rect x="${x+2}" y="${i%2?58:60}" width="10" height="6" fill="#fff"/>`).join('')}
  <rect x="120" y="96" width="10" height="24" rx="2" fill="#e3f2fd" opacity=".9"/><rect x="122" y="92" width="6" height="4" fill="#1e88e5"/>
  ${H.drum(190,170,'#1565c0','ACID',30,44)}${P(244,214,{pose:'work',gloves:false})}<rect x="256" y="196" width="18" height="18" fill="#cfd8dc"/><path d="M220 178 q20 8 36 18" stroke="#aed581" stroke-width="3" fill="none"/>
  ${H.drum(300,176,'#558b2f','',26,38)}${H.puddle(318,222,28,'#9ccc65')}<rect x="20" y="160" width="90" height="6" fill="#8d6e63"/><rect x="40" y="148" width="18" height="12" rx="3" fill="#fff" stroke="#999"/><path d="M58 152 q6 0 6 5 q0 4 -6 4" stroke="#999" fill="none"/><ellipse cx="80" cy="157" rx="12" ry="4" fill="#d7a86e"/>
  <rect x="352" y="120" width="34" height="20" fill="#43a047"/><text x="355" y="133" font-size="7" fill="#fff" font-weight="700" font-family="sans-serif">EYEWASH</text>${H.crate(350,170,40,44)}`,
  hz:[{x:248,y:160,r:22,t:'Pouring chemicals with no gloves or goggles',c:'Wear the PPE on the SDS: chemical gloves, goggles/face shield, apron.',k:['sds','ppe','chemical']},
      {x:125,y:106,r:16,t:'Chemical decanted into an unlabelled drink bottle',c:'Use correct, labelled containers only; never use food or drink bottles.',k:['label','container','chemical']},
      {x:318,y:220,r:26,t:'Leaking drum with no drip tray / bund',c:'Store drums on bunds or drip trays; clean spills with a spill kit.',k:['spill','bund','drip tray']},
      {x:66,y:154,r:22,t:'Food and drink on the chemical bench',c:'No eating or drinking in chemical areas; wash hands after use.',k:['eating','drinking','hygiene']},
      {x:370,y:160,r:22,t:'Eyewash station blocked by boxes',c:'Keep emergency eyewash and showers clear and tested.',k:['eyewash','emergency shower','access']}]},
 {id:'paint',title:'Painting',draw:()=>`${H.in(214)}<rect x="40" y="60" width="160" height="150" fill="#cfd8dc"/><rect x="40" y="60" width="90" height="150" fill="#90caf9"/>${P(150,214,{pose:'work',tool:'spray',mist:'#64b5f6'})}
  <g stroke="#9e8455" stroke-width="3"><line x1="250" y1="214" x2="268" y2="120"/><line x1="290" y1="214" x2="272" y2="120"/></g>${[200,180,160,140].map(y=>`<line x1="${252+(214-y)*.19}" y1="${y}" x2="${288-(214-y)*.19}" y2="${y}" stroke="#9e8455" stroke-width="2"/>`).join('')}${P(270,120,{pose:'reach',vest:1,s:.95})}
  ${H.vcyl(320,196,16,18,'#e0e0e0',2)}${H.vcyl(338,196,16,18,'#e0e0e0',2)}<ellipse cx="328" cy="196" rx="8" ry="2" fill="#1e88e5"/><ellipse cx="346" cy="196" rx="8" ry="2" fill="#e53935"/>${P(380,214,{pose:'work',tool:'grinder',flip:1,vest:1})}${H.sparks(356,172,2.8)}
  <g fill="#bcaaa4"><ellipse cx="226" cy="222" rx="14" ry="5"/><ellipse cx="222" cy="217" rx="10" ry="4"/><ellipse cx="230" cy="213" rx="8" ry="3"/></g>`,
  hz:[{x:154,y:150,r:22,t:'Spray painting with no respirator',c:'Use the respirator on the SDS and good ventilation.',k:['respirator','spray','ventilation']},
      {x:270,y:58,r:24,t:'Standing on the top step of a step ladder',c:'Never stand on the top 2 steps; use a platform or scaffold.',k:['ladder','step','top']},
      {x:340,y:194,r:22,t:'Grinding sparks near open paint tins',c:'Keep hot work away from paint and solvents; close tins after use.',k:['flammable','paint','hot work']},
      {x:226,y:216,r:18,t:'Pile of oily, paint-soaked rags',c:'Put used rags in a closed metal bin; they can self-ignite.',k:['rags','waste','fire']}]},
 {id:'blast',title:'Abrasive blasting',draw:()=>`${H.out(216,{ground:'hzConc'})}<rect x="200" y="90" width="190" height="126" fill="#90a4ae"/><rect x="200" y="90" width="190" height="126" fill="url(#hzShV)"/>
  ${P(120,216,{pose:'work',tool:'nozzle',face:false,helmet:true,vest:0,cov:'#6d4c41'})}<g fill="#bdbdbd" opacity=".55"><circle cx="200" cy="170" r="22"/><circle cx="214" cy="150" r="16"/><circle cx="190" cy="190" r="16"/></g>
  <rect x="20" y="170" width="34" height="46" rx="6" fill="#455a64"/><path d="M54 200 C80 214 92 210 110 180" stroke="#111" stroke-width="4" fill="none"/><rect x="66" y="206" width="10" height="7" fill="#ff7043"/>
  <rect x="102" y="170" width="10" height="8" fill="#ffca28"/><path d="M104 178 l4 6" stroke="#ccc" stroke-width="2"/>${P(250,216,{pose:'walk',flip:1,vest:1})}`,
  hz:[{x:122,y:150,r:22,t:'Blaster with no blast hood / air-fed helmet',c:'Air-fed blasting helmet, blast suit, gloves and hearing protection.',k:['blasting','hood','air']},
      {x:250,y:176,r:24,t:'Person walking into the blast zone',c:'Barricade the blast area; stop blasting when anyone enters.',k:['barricade','exclusion','blasting']},
      {x:107,y:174,r:14,t:'Deadman control tied down',c:'Never bypass the deadman handle; it must stop the blast when released.',k:['deadman','control','blasting']},
      {x:71,y:210,r:16,t:'Hose coupling with no whip check / safety pin',c:'Fit whip checks and safety pins on all couplings; inspect hoses.',k:['whip','coupling','hose']}]},
 {id:'shop',title:'Workshop',draw:()=>`${H.in(216)}<rect x="40" y="140" width="34" height="22" rx="3" fill="#fff" stroke="#888"/><g stroke="#111" stroke-width="2" fill="none"><path d="M48 160 q-6 20 6 60"/><path d="M57 160 q2 24 -4 60"/><path d="M66 160 q10 18 20 60"/></g><rect x="44" y="146" width="8" height="8" fill="#333"/><rect x="54" y="146" width="8" height="8" fill="#333"/><rect x="64" y="146" width="8" height="8" fill="#333"/>
  <path d="M100 224 L130 226" stroke="#111" stroke-width="3"/><g stroke-width="1.6"><path d="M130 226 l8 -5" stroke="#c62828"/><path d="M130 226 l9 2" stroke="#f9a825"/><path d="M130 226 l7 6" stroke="#1565c0"/></g><path d="M139 226 L170 224" stroke="#111" stroke-width="3"/>
  ${P(220,216,{pose:'work',tool:'grinder',cov:'#546e7a'})}${H.sparks(241,170,0.3)}<ellipse cx="305" cy="232" rx="30" ry="6" fill="#3e2723" opacity=".75"/>
  <rect x="340" y="110" width="44" height="106" fill="#2e7d32"/><text x="346" y="124" font-size="9" font-weight="700" fill="#fff" font-family="sans-serif">EXIT</text>${H.crate(336,176,34,24)}${H.crate(352,192,36,24)}${H.crate(344,154,28,22)}`,
  hz:[{x:58,y:152,r:20,t:'Overloaded socket',c:'One plug per socket; use properly rated distribution boards.',k:['socket','overload']},
      {x:134,y:226,r:18,t:'Damaged cable with bare wires',c:'Remove from use, tag “DO NOT USE”, repair by an electrician.',k:['cable','damaged','tag']},
      {x:238,y:170,r:20,t:'Grinder with no guard, no eye protection',c:'Fit the guard; wear a face shield over safety glasses.',k:['grinder','guard','face shield']},
      {x:305,y:232,r:24,t:'Oil spill on the floor',c:'Clean up spills at once; use absorbent and warning signs.',k:['spill','housekeeping','slip']},
      {x:362,y:186,r:26,t:'Fire exit blocked by boxes',c:'Keep exits and escape routes clear at all times.',k:['exit','escape','blocked']}]},
 {id:'office',title:'Office fire safety',draw:()=>`${H.in(210)}<rect x="20" y="70" width="70" height="100" fill="#e1bee7" opacity=".7"/><rect x="20" y="70" width="12" height="140" fill="#ce93d8"/>
  <rect x="34" y="176" width="22" height="30" rx="3" fill="#eeeeee" stroke="#999"/><g stroke="#ff7043" stroke-width="2">${[0,1,2].map(i=>`<line x1="${38+i*7}" y1="182" x2="${38+i*7}" y2="198"/>`).join('')}</g><path d="M60 206 l10 -14 l12 14z" fill="#fff8e1" stroke="#bbb"/>
  <rect x="110" y="150" width="120" height="8" fill="#8d6e63"/><rect x="116" y="158" width="6" height="52" fill="#6d4c41"/><rect x="220" y="158" width="6" height="52" fill="#6d4c41"/><rect x="140" y="118" width="40" height="30" rx="2" fill="#263238"/><rect x="156" y="148" width="8" height="4" fill="#555"/>
  ${[0,1,2].map(i=>`<rect x="${130+i*24}" y="204" width="20" height="7" rx="2" fill="#fafafa" stroke="#999"/>`).join('')}<path d="M150 207 h4 M174 207 h4" stroke="#111" stroke-width="2"/><path d="M134 204 q-4 -30 20 -48" stroke="#111" stroke-width="1.6" fill="none"/>
  ${P(196,210,{pose:'stand',cig:true,helmet:false,cov:'#5c6bc0'})}
  <rect x="262" y="70" width="56" height="140" fill="#a1887f"/><rect x="262" y="70" width="56" height="140" fill="url(#hzShH)"/><path d="M318 70 L338 78 L338 202 L318 210" fill="#8d6e63"/>${H.sign(264,56,'FIRE DOOR KEEP SHUT','#1565c0','#fff')}${H.ext(326,190)}
  <rect x="354" y="100" width="40" height="12" fill="#2e7d32"/><text x="362" y="109" font-size="8" fill="#fff" font-weight="700" font-family="sans-serif">EXIT</text>${H.crate(358,168,38,42)}`,
  hz:[{x:46,y:188,r:22,t:'Heater next to curtains and a paper bin',c:'Keep heaters 1 m from combustibles; switch off when you leave.',k:['heater','combustible','fire']},
      {x:156,y:206,r:28,t:'Daisy-chained extension leads',c:'Never plug extension leads into each other; use fixed sockets.',k:['extension','socket','overload']},
      {x:200,y:146,r:20,t:'Smoking inside the office',c:'No smoking indoors; use designated smoking areas.',k:['smoking','office','fire']},
      {x:330,y:200,r:16,t:'Fire door propped open with an extinguisher',c:'Keep fire doors shut; extinguishers on their brackets, never as door stops.',k:['fire door','extinguisher','closed']},
      {x:377,y:186,r:20,t:'Escape route to the exit blocked',c:'Keep escape routes and exits clear at all times.',k:['escape route','exit','blocked']}]},
 {id:'sitefire',title:'Site fire safety',draw:()=>`${H.out(220,{sky:1})}<rect x="40" y="150" width="110" height="50" rx="20" fill="#f5f5f5" stroke="#bdbdbd"/><rect x="40" y="150" width="110" height="50" rx="20" fill="url(#hzShV)"/><text x="64" y="180" font-size="11" font-weight="800" fill="#c62828" font-family="sans-serif">DIESEL</text><rect x="54" y="200" width="8" height="20" fill="#9e9e9e"/><rect x="128" y="200" width="8" height="20" fill="#9e9e9e"/>
  ${P(170,220,{cig:true,vest:1})}<g transform="translate(240 220)">${H.flame(0,0,1.3)}${H.flame(14,2,1)}<path d="M-14 0 l40 0 l-6 -8 l-26 0z" fill="#5d4037"/></g>${H.smoke(244,184,5,'#616161')}
  <rect x="290" y="186" width="44" height="30" rx="3" fill="#ffa000"/><rect x="290" y="186" width="44" height="30" rx="3" fill="url(#hzShV)"/>${H.smoke(334,190,3,'#757575')}${P(356,220,{pose:'work',vest:1,flip:1})}<rect x="324" y="176" width="12" height="16" rx="2" fill="#c62828"/>
  <g>${[0,1,2,3,4].map(i=>`<rect x="${4+i*2}" y="${212-i*9}" width="36" height="7" fill="#a1887f" stroke="#6d4c41"/>`).join('')}<path d="M2 220 l12 -6 l10 6 l8 -4 l6 4z" fill="#795548"/></g>`,
  hz:[{x:172,y:162,r:22,t:'Smoking next to the diesel tank',c:'No smoking within the fuel area; post NO SMOKING signs.',k:['smoking','fuel','diesel']},
      {x:248,y:206,r:24,t:'Open burning of rubbish on site',c:'No open fires; segregate waste into covered skips for disposal.',k:['burning','waste','fire']},
      {x:330,y:184,r:22,t:'Refuelling a generator while it is running and hot',c:'Stop the engine and let it cool before refuelling; extinguisher nearby.',k:['refuel','engine','generator']},
      {x:22,y:196,r:22,t:'Timber and rubbish stacked against the fuel tank',c:'Keep combustible materials away from fuel storage; good housekeeping.',k:['combustible','fuel','housekeeping']}]},
 {id:'road',title:'Site traffic',draw:()=>`${H.out(170,{ground:'hzAsph',sky:1})}<g stroke="#fff" stroke-width="3" stroke-dasharray="18 14"><line x1="0" y1="216" x2="400" y2="216"/></g>
  ${H.truck(88,188,'#1976d2')}<text x="96" y="134" font-size="9" fill="#d32f2f" font-weight="700" font-family="sans-serif">◀ REVERSING</text>${P(62,206,{pose:'phone',phone:1,helmet:false})}
  ${H.car(240,232,'#c62828')}<circle cx="292" cy="206" r="4" fill="#c58c5e"/><rect x="295" y="201" width="3" height="6" fill="#111"/>
  ${P(130,148,{s:.8,cov:'#6d4c41'})}${P(372,250,{cov:'#455a64',helmet:false,pose:'walk'})}<path d="M366 182 q6 -8 12 0" stroke="#111" stroke-width="2" fill="none"/>`,
  hz:[{x:62,y:178,r:24,t:'Person behind a reversing truck, on the phone',c:'Banksman, reversing alarm, and keep pedestrians out of reversing areas.',k:['reversing','banksman','pedestrian']},
      {x:292,y:206,r:18,t:'Driver using a mobile phone',c:'No phone use while driving; stop safely first.',k:['mobile phone','driving','driver']},
      {x:130,y:120,r:18,t:'Person riding on the truck load',c:'Passengers only in proper seats with seat belts.',k:['passenger','seat belt','vehicle']},
      {x:372,y:220,r:22,t:'Pedestrian on the road with headphones, no PPE',c:'Use marked walkways, stay alert; hi-vis and hard hat on site.',k:['pedestrian','walkway','hi-vis']}]},
 {id:'highway',title:'Road safety',draw:()=>`<rect width="400" height="260" fill="url(#hzSky)"/><rect y="120" width="400" height="140" fill="url(#hzSand)"/><path d="M150 120 L250 120 L400 260 L0 260 Z" fill="url(#hzAsph)"/><path d="M198 120 L202 120 L203 260 L197 260 Z" fill="#ffd600"/><path d="M204 120 L206 120 L211 260 L205 260 Z" fill="#ffd600"/>
  ${H.truck(222,170,'#ef6c00',true)}<g transform="translate(176 216) scale(1.1)">${H.car(0,0,'#1565c0')}</g><path d="M150 200 l-30 0 M150 208 l-24 0" stroke="#fff" stroke-width="2"/>
  <circle cx="320" cy="96" r="18" fill="#fff" stroke="#d32f2f" stroke-width="5"/><text x="320" y="101" text-anchor="middle" font-size="14" font-weight="800" font-family="sans-serif">80</text><line x1="320" y1="114" x2="320" y2="150" stroke="#777" stroke-width="3"/>
  <path d="M60 214 l50 -6 M60 222 l46 -4" stroke="#fff" stroke-width="2.5"/>${H.car(20,250,'#9e9e9e')}${P(122,250,{pose:'walk',helmet:false,cov:'#7b1fa2'})}
  <rect x="330" y="214" width="60" height="24" rx="4" fill="#fafafa" stroke="#999"/><circle cx="342" cy="238" r="6" fill="#222"/><circle cx="378" cy="238" r="6" fill="#222"/>${P(316,236,{phone:1,pose:'phone',helmet:false,cov:'#37474f'})}`,
  hz:[{x:196,y:200,r:30,t:'Overtaking across double yellow lines into oncoming traffic',c:'Never overtake on solid lines or near bends; keep a safe distance.',k:['overtake','driving','road']},
      {x:64,y:236,r:28,t:'Speeding (motion lines) past the 80 limit',c:'Obey speed limits and the company journey management plan.',k:['speed','limit','journey']},
      {x:122,y:216,r:22,t:'Pedestrian crossing the highway',c:'Cross only at safe crossings; drivers watch for pedestrians.',k:['pedestrian','crossing','road']},
      {x:316,y:206,r:24,t:'Broken-down vehicle, driver standing in the lane on the phone',c:'Pull fully off the road, hazard lights and warning triangle, wait behind the barrier.',k:['breakdown','triangle','hazard lights']}]},
 {id:'heat',title:'Housekeeping & heat',draw:()=>`<rect width="400" height="260" fill="#fff1cc"/><circle cx="360" cy="34" r="16" fill="#ffd43b"/><g stroke="#ffd43b" stroke-width="3">${[0,45,90,135,180,225,270,315].map(a=>{const r=a*Math.PI/180;return `<line x1="${360+Math.cos(r)*21}" y1="${34+Math.sin(r)*21}" x2="${360+Math.cos(r)*28}" y2="${34+Math.sin(r)*28}"/>`;}).join('')}</g><rect y="222" width="400" height="38" fill="url(#hzSand)"/>
  ${H.sign(14,20,'48 °C  12:30 PM','#ff8a65')}${P(80,222,{pose:'reach',vest:1})}<rect x="60" y="138" width="44" height="10" fill="#9e9e9e"/>
  <rect x="180" y="222" width="46" height="18" fill="#111"/><rect x="176" y="220" width="54" height="3" fill="#6d4c41"/>
  <g fill="#bdbdbd" stroke="#757575"><rect x="276" y="200" width="40" height="22"/><rect x="280" y="178" width="40" height="22"/><rect x="286" y="156" width="40" height="22"/><rect x="294" y="134" width="40" height="22"/><rect x="304" y="112" width="40" height="22"/></g>
  <rect x="112" y="236" width="46" height="6" fill="#8d6e3f"/><g stroke="#555" stroke-width="1.5"><line x1="122" y1="236" x2="122" y2="229"/><line x1="134" y1="236" x2="134" y2="229"/><line x1="146" y1="236" x2="146" y2="229"/></g>
  <g stroke="#111" stroke-width="2.5" fill="none"><path d="M340 240 q10 -10 22 0 t22 0 q-12 8 -26 -4 q-8 -6 -18 6"/></g>`,
  hz:[{x:80,y:184,r:24,t:'Heavy work in direct sun at midday heat',c:'Follow the midday work ban (10:00–15:30, 1 Jun–15 Sep); shade, water, rest breaks.',k:['heat','water','rest']},
      {x:203,y:230,r:22,t:'Open floor hole with no cover',c:'Cover with a fixed, marked cover or barricade it.',k:['opening','cover','hole']},
      {x:312,y:160,r:30,t:'Blocks stacked too high and leaning',c:'Stack on firm ground, limit height, keep stacks stable.',k:['stack','storage','material']},
      {x:135,y:234,r:18,t:'Plank with protruding nails',c:'Remove or bend nails; keep the area tidy.',k:['nail','housekeeping']},
      {x:362,y:238,r:20,t:'Tangled cables across the walkway',c:'Route cables overhead or along edges; use cable covers.',k:['cable','walkway','trip']}]}];
function hzSvg(sc){return HZ_DEFS+sc.draw();}
/* link each hazard to the user's own procedures */
const HZ_SENT={};
function hzProcLine(h){try{const docs=(ROLE==='team'?(typeof catDocs==='function'?catDocs():[]):(typeof allLiveDocs==='function'?allLiveDocs():[])).filter(d=>d.text&&d.text.length>200&&(typeof effStatus!=='function'||effStatus(d)!=='Superseded'));if(!docs.length)return null;
  const ks=(h.k||[]).map(k=>k.toLowerCase());let best=null,bs=0;
  for(const d of docs){const key=(d.id||d.cid)+':'+d.text.length;let ss=HZ_SENT[key];if(!ss){ss=HZ_SENT[key]=splitSentences(d.text).filter(s=>s.length>=30&&s.length<=320&&/\b(shall|must|should|ensure|required|not be|prohibited)\b/i.test(s)).map(s=>[s,s.toLowerCase()]);}
    const tl=((d.title||'')+' '+(d.docNo||'')).toLowerCase();const tb=ks.some(k=>tl.includes(k.split(' ')[0]))?1:0;
    for(const [s,l] of ss){let n=0;for(const k of ks)if(l.includes(k))n++;if(!n)continue;const pri=ks.length&&l.includes(ks[0]);const sc=n*2+(pri?2:0)+tb+(/\bshall\b/i.test(s)?.5:0);if(sc>bs&&(n>=2||pri)){bs=sc;best={s,lab:(d.docNo?d.docNo+(d.rev?' Rev '+d.rev:'')+' · ':'')+(d.title||'')};}}}
  return best;}catch(e){console.warn('hzProc',e);return null;}}
function hzPick(){const ALL=typeof allScenes==='function'?allScenes():HZ_SCENES;const seen=(G.st.spotSeen=G.st.spotSeen||[]);let c=ALL.filter(s=>!seen.includes(s.id));if(!c.length){G.st.spotSeen=[];c=ALL;}const s=c[Math.floor(Math.random()*c.length)];G.st.spotSeen.push(s.id);return s;}
function startSpot(o){o=o||{};if(!G.st)return;const sc=o.id?(typeof allScenes==='function'?allScenes():HZ_SCENES).find(s=>s.id===o.id)||hzPick():hzPick();S.gv={type:'spot',sc,found:[],miss:[],maxMiss:o.jl?4:6,over:false,jl:o.jl||null,render:renderSpot};render();}
function hzMarks(v,reveal){return v.sc.hz.map((h,i)=>{const f=v.found.includes(i);if(!f&&!reveal)return '';return `<g class="hzmk"><circle cx="${h.x}" cy="${h.y}" r="${h.r}" fill="${f?'rgba(46,160,67,.18)':'rgba(229,57,53,.15)'}" stroke="${f?'#2ea043':'#e53935'}" stroke-width="3"/><circle cx="${h.x+h.r*.7}" cy="${h.y-h.r*.7}" r="9" fill="${f?'#2ea043':'#e53935'}"/><text x="${h.x+h.r*.7}" y="${h.y-h.r*.7+3.5}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff" font-family="sans-serif">${i+1}</text></g>`;}).join('')+v.miss.map(m=>`<g stroke="#e53935" stroke-width="3"><line x1="${m[0]-7}" y1="${m[1]-7}" x2="${m[0]+7}" y2="${m[1]+7}"/><line x1="${m[0]+7}" y1="${m[1]-7}" x2="${m[0]-7}" y2="${m[1]+7}"/></g>`).join('');}
function renderSpot(){const v=S.gv;stopGameTimers();const n=v.sc.hz.length;
  if(v.over)return spotReview();
  main.innerHTML=gHead('⚠️ Spot the Hazard',`<span class="small"><b>${v.found.length}/${n}</b> found</span>`)+`<div class="panel" style="padding:10px"><div class="small muted" style="margin-bottom:6px"><b>${esc(v.sc.title)}</b> · Tap every hazard you can see (${n}). Wrong taps left: <b>${'❤️'.repeat(Math.max(0,v.maxMiss-v.miss.length))||'0'}</b></div>
  <svg id="hzSvg" viewBox="0 0 400 ${v.sc.vh||260}" style="width:100%;height:auto;display:block;border-radius:10px;touch-action:manipulation;cursor:crosshair">${hzSvg(v.sc)}${hzMarks(v,false)}</svg>
  <div id="hzMsg" class="small" style="min-height:20px;margin-top:6px">${v.msg||''}</div><div class="btnrow"><button class="btn" data-act="hzDone">I'm done – show answers</button></div></div>`;
  const svg=$('#hzSvg');svg.addEventListener('click',e=>{const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const m=svg.getScreenCTM();if(!m)return;const p=pt.matrixTransform(m.inverse());spotTap(p.x,p.y);});}
async function spotTap(x,y){const v=S.gv;if(!v||v.type!=='spot'||v.over)return;let best=-1,bd=1e9;v.sc.hz.forEach((h,i)=>{const d=Math.hypot(h.x-x,h.y-y);if(d<=h.r+8&&d<bd&&!v.found.includes(i)){bd=d;best=i;}});
  if(best>=0){v.found.push(best);v.msg=`✅ <b>${esc(v.sc.hz[best].t)}</b>`;await recordAnswer({src:'GEN',topic:'Hazard spotting'},true);if(v.found.length===v.sc.hz.length)v.over=true;}
  else{if(v.sc.hz.some((h,i)=>v.found.includes(i)&&Math.hypot(h.x-x,h.y-y)<=h.r+8))return;v.miss.push([x,y]);v.msg='❌ Not a hazard there.';if(v.miss.length>=v.maxMiss){v.over=true;}}
  renderSpot();}
async function spotFinish(){const v=S.gv;if(v.done)return;v.done=true;for(let i=0;i<v.sc.hz.length;i++)if(!v.found.includes(i))await recordAnswer({src:'GEN',topic:'Hazard spotting'},false);G.st.games++;await saveG();}
function spotReview(){const v=S.gv;spotFinish();const n=v.sc.hz.length,f=v.found.length;const pct=Math.round(f/n*100)-Math.min(20,v.miss.length*5);
  main.innerHTML=gHead('⚠️ Spot the Hazard',`<b>${f}/${n}</b>`)+`<div class="panel" style="padding:10px"><div style="font-weight:700;margin-bottom:6px">${f===n?'🎉 You found all the hazards!':`You found ${f} of ${n} hazards`}</div>
  <svg viewBox="0 0 400 ${v.sc.vh||260}" style="width:100%;height:auto;display:block;border-radius:10px">${hzSvg(v.sc)}${hzMarks(v,true)}</svg>
  <ol class="hzlist">${v.sc.hz.map((h,i)=>{const pr=hzProcLine(h);return `<li class="${v.found.includes(i)?'ok':'no'}"><b>${v.found.includes(i)?'✅':'⚠️'} ${esc(h.t)}</b>${pr?`<div class="small hzproc">📘 <b>Your procedure</b> (${esc(pr.lab)}): “${esc(pr.s)}”</div>`:''}<div class="small">🛡️ ${pr?'Also':'Control'}: ${esc(h.c)}</div></li>`;}).join('')}</ol>
  <div class="small muted">Always follow your company procedure and the permit for the job.</div>
  <div class="btnrow">${v.jl?`<button class="btn primary" data-act="hzJEnd" data-p="${Math.max(0,pct)}">Continue ›</button>`:`<button class="btn primary" data-act="hzStart">Next picture ›</button><button class="btn" data-act="gBack">‹ Games</button>`}</div></div>`;}
async function hazardAct(act,a){if(act==='hzStart'){if(!G.st)await loadG();startSpot();return true;}if(act==='hzDone'){if(S.gv&&S.gv.type==='spot'){S.gv.over=true;renderSpot();}return true;}
  if(act==='hzJEnd'){const v=S.gv;if(v&&v.jl){await journeyEnd(v,+a.dataset.p||0);}return true;}return false;}

/* ===== v3.4: busy scenes (12–15 hazards each, taller picture) ===== */
const HB={
 out:()=>`<rect width="400" height="300" fill="url(#hzSky)"/><g fill="#cfd8e3">${[[10,70,40,50],[55,85,30,35],[95,60,55,60],[160,80,40,40],[210,66,30,54]].map(a=>`<rect x="${a[0]}" y="${a[1]}" width="${a[2]}" height="${a[3]}"/>`).join('')}</g><g fill="#fff" opacity=".7">${[...Array(10)].map((_,i)=>`<rect x="${100+i%5*10}" y="${66+Math.floor(i/5)*14}" width="6" height="8"/>`).join('')}</g><rect y="120" width="400" height="180" fill="url(#hzSand)"/><line x1="0" y1="120" x2="400" y2="120" stroke="#000" stroke-opacity=".12"/>`,
 scaf:(x1,x2,levels,gy,railTo)=>{let s=`<g stroke="#5c9bd6" stroke-width="4">`;const st=[x1,(x1+x2)/2,x2];st.forEach(x=>s+=`<line x1="${x}" y1="${gy}" x2="${x}" y2="${levels[0]-26}"/>`);levels.forEach(y=>s+=`<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}"/>`);s+=`<line x1="${x1}" y1="${gy}" x2="${(x1+x2)/2}" y2="${levels[levels.length-1]}" stroke-width="3"/><line x1="${(x1+x2)/2}" y1="${levels[levels.length-1]}" x2="${x2}" y2="${levels[0]}" stroke-width="3"/></g>`;
   levels.forEach(y=>s+=`<rect x="${x1-4}" y="${y-5}" width="${x2-x1+8}" height="6" fill="#d4a017"/>`);s+=`<g stroke="#e8590c" stroke-width="3"><line x1="${x1}" y1="${levels[0]-14}" x2="${railTo}" y2="${levels[0]-14}"/><line x1="${x1}" y1="${levels[0]-24}" x2="${railTo}" y2="${levels[0]-24}"/></g>`;return s;}};
HZ_SCENES.push(
 {id:'bigsite',vh:300,title:'Busy construction site',draw:()=>`${HB.out()}<rect x="236" y="20" width="164" height="230" fill="#e9e4da"/>${[...Array(9)].map((_,r)=>[...Array(5)].map((_,c)=>`<rect x="${240+c*32+(r%2)*16}" y="${24+r*25}" width="30" height="22" fill="none" stroke="#c9c1b2"/>`).join('')).join('')}
  ${HB.scaf(244,392,[72,152],246,318)}<g fill="#b0bec5" stroke="#78909c" stroke-width=".7">${[[330,138],[344,138],[358,138],[337,126],[351,126],[344,114],[337,102]].map(a=>`<rect x="${a[0]}" y="${a[1]}" width="14" height="12"/>`).join('')}</g>
  ${P(380,70,{pose:'kneel',vest:1,s:.95})}<g fill="#b5543c"><rect x="384" y="246" width="14" height="6"/><rect x="386" y="240" width="10" height="6"/></g>${[244,318].map(x=>`<rect x="${x-7}" y="244" width="14" height="4" fill="#78909c"/>`).join('')}
  ${H.ladder(214,248,230,160)}
  <g transform="translate(18 0)"><rect x="10" y="150" width="78" height="20" rx="9" fill="#333"/><rect x="22" y="124" width="44" height="28" rx="3" fill="#f2b705"/><rect x="38" y="129" width="18" height="12" fill="#bfe3ff"/><path d="M64 132 L104 108 L126 140" stroke="#f2b705" stroke-width="7" fill="none"/><path d="M120 136 l14 6 l-6 12 l-14 -4 z" fill="#555"/></g><path d="M120 162 q30 -10 60 4 l-6 14 l-48 0z" fill="#8b6b45"/>${P(152,170,{pose:'point',vest:1,s:.8})}
  <rect x="160" y="140" width="70" height="26" rx="3" fill="#ef6c00"/><rect x="160" y="140" width="70" height="26" rx="3" fill="url(#hzShV)"/><circle cx="174" cy="170" r="6" fill="#222"/><circle cx="216" cy="170" r="6" fill="#222"/>
  <rect x="0" y="252" width="150" height="20" fill="#6e5234"/><rect x="0" y="252" width="150" height="4" fill="#5a4229"/>${H.hpipe(4,262,140,7,'#1e88e5')}
  ${P(40,246,{pose:'work',vest:1,gloves:true})}<line x1="58" y1="210" x2="62" y2="244" stroke="#c62828" stroke-width="5"/><rect x="54" y="204" width="14" height="8" rx="2" fill="#c62828"/>${H.smoke(62,246,3,'#bcaaa4')}
  ${P(118,232,{pose:'carry',vest:1})}${[0,1,2,3].map(i=>`<rect x="${128}" y="${180-i*10}" width="20" height="10" fill="#b0bec5" stroke="#78909c"/>`).join('')}
  ${P(166,250,{helmet:false,vest:0,cov:'#ad1457',pose:'walk'})}${P(184,254,{helmet:false,vest:0,cov:'#5e35b1',s:.65})}
  <rect x="276" y="222" width="34" height="22" rx="3" fill="#e65100"/><rect x="282" y="228" width="14" height="10" fill="#333"/><path d="M278 238 C262 250 290 262 268 274 S 250 290 262 300" stroke="#111" stroke-width="2.5" fill="none"/>
  <g>${[0,1,2,3,4].map(i=>`<rect x="${166+i*3}" y="${292-i*7}" width="92" height="6" fill="#e0b062" stroke="#a37a3c" transform="rotate(${i*2.2-3} 210 280)"/>`).join('')}</g>
  ${P(352,298,{pose:'kneel',cov:'#455a64'})}<circle cx="372" cy="268" r="7" fill="#9e9e9e" stroke="#555"/>${H.sparks(376,272,0.4)}`,
  hz:[{x:378,y:38,r:16,t:'Worker at the scaffold edge with no harness',c:'Work inside full guardrails or wear a harness tied off 100%.',k:['harness','height','edge']},
      {x:340,y:54,r:14,t:'Guardrail missing on part of the top lift',c:'Complete guardrails and toe boards before use; scaffold green-tagged.',k:['guardrail','scaffold','handrail']},
      {x:346,y:122,r:18,t:'Blocks overloaded and stacked high on the platform',c:'Do not overload scaffold platforms; keep loads within the rated duty.',k:['scaffold','load','material']},
      {x:391,y:244,r:12,t:'Scaffold standard on loose bricks, no base plate',c:'Base plates and sole boards on firm ground under every standard.',k:['base plate','sole board','scaffold']},
      {x:222,y:204,r:16,t:'Ladder not tied and not 1 m above the landing',c:'Tie ladders at the top and extend 1 m above the landing.',k:['ladder','tied','secured']},
      {x:152,y:142,r:14,t:'Worker standing in the excavator swing zone',c:'Keep people out of the plant swing radius; use a banksman.',k:['excavator','swing','exclusion']},
      {x:195,y:150,r:14,t:'Dumper being loaded with no banksman, near people',c:'Banksman for loading/reversing; segregate people from plant.',k:['dumper','banksman','reversing']},
      {x:70,y:258,r:18,t:'Open trench with no barrier',c:'Barricade all excavations and provide safe crossings.',k:['excavation','barricade','trench']},
      {x:40,y:204,r:16,t:'Breaker used with no ear or eye protection',c:'Hearing and eye protection; limit exposure time (vibration).',k:['noise','hearing','vibration']},
      {x:132,y:172,r:16,t:'Carrying a stack of blocks that blocks the view',c:'Use a wheelbarrow/trolley; carry loads you can see over.',k:['manual handling','carry','lifting']},
      {x:174,y:214,r:18,t:'Visitors on site without PPE or escort',c:'Visitors must be inducted, escorted and wear full PPE.',k:['visitor','induction','ppe']},
      {x:270,y:272,r:14,t:'Generator cable trailing across the walkway',c:'Route cables overhead or protect them; keep walkways clear.',k:['cable','walkway','trip']},
      {x:212,y:280,r:18,t:'Timber stacked untidily and unstable',c:'Stack materials neatly on bearers, limited height.',k:['stack','storage','housekeeping']},
      {x:366,y:262,r:16,t:'Cut-off saw used with no face shield',c:'Face shield, guard fitted, cut away from others.',k:['saw','guard','face shield']}]},
 {id:'plant',vh:300,title:'Plant shutdown area',draw:()=>`<rect width="400" height="300" fill="url(#hzSky)"/>${HZ_SKY()}<rect y="230" width="400" height="70" fill="url(#hzConc)"/>
  ${H.vcyl(58,70,64,160,'#b0bec5',10)}<ellipse cx="90" cy="200" rx="12" ry="14" fill="#263238" stroke="#78909c" stroke-width="3"/>${P(90,226,{half:true,pose:'reach',vest:1,s:.8})}
  <g stroke="#5c9bd6" stroke-width="3"><line x1="50" y1="230" x2="50" y2="56"/><line x1="130" y1="230" x2="130" y2="56"/><line x1="50" y1="66" x2="130" y2="66"/></g><rect x="46" y="62" width="88" height="5" fill="#d4a017"/>${P(112,62,{pose:'work',vest:1,s:.8})}
  ${H.rack(150,150,240,80)}${H.hpipe(146,158,248,9)}${H.flange(200,152,20)}${H.vapour(205,146)}${P(224,230,{pose:'work',tool:'torch',face:'goggles'})}
  <line x1="390" y1="20" x2="390" y2="230" stroke="#e0a800" stroke-width="7"/><line x1="390" y1="24" x2="300" y2="24" stroke="#e0a800" stroke-width="6"/><line x1="304" y1="24" x2="304" y2="104" stroke="#222" stroke-width="1.5"/><rect x="276" y="104" width="56" height="22" rx="6" fill="#78909c"/><rect x="276" y="104" width="56" height="22" rx="6" fill="url(#hzShV)"/>${P(304,230,{vest:1})}
  <rect x="330" y="80" width="56" height="5" fill="#90a4ae"/><line x1="330" y1="66" x2="386" y2="66" stroke="#f9a825" stroke-width="3"/>${P(352,66,{s:.75,vest:1})}
  ${P(170,262,{pose:'phone',phone:1,vest:1})}${H.gcyl(250,290,'#2e7d32',-84)}${H.gcyl(262,282,'#6d1b1b',-78)}${P(356,278,{cig:true,vest:1})}
  ${P(296,292,{pose:'kneel',tool:'grinder',cov:'#455a64'})}${H.sparks(318,262,0.2)}${H.drum(14,240,'#558b2f','',22,32)}${H.puddle(26,276,20,'#9ccc65')}${H.puddle(126,292,24)}<path d="M100 290 L150 292" stroke="#111" stroke-width="3"/>`,
  hz:[{x:90,y:200,r:16,t:'Vessel entry with nobody at the manhole',c:'Confined space permit, gas test, attendant at the entry at all times.',k:['confined space','attendant','entry']},
      {x:170,y:224,r:16,t:'Standby man away from the entry, on the phone',c:'The attendant stays at the entry and keeps contact.',k:['standby','attendant','watch']},
      {x:112,y:36,r:14,t:'Working on top of the vessel with no harness or rails',c:'Guardrails or harness tied off; scaffold inspected.',k:['harness','height','guardrail']},
      {x:205,y:150,r:18,t:'Gas leak at a flange next to hot work',c:'Stop hot work, isolate the leak, gas test before restarting.',k:['leak','hot work','gas test']},
      {x:224,y:190,r:14,t:'Cutting torch used beside a live gas line',c:'Hot work permit with gas test; clear the area.',k:['hot work','permit','gas']},
      {x:304,y:196,r:18,t:'Worker under the suspended bundle',c:'Exclusion zone under loads; tag lines.',k:['suspended load','lifting','tag line']},
      {x:358,y:52,r:14,t:'Person leaning over the platform handrail',c:'Stay inside handrails; harness where there is a fall risk.',k:['handrail','height','platform']},
      {x:256,y:284,r:16,t:'Gas cylinders lying loose',c:'Cylinders upright and chained.',k:['cylinder','upright','secured']},
      {x:358,y:248,r:14,t:'Smoking in the process area',c:'No smoking except designated areas.',k:['smoking','ignition']},
      {x:316,y:266,r:14,t:'Grinding with no face shield',c:'Face shield over glasses; guard fitted; screens.',k:['grinding','face shield','guard']},
      {x:22,y:262,r:16,t:'Leaking chemical drum, no drip tray',c:'Bunded storage and spill kit; report spills.',k:['spill','bund','chemical']},
      {x:126,y:290,r:14,t:'Cable lying in water',c:'Keep cables out of water; RCD protection.',k:['cable','water','electrical']}]},
 {id:'warehouse',vh:300,title:'Warehouse & loading bay',draw:()=>`<rect width="400" height="300" fill="url(#hzWall)"/><rect y="226" width="400" height="74" fill="url(#hzFloor)"/>
  <g stroke="#1565c0" stroke-width="4">${[14,74,134].map(x=>`<line x1="${x}" y1="226" x2="${x}" y2="40"/>`).join('')}</g><g fill="#ff8f00">${[80,140,200].map(y=>`<rect x="10" y="${y}" width="128" height="5"/>`).join('')}</g>
  ${[[18,190],[78,190],[18,130],[78,130],[18,70],[78,70]].map(a=>H.crate(a[0],a[1]-30,52,30)).join('')}<g transform="rotate(-7 70 30)">${H.crate(40,10,60,30)}</g>${P(128,170,{pose:'reach',vest:1,s:.85})}
  <g transform="translate(170 226)"><rect x="0" y="-38" width="56" height="30" rx="4" fill="#ffb300"/><rect x="0" y="-38" width="56" height="30" rx="4" fill="url(#hzShV)"/><rect x="8" y="-64" width="30" height="28" fill="none" stroke="#555" stroke-width="3"/><rect x="58" y="-110" width="5" height="104" fill="#555"/><rect x="62" y="-74" width="34" height="4" fill="#555"/><rect x="62" y="-80" width="30" height="6" fill="#c49a6c"/><circle cx="12" cy="-6" r="8" fill="#222"/><circle cx="46" cy="-6" r="8" fill="#222"/></g>
  ${P(190,196,{pose:'phone',phone:1,vest:1,s:.8})}${P(166,206,{s:.8,cov:'#6d4c41'})}${P(256,226,{vest:1})}
  <rect x="300" y="120" width="96" height="106" fill="#78909c"/><rect x="304" y="126" width="88" height="74" fill="#cfd8dc"/>${H.truck(304,226,'#c62828')}<rect x="290" y="226" width="110" height="6" fill="#ffd600"/>
  <rect x="226" y="70" width="44" height="12" fill="#2e7d32"/><text x="234" y="79" font-size="8" fill="#fff" font-weight="700" font-family="sans-serif">EXIT</text>${H.crate(228,96,40,40)}${H.crate(232,60+76,36,30)}
  ${P(40,292,{pose:'bend',vest:1})}${H.crate(56,272,24,20)}<path d="M100 288 l30 0 l0 -14 l6 0" stroke="#333" stroke-width="3" fill="none"/><rect x="100" y="286" width="34" height="5" fill="#455a64"/>
  ${H.puddle(200,288,26,'#3e2723')}`,
  hz:[{x:70,y:28,r:18,t:'Top pallet overhanging and leaning off the rack',c:'Load racks within the rated capacity; pallets fully on the beams.',k:['racking','pallet','storage']},
      {x:128,y:130,r:16,t:'Person climbing the racking',c:'Never climb racks; use a proper ladder or order picker.',k:['racking','climb','ladder']},
      {x:160,y:182,r:12,t:'Passenger riding on the forklift',c:'No passengers on forklifts.',k:['forklift','passenger']},
      {x:195,y:164,r:12,t:'Forklift driver on the phone',c:'No phone use while operating plant.',k:['forklift','phone','operator']},
      {x:256,y:192,r:16,t:'Worker standing under raised forks',c:'Never stand or walk under raised forks or loads.',k:['forklift','fork','load']},
      {x:330,y:220,r:16,t:'Truck at the dock with no wheel chocks',c:'Chock wheels / use dock locks before loading.',k:['chock','loading bay','truck']},
      {x:248,y:120,r:20,t:'Fire exit blocked by boxes',c:'Keep exits and escape routes clear.',k:['exit','escape','blocked']},
      {x:56,y:270,r:18,t:'Lifting a box with a bent back',c:'Bend the knees, back straight, load close; use aids.',k:['lifting','back','manual handling']},
      {x:118,y:286,r:14,t:'Pallet truck left in the walkway',c:'Park equipment in marked areas; keep walkways clear.',k:['walkway','pallet','housekeeping']},
      {x:200,y:288,r:16,t:'Oil spill on the floor',c:'Clean spills immediately; use spill kit and signs.',k:['spill','slip','housekeeping']}]}
);

/* ===== v3.4: EPIC / oil & gas / refinery busy scenes ===== */
const HX={
 bgPlant:()=>`<rect width="400" height="300" fill="url(#hzSky)"/><g fill="#a9b8c6">${[[8,30,16,110],[30,60,12,80],[330,40,14,100],[350,70,30,70]].map(a=>`<rect x="${a[0]}" y="${a[1]}" width="${a[2]}" height="${a[3]}"/>`).join('')}</g><rect x="382" y="14" width="6" height="126" fill="#90a4ae"/>${H.flame(385,14,.9)}<rect y="140" width="400" height="160" fill="url(#hzConc)"/><line x1="0" y1="140" x2="400" y2="140" stroke="#000" stroke-opacity=".12"/>`,
 rad:(x,y)=>`<circle cx="${x}" cy="${y}" r="9" fill="#ffd600" stroke="#222"/><circle cx="${x}" cy="${y}" r="1.8" fill="#222"/>${[0,120,240].map(a=>`<path d="M${x} ${y} L${x+8*Math.cos((a-30)*Math.PI/180)} ${y+8*Math.sin((a-30)*Math.PI/180)} A8 8 0 0 1 ${x+8*Math.cos((a+30)*Math.PI/180)} ${y+8*Math.sin((a+30)*Math.PI/180)} Z" fill="#222"/>`).join('')}`,
 drain:(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="10" ry="4" fill="#212121"/><ellipse cx="${x}" cy="${y}" rx="10" ry="4" fill="none" stroke="#757575" stroke-width="2"/>`,
 pump:(x,y)=>`<rect x="${x}" y="${y}" width="70" height="8" fill="#455a64"/>${H.vcyl(x+4,y-22,22,22,'#1565c0',4)}<rect x="${x+26}" y="${y-16}" width="10" height="10" fill="#9e9e9e"/>${H.vcyl(x+36,y-24,30,24,'#2e7d32',4)}`,
 basket:(x,y)=>`<rect x="${x}" y="${y}" width="34" height="16" fill="none" stroke="#ff8f00" stroke-width="3"/><line x1="${x+17}" y1="${y+16}" x2="${x+40}" y2="${y+90}" stroke="#ffb300" stroke-width="6"/><rect x="${x+20}" y="${y+88}" width="50" height="16" rx="4" fill="#ffb300"/><circle cx="${x+30}" cy="${y+106}" r="6" fill="#222"/><circle cx="${x+62}" cy="${y+106}" r="6" fill="#222"/>`};
HZ_SCENES.push(
 {id:'refunit',vh:300,title:'Refinery unit – live plant work',draw:()=>`${HX.bgPlant()}${H.vcyl(30,40,44,160,'#cfd8dc',12)}${[70,110,150].map(y=>`<rect x="26" y="${y}" width="52" height="4" fill="#90a4ae"/>`).join('')}
  ${H.rack(110,96,270,104)}${H.hpipe(106,104,278,9)}${H.hpipe(106,124,278,9,'#a1887f')}${H.hpipe(106,144,278,7,'#90a4ae')}
  <g stroke="#5c9bd6" stroke-width="3"><line x1="300" y1="96" x2="300" y2="56"/><line x1="370" y1="96" x2="370" y2="56"/></g><rect x="296" y="72" width="78" height="5" fill="#d4a017"/><line x1="300" y1="60" x2="334" y2="60" stroke="#e8590c" stroke-width="3"/>${P(352,72,{pose:'work',vest:1,s:.8})}${P(206,96,{pose:'walk',vest:1,s:.8})}
  ${HX.pump(70,262)}${H.vapour(96,232)}${P(160,262,{pose:'kneel',tool:'torch',face:'shield'})}${H.sparks(178,236,1.4)}${HX.drain(192,268)}
  ${H.hpipe(220,196,90,10,'#8d99a6')}${H.flange(258,190,22)}${H.sign(226,170,'LIVE LINE','#ff7043','#fff')}${P(252,262,{pose:'work',tool:'wrench',vest:1})}
  ${P(318,262,{pose:'phone',phone:1,vest:1})}${P(372,270,{cig:true,vest:1})}${H.car(12,300,'#eeeeee')}${H.smoke(8,290,3,'#757575')}
  ${H.gcyl(126,214,'#2e7d32',-5)}${H.gcyl(138,210,'#6d1b1b',12)}<path d="M120 286 C170 296 230 280 300 292" stroke="#111" stroke-width="3" fill="none"/>
  <rect x="330" y="176" width="10" height="16" fill="#9e9e9e"/><path d="M340 182 l14 4 l-14 4z" fill="#ffeb3b" opacity=".8"/>${P(358,220,{pose:'work',gloves:false,face:false,s:.85})}`,
  hz:[{x:162,y:226,r:16,t:'Hot work with sparks falling into an open drain',c:'Cover drains and sewers within the hot work area; fire watch and extinguisher.',k:['drain','hot work','sewer']},
      {x:192,y:266,r:12,t:'Open drain not covered',c:'Seal/cover drains before hot work.',k:['drain','cover','sewer']},
      {x:96,y:236,r:16,t:'Pump seal leaking vapour',c:'Stop the pump, isolate, gas test and report the leak.',k:['leak','pump','gas']},
      {x:258,y:212,r:14,t:'Breaking a flange on a live line',c:'Isolate, depressurise, drain and lock out before breaking containment; permit.',k:['isolation','lockout','break']},
      {x:206,y:66,r:14,t:'Walking on the pipe rack',c:'Use proper access/walkways; no walking on pipes.',k:['pipe rack','access','walk']},
      {x:340,y:58,r:14,t:'Scaffold on the rack with missing guardrail',c:'Complete guardrails and toe boards; scaffold tagged.',k:['scaffold','guardrail']},
      {x:318,y:226,r:16,t:'Mobile phone used in the process area',c:'Non-intrinsically safe phones only in permitted areas.',k:['mobile phone','hazardous area','ignition']},
      {x:374,y:236,r:14,t:'Smoking in the unit',c:'No smoking except designated areas.',k:['smoking','ignition']},
      {x:46,y:284,r:16,t:'Vehicle running inside the unit',c:'Vehicle entry permit, spark arrestor, engine off in the unit.',k:['vehicle','permit','spark']},
      {x:132,y:192,r:14,t:'Gas cylinders standing loose',c:'Cylinders upright and chained.',k:['cylinder','secured','upright']},
      {x:236,y:286,r:14,t:'Hose across the walkway',c:'Route hoses off walkways or use crossovers.',k:['hose','walkway','trip']},
      {x:352,y:188,r:14,t:'Opening a sample point with no gloves or face shield',c:'Chemical gloves, face shield; stand to the side of the outlet.',k:['sample','face shield','chemical']}]},
 {id:'pipeline',vh:300,title:'EPIC pipeline & tie-in works',draw:()=>`${H.out(130,{sky:1})}<rect y="130" width="400" height="170" fill="url(#hzSand)"/><line x1="200" y1="10" x2="400" y2="60" stroke="#222" stroke-width="1.4"/><line x1="200" y1="14" x2="400" y2="64" stroke="#222" stroke-width="1.4"/><line x1="380" y1="20" x2="380" y2="140" stroke="#7a5c3a" stroke-width="4"/>
  <rect x="0" y="200" width="400" height="34" fill="#8b6b45"/><rect x="0" y="200" width="400" height="5" fill="#6e5234"/><path d="M0 200 Q40 176 90 200 Z" fill="#a3825a"/>${H.hpipe(0,222,400,10,'#455a64')}
  <g transform="translate(250 196)"><rect x="0" y="-26" width="60" height="22" rx="6" fill="#f2b705"/><rect x="0" y="-26" width="60" height="22" rx="6" fill="url(#hzShV)"/><rect x="-4" y="-6" width="68" height="8" rx="4" fill="#333"/><line x1="8" y1="-24" x2="-20" y2="-110" stroke="#f2b705" stroke-width="5"/><line x1="-20" y1="-110" x2="-20" y2="-70" stroke="#222" stroke-width="1.5"/></g>${H.hpipe(180,118,90,10,'#546e7a')}${P(232,196,{vest:1,s:.9})}
  ${P(120,232,{pose:'reach',vest:1,s:.9})}${P(160,198,{vest:1,s:.9})}
  ${H.hpipe(20,156,110,12,'#607d8b')}${H.hpipe(20,140,110,12,'#607d8b')}${H.hpipe(26,124,110,12,'#607d8b')}<rect x="20" y="168" width="8" height="10" fill="#8d6e63"/>
  ${HX.rad(322,160)}${H.sign(300,138,'RADIOGRAPHY','#ffd600')}${P(340,196,{pose:'walk',vest:1,s:.9})}
  ${H.truck(110,300,'#1976d2',true)}<text x="30" y="250" font-size="9" fill="#d32f2f" font-weight="700" font-family="sans-serif">REVERSING ▶</text>${P(226,298,{pose:'phone',phone:1,vest:1})}
  ${HX.basket(300,40)}${P(317,56,{s:.7,vest:1})}<rect x="340" y="246" width="56" height="34" fill="#eceff1" stroke="#90a4ae"/><text x="344" y="266" font-size="8" fill="#333" font-family="sans-serif">48°C 1 PM</text>${P(380,298,{pose:'work',vest:1})}`,
  hz:[{x:232,y:150,r:16,t:'Worker standing under the pipe on the sideboom',c:'No one under suspended pipe; tag lines; exclusion zone.',k:['suspended load','sideboom','lifting']},
      {x:120,y:200,r:16,t:'Worker climbing out of the trench, no ladder',c:'Ladders at intervals for safe access/egress.',k:['ladder','trench','access']},
      {x:60,y:210,r:14,t:'Spoil pile at the trench edge',c:'Keep spoil at least 1 m back from the edge.',k:['spoil','edge','excavation']},
      {x:162,y:160,r:14,t:'Worker next to the trench edge with no barrier',c:'Hard barricades along open trenches.',k:['barricade','trench','edge']},
      {x:24,y:166,r:12,t:'Pipe stack chocked with a stone only',c:'Proper chocks/wedges and stacking limits for stored pipe.',k:['pipe','stack','chock']},
      {x:330,y:164,r:18,t:'Person walking into the radiography area',c:'Barricade and sign radiography zones; radiation monitor; nobody enters during exposure.',k:['radiography','radiation','barricade']},
      {x:60,y:268,r:20,t:'Truck reversing with nobody guiding',c:'Banksman and reversing alarm; pedestrians kept clear.',k:['reversing','banksman','vehicle']},
      {x:226,y:262,r:16,t:'Worker on the phone in the vehicle route',c:'Stay in pedestrian routes and stay alert near plant.',k:['pedestrian','vehicle','route']},
      {x:320,y:44,r:20,t:'Man-lift next to power lines, occupant not clipped on',c:'Keep minimum clearance from power lines (or isolate); harness clipped to the basket anchor.',k:['power line','man basket','harness']},
      {x:380,y:262,r:18,t:'Heavy work in direct midday heat',c:'Midday work ban 10:00–15:30 (1 Jun–15 Sep); shade, water, rest.',k:['heat','water','rest']}]},
 {id:'turnaround',vh:300,title:'Turnaround – column & exchanger',draw:()=>`${HX.bgPlant()}${H.vcyl(40,20,60,200,'#b0bec5',14)}<ellipse cx="70" cy="150" rx="12" ry="14" fill="#263238" stroke="#78909c" stroke-width="3"/>${H.sign(84,136,'N2 PURGE','#1565c0','#fff')}${P(70,176,{half:true,pose:'reach',vest:1,s:.8})}
  <g stroke="#5c9bd6" stroke-width="3"><line x1="30" y1="230" x2="30" y2="56"/><line x1="110" y1="230" x2="110" y2="56"/></g><rect x="26" y="66" width="88" height="5" fill="#d4a017"/>${[0,1,2].map(i=>`<rect x="${92+i*6}" y="58" width="5" height="8" fill="#757575"/>`).join('')}${P(52,66,{pose:'work',vest:1,s:.8})}
  <line x1="380" y1="20" x2="380" y2="230" stroke="#e0a800" stroke-width="7"/><line x1="380" y1="26" x2="240" y2="26" stroke="#e0a800" stroke-width="6"/><line x1="246" y1="26" x2="246" y2="96" stroke="#222" stroke-width="1.5"/>${H.hpipe(196,96,100,24,'#8d6e63')}${P(240,230,{vest:1})}
  ${H.hpipe(150,190,110,26,'#90a4ae')}<rect x="146" y="186" width="8" height="34" fill="#607d8b"/>${P(304,230,{pose:'work',tool:'nozzle',face:false,cov:'#1e88e5',flip:1})}${P(198,252,{s:.85,vest:1})}
  ${H.drum(320,250,'#6d4c41','CAT',24,30)}${P(352,284,{pose:'work',vest:1})}<g fill="#bdbdbd" opacity=".7"><circle cx="336" cy="244" r="10"/><circle cx="350" cy="236" r="8"/></g>
  ${H.ladder(126,230,118,160)}${P(140,288,{pose:'carry',carry:1,vest:1})}${H.cone(170,290,80)}`,
  hz:[{x:70,y:150,r:16,t:'Entry into a nitrogen-purged column',c:'Never enter an N2-purged space without SCBA/air supply, gas test and rescue plan.',k:['nitrogen','confined space','oxygen']},
      {x:104,y:154,r:12,t:'No attendant at the manway',c:'Standby man at the entry at all times.',k:['standby','attendant','entry']},
      {x:96,y:60,r:12,t:'Tools at the scaffold edge (dropped objects)',c:'Tool lanyards, toe boards; keep tools away from edges.',k:['dropped','tool','toe board']},
      {x:52,y:38,r:14,t:'Working on the scaffold with no harness/rails',c:'Guardrails or harness tied off 100%.',k:['harness','scaffold','guardrail']},
      {x:240,y:180,r:16,t:'Worker under the exchanger bundle being lifted',c:'Exclusion zone under the lift; tag lines; lift plan.',k:['suspended load','lift plan','tag line']},
      {x:300,y:186,r:16,t:'High-pressure water jetting with no lance guard or PPE',c:'Jetting permit, barriers, full jetting PPE, deadman control.',k:['jetting','high pressure','water']},
      {x:198,y:222,r:16,t:'Person standing in the jetting zone',c:'Barricade the jetting area; nobody in the line of fire.',k:['barricade','line of fire','jetting']},
      {x:340,y:246,r:16,t:'Catalyst handling with no respirator (dust)',c:'Respirator and dust controls for catalyst handling.',k:['catalyst','dust','respirator']},
      {x:122,y:194,r:14,t:'Ladder not tied at the top',c:'Tie ladders and extend 1 m above the landing.',k:['ladder','tied']},
      {x:146,y:252,r:16,t:'Carrying a box that blocks the view near cones',c:'Use a trolley; carry loads you can see over.',k:['manual handling','carry']},
      {x:172,y:290,r:12,t:'Barrier cone knocked over',c:'Keep barricades in place around work areas.',k:['barricade','cone']}]}
);
