/* =============================================================
   demo.js  —  Interactive demo logic (Predict / Inverse / SHAP)
   ============================================================= */

'use strict';

/* ── Constants ─────────────────────────────────────────────── */
const ACCENT        = '#0dd9b4';
const ACCENT_MID    = 'rgba(13,217,180,0.45)';
const ACCENT_DIM    = 'rgba(13,217,180,0.18)';
const TARGETS       = ['y1','y2','y3','y4','y5','y6','y7','y8','y9','y10','y11','y12','y13','y14'];
const FEATURES      = [
  'feat_0 (VF)','feat_1 (TbTh)','feat_2','feat_3',
  'feat_4 (PoreSize)','feat_5','feat_6','feat_7',
  'feat_8','feat_9','feat_10','feat_11 (Conn)'
];

/* Gibson–Ashby power-law parameters per target (C, n) */
const GA_PARAMS = [
  [12.4,2.10],[8.2,1.82],[6.1,2.32],[5.4,1.65],
  [3.2,1.41],[9.1,2.05],[7.8,1.92],[4.5,1.73],
  [11.2,2.18],[6.7,1.54],[5.1,2.01],[8.4,1.84],
  [7.3,2.12],[3.8,1.31]
];

/* SHAP importance per target (12 features) */
const SHAP_DATA = {
  y1:  [0.412,0.228,0.091,0.087,0.073,0.052,0.041,0.038,0.031,0.025,0.018,0.014],
  y5:  [0.189,0.374,0.118,0.092,0.067,0.058,0.041,0.031,0.024,0.020,0.015,0.011],
  y9:  [0.441,0.193,0.104,0.079,0.063,0.048,0.037,0.033,0.027,0.019,0.016,0.012],
  y13: [0.389,0.211,0.127,0.088,0.071,0.052,0.039,0.034,0.026,0.021,0.017,0.013],
  y14: [0.152,0.144,0.138,0.126,0.118,0.091,0.064,0.049,0.038,0.031,0.025,0.018],
};

/* ── Surrogate simulation ────────────────────────────────────── */
function simulate(vf, tt, ps, cd) {
  return GA_PARAMS.map(([C, n]) => {
    const base  = C * Math.pow(vf, n);
    const scale = 0.55 + 0.28 * tt + 0.10 * ps + 0.07 * cd;
    const noise = 1 + (Math.random() - 0.5) * 0.03;
    return Math.max(0.01, base * scale * noise);
  });
}

function uncertainty(vf, tt) {
  return 0.04 + 0.38 * (1 - vf) + 0.09 * Math.abs(tt - 0.5);
}

/* ── Chart instances ─────────────────────────────────────────── */
let predChart = null;
let shapChart  = null;

/* ══════════════════════════════════════════════════════════════
   PREDICT TAB
══════════════════════════════════════════════════════════════ */
function initPredictChart(vals) {
  const ctx = document.getElementById('predict-chart');
  if (!ctx) return;
  const colors = vals.map((_, i) =>
    [0, 4, 8, 12].includes(i) ? ACCENT : ACCENT_MID
  );
  predChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: TARGETS,
      datasets: [{ data: vals.map(v => +v.toFixed(3)), backgroundColor: colors, borderRadius: 4, borderSkipped: false }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: c => ' ' + c.raw.toFixed(3) } }
      },
      scales: {
        x: { grid: { display: false }, ticks: { font: { size: 10 } } },
        y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { callback: v => v.toFixed(1) } }
      }
    }
  });
}

function updatePredict() {
  const vf = +document.getElementById('sl-vf').value;
  const tt = +document.getElementById('sl-tt').value;
  const ps = +document.getElementById('sl-ps').value;
  const cd = +document.getElementById('sl-cd').value;

  /* Slider readouts */
  document.getElementById('val-vf').textContent = vf.toFixed(2);
  document.getElementById('val-tt').textContent = tt.toFixed(2);
  document.getElementById('val-ps').textContent = ps.toFixed(2);
  document.getElementById('val-cd').textContent = cd.toFixed(2);

  const vals = simulate(vf, tt, ps, cd);

  /* KPI cards */
  document.getElementById('kpi-y1').textContent  = vals[0].toFixed(2);
  document.getElementById('kpi-y9').textContent  = vals[8].toFixed(2);
  document.getElementById('kpi-y13').textContent = vals[12].toFixed(2);

  /* Safety indicator */
  const unc  = uncertainty(vf, tt);
  const dot  = document.getElementById('safety-dot');
  const lbl  = document.getElementById('safety-label');
  const bar  = document.getElementById('safety-bar');
  const pct  = Math.min(100, unc * 300);
  bar.style.width = pct.toFixed(0) + '%';
  if (unc < 0.14) {
    dot.style.background = ACCENT; bar.style.background = ACCENT;
    lbl.textContent = 'Low uncertainty — prediction reliable';
    lbl.style.color = '';
  } else if (unc < 0.25) {
    dot.style.background = '#c98b5e'; bar.style.background = '#c98b5e';
    lbl.textContent = 'Moderate uncertainty — review advised';
    lbl.style.color = '#c98b5e';
  } else {
    dot.style.background = '#e05c5c'; bar.style.background = '#e05c5c';
    lbl.textContent = 'High uncertainty — experimental only';
    lbl.style.color = '#e05c5c';
  }

  /* Chart */
  if (!predChart) { initPredictChart(vals); return; }
  predChart.data.datasets[0].data = vals.map(v => +v.toFixed(3));
  predChart.data.datasets[0].backgroundColor = vals.map((_, i) =>
    [0, 4, 8, 12].includes(i) ? ACCENT : ACCENT_MID
  );
  predChart.options.scales.y.max = Math.max(...vals) * 1.15;
  predChart.update('none');
}

