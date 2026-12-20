'use strict';
const KEY='wellness-journal-v1', symptoms=['Poor sleep','Night sweats','Anxiety','Mood changes','Brain fog','Fatigue','Reduced libido'], levels=['None','Spotting','Light','Moderate','Heavy','Very heavy'];
const $=id=>document.getElementById(id), dateKey=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`, parse=s=>new Date(s+'T12:00:00'), daydiff=(a,b)=>Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let db={entries:{},settings:{est:'',prog:''}}, tab='Daily', selected=dateKey(), month=parse(selected), draft, dirty=false;
try{let raw=localStorage.getItem(KEY);if(raw)db=JSON.parse(raw)}catch(e){alert('Saved data could not be read. Do not clear storage; check your backups.');}
function normalize(x){x.settings.symptoms??=symptoms.map((name,i)=>({id:i,name,hidden:false}));x.settings.symptoms.push(...(x.settings.symptoms.some(v=>v.id===7)?[]:[{id:7,name:'Menstrual cramps',hidden:false}]));x.settings.doses??=[];x.settings.reminders??={est:'08:00',prog:'22:00'};return x}normalize(db);
function activeSymptoms(){return db.settings.symptoms.filter(s=>!s.hidden)}
function doseAt(d){let h=db.settings.doses.filter(x=>x.date<=d).sort((a,b)=>a.date.localeCompare(b.date)).at(-1);return h||{est:db.settings.est,prog:db.settings.prog}}
function persist(next){try{localStorage.setItem(KEY,JSON.stringify(next));db=next;return true}catch(e){alert('Unable to save. Storage may be full or unavailable.');return false}}
function status(s){$('status').textContent=s}function blank(){return {scores:Array(Math.max(...db.settings.symptoms.map(s=>s.id))+1).fill(null),sleep:'',wakes:'',bleed:'None',period:'No bleeding',est:'Taken',prog:'Taken',estDose:doseAt(selected).est,progDose:doseAt(selected).prog,periodStart:false,notes:''}}
function load(){draft=structuredClone(db.entries[selected]||blank());dirty=false;draft.scores=Array.from({length:Math.max(...db.settings.symptoms.map(s=>s.id))+1},(_,i)=>draft.scores[i]??null)}load();
function leave(){return !dirty||confirm('Discard unsaved changes?')}
function go(t){if(!leave())return;dirty=false;tab=t;if(t==='Daily')load();render()}
function openDay(d){if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!leave())return;selected=d;tab='Daily';load();render()}
function change(k,v){draft[k]=v;dirty=true}function score(i,n){draft.scores[i]=draft.scores[i]===n?null:n;dirty=true;document.querySelectorAll(`[data-score="${i}"]`).forEach(b=>{b.classList.toggle('active',Number(b.dataset.n)===draft.scores[i]);b.setAttribute('aria-pressed',Number(b.dataset.n)===draft.scores[i])})}
function opts(values,current){return values.map(v=>`<option ${v===current?'selected':''}>${esc(v)}</option>`).join('')}
function selectField(k,title,values){return `<label for="${k}">${title}</label><select id="${k}" onchange="change('${k}',this.value)"><option value="" hidden ${values.includes(draft[k])?'':'selected'}></option>${opts(values,draft[k])}</select>`}
function daily(){return `<section><label for="day">Entry date</label><input id="day" type="date" value="${esc(selected)}" onchange="openDay(this.value);this.value=selected"><div class="two"><div><label for="sleep">Sleep hours</label><input id="sleep" type="number" min="0" max="24" step="0.25" value="${esc(draft.sleep)}" oninput="change('sleep',this.value)"></div><div><label for="wakes">Night awakenings</label><input id="wakes" type="number" min="0" step="1" value="${esc(draft.wakes)}" oninput="change('wakes',this.value)"></div></div><h2>Symptoms</h2><small>0 None · 1 Mild · 2 Moderate · 3 Severe. Tap again to clear.</small>${activeSymptoms().map(({name:s,id:i})=>`<div class="sym"><span>${esc(s)}</span><div class="choices">${[0,1,2,3].map(n=>`<button data-score="${i}" data-n="${n}" aria-label="${esc(s)}: ${n}" aria-pressed="${draft.scores[i]===n}" class="${draft.scores[i]===n?'active':''}" onclick="score(${i},${n})">${n}</button>`).join('')}</div></div>`).join('')}</section><section><h2>Cycle & bleeding</h2>${selectField('bleed','Bleeding amount',levels)}${selectField('period','Bleeding type',['No bleeding','Period','Spotting / between periods','Unsure'])}<label><input type="checkbox" ${draft.periodStart?'checked':''} onchange="change('periodStart',this.checked)"> First day of a new period</label><small>Mark the first day explicitly for accurate cycle trends. Mark actual period days as Period, separately from spotting. This is not an ovulation predictor.</small></section><section><h2>Medication</h2><small>New entries default to Taken. Check both medication statuses before saving.</small>${selectField('est','Estrogel',['Taken','Missed'])}<input aria-label="Estrogel dose" value="${esc(draft.estDose)}" oninput="change('estDose',this.value)">${selectField('prog','Progesterone',['Taken','Missed'])}<input aria-label="Progesterone dose" value="${esc(draft.progDose)}" oninput="change('progDose',this.value)"><label for="notes">Notes / side effects</label><textarea id="notes" oninput="change('notes',this.value)" placeholder="Anything unusual today?">${esc(draft.notes)}</textarea><button class="primary wide" onclick="save()">Save entry</button>${db.entries[selected]?'<button class="wide" onclick="removeDay()">Delete entry</button>':''}</section>`}
function save(){if(draft.periodStart&&draft.period!=='Period'){alert('Select Period for a period start.');return}if(!selected||!$('sleep').checkValidity()||!$('wakes').checkValidity()){alert('Check date and sleep values.');return}if(persist({...db,entries:{...db.entries,[selected]:structuredClone(draft)}})){dirty=false;status('Saved on this device.');render()}}
function removeDay(){if(!confirm('Delete this entry?'))return;let entries={...db.entries};delete entries[selected];if(persist({...db,entries})){load();render();status('Entry deleted.')}}
function dates(){return Object.keys(db.entries).sort()}
function cycles(){let groups=[];for(let d of dates().filter(d=>db.entries[d].period==='Period')){let g=groups.at(-1);if(g&&daydiff(g.end,d)===1){g.end=d;g.days++}else groups.push({start:d,end:d,days:1})}return groups}
function calendar(){let y=month.getFullYear(),m=month.getMonth(),offset=new Date(y,m,1).getDay(),count=new Date(y,m+1,0).getDate();return `<section><div class="sym"><button onclick="shift(-1)">‹</button><h2>${month.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</h2><button onclick="shift(1)">›</button></div><div class="calendar">${['Su','Mo','Tu','We','Th','Fr','Sa'].map(x=>`<small>${x}</small>`).join('')}${'<span></span>'.repeat(offset)}${Array.from({length:count},(_,i)=>{let d=dateKey(new Date(y,m,i+1)),e=db.entries[d],b=e?.bleed||'',colors={'Spotting':'#f3dce5','Light':'#eac0d0','Moderate':'#d99ab2','Heavy':'#b96b8b','Very heavy':'#954263'};return `<button style="background:${colors[b]||'#eee9f2'};color:${['Heavy','Very heavy'].includes(b)?'white':'#302b39'}" onclick="openDay('${d}')">${i+1}<small style="color:inherit">${e?.period==='Period'?'P ':''}${b&&b!=='None'?b==='Very heavy'?'VH':b[0]:e?'•':''}</small></button>`}).join('')}</div><p><small>P = period; S = spotting; L = light; M = moderate; H = heavy; VH = very heavy. Tap any day to edit.</small></p></section><section><h2>Recorded period runs</h2>${cycles().reverse().map(g=>`<p>${g.start} to ${g.end} · ${g.days} recorded day(s)</p>`).join('')||'<p>No period days recorded yet.</p>'}<small>Missing days can split a period into separate runs. Use explicit period starts for cycle lengths.</small></section>`}
function shift(n){month=new Date(month.getFullYear(),month.getMonth()+n,1);render()}
function history(){return `<section><h2>Saved entries</h2>${dates().reverse().map(d=>`<div class="entry"><div><b>${d}</b><br><small>${esc(db.entries[d].bleed||'Bleeding not recorded')} · ${esc(db.entries[d].notes||'')}</small></div><button onclick="openDay('${d}')">Edit</button></div>`).join('')||'No entries yet.'}</section>`}
/* v1.3.1: chart preferences use a separate key; journal data is read-only in Trends. */
const TREND_PREF='cyclik-trend-preferences-v1';
let trendMonth=dateKey().slice(0,7), trendView='heatmap', selectedNote=null, reportFile=null, reportURL=null, reportGeneration=0;
const initialLine=new Set(db.settings.symptoms.filter(s=>!s.hidden).slice(0,3).map(s=>s.id));
let trendHidden={heatmap:new Set(),line:new Set(db.settings.symptoms.filter(s=>!initialLine.has(s.id)).map(s=>s.id))},selectorOpen={heatmap:false,line:true};
try{
  const prefs=JSON.parse(localStorage.getItem(TREND_PREF)||'null');
  if(prefs){
    if(['heatmap','line'].includes(prefs.view))trendView=prefs.view;
    for(const view of ['heatmap','line'])if(Array.isArray(prefs.hidden?.[view]))trendHidden[view]=new Set(prefs.hidden[view].filter(x=>Number.isInteger(x)&&x>=0&&x<1000));
  }
}catch(e){}
function saveTrendPrefs(){try{localStorage.setItem(TREND_PREF,JSON.stringify({view:trendView,hidden:{heatmap:[...trendHidden.heatmap],line:[...trendHidden.line]}}))}catch(e){}}
function setTrendView(view){if(!['heatmap','line'].includes(view)||view===trendView)return;trendView=view;selectedNote=null;saveTrendPrefs();render()}
function toggleSelector(){selectorOpen[trendView]=!selectorOpen[trendView];redrawTrend()}
function redrawTrend(){const scroll=$('chartScroll')?.scrollLeft||0;render();if($('chartScroll'))$('chartScroll').scrollLeft=scroll}
function setAllSeries(show){trendHidden[trendView]=new Set(show?[]:db.settings.symptoms.map(s=>s.id));saveTrendPrefs();redrawTrend()}

const chartColors=['#6749a0','#057e87','#d34f36','#3764b4','#478238','#af397d','#9a6213','#40566b','#049b72','#bb5b05','#963ec0','#be3457','#3183bb','#687c10','#8d5847','#24586f','#c64e8f','#7b72c7'];
const bleedColors=['#efedf1','#f3cddd','#eeb1c8','#d984a9','#b95686','#87395f'];
const dashPatterns=['','7 3','2 3','9 3 2 3'];
function symptomColor(id){return chartColors[id]||`hsl(${(id*137.508+22)%360} 64% ${35+((id%3)*8)}%)`}
function symptomDash(id){return dashPatterns[id%dashPatterns.length]}
function avg(a){return a.length?(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1):'—'}
function monthLabel(m){return parse(m+'-01').toLocaleDateString(undefined,{month:'long',year:'numeric'})}
function monthData(m=trendMonth,view=trendView){
  const first=parse(m+'-01'), count=new Date(first.getFullYear(),first.getMonth()+1,0).getDate();
  const days=Array.from({length:count},(_,i)=>dateKey(new Date(first.getFullYear(),first.getMonth(),i+1)));
  const records=days.map(d=>db.entries[d]||null);
  return {m,view,days,records,entries:records.filter(Boolean),notes:days.flatMap((d,i)=>records[i]?.notes?.trim()?[{d,note:records[i].notes}]:[]),series:db.settings.symptoms.filter(s=>!trendHidden[view].has(s.id)).map(s=>({...s,color:symptomColor(s.id),dash:symptomDash(s.id)}))};
}
function monthOptions(){
  const keys=[...new Set([dateKey().slice(0,7),trendMonth,...dates().map(d=>d.slice(0,7))])].sort().reverse();
  return keys.map(m=>`<option value="${m}" ${m===trendMonth?'selected':''}>${esc(monthLabel(m))}</option>`).join('');
}
function setTrendMonth(m){if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(m))return;trendMonth=m;selectedNote=null;render()}
function moveTrendMonth(n){let d=parse(trendMonth+'-01');d.setMonth(d.getMonth()+n);setTrendMonth(dateKey(d).slice(0,7))}
function toggleSeries(id){
  if(!db.settings.symptoms.some(s=>s.id===id))return;const hidden=trendHidden[trendView];if(hidden.has(id))hidden.delete(id);else hidden.add(id);saveTrendPrefs();redrawTrend();
}
function notesForDay(d){
  if(locked)return;
  const e=db.entries[d];if(!e?.notes?.trim())return;selectedNote=d;
  const card=$('chartNote');if(card){card.hidden=false;card.innerHTML=`<b>${esc(d)}</b><p class="note-text">${esc(e.notes)}</p><button onclick="openDay('${d}')">Open journal entry</button>`;card.focus({preventScroll:true});}
}
function chartSVG(data,interactive=true){
  const W=1180,H=430,left=100,right=24,top=62,bottom=238,step=(W-left-right)/data.days.length;
  const x=i=>left+(i+.5)*step, y=n=>bottom-(bottom-top)*n/3;
  // Separate coincident ratings slightly for visibility without changing stored values.
  const locations=data.records.map(e=>{
    const map=new Map();
    for(let v=0;v<=3;v++){
      const group=data.series.filter(s=>e?.scores?.[s.id]===v).sort((a,b)=>a.id-b.id);
      const separation=Math.min(4.8,22/Math.max(1,group.length-1));
      group.forEach((s,j)=>map.set(s.id,y(v)+(j-(group.length-1)/2)*separation));
    }
    return map;
  });
  let parts=[`<svg xmlns="http://www.w3.org/2000/svg" class="daily-chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="group" aria-label="Daily symptom ratings, period days, bleeding amount and notes for ${esc(monthLabel(data.m))}" font-family="Arial, sans-serif"><rect width="${W}" height="${H}" fill="#fff"/><text x="12" y="23" font-size="13" font-weight="bold" fill="#302b39">Notes</text><text x="12" y="49" font-size="13" font-weight="bold" fill="#302b39">Symptoms</text>`];
  data.days.forEach((d,i)=>{
    let e=data.records[i];
    // Shaded columns identify explicitly logged period days only.
    if(e?.period==='Period')parts.push(`<rect x="${left+i*step}" y="47" width="${step}" height="269" fill="#f9e6ed"/>`);
    parts.push(`<line x1="${x(i)}" y1="47" x2="${x(i)}" y2="325" stroke="#ece8ef" stroke-width=".8"/>`);
  });
  ['None','Mild','Moderate','Severe'].forEach((label,n)=>parts.push(`<line x1="${left}" y1="${y(n)}" x2="${W-right}" y2="${y(n)}" stroke="#d6d0da"/><text x="${left-9}" y="${y(n)+4}" text-anchor="end" font-size="12" fill="#61586b">${n} · ${label}</text>`));
  for(const s of data.series){
    let previous=null;
    data.records.forEach((e,i)=>{
      const value=e?.scores?.[s.id];if(!Number.isInteger(value)||value<0||value>3){previous=null;return;}
      if(previous!==null)parts.push(`<line x1="${x(previous.i)}" y1="${locations[previous.i].get(s.id)}" x2="${x(i)}" y2="${locations[i].get(s.id)}" stroke="${s.color}" stroke-width="2.7" stroke-linecap="round" ${s.dash?'stroke-dasharray="'+s.dash+'"':''}/>`);
      parts.push(`<circle cx="${x(i)}" cy="${locations[i].get(s.id)}" r="3.2" stroke="#fff" stroke-width=".9" fill="${s.color}"><title>${esc(s.name)} · ${data.days[i]} · ${value}/3</title></circle>`);
      previous={i,value};
    });
  }
  parts.push('<text x="12" y="270" font-size="12" font-weight="bold" fill="#302b39">Period</text><text x="12" y="292" font-size="12" font-weight="bold" fill="#302b39">Bleeding</text><text x="12" y="307" font-size="11" fill="#61586b">None → very heavy</text>');
  data.days.forEach((d,i)=>{
    const e=data.records[i],b=levels.indexOf(e?.bleed),cx=x(i);
    if(e?.period==='Period'){
      parts.push(`<rect x="${left+i*step+1}" y="254" width="${step-2}" height="18" rx="3" fill="#a84876"><title>${d}: Period</title></rect>`);
      if(e.periodStart)parts.push(`<text x="${cx}" y="267" text-anchor="middle" font-size="11" font-weight="bold" fill="#fff">1</text>`);
    }
    if(b>=0) {
      parts.push(`<rect x="${left+i*step+1}" y="280" width="${step-2}" height="37" rx="3" fill="${bleedColors[b]}" stroke="#d9cbd6" stroke-width=".5"><title>${d}: ${levels[b]}</title></rect><text x="${cx}" y="303" text-anchor="middle" font-size="11" font-weight="bold" fill="${b>=4?'#fff':'#4b3445'}">${['0','S','L','M','H','VH'][b]}</text>`);
    }else{
      parts.push(`<text x="${cx}" y="303" text-anchor="middle" font-size="11" fill="#a6a0aa">–</text>`);
    }
    if(e?.notes?.trim()){
      let action=interactive?` role="button" tabindex="0" aria-label="Read note for ${d}" onclick="notesForDay('${d}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();notesForDay('${d}')}" style="cursor:pointer"`:'';
      parts.push(`<g${action}><title>${esc(d+': '+e.notes)}</title>${interactive?`<rect x="${cx-14}" y="0" width="28" height="42" fill="#fff" fill-opacity="0" pointer-events="all"/>`:''}<circle cx="${cx}" cy="20" r="10" fill="#433751"/><text x="${cx}" y="24" text-anchor="middle" fill="#fff" font-size="12" font-weight="bold">!</text></g>`);
    }
    parts.push(`<text x="${cx}" y="344" text-anchor="middle" font-size="12" fill="#50465a">${i+1}</text>`);
  });
  parts.push(`<text x="${(W+left-right)/2}" y="369" text-anchor="middle" font-size="13" font-weight="bold" fill="#302b39">Day of ${esc(monthLabel(data.m))}</text><text x="${left}" y="397" font-size="12" fill="#61586b">Period: shaded column / pink bar; 1 = first day. Bleeding: 0 none · S spotting · L light · M moderate · H heavy · VH very heavy · – unrecorded.</text><text x="${left}" y="416" font-size="12" fill="#61586b">! = daily note / side effect. Missing ratings break lines. Overlapping equal ratings are slightly offset for visibility.</text></svg>`);
  return parts.join('');
}
const severityColors=['#e7ede5','#d6c6e3','#ae94c4','#695180'];
const severityLabels=['None','Mild','Moderate','Severe'];
const validScore=v=>Number.isInteger(v)&&v>=0&&v<=3;
function heatCell(e,id){
  const val=e?.scores?.[id];
  return validScore(val)?{color:severityColors[val],label:severityLabels[val]}:{color:'#fff',label:'Not recorded'};
}
function periodDayLabel(e){
  return e?.period==='Period'?(e.periodStart?'First day of period':'Period day'):
    e?.period&&e.period!=='Unsure'?e.period:'Period status unknown';
}
// The single Period row encodes the recorded bleeding amount, including
// spotting outside a period. Date headers independently identify period days.
function heatPeriod(e){
  const b=levels.indexOf(e?.bleed);
  return {color:b<0?'#fff':bleedColors[b],label:periodDayLabel(e)+'; '+(b<0?'Bleeding amount not recorded':'Bleeding: '+levels[b])};
}
function heatmapHTML(data){
  const cell=(c,d,what)=>`<td style="background:${c.color}" title="${esc(d+': '+what+' — '+c.label)}" aria-label="${esc(d+': '+what+' — '+c.label)}">&nbsp;</td>`;
  const row=(name,fn,cls='')=>`<tr class="${cls}"><th scope="row">${esc(name)}</th>${data.days.map((d,i)=>cell(fn(data.records[i]),d,name)).join('')}</tr>`;
  const labels=data.days.map((d,i)=>{const e=data.records[i];return `<th scope="col" class="${e?.period==='Period'?'period-date'+(e.periodStart?' period-start-date':''):''}" title="${esc(d+': '+periodDayLabel(e))}">${i+1}</th>`}).join('');
  const notes=`<tr class="heat-notes"><th scope="row">Notes</th>${data.days.map((d,i)=>`<td>${data.records[i]?.notes?.trim()?`<button class="heat-note" aria-label="Read note for ${d}" title="Read note for ${d}" onclick="notesForDay('${d}')">!</button>`:'&nbsp;'}</td>`).join('')}</tr>`;
  return `<table class="heat-table" aria-label="Daily symptom heatmap for ${esc(monthLabel(data.m))}"><thead><tr><th scope="col">Day</th>${labels}</tr></thead><tbody>${data.series.map(s=>row(s.name,e=>heatCell(e,s.id))).join('')}${row('Period',heatPeriod,'heat-period')}${notes}</tbody></table>`;
}
function heatLegendHTML(){
  const swatch=(c,label)=>`<span><i aria-hidden="true" style="background:${c}"></i>${esc(label)}</span>`;
  return `<div class="heat-legend" aria-label="Symptom severity legend">${severityColors.map((c,i)=>swatch(c,severityLabels[i])).join('')}${swatch('#fff','Not recorded')}</div><div class="heat-legend bleeding-key" aria-label="Period bleeding amount legend">${levels.map((l,i)=>swatch(bleedColors[i],l)).join('')}${swatch('#fff','Not recorded')}</div><small>The Period row shows bleeding amount, including spotting between periods. Pink dates mark recorded period days; an outlined pink date marks the first day.</small>`;
}
// Wrap long custom symptom names rather than clipping or shortening them in PDFs.
function heatLabelLines(s){
  let lines=[],line='';
  for(const w of String(s).split(/\s+/)){
    const chunks=Array.from(w.match(/.{1,22}/gu)||['']);
    for(const c of chunks){
      if(line&&(line+' '+c).length>22){lines.push(line);line=''}
      line+=(line?' ':'')+c;
    }
  }
  if(line)lines.push(line);return lines.length?lines:[''];
}
function heatRowHeight(s){return Math.max(30,heatLabelLines(s.name).length*15+12)}
function heatmapHeight(data){return 189+data.series.reduce((n,s)=>n+heatRowHeight(s),0)}
function heatmapPages(data){
  const pages=[];let group=[],height=189;
  // Maintain readable, full-width date columns on landscape PDF pages.
  for(const s of data.series){const h=heatRowHeight(s);if(group.length&&height+h>590){pages.push({...data,series:group});group=[];height=189}group.push(s);height+=h;}
  pages.push({...data,series:group});return pages;
}
function heatmapSVG(data){
  const W=1180,H=heatmapHeight(data),left=218,right=16,step=(W-left-right)/data.days.length;
  const x=i=>left+i*step,cx=i=>x(i)+step/2;
  let y=34,parts=[`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Arial, sans-serif" role="img" aria-label="Monthly symptom heatmap"><rect width="${W}" height="${H}" fill="#fff"/><text x="10" y="22" font-weight="bold" font-size="13" fill="#302b39">Symptom / day</text>`];
  data.days.forEach((d,i)=>{
    if(data.records[i]?.period==='Period')parts.push(`<rect x="${x(i)+1}" y="3" width="${step-2}" height="25" rx="3" fill="#f9e6ed" ${data.records[i].periodStart?'stroke="#a84876" stroke-width="1.8"':''}/>`);
    parts.push(`<text x="${cx(i)}" y="20" text-anchor="middle" font-size="13" font-weight="bold" fill="#302b39">${i+1}</text>`);
  });
  function row(name,height,fn){
    const labels=heatLabelLines(name),first=y+(height-(labels.length-1)*15)/2+4;
    labels.forEach((s,i)=>parts.push(`<text x="10" y="${first+i*15}" fill="#302b39" font-size="13">${esc(s)}</text>`));
    data.days.forEach((d,i)=>{
      const c=fn(data.records[i]);
      parts.push(`<rect x="${x(i)+1}" y="${y+1}" width="${step-2}" height="${height-2}" rx="3" fill="${c.color}" stroke="#ded8e2" stroke-width=".7"><title>${esc(d+': '+name+' — '+c.label)}</title></rect>`);
    });y+=height;
  }
  for(const s of data.series)row(s.name,heatRowHeight(s),e=>heatCell(e,s.id));
  row('Period',29,heatPeriod);
  parts.push(`<text x="10" y="${y+19}" font-size="13" fill="#302b39">Notes</text>`);
  data.days.forEach((d,i)=>{if(data.records[i]?.notes?.trim())parts.push(`<circle cx="${cx(i)}" cy="${y+14}" r="10" fill="#433751"/><text x="${cx(i)}" y="${y+18}" font-size="12" fill="#fff" text-anchor="middle" font-weight="bold">!</text>`)});y+=39;
  parts.push(`<text x="10" y="${y+12}" font-size="12" font-weight="bold" fill="#302b39">Severity</text>`);
  severityColors.forEach((c,i)=>{let xx=85+i*125;parts.push(`<rect x="${xx}" y="${y}" width="20" height="18" rx="3" fill="${c}" stroke="#ddd3e0"/><text x="${xx+26}" y="${y+13}" font-size="12" fill="#302b39">${severityLabels[i]}</text>`)});
  parts.push(`<rect x="585" y="${y}" width="20" height="18" rx="3" fill="#fff" stroke="#ddd3e0"/><text x="611" y="${y+13}" font-size="12" fill="#61586b">Not recorded</text>`);y+=27;
  parts.push(`<text x="10" y="${y+12}" font-size="12" font-weight="bold" fill="#302b39">Period flow</text>`);
  levels.forEach((l,i)=>{let xx=85+i*155;parts.push(`<rect x="${xx}" y="${y}" width="23" height="18" rx="3" fill="${bleedColors[i]}" stroke="#ddd3e0"/><text x="${xx+29}" y="${y+13}" font-size="12" fill="#302b39">${esc(l)}</text>`)});
  parts.push(`<rect x="1015" y="${y}" width="23" height="18" rx="3" fill="#fff" stroke="#ddd3e0"/><text x="1044" y="${y+13}" font-size="12" fill="#61586b">Not recorded</text>`);
  y+=30;
  parts.push(`<text x="10" y="${y+10}" font-size="12" fill="#61586b">Period row = recorded bleeding amount, including spotting. Pink dates = period days; outlined pink date = first day.</text><text x="10" y="${y+27}" font-size="12" fill="#61586b">! = note / side effect; see dated notes in report. This is recorded information, not an ovulation predictor.</text></svg>`);
  return parts.join('');
}

