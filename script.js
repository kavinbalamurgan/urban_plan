(function(){
'use strict';
const KEY='sih26116_v1';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const DEF={
 name:'Urban Mixed-Use Design Challenge',user:'Demo user',theme:'light',
 req:{siteW:60,siteD:40,floorH:3.2,basement:2,shops:6,officeFloors:4,resFloors:6,apts:24,bays:120,ev:20,setback:5,far:3.5,rain:1200,sun:5.2},
 zoneStatus:{basement:'Planned',shops:'Planned',office:'Planned',res:'Planned',roof:'Planned'},
 sus:{solar:60,green:40,vent:55,water:30},
 checks:[false,false,false,false,false,false],
 progress:35,
 outputs:{model:'Not generated',plans:'Not generated',check:'In progress',draw:'Not generated',walk:'Not generated'}
};
let S=load();
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));return s?merge(JSON.parse(JSON.stringify(DEF)),s):JSON.parse(JSON.stringify(DEF))}catch(e){return JSON.parse(JSON.stringify(DEF))}}
function merge(a,b){for(const k in b){if(b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])&&a[k])merge(a[k],b[k]);else a[k]=b[k]}return a}
function save(msg){try{localStorage.setItem(KEY,JSON.stringify(S));if(msg)toast(msg)}catch(e){toast('Could not save: browser storage unavailable')}}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2200)}

const NAV=[['dashboard','▦','Dashboard'],['overview','ℹ','Project Overview'],['requirements','📐','Site Requirements'],['zones','🏢','Building Zones'],['floors','🧱','Floor Planning'],['parking','🚗','Parking & EV Provisions'],['sustain','🌿','Sustainability'],['validation','✔','Design Validation'],['roadmap','🗺','Project Roadmap'],['team','👥','Team Members'],['reports','📄','Reports & Outputs'],['settings','⚙','Settings']];
const ZONES=[['basement','🅿','Basement Parking','Parking demand met, with EV provisions.','bs','Basement'],['shops','🛍','Commercial / Shops','Street-level shops with safe public access.','gf','Ground Floor'],['office','💼','Office Floors','Workspaces with safe, accessible circulation.','off','Office Floors'],['res','🏠','Residential Floors','Functional, comfortable apartments for daily living.','res','Residential Floors'],['roof','☀','Green Roof & Solar','Greenery and solar planning on the roof.','roof','Roof']];
const REQ=[['siteW','Site width (m)'],['siteD','Site depth (m)'],['floorH','Floor height (m)'],['basement','Basement levels'],['shops','Shop units'],['officeFloors','Office floors'],['resFloors','Residential floors'],['apts','Apartments'],['bays','Parking bays required'],['ev','EV bays required'],['setback','Boundary setback (m)'],['far','Floor area ratio limit'],['rain','Annual rainfall (mm)'],['sun','Peak sun hours / day']];
const CHECKS=['All planned zones included.','Site boundaries considered.','Safe access considered.','Parking and EV provisions included.','Sustainability features considered.','Drawings and outputs prepared.'];
const SPRINTS=[['Sprint 1 – PLAN','Collect site dimensions, floor needs and parking demand. Set up Revit project.','Requirements sheet and checklist v1'],['Sprint 2 – DESIGN','Design basement, shops, offices and apartments. Plan parking and EV provisions.','Revit model v1 and floor plans'],['Sprint 3 – REVIEW','Add structure and green features. Plan ventilation and solar. Run validation checks.','Validated model and checklist report'],['Sprint 4 – FINALIZE','Export model and drawings. Prepare walkthrough and save the project.','Drawings, walkthrough and saved project']];
const TEAM=[['Lalith Kishore S','26CS982','Hardware / Equipment Integration','Sensor and equipment coordination','LK'],['Kavin B','26CS368','Design and BIM Modelling','BIM modelling and design logic','KB'],['Krishna Prakash A','26CS385','Validation','Compliance checks and output review','KP']];
const OUT=[['model','🏗','Revit Model'],['plans','📋','Floor Plans'],['check','✅','Validation Checklist'],['draw','📐','Drawings'],['walk','🎥','Walkthrough']];
const STAT=['Planned','In design','In review','Done'];
const OSTAT=['Not generated','In progress','Ready for review'];

