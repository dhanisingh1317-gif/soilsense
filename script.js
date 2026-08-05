/* =========================================================
   TERRASTRATA — soil sensor simulation + rule-based AI engine
   -----------------------------------------------------------
   NOTE FOR TOMORROW: once real sensor + Kaggle data is ready,
   replace `readCurrentSensors()` with a fetch() call to your
   backend, and replace `scoreSoil()` with a call to your
   trained model's /predict endpoint. Everything downstream
   (UI, chart, verdict rendering) stays the same.
   ========================================================= */

// ---------- CONFIG: sensor definitions ----------
const SENSORS = [
  { key:'ph',       name:'Soil pH',      unit:'pH',   accent:'#6B8E4E', min:3.5, max:9.5,  ideal:[6.0,7.5],  svgY:110 },
  { key:'moisture', name:'Moisture',     unit:'%',    accent:'#3E7CB1', min:0,   max:100,  ideal:[35,60],    svgY:180 },
  { key:'n',        name:'Nitrogen (N)', unit:'mg/kg',accent:'#C4622D', min:0,   max:140,  ideal:[50,100],   svgY:250 },
  { key:'p',        name:'Phosphorus (P)',unit:'mg/kg',accent:'#C4622D', min:0,  max:145,  ideal:[30,70],    svgY:320 },
  { key:'k',        name:'Potassium (K)',unit:'mg/kg',accent:'#C4622D', min:0,   max:205,  ideal:[40,90],    svgY:390 },
];

// ---------- crop reference table (used by the rule-based engine) ----------
const CROPS = [
  { name:'Rice',      ph:[5.5,7.0], moisture:[55,90], n:[80,120], p:[35,60], k:[35,60] },
  { name:'Wheat',     ph:[6.0,7.5], moisture:[30,50], n:[60,100], p:[30,50], k:[30,50] },
  { name:'Maize',     ph:[5.8,7.2], moisture:[35,55], n:[70,110], p:[35,60], k:[35,60] },
  { name:'Cotton',    ph:[5.8,8.0], moisture:[25,45], n:[50,90],  p:[25,50], k:[40,80] },
  { name:'Sugarcane', ph:[6.0,7.5], moisture:[50,80], n:[90,130], p:[40,70], k:[50,90] },
  { name:'Chickpea',  ph:[6.0,7.5], moisture:[20,40], n:[20,50],  p:[40,70], k:[15,35] },
  { name:'Mustard',   ph:[6.0,7.5], moisture:[25,45], n:[40,80],  p:[25,45], k:[20,40] },
  { name:'Millet',    ph:[5.5,7.5], moisture:[15,35], n:[30,60],  p:[20,40], k:[15,35] },
];

// ---------- state ----------
let currentReadings = {};
let history = []; // {t, score, ...readings}
let chart;

// ---------- simulate a plausible live reading ----------
function readCurrentSensors(prev){
  const readings = {};
  SENSORS.forEach(s=>{
    const [lo,hi] = s.ideal;
    const base = prev && prev[s.key] !== undefined
      ? prev[s.key]
      : lo + Math.random()*(hi-lo);
    // small random walk, occasionally nudged toward/away from ideal
    const drift = (Math.random()-0.5) * (s.max-s.min) * 0.045;
    let next = base + drift;
    next = Math.max(s.min, Math.min(s.max, next));
    readings[s.key] = next;
  });
  return readings;
}

// ---------- rule-based scoring "AI" engine ----------
function scoreSensor(sensor, value){
  const [lo,hi] = sensor.ideal;
  if(value>=lo && value<=hi) return 1;
  const dist = value<lo ? lo-value : value-hi;
  const range = sensor.max-sensor.min;
  return Math.max(0, 1 - (dist/range)*2.2);
}

function scoreSoil(readings){
  const weights = { ph:1.3, moisture:1.1, n:1, p:1, k:1 };
  let total=0, wsum=0;
  SENSORS.forEach(s=>{
    const v = scoreSensor(s, readings[s.key]);
    total += v*weights[s.key];
    wsum += weights[s.key];
  });
  return Math.round((total/wsum)*100);
}

