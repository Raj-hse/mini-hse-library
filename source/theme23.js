/* ===== v2.3: themes, day/night mode, background pictures ===== */
const THEMES={
 navy:['Classic Navy','#0B3A5B','#0E7C86'],ocean:['Ocean Teal','#0b5563','#1597a5'],orange:['Safety Orange','#b4440f','#e07a1f'],
 forest:['Forest Green','#1d5a33','#2e8b57'],purple:['Royal Purple','#43307a','#7a52c7'],sand:['Desert Gold','#6b4a12','#b8862b'],
 charcoal:['Charcoal','#263238','#546e7a'],red:['Fire Red','#8e1b1b','#d84343']};
const svgUrl=s=>'url("data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)+'")';
const BGS={
 none:['None',''],
 refinery:['Refinery sunset',svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 800" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2a4a"/><stop offset=".45" stop-color="#e46f3c"/><stop offset=".7" stop-color="#f6c66b"/><stop offset="1" stop-color="#f9e2a6"/></linearGradient></defs><rect width="400" height="800" fill="url(#s)"/><circle cx="290" cy="470" r="46" fill="#ffe8a8" opacity=".9"/><g fill="#1c2233"><rect x="0" y="640" width="400" height="160"/><rect x="30" y="520" width="18" height="130"/><rect x="60" y="560" width="40" height="90"/><rect x="110" y="470" width="14" height="180"/><path d="M150 650v-70h40v-30h30v100z"/><rect x="235" y="540" width="26" height="110"/><circle cx="248" cy="540" r="16"/><rect x="280" y="590" width="70" height="60"/><rect x="360" y="500" width="12" height="150"/><path d="M366 500q8-20 0-40" stroke="#1c2233" stroke-width="3" fill="none" opacity=".6"/></g></svg>`)],
 waves:['Ocean waves',svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice"><rect width="400" height="800" fill="#d9f0f4"/><g fill="none" stroke-width="40" opacity=".55"><path d="M-20 520 Q80 470 180 520 T380 520 T580 520" stroke="#8fd3df"/><path d="M-20 600 Q80 550 180 600 T380 600 T580 600" stroke="#5bbccc"/><path d="M-20 680 Q80 630 180 680 T380 680 T580 680" stroke="#2e9fb3"/><path d="M-20 760 Q80 710 180 760 T380 760 T580 760" stroke="#1b7f94"/></g></svg>`)],
 hex:['Hexagons',svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="56" height="97" viewBox="0 0 56 97"><path d="M28 66 0 50V17L28 1l28 16v33L28 66zm0 31L0 81V50" fill="none" stroke="#9fb3c8" stroke-opacity=".35" stroke-width="1.5"/></svg>`)],
 helmets:['Safety pattern',svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><g opacity=".14" fill="#e08a00"><path d="M14 44a18 18 0 0 1 36 0v4H14z"/><rect x="10" y="47" width="44" height="5" rx="2"/></g><g opacity=".12" fill="#2e7d32"><path d="M80 80l12-20 12 20z"/><rect x="90" y="66" width="4" height="8" fill="#fff"/></g><g opacity=".12" fill="#1565c0"><circle cx="90" cy="24" r="10"/></g><g opacity=".12" fill="#c62828"><rect x="20" y="86" width="22" height="22" rx="4"/></g></svg>`)],
 stripes:['Hazard stripes',svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><path d="M0 40 40 0H20L0 20zM40 40V20L20 40z" fill="#f5b301" fill-opacity=".12"/></svg>`)],
 photo:['My photo','']};
const TILED={hex:1,helmets:1,stripes:1};
let BG_PHOTO=null;
const prefDark=()=>window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches;
const isDark=()=>{const m=(S.dev&&S.dev.mode)||'day';return m==='night'||(m==='auto'&&prefDark());};
async function applyTheme(){const d=S.dev||{};const th=THEMES[d.theme]||THEMES.navy;const r=document.documentElement;
  r.style.setProperty('--navy',th[1]);r.style.setProperty('--teal',th[2]);r.classList.toggle('dark',isDark());
  const meta=document.querySelector('meta[name=theme-color]');if(meta)meta.content=th[1];
  let bg='';const k=d.bg||'none';if(k==='photo'){if(!BG_PHOTO){const x=await dbGet('kv','bgphoto');BG_PHOTO=x&&x.value||null;}if(BG_PHOTO)bg=`url("${BG_PHOTO}")`;}else if(BGS[k])bg=BGS[k][1];
  r.style.setProperty('--bgimg',bg||'none');document.body.classList.toggle('hasbg',!!bg);document.body.classList.toggle('bgtile',!!TILED[k]);}
if(window.matchMedia)try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if((S.dev||{}).mode==='auto')applyTheme();});}catch(e){}
function themeHtml(){const d=S.dev||{};const m=d.mode||'day',t=d.theme||'navy',b=d.bg||'none';
  return `<div class="panel setsec"><h3>🎨 Theme &amp; appearance</h3>
  <div class="small" style="font-weight:600;margin-top:4px">Mode</div><div class="seg">${[['day','☀️ Day'],['night','🌙 Night'],['auto','🌓 Auto (follow phone)']].map(([k,v])=>`<button class="${m===k?'on':''}" data-act="thMode" data-k="${k}">${v}</button>`).join('')}</div>
  <div class="small" style="font-weight:600;margin-top:10px">Colour</div><div class="swatches">${Object.entries(THEMES).map(([k,v])=>`<button class="sw ${t===k?'on':''}" data-act="thColor" data-k="${k}" title="${v[0]}"><span style="background:linear-gradient(135deg,${v[1]} 50%,${v[2]} 50%)"></span><small>${v[0]}</small></button>`).join('')}</div>
  <div class="small" style="font-weight:600;margin-top:10px">Background picture</div><div class="bgpick">${Object.entries(BGS).map(([k,v])=>`<button class="bgo ${b===k?'on':''}" data-act="thBg" data-k="${k}"><span class="bgprev ${TILED[k]?'tile':''}" style="${k==='photo'?(BG_PHOTO?`background-image:url('${BG_PHOTO}')`:''):v[1]?`background-image:${v[1].replace(/"/g,"'")}`:''}">${k==='photo'&&!BG_PHOTO?'📷':k==='none'?'⊘':''}</span><small>${v[0]}</small></button>`).join('')}</div>
  ${b==='photo'||BG_PHOTO?`<div class="btnrow"><button class="btn sm" data-act="thPhoto">📷 Choose another photo</button>${BG_PHOTO?'<button class="btn sm danger" data-act="thPhotoDel">Remove photo</button>':''}</div>`:''}
  <div class="small muted">Saved on this device only. The picture is kept in the app (not uploaded anywhere).</div></div>`;}
function pickBgPhoto(){let i=$('#bgIn');if(!i){i=document.createElement('input');i.type='file';i.accept='image/*';i.id='bgIn';i.hidden=true;document.body.appendChild(i);
  i.onchange=async()=>{const f=i.files[0];i.value='';if(!f)return;try{const url=URL.createObjectURL(f);const img=await new Promise((res,rej)=>{const m=new Image();m.onload=()=>res(m);m.onerror=rej;m.src=url;});
    const sc=Math.min(1,1400/Math.max(img.naturalWidth,img.naturalHeight));const cv=document.createElement('canvas');cv.width=Math.round(img.naturalWidth*sc);cv.height=Math.round(img.naturalHeight*sc);cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);URL.revokeObjectURL(url);
    BG_PHOTO=cv.toDataURL('image/jpeg',0.82);await dbPut('kv',{key:'bgphoto',value:BG_PHOTO});S.dev.bg='photo';await saveDev();await applyTheme();render();toast('Background photo set ✓');}catch(e){toast('Could not use that picture.');}};}i.click();}
async function themeAct(act,a){switch(act){
  case 'thMode':S.dev.mode=a.dataset.k;break;case 'thColor':S.dev.theme=a.dataset.k;break;
  case 'thBg':if(a.dataset.k==='photo'&&!BG_PHOTO){pickBgPhoto();return true;}S.dev.bg=a.dataset.k;break;
  case 'thPhoto':pickBgPhoto();return true;case 'thPhotoDel':BG_PHOTO=null;await dbDel('kv','bgphoto');if(S.dev.bg==='photo')S.dev.bg='none';break;
  default:return false;}await saveDev();await applyTheme();render();return true;}

/* ---- app-style icon tiles for Library folders and Games ---- */
const TILE_PAL=[['#5b9cff','#2454c9'],['#3fd18a','#13985a'],['#b07cff','#6d3fd1'],['#3ad1d6','#0f8f9c'],['#ffb547','#e5780b'],['#ff7a7a','#d93636'],['#ff7ac3','#c2329a'],['#4cc77a','#1e7d45'],['#ffd257','#d39a00'],['#8c8cff','#4b46d6'],['#5ac8ff','#1882d0'],['#9aa5b5','#5c6878']];
function palOf(s){let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return TILE_PAL[h%TILE_PAL.length];}
function emoTile(act,extra,emoji,label,sub,pal,badge){return `<button class="appic" data-act="${act}" ${extra}><span class="aptile emo" style="background:linear-gradient(145deg,${pal[0]},${pal[1]})"><span class="apemo">${emoji}</span>${badge?`<span class="apbadge">${badge>99?'99+':badge}</span>`:''}</span><span class="aplbl">${esc(label)}</span>${sub?`<span class="apsub">${esc(sub)}</span>`:''}</button>`;}