// demo floor areas derived from requirements
function areas(){const r=S.req,a=r.siteW*r.siteD;return{basement:Math.round(a*r.basement*.9),shops:Math.round(a*.7),office:Math.round(a*.65*r.officeFloors),res:Math.round(a*.6*r.resFloors),roof:Math.round(a*.8)}}
function done(){return S.checks.filter(Boolean).length}

function renderNav(){$('#nav').innerHTML=NAV.map(n=>`<a data-go="${n[0]}" tabindex="0" role="button"><span>${n[1]}</span>${esc(n[2])}</a>`).join('')}
function go(id){if(!$('#'+id))id='dashboard';$$('.view').forEach(v=>v.classList.toggle('show',v.id===id));$$('#nav a').forEach(a=>a.classList.toggle('active',a.dataset.go===id));$('#sidebar').classList.remove('open');$('#scrim').classList.remove('open');history.replaceState(null,'','#'+id);scrollTo(0,0);if(id==='dashboard')charts()}

function renderCards(){const d=done(),n=CHECKS.length;
 const c=[['🏢','Total Building Zones','5'],['🏃','Project Sprints','4'],['👤','Main User Groups','4'],['✔','Validation Status',d+' / '+n+' checks'],['📈','Project Completion (editable demo)',S.progress+'%']];
 $('#cards').innerHTML=c.map((x,i)=>`<div class="card stat searchable"><span class="icon">${x[0]}</span><b>${esc(x[2])}</b><small>${esc(x[1])}</small>${i===4?`<input class="ed" type="range" min="0" max="100" value="${S.progress}" id="progRange" aria-label="Project completion demo value">`:''}</div>`).join('');
 $('#progRange').oninput=e=>{S.progress=+e.target.value;e.target.closest('.stat').querySelector('b').textContent=S.progress+'%';save()}}
function charts(){const a=areas(),m=Math.max(...Object.values(a));
 $('#barChart').innerHTML=ZONES.map(z=>`<div><span>${a[z[0]]}</span><i data-h="${a[z[0]]/m*100}"></i>${esc(z[2].split(' ')[0])}</div>`).join('');
 requestAnimationFrame(()=>$$('#barChart i').forEach(i=>i.style.height=i.dataset.h+'%'));
 const d=done(),p=d/CHECKS.length*360;$('#donut').style.background=`conic-gradient(var(--p2) ${p}deg,var(--p4) 0)`;
 $('#donutTxt').innerHTML=`<b>${d}</b> complete<br><b>${CHECKS.length-d}</b> pending<br><small class="muted">Manual checks only</small>`}
function renderReq(){$('#reqForm').innerHTML=REQ.map(r=>`<label>${r[1]}<input type="number" step="any" min="0" data-k="${r[0]}" value="${S.req[r[0]]}"></label>`).join('')}
function renderZones(){const a=areas();$('#zoneCards').innerHTML=ZONES.map(z=>`<div class="card searchable"><span class="icon">${z[1]}</span><h3>${z[2]}</h3><p>${z[3]}</p><p class="muted">Est. area: ${a[z[0]]} m² (demo)</p><select class="ed" data-z="${z[0]}" aria-label="Status of ${z[2]}">${STAT.map(s=>`<option ${S.zoneStatus[z[0]]===s?'selected':''}>${s}</option>`).join('')}</select></div>`).join('')}
function renderBuilding(){const r=S.req,rows=[['roof','Roof','Greenery + solar'],['res','Residential','×'+r.resFloors+' floors'],['off','Office','×'+r.officeFloors+' floors'],['gf','Ground floor','Shops ×'+r.shops],['bs','Basement','Parking + EV']];
 $('#building').innerHTML=rows.map(x=>`<div class="fl ${x[0]}" tabindex="0" data-f="${x[0]}"><b>${x[1]}</b><span>${x[2]}</span></div>`).join('');selectFloor('roof')}
