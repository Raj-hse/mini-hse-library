/* ===== v3.6: Ask HSE – answers from your documents + built-in HSE glossary (offline) ===== */
const HSE_GLOSS={
'ptw':['Permit to Work (PTW)','A written system that authorises specific work at a specific place and time, after hazards are identified and controls (isolation, gas test, PPE) are in place.'],
'permit to work':'ptw','work permit':'ptw',
'hot work':['Hot work','Any work that produces flames, sparks or heat able to ignite flammables, e.g. welding, cutting, grinding. Needs a hot work permit, gas test, fire watch and extinguisher.'],
'cold work':['Cold work','Work that cannot produce an ignition source, e.g. painting by brush, scaffolding, inspection. Still needs a permit in process areas.'],
'confined space':['Confined space','An enclosed space with limited entry/exit where there is a risk from toxic gas, lack of oxygen, fire or engulfment, e.g. tanks, vessels, manholes, pits. Entry needs a permit, gas test, attendant and rescue plan.'],
'confined space entry':'confined space',
'loto':['Lock-out Tag-out (LOTO)','Isolating energy sources (electrical, mechanical, pressure) and fitting personal locks and tags so equipment cannot be started while people work on it. Always test for dead/zero energy.'],
'lock out tag out':'loto','lockout':'loto','isolation':['Isolation','Separating plant or equipment from all energy sources (electrical, process, mechanical) so it is safe to work on, usually with locks, blinds/spades or valves closed and tagged.'],
'lel':['Lower Explosive Limit (LEL)','The lowest concentration of a flammable gas in air that can ignite. Hot work is normally allowed only at 0% LEL.'],
'uel':['Upper Explosive Limit (UEL)','The highest concentration of a flammable gas in air that can still ignite; above it the mixture is too rich to burn.'],
'h2s':['Hydrogen sulphide (H2S)','A toxic, flammable gas smelling of rotten eggs at low levels; at higher levels it kills the sense of smell. Personal H2S monitors and escape sets are used in H2S areas.'],
'gas test':['Gas test','Measuring oxygen, flammable gas (LEL) and toxic gases (H2S, CO) with a calibrated detector before and during work such as hot work or confined space entry.'],
'oxygen':['Oxygen level','Normal air has 20.9% oxygen. Safe range for entry is usually 19.5%–23.5%. Below is oxygen-deficient (asphyxiation); above is enriched (fire risk).'],
'jsa':['Job Safety Analysis (JSA)','A step-by-step review of a task to identify hazards for each step and the controls needed. Also called JHA.'],
'jha':['Job Hazard Analysis (JHA)','Same as JSA: breaks a job into steps, lists the hazards of each step and the controls, and is reviewed with the crew before work.'],
'risk assessment':['Risk assessment','Identifying hazards, judging the risk (likelihood × severity) and deciding on controls to reduce it to as low as reasonably practicable (ALARP).'],
'hazard':['Hazard','Anything with the potential to cause harm, e.g. a chemical, height, electricity, moving machinery.'],
'risk':['Risk','The chance that a hazard will cause harm, combined with how serious the harm could be.'],
'alarp':['ALARP','As Low As Reasonably Practicable: reducing risk until the cost/effort of further reduction is grossly disproportionate to the benefit.'],
'hierarchy of controls':['Hierarchy of controls','Order of preference for controls: Elimination → Substitution → Engineering controls → Administrative controls → PPE.'],
'ppe':['Personal Protective Equipment (PPE)','Equipment worn to protect the person, e.g. hard hat, safety shoes, glasses, gloves, hearing protection, coverall, harness. It is the last line of defence.'],
'simops':['SIMOPS','Simultaneous operations: two or more activities in the same area at the same time (e.g. lifting and hot work) that could affect each other; needs coordination and a SIMOPS plan.'],
'toolbox talk':['Toolbox talk (TBT)','A short safety briefing with the work crew before starting work, covering the job hazards and controls.'],
'tbt':'toolbox talk',
'near miss':['Near miss','An unplanned event that did not cause injury or damage but could have. Report it so the cause is fixed.'],
'incident':['Incident','An unplanned event that caused, or could have caused, injury, ill health, damage or environmental harm.'],
'lti':['Lost Time Injury (LTI)','A work injury that stops the person working on the next scheduled shift.'],
'ltifr':['LTIFR','Lost Time Injury Frequency Rate = number of LTIs × 1,000,000 ÷ man-hours worked (some use 200,000).'],
'trir':['TRIR / TRIF','Total Recordable Injury Rate: (fatalities + LTIs + restricted work + medical treatment cases) × 1,000,000 (or 200,000) ÷ man-hours.'],
'first aid case':['First aid case (FAC)','A minor injury treated with first aid only (plaster, eye wash) that does not need a doctor’s treatment.'],
'mtc':['Medical Treatment Case (MTC)','An injury needing treatment by a doctor beyond first aid, without lost time.'],
'rwc':['Restricted Work Case (RWC)','An injury where the person can work but not do all their normal duties.'],
'stop work':['Stop Work Authority','Everyone has the right and duty to stop any work they believe is unsafe, without blame.'],
'scaffold':['Scaffold','A temporary platform for work at height. Must be erected by competent scaffolders, inspected and tagged (green = safe, red = do not use) before use.'],
'scaffold tag':['Scaffold tag','Green tag = inspected and safe to use; yellow = use with special precautions (e.g. harness); red = not safe, do not use.'],
'working at height':['Working at height','Work where a person could fall and be injured (commonly above 1.8 m / 2 m). Controls: guardrails, scaffold, MEWP, harness tied off 100%.'],
'work at height':'working at height',
'harness':['Full body harness','Fall-arrest PPE worn when there is a risk of falling; the lanyard must be anchored to a strong point above the shoulder, 100% tie-off.'],
'mewp':['MEWP','Mobile Elevating Work Platform (man-lift, scissor lift, boom lift). Operator must be trained; occupants wear a harness clipped to the basket anchor.'],
'lifting plan':['Lifting plan','A plan for a crane lift covering load weight, crane capacity, radius, rigging, ground conditions, exclusion zone and roles. Critical lifts need an engineered plan.'],
'critical lift':['Critical lift','A lift with higher risk, e.g. above a set % of crane capacity, tandem lifts, lifts over live plant or people; needs an engineered lift plan and approval.'],
'tag line':['Tag line','A rope attached to a suspended load so it can be controlled from a safe distance; never put hands on the load.'],
'rigging':['Rigging','The slings, shackles and hooks used to attach a load to a crane. Must be certified, colour-coded and inspected before use.'],
'banksman':['Banksman / signalman','The trained person who guides a crane or reversing vehicle using agreed signals.'],
'excavation':['Excavation','Any trench, pit or hole dug in the ground. Hazards: collapse, falls, underground services. Controls: permit, scanning, shoring/sloping, barricades, ladders.'],
'shoring':['Shoring','Supporting the sides of an excavation (trench box, sheet piles, struts) to prevent collapse.'],
'hydrotest':['Hydrotest (hydrostatic test)','Pressure testing pipes or vessels with water to prove strength and leak-tightness. Needs an exclusion zone, calibrated gauges and relief valve; stay out of the line of fire.'],
'pneumatic test':['Pneumatic test','Pressure testing with air or nitrogen. Much more stored energy than water, so stricter controls and larger exclusion zones are required.'],
'pressure test':['Pressure test','Testing equipment at pressure (hydrotest or pneumatic) to prove integrity. Barricade the area and never tighten bolts under pressure.'],
'radiography':['Radiography','Inspecting welds using X-ray or gamma sources. Radiation hazard: barricaded controlled area, signs, warning lights, radiation monitors; only authorised people.'],
'msds':['SDS / MSDS','Safety Data Sheet: gives a chemical’s hazards, safe handling, PPE, storage, spill and first aid information. Read it before use.'],
'sds':'msds','coshh':['COSHH','Control of Substances Hazardous to Health: assessing and controlling exposure to chemicals and dusts.'],
'ghs':['GHS','Globally Harmonised System for classifying and labelling chemicals with standard pictograms and hazard statements.'],
'heat stress':['Heat stress','When the body cannot cool itself in hot conditions. Controls: water, shade, rest breaks, acclimatisation, and Qatar’s midday work ban (10:00–15:30, 1 June–15 September).'],
'heat stroke':['Heat stroke','A medical emergency: confusion, hot dry skin, collapse. Cool the person immediately and call emergency help.'],
'manual handling':['Manual handling','Lifting, carrying, pushing or pulling loads by hand. Avoid where possible; use mechanical aids; lift with knees bent and back straight.'],
'housekeeping':['Housekeeping','Keeping work areas clean, tidy and free of trip, fire and fall hazards.'],
'fire triangle':['Fire triangle','Fire needs heat, fuel and oxygen. Removing any one puts the fire out.'],
'fire watch':['Fire watch','A trained person with an extinguisher who watches for fire during hot work and normally for at least 30 minutes after.'],
'emergency response':['Emergency response plan (ERP)','The plan for responding to emergencies: alarms, roles, muster points, evacuation, rescue and communication.'],
'erp':'emergency response','muster point':['Muster point / assembly point','The safe place where people gather after an alarm for a head count. Move upwind/crosswind during a gas release.'],
'gas release':['Gas release','On a gas alarm: stop work, raise the alarm, move upwind or crosswind to the muster point and follow the ERP.'],
'flare':['Flare','A system that safely burns off excess hydrocarbon gas. Keep out of the flare radius (heat radiation).'],
'blind':['Blind / spade','A solid plate inserted between flanges to positively isolate a line. Spade/spectacle blinds are recorded on a blind list.'],
'blinding':'blind','spade':'blind','break containment':['Breaking containment','Opening a pipe or vessel that contained process fluid. Requires isolation, depressurising, draining, purging and a permit.'],
'purging':['Purging','Removing hydrocarbons or toxic gases from equipment, usually with nitrogen or steam, before opening it.'],
'nitrogen':['Nitrogen (N2)','An inert gas used for purging. It displaces oxygen and can kill by asphyxiation without warning; never enter a nitrogen-purged space without breathing apparatus.'],
'scba':['SCBA','Self-Contained Breathing Apparatus: breathing air cylinder used where the air is toxic or oxygen-deficient.'],
'eebd':['EEBD / escape set','Emergency escape breathing device used to escape from a toxic atmosphere.'],
'water analysis':['Water analysis','Testing water samples (e.g. drinking, process, cooling, boiler, waste or hydrotest water) for parameters like pH, chlorine, conductivity, bacteria, oil or chemicals, to confirm it is safe and meets specifications or environmental limits.'],
'drinking water':['Drinking water','Potable water must be from an approved source, stored in clean covered containers and tested regularly (bacteria, chlorine).'],
'waste management':['Waste management','Segregating, storing, transporting and disposing of waste (general, hazardous, scrap) by approved methods and contractors, with records.'],
'spill':['Spill response','Stop the source if safe, contain with a spill kit/absorbent, prevent entry to drains, clean up, dispose as hazardous waste and report.'],
'environment':['Environmental protection','Preventing pollution of air, water and soil: spill control, waste segregation, dust and noise control, emissions monitoring.'],
'noise':['Noise','Above 85 dB(A) hearing protection is required; noise can cause permanent hearing loss.'],
'ergonomics':['Ergonomics','Designing work to fit the person: good posture, correct workstation, avoiding repetitive strain.'],
'audit':['HSE audit','A systematic check that the HSE management system and procedures are followed and effective.'],
'inspection':['HSE inspection','A planned check of a workplace, equipment or activity to find unsafe conditions or acts and correct them.'],
'observation':['Safety observation','Recording safe or unsafe acts and conditions seen on site so they can be praised or corrected.'],
'unsafe act':['Unsafe act','Something a person does that could cause harm, e.g. not wearing PPE, bypassing a guard.'],
'unsafe condition':['Unsafe condition','A physical situation that could cause harm, e.g. missing guardrail, oil spill, damaged cable.'],
'root cause':['Root cause','The underlying reason an incident happened (e.g. no procedure, poor supervision), found through investigation tools like 5-Why or fishbone.'],
'5 why':['5-Why','An investigation method asking “why?” repeatedly (about 5 times) to reach the root cause.'],
'capa':['CAPA','Corrective And Preventive Action: actions to fix the cause of a problem and stop it happening again.'],
'kpi':['KPI','Key Performance Indicator, e.g. LTIFR, near-miss reports, inspections completed, training hours.'],
'leading indicator':['Leading indicator','A proactive measure that predicts performance, e.g. observations, inspections, training.'],
'lagging indicator':['Lagging indicator','A measure of past outcomes, e.g. injuries, incidents, LTIs.'],
'induction':['HSE induction','Safety briefing given to every new worker or visitor before they start, covering site rules, hazards and emergency arrangements.'],
'competent person':['Competent person','Someone with the training, experience and knowledge to do a task safely or to inspect equipment.'],
'fitness to work':['Fitness to work','Medical confirmation that a person is fit for their job and its hazards (e.g. heights, confined space, driving).'],
'journey management':['Journey management','Planning and controlling road trips: route, rest stops, driver fitness, communication and arrival check.'],
'ivms':['IVMS','In-Vehicle Monitoring System: records speed, harsh braking, seat belt use and location to improve driving safety.'],
'defensive driving':['Defensive driving','Driving to prevent collisions despite others’ errors: safe distance, speed limits, no phone, seat belt, anticipating hazards.'],
'electrical safety':['Electrical safety','Only competent persons work on electrics; isolate and lock out; test before touch; use RCDs; inspect tools and cables.'],
'rcd':['RCD / ELCB','Residual Current Device: trips the power in milliseconds if current leaks to earth, preventing electric shock.'],
'arc flash':['Arc flash','An explosive release of energy from an electrical fault. Controls: de-energise, arc-rated PPE, safe distances.'],
'grinding':['Grinding','Hazards: flying particles, sparks (fire), disc burst, noise. Controls: guard fitted, correct disc, face shield over glasses, hot work permit in process areas.'],
'welding':['Welding','Hazards: arc radiation, fumes, burns, fire, electric shock. Controls: welding helmet, gloves, screens, ventilation, hot work permit, fire watch.'],
'gas cylinder':['Gas cylinders','Store and use upright and chained, caps on when not in use, keep oxygen away from fuel gases and oil, use flashback arrestors.'],
'forklift':['Forklift','Only trained operators; no passengers; seat belt; forks lowered when parked; keep pedestrians away.'],
'chemical':['Chemical handling','Read the SDS, use correct PPE, label containers, store compatibly on bunds, have eyewash and spill kits ready.'],
'abrasive blasting':['Abrasive blasting','Hazards: dust, flying particles, high-pressure hose, noise. Controls: air-fed hood, deadman control, whip checks, barricaded area.'],
'blasting':'abrasive blasting','painting':['Painting','Hazards: solvent vapours (toxic, flammable), work at height. Controls: ventilation, respirator, no ignition sources, proper ladders/scaffold.'],
'commissioning':['Commissioning','Bringing new plant into operation (flushing, testing, energising, introducing hydrocarbons). Needs strict permits, LOTO, and handover control.'],
'pre-commissioning':['Pre-commissioning','Checks before commissioning: flushing, cleaning, pressure testing, drying, loop checks.'],
'mechanical completion':['Mechanical completion','The stage when construction is complete and checked, ready for pre-commissioning.'],
'epic':['EPIC','Engineering, Procurement, Installation (or Construction) and Commissioning: a contract where one contractor delivers the whole project.'],
'moc':['Management of Change (MOC)','A process to review and approve changes to plant, procedures or people so new hazards are identified and controlled before the change.'],
'hazop':['HAZOP','Hazard and Operability study: a structured team review of a design using guidewords (more, less, no flow…) to find hazards and operability problems.'],
'hazid':['HAZID','Hazard Identification study done early in a project to find major hazards.'],
'bowtie':['Bow-tie','A diagram showing causes → top event → consequences, with preventive and recovery barriers.'],
'sop':['SOP','Standard Operating Procedure: step-by-step instructions for doing a routine task safely and correctly.'],
'method statement':['Method statement','A document describing how a job will be done safely: sequence, resources, hazards and controls.'],
'ehs':'environment','hse plan':['HSE plan','The project document describing how health, safety and environment will be managed: organisation, procedures, risk control, training, monitoring.']};
const ASK_STOP=new Set('what is the a an of for to in on at how do does should i we you me about explain define definition meaning means tell show give please which where when why are be can with and or procedure procedures document documents our app'.split(' '));
function askNorm(q){return String(q||'').toLowerCase().replace(/[^a-z0-9\s\-\/]/g,' ').replace(/\s+/g,' ').trim();}
function askTerms(q){return askNorm(q).split(' ').filter(w=>w.length>1&&!ASK_STOP.has(w));}
const ASK_GENERIC=new Set('requirement requirements rule rules precaution precautions control controls measure measures step steps guideline guidelines responsibility responsibilities checklist list points need needed necessary safety safe'.split(' '));
const askN=x=>String(x).toLowerCase().replace(/\b([a-z])\s(hall|ust|hould|nsure|one)\b/g,'$1$2').replace(/is(e|ed|es|ing|ation)\b/g,'iz$1');
function askCore(q){const t=askTerms(q);const c=t.filter(w=>!ASK_GENERIC.has(w));return (c.length?c:t).map(w=>askN(w)).map(w=>w.length>6?w.slice(0,6):w);}
function askGloss(q){const n=' '+askNorm(q)+' ';let best=null,bl=0;for(const k of Object.keys(HSE_GLOSS)){if(n.includes(' '+k+' ')&&k.length>bl){best=k;bl=k.length;}}if(!best){const t=askTerms(q).join(' ');if(HSE_GLOSS[t])best=t;}if(!best)return null;let v=HSE_GLOSS[best];if(typeof v==='string')v=HSE_GLOSS[v];return v||null;}
const ASK_SENT={};
function askDocs(){return ROLE==='team'?(typeof catDocs==='function'?catDocs():[]).map(d=>({...d,_cid:d.cid||d.id})):(typeof allLiveDocs==='function'?allLiveDocs():[]).filter(d=>typeof effStatus!=='function'||effStatus(d)!=='Superseded');}
function askSearch(q){const terms=askCore(q);if(!terms.length)return [];const phrase=askN(askTerms(q).filter(w=>!ASK_GENERIC.has(w)).join(' '));const out=[];
  for(const d of askDocs()){if(!d.text||d.text.length<50){const tl=((d.title||'')+' '+(d.docNo||'')).toLowerCase();if(terms.every(t=>askN(tl).includes(t)))out.push({d,score:3,lines:[],page:0,title:true});continue;}
    const key=(d.id||d.cid)+':'+d.text.length;let ss=ASK_SENT[key];if(!ss){let page=1;ss=ASK_SENT[key]=[];d.text.split('\f').forEach((pg,pi)=>{splitSentences(pg).forEach(s=>{if(s.length>=25&&s.length<=420)ss.push([s,askN(s),pi+1]);});});}
    const tl=askN((d.title||'')+' '+(d.docNo||''));const tb=terms.filter(t=>tl.includes(t)).length;let hits=[];
    for(const [s,l,p] of ss){let n=0;for(const t of terms)if(l.includes(t))n++;if(!n)continue;if(terms.length>1&&n<Math.min(2,terms.length)&&!l.includes(phrase))continue;
      let sc=n*2+(l.includes(phrase)?4:0)+(/\b(means|is defined as|refers to|definition|shall|must|purpose)\b/.test(l)?2:0)+(new RegExp('^\\W*'+terms[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).test(l)?1:0);hits.push({s,p,sc});}
    if(!hits.length&&!tb)continue;hits.sort((a,b)=>b.sc-a.sc);const lines=hits.slice(0,2);out.push({d,score:(lines[0]?lines[0].sc:0)+tb*3+Math.min(5,hits.length*.5),lines,page:lines[0]?lines[0].p:0,count:hits.length});}
  return out.sort((a,b)=>b.score-a.score).slice(0,8);}

/* ---------- key requirements summary (points) ---------- */
function askClean(s){let t=String(s).replace(/\s+/g,' ').trim();
  t=t.replace(/\b([A-Za-z])\s(hall|ust|hould|nsure|one)\b/g,(m,a,b)=>a+b).replace(/\s-\s/g,'-').replace(/\s+([,.;:)])/g,'$1').replace(/\(\s+/g,'(');
  t=t.replace(/^\s*(?:\d+(?:\.\d+)*\.?\)?\s+)?(?:[A-Z][A-Za-z&\/-]*\s+){0,5}?(?=(The|All|Each|Every|A|An|No|Only|Where|When|If|Before|During|After|Personnel|Workers?|Contractors?|Permit|It)\b)/,m=>/[a-z]/.test(m)&&m.split(' ').length>1&&!/\b(shall|must)\b/i.test(m)?'':m);
  const w=t.split(' ');const key=x=>x.toLowerCase().replace(/is(e|ed|ing|ation)/g,'iz$1').replace(/[^a-z0-9]/g,'');for(let n=4;n>=1;n--){for(let i=0;i+2*n<=w.length;i++){const a=w.slice(i,i+n).map(key).join(' '),b=w.slice(i+n,i+2*n).map(key).join(' ');if(a&&a===b){w.splice(i+n,n);i--;}}}t=w.join(' ');
  t=t.replace(/[,;:]\s*(and|or)?\s*$/i,'').replace(/\s+(and|or)$/i,'').trim();if(t&&!/[.!?)]$/.test(t))t+='.';return t.charAt(0).toUpperCase()+t.slice(1);}
