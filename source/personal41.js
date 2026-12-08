/* ===== Personal edition: one person, no team / Firebase ===== */
if(APP_STAGE==='PERSONAL'){for(let i=APPS.length-1;i>=0;i--)if(['chat','team'].includes(APPS[i][0]))APPS.splice(i,1);
  const _r=render;render=function(){const x=_r.apply(this,arguments);try{document.querySelectorAll('.setsec').forEach(p=>{const h=p.querySelector('h3');if(h&&/Team sharing/.test(h.textContent))p.remove();});document.querySelectorAll('[data-act="hcStart"],[data-act="ownerTeam"]').forEach(e=>e.remove());}catch(e){}return x;};}
