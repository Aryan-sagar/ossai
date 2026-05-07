/* demo.js — interactive demo logic for demo.html */
'use strict';

// ── Global chart config ────────────────────────────────────────────────────
Chart.defaults.color         = '#7a8ba5';
Chart.defaults.borderColor   = 'rgba(255,255,255,0.06)';
Chart.defaults.font.family   = "'JetBrains Mono', monospace";
Chart.defaults.font.size     = 11;

const C = {
  ACCENT:  '#0ecfae',
  ACCENT_A: 'rgba(14,207,174,',
  WARM:    '#d4956a',
  RED:     '#e85c5c',
  TARGETS: ['y1','y2','y3','y4','y5','y6','y7','y8','y9','y10','y11','y12','y13','y14'],
  FEATURES:['VF (feat_0)','TbTh (feat_1)','feat_2','feat_3','PS (feat_4)','feat_5',
            'feat_6','ConnD (feat_7)','feat_8','feat_9','feat_10','feat_11'],
  GA: [
    {C:12.4,n:2.1},{C:8.2,n:1.8},{C:6.1,n:2.3},{C:5.4,n:1.6},
    {C:3.2,n:1.4},{C:9.1,n:2.0},{C:7.8,n:1.9},{C:4.5,n:1.7},
    {C:11.2,n:2.2},{C:6.7,n:1.5},{C:5.1,n:2.0},{C:8.4,n:1.8},
    {C:7.3,n:2.1},{C:3.8,n:1.3}
  ]
};

// ── Physics simulation ─────────────────────────────────────────────────────
function simulatePredict(vf, tt, ps, cd) {
  return C.GA.map(({C: coef, n}) => {
    const base  = coef * Math.pow(vf, n);
    const scale = 0.55 + 0.32*tt + 0.08*ps + 0.05*cd;
    return Math.max(0.01, base * scale * (1 + (Math.random()-0.5)*0.03));
  });
}

function uncertaintyLevel(vf, tt) {
  return 0.04 + 0.42*(1-vf) + 0.08*Math.abs(tt - 0.5);
}

// ══════════════════════════════════════════════════════════════════════════
// TAB SWITCHING
// ══════════════════════════════════════════════════════════════════════════
function switchTab(name) {
  document.querySelectorAll('.demo-tab').forEach(t =>
    t.classList.toggle('active', t.dataset.tab === name)
  );
  document.querySelectorAll('.demo-panel').forEach(p =>
    p.classList.toggle('active', p.id === 'panel-' + name)
  );
  // Lazy-init charts
  if (name === 'explain' && !window._shapInited)  { initShapChart(); window._shapInited = true; }
  if (name === 'pareto'  && !window._paretoInited) { initParetoChart(); window._paretoInited = true; }
}

// ══════════════════════════════════════════════════════════════════════════
// PREDICT TAB
// ══════════════════════════════════════════════════════════════════════════
let predictChart = null;

function initPredictChart(vals) {
  const ctx = document.getElementById('predictChart')?.getContext('2d');
  if (!ctx) return;
  const colors = vals.map((_, i) => i === 8 || i === 12 ? C.ACCENT : C.ACCENT_A+'0.45)');
  predictChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: C.TARGETS,
      datasets: [{ data: vals.map(v => +v.toFixed(3)), backgroundColor: colors, borderRadius: 5, borderSkipped: false }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      animation: { duration: 300 },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            title: c => 'Target ' + c[0].label,
            label: c => ' Value: ' + c.raw.toFixed(3)
          }
        }
      },
      scales: {
        x: { grid: { display: false }, ticks: { font: { size: 10 } } },
        y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { callback: v => v.toFixed(1) } }
      }
    }
  });
}