function selectFloor(k){const r=S.req,a=areas();$$('.fl').forEach(f=>f.classList.toggle('sel',f.dataset.f===k));
 const I={roof:['Roof','Greenery and solar panels.','Demo area '+a.roof+' m²'],res:['Residential floors','Apartments: '+r.apts+' across '+r.resFloors+' floors.','Demo area '+a.res+' m²'],off:['Office floors','Workspaces across '+r.officeFloors+' floors.','Demo area '+a.office+' m²'],gf:['Ground floor','Commercial shops: '+r.shops+' units.','Demo area '+a.shops+' m²'],bs:['Basement','Parking and EV provisions: '+r.bays+' bays, '+r.ev+' EV.','Demo area '+a.basement+' m²']}[k];
 const h=((+r.basement+ +r.officeFloors+ +r.resFloors+1)*r.floorH).toFixed(1);
 $('#floorInfo').innerHTML=`<h3>${I[0]}</h3><p>${I[1]}</p><p class="muted">${I[2]}</p><hr><p>Approx. building height: <b>${h} m</b> (floors × floor height)</p><p class="muted">Illustrative planning figures only, not a Revit output.</p>`}
function renderParking(){const r=S.req,reg=Math.max(0,r.bays-r.ev),per=Math.round(r.bays/Math.max(1,r.apts+r.shops)*10)/10;
 $('#parkStats').innerHTML=`<p>Total bays: <b>${r.bays}</b></p><p>EV bays: <b>${r.ev}</b> (${(r.ev/Math.max(1,r.bays)*100).toFixed(0)}%)</p><p>Basement levels: <b>${r.basement}</b></p><p>Bays per unit: <b>${per}</b></p>`;
 const row=(l,v)=>`<div class="r">${l}: ${v}<div class="progress"><div style="width:${v/Math.max(1,r.bays)*100}%"></div></div></div>`;
 $('#parkBars').innerHTML=row('Regular bays',reg)+row('EV bays',+r.ev)}
function renderSus(){const L=[['solar','☀','Solar planning','Roof coverage for panels'],['green','🌱','Green roof','Roof area planted'],['vent','💨','Natural ventilation','Cross-ventilated floor area'],['water','💧','Environmental considerations','Rainwater reuse target']];
 $('#sustainCards').innerHTML=L.map(x=>`<div class="card searchable"><span class="icon">${x[1]}</span><h3>${x[2]}</h3><p class="muted">${x[3]} (demo)</p><b id="sv-${x[0]}">${S.sus[x[0]]}%</b><div class="progress"><div id="sb-${x[0]}" style="width:${S.sus[x[0]]}%"></div></div><input class="ed" type="range" min="0" max="100" value="${S.sus[x[0]]}" data-s="${x[0]}" aria-label="${x[2]}"></div>`).join('')}
function renderChecks(){const d=done(),n=CHECKS.length;
 $('#checks').innerHTML=CHECKS.map((c,i)=>`<li class="searchable"><label><input type="checkbox" data-c="${i}" ${S.checks[i]?'checked':''}>${c}</label></li>`).join('');
 $('#vDone').textContent=d+' completed';$('#vPend').textContent=(n-d)+' pending';$('#vBar').style.width=d/n*100+'%'}