function askPoints(q){const terms=askCore(q);if(!terms.length)return [];const phrase=askN(askTerms(q).filter(w=>!ASK_GENERIC.has(w)).join(' '));const cands=[];
  for(const d of askDocs()){if(!d.text||d.text.length<50)continue;const key=(d.id||d.cid)+':'+d.text.length;const ss=ASK_SENT[key];if(!ss)continue;
    const head=terms[terms.length-1];const topicDoc=terms.length>1&&ss.some(x=>terms.every(t=>x[1].includes(t)));
    for(const [s,l,p] of ss){if(!/\b(shall|must|should|ensure|required|not be|only|prohibited|minimum|maximum|at least)\b/.test(l))continue;let n=0;for(const t of terms)if(l.includes(t))n++;
      if(n<Math.min(terms.length,2)&&!(phrase&&l.includes(phrase))&&!(topicDoc&&l.includes(head)))continue;if(s.length<40||s.length>330)continue;if(/\b(table|figure|appendix|annex)\b/i.test(s))continue;
      cands.push({s:askClean(s),p,d,sc:n*2+(l.includes(phrase)?3:0)+(/\b(shall|must)\b/.test(l)?2:0)-(s.length>240?1:0)});}}
  cands.sort((a,b)=>b.sc-a.sc);const tok=x=>new Set(x.toLowerCase().replace(/is(e|ed|ing)/g,'iz$1').split(/\W+/).filter(w=>w.length>3));const out=[];
  for(const c of cands){const A=tok(c.s);if(A.size<4)continue;if(out.some(o=>{const B=o._t;let i=0;A.forEach(w=>{if(B.has(w))i++;});return i/Math.min(A.size,B.size)>=.6;}))continue;c._t=A;out.push(c);if(out.length>=60)break;}return out;}