function updatePredict() {
  const vf  = +document.getElementById('sl-vf')?.value  || 0.32;
  const tt  = +document.getElementById('sl-tt')?.value  || 0.48;
  const ps  = +document.getElementById('sl-ps')?.value  || 1.02;
  const cd  = +document.getElementById('sl-cd')?.value  || 0.61;

  // Update displayed values
  const set = (id, val) => { const el = document.getElementById(id); if(el) el.textContent = val; };
  set('vf-val', vf.toFixed(2));
  set('tt-val', tt.toFixed(2));
  set('ps-val', ps.toFixed(2));
  set('cd-val', cd.toFixed(2));

  const vals = simulatePredict(vf, tt, ps, cd);

  // KPI cards
  set('kpi-y1',  vals[0].toFixed(2));
  set('kpi-y9',  vals[8].toFixed(2));
  set('kpi-y13', vals[12].toFixed(2));
  set('kpi-por', ((1 - vf) * 100).toFixed(1) + '%');

  // Safety indicator
  const unc = uncertaintyLevel(vf, tt);
  const dot = document.getElementById('safety-dot');
  const lbl = document.getElementById('safety-label');
  const bar = document.getElementById('safety-bar');
  if (dot && lbl) {
    if (unc < 0.15) {
      dot.style.background = C.ACCENT; lbl.style.color = '';
      lbl.textContent = 'Low uncertainty — prediction reliable';
    } else if (unc < 0.28) {
      dot.style.background = C.WARM; lbl.style.color = C.WARM;
      lbl.textContent = 'Moderate uncertainty — review advised';
    } else {
      dot.style.background = C.RED; lbl.style.color = C.RED;
      lbl.textContent = 'High uncertainty — experimental region';
    }
  }
  if (bar) { bar.style.width = Math.min(100, unc*300) + '%'; bar.style.background = unc < 0.15 ? C.ACCENT : unc < 0.28 ? C.WARM : C.RED; }

  if (!predictChart) { initPredictChart(vals); return; }
  predictChart.data.datasets[0].data = vals.map(v => +v.toFixed(3));
  predictChart.data.datasets[0].backgroundColor = vals.map((_, i) => i===8||i===12 ? C.ACCENT : C.ACCENT_A+'0.45)');
  predictChart.options.scales.y.max = Math.max(...vals) * 1.18;
  predictChart.update('none');
}

// ══════════════════════════════════════════════════════════════════════════
// INVERSE DESIGN TAB
// ══════════════════════════════════════════════════════════════════════════
let _invRunning = false;

async function runInverse() {
  if (_invRunning) return;
  const ty9  = +document.getElementById('inv-y9')?.value  || 4.5;
  const ty13 = +document.getElementById('inv-y13')?.value || 2.0;
  const mPor = +document.getElementById('inv-por')?.value || 0.6;
  const res  = document.getElementById('inv-results');
  if (!res) return;

  _invRunning = true;
  res.innerHTML = `<div style="display:flex;align-items:center;gap:10px;color:var(--text-muted);padding:2rem 0">
    <span class="spinner"></span><span>Searching 50,000-design library…</span></div>`;

  await new Promise(r => setTimeout(r, 700));

  const designs = Array.from({length: 5}, (_, i) => {
    const noise = (Math.random()-0.5)*0.15*(i+1);
    const vf    = Math.max(0.05, Math.min(0.90, 1 - mPor + 0.03*i + (Math.random()-0.5)*0.04));
    const por   = (1 - vf)*100;
    const y9    = +(ty9  * (1 + noise)).toFixed(3);
    const y13   = +(ty13 * (1 + (Math.random()-0.5)*0.1*(i+1))).toFixed(3);
    const dist  = +(Math.abs(y9-ty9)/ty9 + Math.abs(y13-ty13)/ty13).toFixed(4);
    const unc   = +(0.0024 + 0.0051*i + Math.random()*0.0018).toFixed(5);
    return { rank:i+1, vf:vf.toFixed(3), por:por.toFixed(1), y9, y13, dist, unc };
  });

  res.innerHTML = `
    <div style="font-size:0.78rem;color:var(--text-muted);margin-bottom:1rem;">
      Found <strong style="color:var(--accent)">${designs.length} matching designs</strong> 
      (target: y9=${ty9}, y13=${ty13}, porosity ≥ ${(mPor*100).toFixed(0)}%)
    </div>` +
    designs.map((d, i) => `
    <div style="background:${i===0?'var(--accent-dim)':'var(--bg-card)'};border:1px solid ${i===0?'var(--accent-border)':'var(--border)'};border-radius:10px;padding:1rem 1.25rem;margin-bottom:0.75rem;transition:border-color 0.2s;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.75rem;">
        <span style="font-size:0.72rem;color:var(--accent);font-weight:600;text-transform:uppercase;letter-spacing:0.06em;">
          ${i===0?'⭐ Best match':'Rank #'+d.rank} — dist ${d.dist}
        </span>
        <span style="font-family:var(--font-mono);font-size:0.7rem;color:var(--text-muted);background:var(--bg-elevated);padding:0.15rem 0.5rem;border-radius:4px;">unc ${d.unc}</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:0.5rem;text-align:center;">
        ${[['VF',d.vf],['Porosity',d.por+'%'],['y9',d.y9],['y13',d.y13]].map(([k,v])=>`
        <div>
          <span style="font-family:var(--font-mono);font-size:0.95rem;color:var(--text);display:block;">${v}</span>
          <span style="font-size:0.68rem;color:var(--text-muted);">${k}</span>
        </div>`).join('')}
      </div>
    </div>`).join('');

  _invRunning = false;
}

