/* ===== v3.9.1: select many documents in a folder → move to a sub-folder in one go (owner) ===== */
let LSEL=null;
function lselOn(){return LSEL&&S.view==='lib'&&S.lib.folder===LSEL.folder;}
{const _od=openDoc;openDoc=async function(id){if(lselOn()){LSEL.ids.has(id)?LSEL.ids.delete(id):LSEL.ids.add(id);lselPaint();return;}return _od.apply(this,arguments);};}
function lselPaint(){document.querySelectorAll('#main [data-open]').forEach(c=>{const on=LSEL&&LSEL.ids.has(c.dataset.open);c.classList.toggle('lselon',!!on);if(LSEL&&!c.querySelector('.lselbox')){const b=document.createElement('span');b.className='lselbox';c.prepend(b);}const bx=c.querySelector('.lselbox');if(bx)bx.textContent=on?'☑':'☐';});
  const bar=document.getElementById('lselBar');if(bar)bar.querySelector('.lseln').textContent=`${LSEL.ids.size} selected`;}
function lselVisibleIds(){return [...document.querySelectorAll('#main #libList [data-open], #main #crdRes [data-open]')].map(c=>c.dataset.open);}
{const _rl=renderLib;renderLib=function(){const r=_rl.apply(this,arguments);if(ROLE!=='owner'||!S.lib.folder)return r;if(LSEL&&LSEL.folder!==S.lib.folder)LSEL=null;
  const tb=document.querySelector('#main .toolbar');if(tb&&!document.getElementById('lselBtn')&&tb.style.display!=='none'){const b=document.createElement('button');b.id='lselBtn';b.className='btn sm';b.dataset.act='lselToggle';b.textContent=LSEL?'✕ Cancel select':'☑ Select';tb.appendChild(b);}
  if(LSEL){const bar=document.createElement('div');bar.id='lselBar';bar.className='lselbar';bar.innerHTML=`<b class="lseln"></b><button class="btn sm" data-act="lselAll">Select all</button><button class="btn sm" data-act="lselNone">Clear</button><span style="flex:1"></span><button class="btn sm primary" data-act="lselMove">📂 Move to sub-folder</button><button class="btn sm" data-act="lselToggle">✕</button>`;document.getElementById('main').appendChild(bar);setTimeout(lselPaint,0);setTimeout(lselPaint,400);}
  return r;};}
function lselMoveForm(){const n=LSEL.ids.size;if(!n){toast('Tick the documents first');return;}const f=S.lib.folder;const subs=[...new Set(liveDocs().filter(d=>d.type===f&&d.dept).map(d=>d.dept))];
  const sug=/nebosh/i.test(f)?['NEBOSH IGC','NEBOSH IDip']:[];const opts=[...new Set(sug.concat(subs))];
  showModal2(`<h3 style="margin-top:0">📂 Move ${n} document${n===1?'':'s'} to a sub-folder</h3><div class="small muted">Inside <b>${esc(f)}</b>. Pick a sub-folder or type a new name.</div>
   ${opts.length?`<div class="scopechips" style="margin:8px 0">${opts.map(o=>`<button class="schip" data-act="lselPick" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>`:''}
   <input id="lselName" placeholder="Sub-folder name, e.g. NEBOSH IDip" style="width:100%" list="lselDL"><datalist id="lselDL">${opts.map(o=>`<option value="${esc(o)}">`).join('')}</datalist>
   <label class="inline small" style="margin-top:6px"><input type="checkbox" id="lselNoSub"> Take them out of any sub-folder</label>
   <div class="btnrow"><span style="flex:1"></span><button class="btn" data-act="close2">Cancel</button><button class="btn primary" data-act="lselGo">Move</button></div>`);}
async function lselGo(){const none=$('#lselNoSub')&&$('#lselNoSub').checked;const v=none?'':($('#lselName').value||'').replace(/\s+/g,' ').trim();if(!none&&!v){toast('Type or pick a sub-folder name');return;}
  const now=Date.now();let n=0;for(const id of LSEL.ids){const d=S.docs.find(x=>x.id===id);if(!d)continue;const rec={...d,dept:v,updatedAt:now};await dbPut('docs',rec);upsert(S.docs,rec);n++;}
  closeModal2();LSEL=null;if(typeof dqReset==='function')dqReset();S.lib.dept=v||null;render();toast(`✅ ${n} document${n===1?'':'s'} moved${v?' to '+v:' out of sub-folders'}`,3500);}
async function lselAct(act,a){switch(act){
  case 'lselToggle':LSEL=LSEL?null:{folder:S.lib.folder,ids:new Set()};render();if(LSEL)toast('Tap documents to tick them',2500);return true;
  case 'lselAll':lselVisibleIds().forEach(id=>LSEL.ids.add(id));lselPaint();return true;
  case 'lselNone':LSEL.ids.clear();lselPaint();return true;
  case 'lselMove':lselMoveForm();return true;
  case 'lselPick':{const i=$('#lselName');if(i)i.value=a.dataset.v;return true;}
  case 'lselGo':await lselGo();return true;}return false;}