function askHL(s,terms){let h=esc(s);for(const t of terms){if(t.length<3)continue;h=h.replace(new RegExp('('+t.replace(/z/g,'[sz]').replace(/[.*+?^${}()|\]\\]/g,'\\$&')+'[a-z]*)','gi'),'<mark>$1</mark>');}return h;}
let ASK={q:'',hist:[]};
function renderAsk(){const sug=['What is a permit to work?','LOTO','Confined space entry','Hot work','Water analysis','Hydrotest','Heat stress','Scaffold tag','Gas test','Waste management'];
  main.innerHTML=`<h1>🤖 Ask HSE</h1><div class="small muted" style="margin:-4px 0 8px">Ask about any HSE topic. Answers come from ${ROLE==='team'?'the team procedures':'your procedures'} with the document name, plus a short general explanation.</div>
  <form id="askF" class="toolbar"><input id="askQ" class="search" type="search" placeholder="e.g. What is water analysis?" value="${esc(ASK.q)}" autocomplete="off"><button class="btn primary">Ask</button></form>
  <div class="scopechips" style="margin:8px 0">${sug.map(s=>`<button class="schip" data-act="askSug" data-q="${esc(s)}">${esc(s)}</button>`).join('')}</div><div id="askOut"></div>`;
  $('#askF').onsubmit=e=>{e.preventDefault();ASK.q=$('#askQ').value.trim();askRun();};if(ASK.q)askRun();}