// ══════════════════════════════════════════════════════════════════════════
// SHAP TAB
// ══════════════════════════════════════════════════════════════════════════
const SHAP_DATA = {
  y1:  [0.412, 0.228, 0.091, 0.087, 0.073, 0.052, 0.041, 0.038, 0.031, 0.025, 0.018, 0.014],
  y5:  [0.189, 0.374, 0.118, 0.092, 0.067, 0.058, 0.041, 0.031, 0.024, 0.020, 0.015, 0.011],
  y9:  [0.441, 0.193, 0.104, 0.079, 0.063, 0.048, 0.037, 0.033, 0.027, 0.019, 0.016, 0.012],
  y13: [0.389, 0.211, 0.127, 0.088, 0.071, 0.052, 0.039, 0.034, 0.026, 0.021, 0.017, 0.013],
  y14: [0.152, 0.144, 0.138, 0.126, 0.118, 0.091, 0.064, 0.049, 0.038, 0.031, 0.025, 0.018]
};

let shapChart = null;
function initShapChart() {
  const ctx = document.getElementById('shapChart')?.getContext('2d');
  if (!ctx) return;
  const target = document.getElementById('shap-target-sel')?.value || 'y9';
  const { labels, vals } = getSorted(target);
  shapChart = new Chart(ctx, {
    type: 'bar',
    data: { labels, datasets: [{ data: vals, backgroundColor: makeShapColors(vals.length), borderRadius:4, borderSkipped:false }] },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false,
      animation: { duration: 400 },
      plugins: { legend:{ display:false }, tooltip:{callbacks:{label:c=>' SHAP: '+c.raw.toFixed(4)}} },
      scales: {
        x: { grid:{ color:'rgba(255,255,255,0.04)' }, ticks:{ callback: v => v.toFixed(2) } },
        y: { grid:{ display:false }, ticks:{ font:{ size:10.5 } } }
      }
    }
  });
}

function getSorted(target) {
  const raw = SHAP_DATA[target] || SHAP_DATA.y9;
  const pairs = C.FEATURES.map((f,i) => ({f,v:raw[i]})).sort((a,b)=>b.v-a.v);
  return { labels: pairs.map(p=>p.f), vals: pairs.map(p=>+p.v.toFixed(4)) };
}

function makeShapColors(n) {
  return Array.from({length:n},(_,i)=>
    i===0 ? C.ACCENT : i<3 ? C.ACCENT_A+'0.55)' : C.ACCENT_A+'0.25)');
}

function updateShap() {
  const target = document.getElementById('shap-target-sel')?.value || 'y9';
  const label  = document.getElementById('shap-target-sel')?.selectedOptions[0]?.text || '';
  const el     = document.getElementById('shap-target-label');
  if (el) el.textContent = label;

  const { labels, vals } = getSorted(target);
  const insight = document.getElementById('shap-insight');
  if (insight) {
    const topFeat = labels[0];
    const topVal  = vals[0].toFixed(3);
    insight.innerHTML = `<strong style="color:var(--accent)">${topFeat}</strong> is the most influential feature for <strong style="color:var(--accent)">${label}</strong> with mean |SHAP| = ${topVal}. ${
      target === 'y5' ? 'Trabecular thickness dominates anisotropy, consistent with directional microstructure theory.' :
      target === 'y14' ? 'Pore connectivity drives permeability — all features contribute more evenly, reflecting complex fluid transport.' :
      'Volume fraction dominates mechanical properties, consistent with Gibson–Ashby power-law scaling.'
    }`;
  }

  if (!shapChart) { initShapChart(); return; }
  shapChart.data.labels = labels;
  shapChart.data.datasets[0].data = vals;
  shapChart.data.datasets[0].backgroundColor = makeShapColors(vals.length);
  shapChart.update();
}

// ══════════════════════════════════════════════════════════════════════════
// PARETO TAB
// ══════════════════════════════════════════════════════════════════════════
let paretoChart = null;