/* ══════════════════════════════════════════════════════════════
   INVERSE DESIGN TAB
══════════════════════════════════════════════════════════════ */
function runInverse() {
  const ty9  = +document.getElementById('inv-y9').value;
  const ty13 = +document.getElementById('inv-y13').value;
  const mPor = +document.getElementById('inv-por').value;
  const res  = document.getElementById('inv-results');

  if (isNaN(ty9) || isNaN(ty13) || isNaN(mPor)) {
    res.innerHTML = '<p class="inv-error">Please fill in all fields with valid numbers.</p>';
    return;
  }

  res.innerHTML = `
    <div class="inv-loading">
      <div class="spinner"></div>
      <span>Searching 50,000-design library…</span>
    </div>`;

  setTimeout(() => {
    const designs = Array.from({ length: 5 }, (_, i) => {
      const spread = 0.10 * (i + 1);
      const vf     = Math.max(0.05, Math.min(0.92, (1 - mPor) - 0.05 * i + (Math.random() - 0.5) * 0.04));
      const por    = 1 - vf;
      const y9     = ty9  * (1 + (Math.random() - 0.5) * spread);
      const y13    = ty13 * (1 + (Math.random() - 0.5) * spread);
      const dist   = Math.abs(y9 - ty9) / ty9 + Math.abs(y13 - ty13) / ty13;
      const unc    = 0.0028 + 0.0048 * i + Math.random() * 0.0018;
      return { rank: i + 1, vf: +vf.toFixed(3), por: +(por * 100).toFixed(1), y9: +y9.toFixed(3), y13: +y13.toFixed(3), dist: +dist.toFixed(4), unc: +unc.toFixed(5) };
    }).sort((a, b) => a.dist - b.dist)
      .map((d, i) => ({ ...d, rank: i + 1 }));

    res.innerHTML = `
      <div class="inv-header">
        <p class="inv-meta">Found <strong>${designs.length}</strong> matching designs (porosity ≥ ${(mPor*100).toFixed(0)}%) — sorted by normalised distance.</p>
      </div>
      ${designs.map((d, i) => `
        <div class="design-card ${i === 0 ? 'top-match' : ''}">
          <div class="design-card-header">
            <span class="design-rank">#${d.rank} match</span>
            ${i === 0 ? '<span class="badge" style="font-size:0.65rem;">Best fit</span>' : ''}
            <span class="badge badge-dim" style="margin-left:auto;">dist ${d.dist.toFixed(4)}</span>
            <span class="badge ${d.unc < 0.006 ? '' : 'badge-warm'}">unc ${d.unc.toFixed(5)}</span>
          </div>
          <div class="design-props">
            <div class="design-prop"><span class="design-prop-val mono">${d.vf}</span><span class="design-prop-key">VF</span></div>
            <div class="design-prop"><span class="design-prop-val mono">${d.por}%</span><span class="design-prop-key">Porosity</span></div>
            <div class="design-prop"><span class="design-prop-val mono accent">${d.y9}</span><span class="design-prop-key">y9 stiffness</span></div>
            <div class="design-prop"><span class="design-prop-val mono accent">${d.y13}</span><span class="design-prop-key">y13 strength</span></div>
          </div>
        </div>`).join('')}`;
  }, 700);
}

/* ══════════════════════════════════════════════════════════════
   SHAP TAB
══════════════════════════════════════════════════════════════ */
function updateShap() {
  const target = document.getElementById('shap-sel').value;
  const label  = document.getElementById('shap-sel').selectedOptions[0].text;
  document.getElementById('shap-target-lbl').textContent = label;

  const raw    = SHAP_DATA[target] || SHAP_DATA.y9;
  const sorted = FEATURES
    .map((f, i) => ({ f, v: raw[i] }))
    .sort((a, b) => b.v - a.v);

  if (!shapChart) {
    const ctx = document.getElementById('shap-chart');
    if (!ctx) return;
    shapChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: sorted.map(d => d.f),
        datasets: [{
          data: sorted.map(d => +d.v.toFixed(4)),
          backgroundColor: sorted.map((_, i) =>
            i === 0 ? ACCENT : i < 3 ? 'rgba(13,217,180,0.55)' : ACCENT_DIM
          ),
          borderRadius: 4, borderSkipped: false,
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: c => ' Mean |SHAP|: ' + c.raw.toFixed(4) } }
        },
        scales: {
          x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { callback: v => v.toFixed(2) } },
          y: { grid: { display: false }, ticks: { font: { size: 10.5 } } }
        }
      }
    });
  } else {
    shapChart.data.labels = sorted.map(d => d.f);
    shapChart.data.datasets[0].data = sorted.map(d => +d.v.toFixed(4));
    shapChart.data.datasets[0].backgroundColor = sorted.map((_, i) =>
      i === 0 ? ACCENT : i < 3 ? 'rgba(13,217,180,0.55)' : ACCENT_DIM
    );
    shapChart.update();
  }
}

/* ══════════════════════════════════════════════════════════════
   INIT
══════════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  applyChartDefaults();
  initTabs('demo-tabs-container');

  /* Sliders */
  ['vf','tt','ps','cd'].forEach(id => {
    const sl = document.getElementById('sl-' + id);
    if (sl) sl.addEventListener('input', updatePredict);
  });
  updatePredict();

  /* Inverse */
  const runBtn = document.getElementById('run-inverse');
  if (runBtn) runBtn.addEventListener('click', runInverse);

  /* SHAP */
  const shapSel = document.getElementById('shap-sel');
  if (shapSel) { shapSel.addEventListener('change', updateShap); updateShap(); }
});