function askRun(){const q=ASK.q;const box=$('#askOut');if(!box||!q)return;const terms=askCore(q);const g=askGloss(q);const R=askSearch(q);const topic=askTerms(q).join(' ')||q;
  let h='';if(g)h+=`<div class="card askg"><div class="small muted">📖 General meaning</div><b>${esc(g[0])}</b><div>${esc(g[1])}</div></div>`;
  const pts=R.length?askPoints(q):[];if(pts.length)h+=`<div class="card askpts"><div style="font-weight:800;margin-bottom:4px">📋 Key requirements to ensure</div><div class="small muted" style="margin-bottom:4px">Summarised from your procedures. Always follow the full procedure and the permit.</div><ol>${pts.map(x=>`<li>${askHL(x.s,terms)} <span class="askref">${esc(x.d.docNo||x.d.title||'')}${x.p?' p.'+x.p:''}</span></li>`).join('')}</ol></div>`;
  if(R.length){h+=`<h3 style="margin:12px 2px 6px">📘 Found in ${R.length} document${R.length>1?'s':''} in this app</h3>`+R.map(r=>{const d=r.d;const lab=(d.docNo?esc(d.docNo)+(d.rev?' Rev '+esc(d.rev):'')+' · ':'')+esc(d.title||'');
    const btn=ROLE==='team'?(typeof catBtn==='function'?catBtn(d):''):`<button class="btn sm primary" data-act="exView" data-id="${esc(d.id)}" data-p="${r.page||''}">👁 View${r.page?' (page '+r.page+')':''}</button>`;
    return `<div class="card"><b>${lab}</b>${r.lines.length?r.lines.map(l=>`<div class="small askline">“${askHL(l.s,terms)}”${l.p?` <span class="muted">(p.${l.p})</span>`:''}</div>`).join(''):'<div class="small muted">Title matches; open the document for details.</div>'}${r.count>2?`<div class="small muted">${r.count} mentions in this document</div>`:''}<div class="btnrow">${btn}</div></div>`;}).join('');}
  else h+=`<div class="card asknone">❌ <b>No procedure available in this app</b> for “${esc(topic)}”.${g?' The general meaning is shown above.':''}<div class="small muted" style="margin-top:4px">${ROLE==='team'?'Ask your HSE Coordinator if a procedure exists.':'Add the procedure to your Library so it can be found here.'}</div></div>`;
  box.innerHTML=h;}
async function askAct(act,a){if(act==='askSug'){ASK.q=a.dataset.q;const i=$('#askQ');if(i)i.value=ASK.q;askRun();return true;}if(act==='askGo'){ASK.q='';go('ask');return true;}return false;}