function monthStats(data){
  const es=data.entries;
  const sleep=es.filter(e=>e.sleep!==''&&Number.isFinite(Number(e.sleep))).map(e=>Number(e.sleep));
  const med=k=>{const known=es.filter(e=>['Taken','Missed'].includes(e[k]));return `${known.filter(e=>e[k]==='Taken').length}/${known.length} recorded doses taken`};
  return {sleep:avg(sleep),est:med('est'),prog:med('prog'),periodDays:es.filter(e=>e.period==='Period').length,bleeding:levels.map(l=>({l,count:es.filter(e=>e.bleed===l).length})),unknownBleed:es.filter(e=>!levels.includes(e.bleed)).length};
}
function clearReportFile(){reportGeneration++;reportFile=null;if(reportURL){const old=reportURL;reportURL=null;setTimeout(()=>URL.revokeObjectURL(old),60000)}}
function report(){
  const data=monthData(),stats=monthStats(data),heat=trendView==='heatmap',hidden=trendHidden[trendView],symLegend=db.settings.symptoms.map(s=>`<label class="series-check"><input type="checkbox" ${!hidden.has(s.id)?'checked':''} onchange="toggleSeries(${s.id})">${heat?'':`<svg class="series-swatch" width="24" height="12" viewBox="0 0 24 12" aria-hidden="true"><line x1="1" y1="6" x2="23" y2="6" stroke="${symptomColor(s.id)}" stroke-width="3" stroke-dasharray="${symptomDash(s.id)}"/></svg>`}<span>${esc(s.name)}${s.hidden?' (hidden in journal)':''}</span></label>`).join('');
  const viewLabel=heat?'Heatmap':'Line graph';
  const selector=`<div class="view-switch" role="group" aria-label="Trend view"><button class="${heat?'active':''}" aria-pressed="${heat}" onclick="setTrendView('heatmap')">Heatmap</button><button class="${!heat?'active':''}" aria-pressed="${!heat}" onclick="setTrendView('line')">Line graph</button></div><button class="choose-symptoms" aria-expanded="${selectorOpen[trendView]}" onclick="toggleSelector()">Choose symptoms <span>${data.series.length}/${db.settings.symptoms.length} ${selectorOpen[trendView]?'▴':'▾'}</span></button>${selectorOpen[trendView]?`<div class="selector-panel"><div class="selector-actions"><button onclick="setAllSeries(true)">Select all</button><button onclick="setAllSeries(false)">Clear all</button></div><div class="series-legend">${symLegend}</div></div>`:''}`;
  const priorNote=selectedNote&&data.notes.find(n=>n.d===selectedNote);
  return `<section><h2>Monthly wellness report</h2><div class="month-control no-print"><button aria-label="Previous month" onclick="moveTrendMonth(-1)">‹</button><select aria-label="Report month" onchange="setTrendMonth(this.value)">${monthOptions()}</select><button aria-label="Next month" onclick="moveTrendMonth(1)">›</button></div><p><b>${esc(monthLabel(data.m))}</b> · ${data.entries.length} of ${data.days.length} days recorded</p><div class="report-metrics"><div><small>Average sleep</small><strong>${stats.sleep} hrs</strong></div><div><small>Period days</small><strong>${stats.periodDays}</strong></div></div><p>Estrogel: ${stats.est}<br>Progesterone: ${stats.prog}</p><small>Unrecorded medication statuses are excluded.</small></section><section><h2>Symptom, cycle & bleeding trends</h2>${selector}<p class="muted trend-help">${heat?'Daily severity by symptom; darker cells mean more severe.':'Compare selected symptoms on a shared 0–3 scale.'} Swipe horizontally to see the full month.</p>${data.entries.length?'':'<p class="muted">No saved entries for this month yet.</p>'}${data.series.length?'':'<p class="muted">No symptoms selected. Choose symptoms to show ratings. Period, bleeding and notes remain visible.</p>'}<div class="chart-scroll ${heat?'heat-scroll':''}" id="chartScroll" tabindex="0" aria-label="Scrollable daily trends chart">${heat?heatmapHTML(data):chartSVG(data)}</div>${heat?heatLegendHTML():''}<div id="chartNote" tabindex="-1" class="chart-note" ${priorNote?'':'hidden'}>${priorNote?`<b>${esc(priorNote.d)}</b><p class="note-text">${esc(priorNote.note)}</p><button onclick="openDay('${priorNote.d}')">Open journal entry</button>`:''}</div><small>Tap a ! marker to see that day's note. ${heat?'White outlined cells mean not recorded, rather than no symptoms or bleeding.':'Equal scores are slightly offset for readability; recorded ratings do not change.'} Only recorded bleeding is shown. This chart does not predict ovulation.</small><button id="makeGraphPdf" class="wide primary no-print" onclick="preparePDF('graph')">Create ${viewLabel.toLowerCase()} PDF</button><div id="graphPdfResult" class="no-print" role="status"><small>Exports the selected month and displayed symptoms, with period, bleeding and dated notes.</small></div></section><section><h2>Bleeding & notes</h2><div class="bleeding-summary">${stats.bleeding.map((b,i)=>`<div><span class="bleed-dot" style="background:${bleedColors[i]}"></span>${b.l}: <b>${b.count}</b></div>`).join('')}</div><p>Unrecorded bleeding amount: ${stats.unknownBleed} saved days. Period days: ${stats.periodDays}.</p>${data.notes.map(n=>`<div class="note-row"><b>${n.d}</b><p class="note-text">${esc(n.note)}</p></div>`).join('')||'<p class="muted">No notes recorded this month.</p>'}<button id="makePdf" class="primary wide no-print" onclick="preparePDF()">Create PDF report</button><div id="pdfResult" class="no-print" role="status"><small>Creates an actual PDF file with the selected month, the active chart, selected symptoms, bleeding, notes, and overall cycle and dosage history. No print dialog needed.</small></div></section>`;
}