function renderSprints(){$('#sprints').innerHTML=SPRINTS.map(s=>`<div class="card sprint searchable"><h3>${s[0]}</h3><p>${s[1]}</p><span class="badge">Deliverable: ${s[2]}</span></div>`).join('')}
function renderTeam(){$('#teamCards').innerHTML=TEAM.map(t=>`<div class="card team searchable"><div class="avatar">${t[4]}</div><h3>${t[0]}</h3><p><span class="badge">${t[1]}</span></p><p><b>${t[2]}</b></p><p class="muted">${t[3]}</p></div>`).join('')}
function renderOutputs(){$('#outputs').innerHTML=OUT.map(o=>`<div class="card searchable"><span class="icon">${o[1]}</span><h3>${o[2]}</h3><select class="ed" data-o="${o[0]}" aria-label="${o[2]} status">${OSTAT.map(s=>`<option ${S.outputs[o[0]]===s?'selected':''}>${s}</option>`).join('')}</select></div>`).join('');renderReport()}
function reportHTML(){const r=S.req,a=areas(),d=done();
 return `<h2>SIH26116 – ${esc(S.name)}</h2><p class="muted">Generated ${new Date().toLocaleString()} · Demo data. No Revit model has been generated or validated by this tool.</p>
 <h3>Site requirements</h3><table>${REQ.map(x=>`<tr><th>${x[1]}</th><td>${esc(r[x[0]])}</td></tr>`).join('')}</table>
 <h3>Building zones</h3><table>${ZONES.map(z=>`<tr><th>${z[2]}</th><td>${S.zoneStatus[z[0]]}</td><td>${a[z[0]]} m² (demo)</td></tr>`).join('')}</table>
 <h3>Validation (${d}/${CHECKS.length} manual checks complete)</h3><table>${CHECKS.map((c,i)=>`<tr><td>${c}</td><td>${S.checks[i]?'Done':'Pending'}</td></tr>`).join('')}</table>
 <h3>Sustainability targets (demo)</h3><table>${Object.entries(S.sus).map(([k,v])=>`<tr><th>${k}</th><td>${v}%</td></tr>`).join('')}</table>
 <h3>Outputs</h3><table>${OUT.map(o=>`<tr><th>${o[2]}</th><td>${S.outputs[o[0]]}</td></tr>`).join('')}</table>
 <h3>Team</h3><table>${TEAM.map(t=>`<tr><th>${t[0]}</th><td>${t[1]}</td><td>${t[2]}</td></tr>`).join('')}</table>
 <p class="muted">Project completion (editable demo value): ${S.progress}%</p>`}
function renderReport(){$('#report').innerHTML=reportHTML()}
function renderNotif(){const d=done(),n=CHECKS.length,items=[d<n?`${n-d} validation checks pending`:'All manual checks complete','Sprint 3 – REVIEW: run validation checks','Data shown is demo data'];
 $('#notifPanel').innerHTML=items.map(i=>`<p>• ${esc(i)}</p>`).join('');$('#bellCount').textContent=d<n?n-d:'✓'}
function refresh(){renderCards();renderZones();renderBuilding();renderParking();renderChecks();renderOutputs();renderNotif();charts()}

// search
function search(q){q=q.trim().toLowerCase();$$('mark').forEach(m=>m.replaceWith(m.textContent));$$('.searchable').forEach(e=>e.classList.remove('hidden'));
 if(!q)return;let first=null,cnt=0;
 $$('.searchable').forEach(e=>{const hit=e.textContent.toLowerCase().includes(q);e.classList.toggle('hidden',!hit);if(hit){cnt++;const v=e.closest('.view');if(!first&&v)first=v.id}});
 const cur=$('.view.show');if(cur&&!$$('.searchable:not(.hidden)',cur).length&&first)go(first);
 toast(cnt?cnt+' match'+(cnt>1?'es':''):'No matches for "'+q+'"')}