function verdictFromScore(score){
  if(score>=80) return { tag:'Excellent condition', text:'This sample sits well inside healthy ranges across nearly every probe. Soil is ready to support demanding crops with minimal amendment.' };
  if(score>=60) return { tag:'Good, minor gaps', text:'Most readings are healthy. One or two nutrients are drifting outside the ideal band — worth correcting before a high-demand crop cycle.' };
  if(score>=40) return { tag:'Needs attention', text:'Several readings are outside ideal ranges. The soil can still support hardier crops, but yield-sensitive ones will struggle without intervention.' };
  return { tag:'Poor condition', text:'Multiple probes are reading well outside healthy bounds. Recommend lab confirmation and soil amendment before planting.' };
}

function nutrientNotes(readings){
  const notes = [];
  SENSORS.forEach(s=>{
    const v = readings[s.key];
    const [lo,hi] = s.ideal;
    if(v<lo){
      notes.push(`${s.name} is low (${v.toFixed(1)} ${s.unit}) — target ${lo}–${hi} ${s.unit}.`);
    } else if(v>hi){
      notes.push(`${s.name} is high (${v.toFixed(1)} ${s.unit}) — target ${lo}–${hi} ${s.unit}.`);
    }
  });
  if(notes.length===0) notes.push('All five readings are within their ideal bands.');
  return notes;
}

function recommendCrops(readings){
  const scored = CROPS.map(crop=>{
    let d=0, n=0;
    ['ph','moisture','n','p','k'].forEach(k=>{
      const [lo,hi]=crop[k];
      const v=readings[k];
      const mid=(lo+hi)/2, half=(hi-lo)/2 || 1;
      d += Math.min(2, Math.abs(v-mid)/half);
      n++;
    });
    return { name:crop.name, fit: 1 - (d/n)/2 };
  });
  return scored.sort((a,b)=>b.fit-a.fit).slice(0,4).map(c=>c.name);
}

// ---------- render: sensor cards ----------
function renderSensorGrid(readings){
  const grid = document.getElementById('sensor-grid');
  grid.innerHTML = '';
  SENSORS.forEach(s=>{
    const v = readings[s.key];
    const pct = ((v-s.min)/(s.max-s.min))*100;
    const inRange = v>=s.ideal[0] && v<=s.ideal[1];
    const card = document.createElement('div');
    card.className = 'sensor-card';
    card.style.setProperty('--accent', s.accent);
    card.innerHTML = `
      <div class="sensor-card-top">
        <span class="sensor-name">${s.name}</span>
        <span class="sensor-unit">${s.unit}</span>
      </div>
      <div class="sensor-value">${v.toFixed(s.key==='ph'?2:1)}</div>
      <div class="sensor-bar"><div class="sensor-bar-fill" style="width:${pct}%"></div></div>
      <div class="sensor-range"><span>${s.min}</span><span>ideal ${s.ideal[0]}–${s.ideal[1]}</span><span>${s.max}</span></div>
      <span class="sensor-status ${inRange?'status-good':'status-warn'}">${inRange?'In range':'Out of range'}</span>
    `;
    grid.appendChild(card);
  });
}

// ---------- render: hero probe readouts ----------
function renderProbeReadouts(readings){
  const wrap = document.getElementById('probe-readouts');
  wrap.innerHTML = '';
  const VBW=520, VBH=620;
  SENSORS.forEach(s=>{
    const v = readings[s.key];
    const el = document.createElement('div');
    el.className = 'probe-readout';
    el.style.left = (440/VBW*100) + '%';
    el.style.top = (s.svgY/VBH*100) + '%';
    el.textContent = `${s.name.split(' ')[0]} ${v.toFixed(s.key==='ph'?2:0)}${s.key==='ph'?'':s.unit==='%'?'%':''}`;
    wrap.appendChild(el);
  });
}