/* Render a genuine multi-page PDF locally, without window.print() or a CDN.
   Canvas pages support Unicode symptom names and notes; JPEG streams provide
   a small, dependency-free PDF that can be opened or shared on iOS. */
function makePDFBlob(images,w,h){
  const utf=new TextEncoder(),chunks=[],offsets=[0];let pos=0;
  const add=s=>{const b=typeof s==='string'?utf.encode(s):s;chunks.push(b);pos+=b.byteLength};
  const begin=n=>{offsets[n]=pos;add(n+' 0 obj\n')},end=()=>add('\nendobj\n');
  add('%PDF-1.4\n%CycliK\n');begin(1);add('<< /Type /Catalog /Pages 2 0 R >>');end();
  begin(2);add('<< /Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>');end();
  images.forEach((jpeg,i)=>{
    const p=3+i*3,im=p+1,content=p+2;
    begin(p);add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 841.89 595.28] /Resources << /XObject << /Im0 ${im} 0 R >> >> /Contents ${content} 0 R >>`);end();
    begin(im);add(`<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.byteLength} >>\nstream\n`);add(jpeg);add('\nendstream');end();
    const instruction='q\n841.89 0 0 595.28 0 0 cm\n/Im0 Do\nQ\n';
    begin(content);add(`<< /Length ${utf.encode(instruction).length} >>\nstream\n${instruction}endstream`);end();
  });
  const start=pos;add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
  offsets.slice(1).forEach(o=>add(String(o).padStart(10,'0')+' 00000 n \n'));
  add('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');
  return new Blob(chunks,{type:'application/pdf'});
}
function imageFromSVG(svg){return new Promise((resolve,reject)=>{
  const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'})),im=new Image();
  im.onload=()=>{URL.revokeObjectURL(url);resolve(im)};
  im.onerror=()=>{URL.revokeObjectURL(url);reject(Error('Could not render chart'))};im.src=url;
})}
function canvasJPEG(c){return new Promise((resolve,reject)=>c.toBlob(async b=>{try{if(!b)throw Error('Could not render page');resolve(new Uint8Array(await b.arrayBuffer()))}catch(e){reject(e)}},'image/jpeg',.94))}
async function buildReportPDF(data,doses,cycleStarts,graphOnly=false){
  const W=1754,H=1240,M=64,limit=H-105;let canvas,ctx,y,page=0;const images=[];
  function line(text,x,yy,font='26px Arial',color='#302b39'){ctx.font=font;ctx.fillStyle=color;ctx.fillText(text,x,yy)}
  function startPage(){
    canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;ctx=canvas.getContext('2d');
    ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.fillStyle='#695180';ctx.fillRect(0,0,W,10);
    line('CycliK',M,68,'bold 38px Arial','#695180');line('Wellness comes full circle.',M,102,'italic 23px Arial','#806399');
    line(monthLabel(data.m)+(graphOnly?'  ·  '+(data.view==='heatmap'?'Symptom heatmap':'Daily line graph'):'  ·  Monthly wellness report — '+(data.view==='heatmap'?'Heatmap':'Line graph')),M,150,'bold 28px Arial');ctx.strokeStyle='#dfd6e6';ctx.beginPath();ctx.moveTo(M,170);ctx.lineTo(W-M,170);ctx.stroke();y=210;
  }
  async function finishPage(){
    page++;line('CycliK  ·  Private health journal',M,H-50,'20px Arial','#695180');
    ctx.textAlign='right';line('Page '+page,W-M,H-50,'20px Arial','#695180');ctx.textAlign='left';
    images.push(await canvasJPEG(canvas));canvas.width=1;canvas.height=1;
  }
  async function ensure(space){if(y+space>limit){await finishPage();startPage()}}
  function wrap(value,width,font){
    ctx.font=font;let out=[];
    for(let paragraph of String(value??'').replace(/\r/g,'').split('\n')){
      if(!paragraph){out.push('');continue}
      let words=paragraph.split(/\s+/),current='';
      for(let word of words){
        if(ctx.measureText((current?current+' ':'')+word).width<=width){current+=(current?' ':'')+word;continue}
        if(current){out.push(current);current=''}
        if(ctx.measureText(word).width>width){let chunk='';for(let char of word){if(chunk&&ctx.measureText(chunk+char).width>width){out.push(chunk);chunk=''}chunk+=char}current=chunk}else current=word;
      }
      if(current)out.push(current);
    }
    return out.length?out:[''];
  }
  async function para(value,{font='24px Arial',color='#302b39',lh=32,after=9,indent=0}={}){
    for(const text of wrap(value,W-M*2-indent,font)){await ensure(lh);line(text,M+indent,y,font,color);y+=lh}y+=after;
  }
  async function heading(title){await ensure(85);y+=14;await para(title,{font:'bold 29px Arial',color:'#695180',lh:38,after:8})}
  startPage();let stats=monthStats(data);
  await para(data.entries.length+' of '+data.days.length+' days recorded. '+(data.view==='heatmap'?'Darker colours indicate greater severity.':'Daily ratings use 0–3; lower means less severe.'),{font:'23px Arial',lh:30});
  if(data.view==='heatmap'){
    const pages=heatmapPages(data),cw=W-M*2;
    for(let i=0;i<pages.length;i++){
      const heat=pages[i],ch=cw*heatmapHeight(heat)/1180;
      if(i>0){await finishPage();startPage()}
      if(pages.length>1)await para('Heatmap · symptom rows '+(1+pages.slice(0,i).reduce((n,p)=>n+p.series.length,0))+'–'+pages.slice(0,i+1).reduce((n,p)=>n+p.series.length,0)+' of '+data.series.length,{font:'22px Arial',lh:28,after:3});
      await ensure(ch+25);const chart=await imageFromSVG(heatmapSVG(heat));ctx.drawImage(chart,M,y,cw,ch);y+=ch+18;
    }
  }else{
  const chart=await imageFromSVG(chartSVG(data,false)),cw=W-M*2,ch=cw*430/1180;
  await ensure(ch+35);ctx.drawImage(chart,M,y,cw,ch);y+=ch+18;
  await para('Symptom legend — displayed series only; averages use recorded scores.',{font:'bold 23px Arial',lh:30,after:6});
  const legW=(W-2*M)/3,legFont='22px Arial';
  // Keep legend rows together and wrap long custom symptom names.
  for(let i=0;i<data.series.length;i+=3){
    const group=data.series.slice(i,i+3).map(s=>{
      const a=data.records.map(e=>e?.scores?.[s.id]).filter(v=>Number.isInteger(v)&&v>=0&&v<=3);
      return {s,lines:wrap(s.name+(s.hidden?' (hidden in journal)':'')+' · '+(a.length?avg(a)+'/3':'no ratings'),legW-42,legFont)};
    });
    const ht=Math.max(...group.map(g=>g.lines.length))*29+9;
    await ensure(ht);group.forEach((g,j)=>{
      ctx.strokeStyle=g.s.color;ctx.lineWidth=5;ctx.setLineDash(g.s.dash?g.s.dash.split(' ').map(Number):[]);ctx.beginPath();ctx.moveTo(M+j*legW,y-9);ctx.lineTo(M+j*legW+21,y-9);ctx.stroke();ctx.setLineDash([]);
      g.lines.forEach((t,k)=>line(t,M+j*legW+27,y+k*29,legFont));
    });y+=ht;
  }
  }
  if(!data.series.length)await para('No symptom series selected.');
  if(!graphOnly){
    await ensure(160);await heading('Monthly summary');
    await para('Average sleep: '+stats.sleep+' hours  ·  Period days: '+stats.periodDays);
    await para('Estrogel: '+stats.est+'  |  Progesterone: '+stats.prog);
    await para('Unrecorded medication statuses are excluded.',{color:'#61586b',font:'21px Arial',lh:27});
    await heading('Bleeding & notes');
    await para(stats.bleeding.map(b=>b.l+': '+b.count+' days').join('  |  '));
    await para('Unrecorded bleeding amount: '+stats.unknownBleed+' saved days. Period days: '+stats.periodDays+'.');
  }else {await ensure(data.notes.length?175:110);await heading('Dated notes / side effects');}
  if(!data.notes.length)await para('No notes recorded this month.');
  for(const n of data.notes){await ensure(85);await para(n.d,{font:'bold 23px Arial',after:2});await para(n.note,{indent:8,after:14})}
  if(graphOnly){await finishPage();return makePDFBlob(images,W,H)}
  await heading('Cycle length history — all time');
  if(cycleStarts.length<2)await para('At least two recorded period starts are needed for a cycle length.');
  else {
    const lens=cycleStarts.slice(1).map((d,i)=>daydiff(cycleStarts[i],d));
    await para('Average: '+avg(lens)+' days  |  Shortest: '+Math.min(...lens)+'  |  Longest: '+Math.max(...lens));
    for(let i=1;i<cycleStarts.length;i++)await para(cycleStarts[i]+' — '+lens[i-1]+' days since previous recorded start',{after:4});
  }
  await para('Recorded period starts are not an ovulation measure. Missing starts can inflate intervals.',{font:'21px Arial',color:'#61586b',lh:28});
  await heading('HRT dosage history — all time');
  if(!doses.length)await para('No dose changes recorded.');
  for(const d of doses){await ensure(85);await para(d.date,{font:'bold 23px Arial',after:2});await para('Estrogen: '+d.est+'  |  Progesterone: '+d.prog);if(d.note)await para(d.note)}
  await finishPage();return makePDFBlob(images,W,H);
}
async function preparePDF(kind='report'){
  if(locked)return;
  clearReportFile();const generation=reportGeneration,data=monthData(),doses=structuredClone(db.settings.doses).sort((a,b)=>b.date.localeCompare(a.date)),cycleStarts=dates().filter(d=>db.entries[d].periodStart&&db.entries[d].period==='Period');
  const graphOnly=kind==='graph',button=$(graphOnly?'makeGraphPdf':'makePdf'),output=$(graphOnly?'graphPdfResult':'pdfResult'),other=$(graphOnly?'pdfResult':'graphPdfResult');if(!button||!output)return;
  if(other)other.textContent='Create a new PDF here if needed.';
  const buttons=[$('makePdf'),$('makeGraphPdf')].filter(Boolean);buttons.forEach(b=>b.disabled=true);output.textContent='Creating your PDF…';
  try{
    const blob=await buildReportPDF(data,doses,cycleStarts,graphOnly);
    if(locked||generation!==reportGeneration||tab!=='Trends')return;
    const name='CycliK-'+(graphOnly?(data.view==='heatmap'?'heatmap-':'line-graph-'):'report-'+data.view+'-')+data.m+'.pdf';
    reportFile=new File([blob],name,{type:'application/pdf'});reportURL=URL.createObjectURL(blob);
    let share=false;try{share=!!navigator.canShare?.({files:[reportFile]})}catch{}
    output.innerHTML=`<p><b>PDF ready</b> · ${esc(name)}</p><a class="pdf-link" href="${reportURL}" download="${name}">Download PDF</a>${share?'<button class="wide" onclick="sharePDF()">Share / Save to Files</button>':''}<p><a href="${reportURL}" target="_blank" rel="noopener">Open PDF in a new tab</a></p><small>On iPhone, use Share → Save to Files (or Print from the PDF viewer). Save privately; the PDF contains your health information.</small>`;
  }catch(e){if(generation===reportGeneration&&!locked)output.textContent='Unable to create the PDF. Please try again. '+e.message}
  finally{if(generation===reportGeneration&&!locked)buttons.forEach(b=>b.disabled=false)}
}
async function sharePDF(){if(locked||!reportFile)return;try{await navigator.share({files:[reportFile],title:'CycliK monthly report'})}catch(e){if(e.name!=='AbortError')alert('Sharing unavailable. Use Download PDF or Open PDF instead.');}}

function download(name,content,type){let u=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
function backup(){download('CycliK-backup-'+dateKey()+'.json',JSON.stringify(db,null,2),'application/json')}
function csv(){let rows=[['Date','Sleep hours','Awakenings',...db.settings.symptoms.map(s=>s.name),'Period start','Bleeding','Period type','Estrogel','Estrogel dose','Progesterone','Progesterone dose','Notes'],...dates().map(d=>{let e=db.entries[d];return[d,e.sleep,e.wakes,...db.settings.symptoms.map(s=>e.scores[s.id]),e.periodStart?'Yes':'',e.bleed,e.period,e.est,e.estDose,e.prog,e.progDose,e.notes]})];download('wellness-'+dateKey()+'.csv',rows.map(r=>r.map(v=>'"'+String(v??'').replace(/^[=+\-@\t\r]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n'),'text/csv')}
async function restore(f){if(!f)return;try{let x=JSON.parse(await f.text());if(!x||typeof x.settings?.est!=='string'||typeof x.settings?.prog!=='string'||!x.entries||Array.isArray(x.entries)||typeof x.entries!=='object')throw Error();for(let [d,e] of Object.entries(x.entries)){if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!e||!Array.isArray(e.scores)||e.scores.length>1000||!e.scores.every(v=>v===null||[0,1,2,3].includes(v))||!['sleep','wakes','bleed','period','est','prog','estDose','progDose','notes'].every(k=>typeof e[k]==='string'))throw Error()}if(x.settings.symptoms&&(!Array.isArray(x.settings.symptoms)||!x.settings.symptoms.every(s=>Number.isInteger(s.id)&&s.id>=0&&s.id<1000&&typeof s.name==='string')))throw Error();if(x.settings.doses&&(!Array.isArray(x.settings.doses)||!x.settings.doses.every(s=>typeof s.date==='string'&&typeof s.est==='string'&&typeof s.prog==='string')))throw Error();if(confirm('Replace all current entries with this backup? Export your current data first if needed.')&&persist(normalize(x))){load();render();status('Backup restored.')}}catch(e){alert('Invalid backup file. No data replaced.')}}
function oldSettings(){return `<section><h2>Default medication doses</h2><label>Estrogel</label><input id="de" value="${esc(db.settings.est)}"><label>Progesterone</label><input id="dp" value="${esc(db.settings.prog)}"><button class="wide primary" onclick="if(persist({...db,settings:{est:$('de').value,prog:$('dp').value}}))status('Defaults saved for new entries.')">Save defaults</button><small>Record prescribed changes only. Existing entries retain their doses.</small></section><section><h2>Backups</h2><p>Data stays in this browser on this device. It is not encrypted by the app or synced. Export regularly; deleting app data may erase entries.</p><button class="wide" onclick="backup()">Export JSON backup</button><button class="wide" onclick="csv()">Export CSV for Excel</button><label>Restore JSON backup (replaces current data)</label><input type="file" accept=".json,application/json" onchange="restore(this.files[0])"></section>`}
function render(){if(locked)return;clearReportFile();$('nav').innerHTML=['Daily','Calendar','History','Trends','Settings'].map(t=>`<button class="${tab===t?'active':''}" onclick="go('${t}')">${t}</button>`).join('');$('view').innerHTML=({Daily:daily,Calendar:()=>calendar()+cyclePanel(),History:history,Trends:()=>report()+cyclePanel()+dosePanel(false),Settings:settings}[tab])()}
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>status('Offline setup unavailable; use HTTPS.'));
function cyclePanel(){let starts=dates().filter(d=>db.entries[d].periodStart&&db.entries[d].period==='Period'), lengths=starts.slice(1).map((d,i)=>({d,n:daydiff(starts[i],d)})), ns=lengths.map(x=>x.n), max=Math.max(1,...ns);return `<section><h2>Cycle length trends</h2><small>Days between explicitly marked period starts. Missing starts can inflate intervals; HRT bleeding is not proof of ovulation.</small><p>Average: ${avg(ns)} days · Shortest: ${ns.length?Math.min(...ns):'—'} · Longest: ${ns.length?Math.max(...ns):'—'}</p>${lengths.map(x=>`<p>${x.d} · ${x.n} days</p><div class="bar"><i style="width:${100*x.n/max}%"></i></div>`).join('')||'<p>Mark at least two period starts to see trends.</p>'}</section>`}
function dosePanel(edit=true){return `<section><h2>HRT dosage history</h2><small>Record prescribed changes, not suggested doses. Saved daily entries retain their original dose.</small>${db.settings.doses.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(x=>`<p><b>${esc(x.date)}</b> · Estrogen: ${esc(x.est)} · Progesterone: ${esc(x.prog)}<br>${esc(x.note)}</p>`).join('')||'<p>No changes recorded.</p>'}${edit?`<label>Effective date</label><input id="doseDate" type="date" value="${dateKey()}"><label>Estrogen dose</label><input id="de" value="${esc(doseAt(dateKey()).est)}"><label>Progesterone dose</label><input id="dp" value="${esc(doseAt(dateKey()).prog)}"><label>Reason / notes</label><input id="doseNote"><button class="primary wide" onclick="addDose()">Save prescribed dose change</button>`:''}</section>`}
function addDose(){let date=$('doseDate').value;if(!date)return alert('Choose an effective date.');let doses=db.settings.doses.filter(x=>x.date!==date);if(doses.length!==db.settings.doses.length&&!confirm('Replace the dose change for this date?'))return;doses.push({date,est:$('de').value,prog:$('dp').value,note:$('doseNote').value});if(persist({...db,settings:{...db.settings,doses}})){render();status('Dose history saved.')}}
function modifySym(id,action){let a=structuredClone(db.settings.symptoms),i=a.findIndex(x=>x.id===id);if(action==='hide')a[i].hidden=!a[i].hidden;if(action==='rename'){let n=prompt('Symptom name',a[i].name);if(!n?.trim())return;a[i].name=n.trim().slice(0,80)}if(action==='up'&&i>0)[a[i-1],a[i]]=[a[i],a[i-1]];if(persist({...db,settings:{...db.settings,symptoms:a}}))render()}
function addSym(){let name=$('newSym').value.trim().slice(0,80);if(!name)return;if(db.settings.symptoms.some(s=>s.name.toLowerCase()===name.toLowerCase()))return alert('Already exists.');let id=Math.max(...db.settings.symptoms.map(s=>s.id))+1;if(id>=1000)return alert('Symptom limit reached.');if(persist({...db,settings:{...db.settings,symptoms:[...db.settings.symptoms,{id,name,hidden:false}]}}))render()}
function saveReminders(){let est=$('remEst').value,prog=$('remProg').value;if(!est||!prog)return alert('Choose both times.');if(persist({...db,settings:{...db.settings,reminders:{est,prog}}}))status('Times saved. Export calendar reminders to receive alerts.')}
function reminderFile(k){let time=db.settings.reminders[k];if(!/^\d\d:\d\d$/.test(time))return;let d=dateKey().replaceAll('-',''), t=time.replace(':','')+'00', label=k==='est'?'Estrogen reminder':'Progesterone reminder';download(k+'-reminder.ics',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//CycliK//Reminders//EN','BEGIN:VEVENT','UID:'+crypto.randomUUID()+'@wellness','DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d{3}/g,''),'DTSTART:'+d+'T'+t,'DURATION:PT5M','RRULE:FREQ=DAILY','SUMMARY:'+label,'BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:'+label,'END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n'),'text/calendar')}
function settings(){return dosePanel()+`<section><h2>Custom symptoms</h2>${db.settings.symptoms.map(s=>`<div class="entry"><span>${esc(s.name)} ${s.hidden?'(hidden)':''}</span><div><button onclick="modifySym(${s.id},'up')">↑</button> <button onclick="modifySym(${s.id},'rename')">Rename</button> <button onclick="modifySym(${s.id},'hide')">${s.hidden?'Show':'Hide'}</button></div></div>`).join('')}<label>New symptom</label><input id="newSym" maxlength="80"><button class="wide" onclick="addSym()">Add symptom</button></section><section><h2>Medication reminders</h2><label>Estrogen time</label><input id="remEst" type="time" value="${esc(db.settings.reminders.est)}"><label>Progesterone time</label><input id="remProg" type="time" value="${esc(db.settings.reminders.prog)}"><button class="wide" onclick="saveReminders()">Save times</button><button class="wide" onclick="reminderFile('est')">Export estrogen calendar reminder</button><button class="wide" onclick="reminderFile('prog')">Export progesterone calendar reminder</button><small>Save times first, then import each calendar event on iPhone and verify daily repeat and alert. Remove old events when changing times. The app itself cannot notify reliably when closed.</small></section><section><h2>Privacy lock</h2><p>Optional device passkey lock (Face ID or device passcode). Not encryption. Locks on leaving the app.</p>${credential?'<button onclick="lock()">Lock now</button> <button onclick="disableLock()">Disable lock</button>':'<button onclick="enroll()">Enable Face ID / passkey</button>'}</section><section><h2>Backups</h2><p>Unencrypted local data and exports. Store securely. No cloud sync.</p><button class="wide" onclick="backup()">Export JSON backup</button><button class="wide" onclick="csv()">Export CSV for Excel</button><label>Restore JSON backup (replaces current data)</label><input type="file" accept=".json,application/json" onchange="restore(this.files[0])"></section>`}
const AUTH='wellness-passkey-v1';let credential=null;try{credential=JSON.parse(localStorage.getItem(AUTH)||'null')}catch{}let locked=!!credential;
const bytes=a=>new Uint8Array(a), enc=a=>Array.from(bytes(a)), challenge=()=>crypto.getRandomValues(new Uint8Array(32));
function same(a,b){return a.length===b.length&&a.every((v,i)=>v===b[i])}
function b64(a){return btoa(String.fromCharCode(...a)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')}
function derToRaw(a){a=bytes(a);if(a[0]!==48||a[2]!==2)throw Error('Invalid signature');let r=a.slice(4,4+a[3]),j=4+a[3];if(a[j]!==2)throw Error('Invalid signature');let s=a.slice(j+2,j+2+a[j+1]),out=new Uint8Array(64);r=r.slice(-32);s=s.slice(-32);out.set(r,32-r.length);out.set(s,64-s.length);return out}
async function enroll(){try{if(!window.PublicKeyCredential||!isSecureContext)throw Error('Requires HTTPS and compatible device.');let c=await navigator.credentials.create({publicKey:{challenge:challenge(),rp:{name:'CycliK'},user:{id:challenge(),name:'local-journal',displayName:'CycliK'},pubKeyCredParams:[{type:'public-key',alg:-7}],authenticatorSelection:{authenticatorAttachment:'platform',residentKey:'preferred',userVerification:'required'},attestation:'none',timeout:60000}});let pub=c.response.getPublicKey();if(!pub)throw Error('Public key export unsupported.');let next={id:enc(c.rawId),key:enc(pub)};await verify(next);localStorage.setItem(AUTH,JSON.stringify(next));credential=next;render();status('Passkey lock enabled.')}catch(e){alert('Could not enable lock: '+e.message)}}
async function verify(c){let ch=challenge(),a=await navigator.credentials.get({publicKey:{challenge:ch,allowCredentials:[{type:'public-key',id:bytes(c.id)}],userVerification:'required',timeout:60000}});let r=a.response,client=JSON.parse(new TextDecoder().decode(r.clientDataJSON)),ad=bytes(r.authenticatorData);if(client.type!=='webauthn.get'||client.origin!==location.origin||client.challenge!==b64(ch)||!same(enc(a.rawId),c.id)||(ad[32]&5)!==5)throw Error('Authentication mismatch');let rp=bytes(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(location.hostname)));if(!same(ad.slice(0,32),rp))throw Error('Origin mismatch');let hash=bytes(await crypto.subtle.digest('SHA-256',r.clientDataJSON)),msg=new Uint8Array(ad.length+hash.length);msg.set(ad);msg.set(hash,ad.length);let key=await crypto.subtle.importKey('spki',bytes(c.key),{name:'ECDSA',namedCurve:'P-256'},false,['verify']);if(!await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,derToRaw(r.signature),msg))throw Error('Signature invalid')}
function lock(){if(!credential)return;clearReportFile();locked=true;$('nav').innerHTML='';status('');$('view').innerHTML='<section><h2>Journal locked</h2><p>Unlock using your device passkey.</p><button class="primary wide" onclick="unlock()">Unlock with Face ID / passcode</button><small>If your passkey is lost, there is no in-app recovery. Keep backups.</small></section>'}
async function unlock(){try{await verify(credential);locked=false;render()}catch(e){alert('Unlock unsuccessful: '+e.message)}}
async function disableLock(){try{await verify(credential);localStorage.removeItem(AUTH);credential=null;render()}catch(e){alert('Authentication unsuccessful.')}}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&credential)lock()});window.addEventListener('pagehide',()=>{if(credential)lock()});if(locked)lock();else render();