function init(){
 renderNav();renderReq();renderSus();renderSprints();renderTeam();refresh();
 $('#setName').value=S.name;$('#setUser').value=S.user;$('.uname').textContent=S.user;
 document.documentElement.dataset.theme=S.theme;
 $('#date').textContent=new Date().toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short',year:'numeric'});
 go(location.hash.slice(1)||'dashboard');
 $('#nav').addEventListener('click',e=>{const a=e.target.closest('a');if(a)go(a.dataset.go)});
 $('#nav').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const a=e.target.closest('a');if(a){e.preventDefault();go(a.dataset.go)}}});
 $('#menuBtn').onclick=()=>{$('#sidebar').classList.toggle('open');$('#scrim').classList.toggle('open')};
 $('#scrim').onclick=()=>{$('#sidebar').classList.remove('open');$('#scrim').classList.remove('open')};
 $('#themeBtn').onclick=()=>{S.theme=S.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=S.theme;save()};
 $('#bellBtn').onclick=()=>{const p=$('#notifPanel');p.hidden=!p.hidden};
 document.addEventListener('click',e=>{if(!e.target.closest('.notif'))$('#notifPanel').hidden=true});
 $('#search').oninput=e=>search(e.target.value);
 $('#saveReq').onclick=()=>{let bad=false;$$('#reqForm input').forEach(i=>{const v=parseFloat(i.value);if(isNaN(v)||v<0){bad=true;i.style.borderColor='#dc2626'}else{i.style.borderColor='';S.req[i.dataset.k]=v}});
  if(bad)return toast('Enter valid non-negative numbers in the highlighted fields');save('Site requirements saved');refresh()};
 $('#resetReq').onclick=()=>{S.req=JSON.parse(JSON.stringify(DEF.req));save('Reset to demo values');renderReq();refresh()};
 $('#zoneCards').addEventListener('change',e=>{const z=e.target.dataset.z;if(z){S.zoneStatus[z]=e.target.value;save('Zone status saved');renderReport()}});
 $('#building').addEventListener('click',e=>{const f=e.target.closest('.fl');if(f)selectFloor(f.dataset.f)});
 $('#building').addEventListener('keydown',e=>{if(e.key==='Enter'){const f=e.target.closest('.fl');if(f)selectFloor(f.dataset.f)}});
 $('#sustainCards').addEventListener('input',e=>{const k=e.target.dataset.s;if(k){S.sus[k]=+e.target.value;$('#sv-'+k).textContent=S.sus[k]+'%';$('#sb-'+k).style.width=S.sus[k]+'%';save();renderReport()}});
 $('#checks').addEventListener('change',e=>{const i=e.target.dataset.c;if(i!==undefined){S.checks[i]=e.target.checked;save();renderChecks();renderCards();renderNotif();renderReport();charts()}});
 $('#checkAll').onclick=()=>{S.checks=S.checks.map(()=>true);save('All checks marked done');refresh()};
 $('#clearAll').onclick=()=>{S.checks=S.checks.map(()=>false);save('Checks cleared');refresh()};
 $('#outputs').addEventListener('change',e=>{const o=e.target.dataset.o;if(o){S.outputs[o]=e.target.value;save('Output status saved');renderReport()}});
 $('#printBtn').onclick=()=>{renderReport();window.print()};
 $('#dlBtn').onclick=()=>{renderReport();const html=`<!DOCTYPE html><html><head><meta charset="utf-8"><title>SIH26116 Report</title><style>body{font-family:Segoe UI,sans-serif;max-width:800px;margin:30px auto;padding:0 16px}table{width:100%;border-collapse:collapse;margin-bottom:16px}td,th{border-bottom:1px solid #ddd;padding:6px;text-align:left}h2,h3{color:#4c1d95}.muted{color:#666}</style></head><body>${reportHTML()}</body></html>`;
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html],{type:'text/html'}));a.download='SIH26116-report.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);toast('Report downloaded')};
 $('#saveSet').onclick=()=>{S.name=$('#setName').value.trim()||DEF.name;S.user=$('#setUser').value.trim()||DEF.user;$('.uname').textContent=S.user;save('Settings saved');renderReport()};
 $('#wipe').onclick=()=>{if(!confirm('Clear all saved data and restore demo values?'))return;try{localStorage.removeItem(KEY)}catch(e){}S=JSON.parse(JSON.stringify(DEF));document.documentElement.dataset.theme=S.theme;renderReq();renderSus();$('#setName').value=S.name;$('#setUser').value=S.user;$('.uname').textContent=S.user;refresh();toast('Saved data cleared')};
 window.addEventListener('hashchange',()=>go(location.hash.slice(1)));
}
document.addEventListener('DOMContentLoaded',init);
})();