// ---------- render: verdict panel ----------
function renderVerdict(score, readings){
  const circumference = 2*Math.PI*86;
  const ring = document.getElementById('score-ring-fg');
  ring.style.strokeDasharray = circumference;
  ring.style.strokeDashoffset = circumference - (score/100)*circumference;
  ring.style.stroke = score>=60 ? 'var(--crop)' : score>=40 ? 'var(--clay)' : '#a33';

  document.getElementById('score-number').textContent = score;
  const v = verdictFromScore(score);
  document.getElementById('verdict-tag').textContent = v.tag;
  document.getElementById('verdict-text').textContent = v.text;

  const chips = document.getElementById('crop-chips');
  chips.innerHTML = '';
  recommendCrops(readings).forEach(name=>{
    const chip = document.createElement('span');
    chip.className='crop-chip';
    chip.textContent = name;
    chips.appendChild(chip);
  });

  const notesEl = document.getElementById('nutrient-notes');
  notesEl.innerHTML = '';
  nutrientNotes(readings).forEach(n=>{
    const p = document.createElement('p');
    p.className='nutrient-note';
    p.textContent = n;
    notesEl.appendChild(p);
  });
}

// ---------- render: log ticker + chart ----------
function pushHistory(score, readings){
  const now = new Date();
  const label = now.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
  history.push({ label, score });
  if(history.length>20) history.shift();

  const ticker = document.getElementById('log-ticker');
  const line = document.createElement('div');
  line.textContent = `${label}  ·  pH ${readings.ph.toFixed(2)}  ·  Moisture ${readings.moisture.toFixed(0)}%  ·  N ${readings.n.toFixed(0)}  P ${readings.p.toFixed(0)}  K ${readings.k.toFixed(0)}  ·  Health ${score}`;
  ticker.prepend(line);
  while(ticker.children.length>8) ticker.removeChild(ticker.lastChild);

  if(chart){
    chart.data.labels = history.map(h=>h.label);
    chart.data.datasets[0].data = history.map(h=>h.score);
    chart.update();
  }
}

function initChart(){
  const ctx = document.getElementById('log-chart');
  chart = new Chart(ctx, {
    type:'line',
    data:{ labels:[], datasets:[{
      label:'Soil Health Index',
      data:[],
      borderColor:'#84AC63',
      backgroundColor:'rgba(132,172,99,0.12)',
      fill:true,
      tension:0.35,
      pointRadius:0,
      borderWidth:2,
    }]},
    options:{
      responsive:true,
      plugins:{ legend:{display:false} },
      scales:{
        y:{ min:0, max:100, ticks:{ color:'rgba(245,239,228,0.5)', font:{family:'JetBrains Mono', size:10} }, grid:{ color:'rgba(245,239,228,0.06)' } },
        x:{ ticks:{ color:'rgba(245,239,228,0.35)', font:{family:'JetBrains Mono', size:9}, maxTicksLimit:6 }, grid:{ display:false } }
      }
    }
  });
}

// ---------- decorative: grass + soil speckles ----------
function drawDecor(){
  const grass = document.getElementById('grass');
  let g='';
  for(let i=0;i<40;i++){
    const x = i*13+4;
    const h = 8+Math.random()*10;
    g += `<line x1="${x}" y1="80" x2="${x-2+Math.random()*4}" y2="${80-h}" stroke="#6B8E4E" stroke-width="2" stroke-linecap="round" opacity="${0.5+Math.random()*0.4}"/>`;
  }
  grass.innerHTML = g;

  const speckles = document.getElementById('speckles');
  let s='';
  for(let i=0;i<90;i++){
    const x = Math.random()*520;
    const y = 90+Math.random()*530;
    const r = 0.6+Math.random()*1.6;
    s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#F5EFE4" opacity="${0.04+Math.random()*0.08}"/>`;
  }
  speckles.innerHTML = s;
}

// ---------- main loop ----------
function tick(){
  currentReadings = readCurrentSensors(currentReadings);
  const score = scoreSoil(currentReadings);
  renderSensorGrid(currentReadings);
  renderProbeReadouts(currentReadings);
  renderVerdict(score, currentReadings);
  pushHistory(score, currentReadings);
}

document.addEventListener('DOMContentLoaded', ()=>{
  drawDecor();
  initChart();
  tick();
  setInterval(tick, 4000);
});