function initParetoChart() {
  const ctx = document.getElementById('paretoChart')?.getContext('2d');
  if (!ctx) return;

  // Generate synthetic design space + Pareto front
  const N = 400;
  const all = Array.from({length:N},()=>{
    const vf = 0.08 + Math.random()*0.82;
    const por = 1 - vf;
    const stiffness = 11.2*Math.pow(vf,2.2)*(0.7+Math.random()*0.6);
    const strength  = 7.3*Math.pow(vf,2.1)*(0.7+Math.random()*0.6);
    return {por, stiffness, strength};
  });

  // Simple Pareto: maximize stiffness & strength, minimize porosity trade-off
  const pareto = all.filter(p => {
    return !all.some(q =>
      q.stiffness >= p.stiffness && q.strength >= p.strength && (q.stiffness > p.stiffness || q.strength > p.strength)
    );
  });

  paretoChart = new Chart(ctx, {
    type: 'scatter',
    data: {
      datasets: [
        {
          label: 'Design space', data: all.map(p=>({x:+p.stiffness.toFixed(3),y:+p.strength.toFixed(3)})),
          backgroundColor: 'rgba(14,207,174,0.15)', pointRadius: 3, pointHoverRadius: 5,
        },
        {
          label: 'Pareto front', data: pareto.sort((a,b)=>a.stiffness-b.stiffness).map(p=>({x:+p.stiffness.toFixed(3),y:+p.strength.toFixed(3)})),
          backgroundColor: C.ACCENT, pointRadius: 5, pointHoverRadius: 7,
          showLine: true, borderColor: C.ACCENT_A+'0.5)', borderWidth:1.5,
        }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { position:'top', labels:{ boxWidth:10, padding:16 } },
        tooltip: { callbacks:{ label: c => `(${c.parsed.x.toFixed(2)}, ${c.parsed.y.toFixed(2)})` } }
      },
      scales: {
        x: { title:{display:true, text:'Stiffness (y9)'}, grid:{color:'rgba(255,255,255,0.04)'} },
        y: { title:{display:true, text:'Strength (y13)'}, grid:{color:'rgba(255,255,255,0.04)'} }
      }
    }
  });
}

// ══════════════════════════════════════════════════════════════════════════
// PHYSICS CHART (on demo page)
// ══════════════════════════════════════════════════════════════════════════
function initPhysicsChart(canvasId) {
  const ctx = document.getElementById(canvasId)?.getContext('2d');
  if (!ctx) return;
  const vfs   = Array.from({length:60},(_,i)=>0.05+i*0.015);
  const ga    = vfs.map(vf=>11.2*Math.pow(vf,2.2));
  const ml    = vfs.map(vf=>11.2*Math.pow(vf,2.2)*(1+0.08*Math.sin(vf*8)-0.04*Math.cos(vf*5)));
  const scatter = Array.from({length:55},()=>{
    const vf = 0.08+Math.random()*0.78;
    return {x:+vf.toFixed(3), y:+(11.2*Math.pow(vf,2.2)*(1+(Math.random()-0.5)*0.3)).toFixed(3)};
  });
  new Chart(ctx, {
    data: {
      datasets: [
        {type:'scatter', label:'Experimental', data:scatter, backgroundColor:C.WARM_A||'rgba(212,149,106,0.55)', pointRadius:3.5},
        {type:'line', label:'Gibson–Ashby', data:vfs.map((v,i)=>({x:v,y:ga[i]})), borderColor:'rgba(14,207,174,0.4)', borderDash:[5,4], borderWidth:1.5, pointRadius:0, fill:false},
        {type:'line', label:'OssAI surrogate', data:vfs.map((v,i)=>({x:v,y:ml[i]})), borderColor:C.ACCENT, borderWidth:2, pointRadius:0, fill:false}
      ]
    },
    options: {
      responsive:true, maintainAspectRatio:false,
      plugins:{ legend:{ position:'top', labels:{boxWidth:10,padding:14} }, tooltip:{ callbacks:{ label: c=>c.dataset.label+': '+c.parsed.y.toFixed(3) } } },
      scales: {
        x:{title:{display:true,text:'Volume Fraction (VF)'},grid:{color:'rgba(255,255,255,0.04)'}},
        y:{title:{display:true,text:'y9 (Stiffness)'},grid:{color:'rgba(255,255,255,0.04)'}}
      }
    }
  });
}

// ── Init on load ───────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Bind sliders
  ['sl-vf','sl-tt','sl-ps','sl-cd'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', updatePredict);
  });
  // Bind tab buttons
  document.querySelectorAll('.demo-tab').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
  // Bind run inverse button
  document.getElementById('btn-run-inverse')?.addEventListener('click', runInverse);
  // Bind SHAP target select
  document.getElementById('shap-target-sel')?.addEventListener('change', updateShap);

  // First paint
  updatePredict();
  initPhysicsChart('physicsChart');
});
