import { useState, useEffect, useRef, useCallback } from 'react'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement, PointElement,
  LineElement, Title, Tooltip, Legend, Filler,
} from 'chart.js'
import { Bar, Scatter } from 'react-chartjs-2'
import {
  TARGET_COLS, TARGET_LABELS, FEATURE_LABELS,
  simulatePredict, computeUncertainty, uncertaintyLevel,
  simulateInverse, SHAP_DATA,
} from '../lib/simulation'
import styles from './Demo.module.css'

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend, Filler)

const TABS = ['Predict Properties', 'Inverse Design', 'SHAP Explain']
const SHAP_TARGETS = [
  { key: 'y1',  label: 'y1 — E_eff' },
  { key: 'y5',  label: 'y5 — Anisotropy' },
  { key: 'y9',  label: 'y9 — Stiffness' },
  { key: 'y13', label: 'y13 — Strength' },
  { key: 'y14', label: 'y14 — Permeability' },
]

/* ── Chart defaults ───────────────────────────────────────────────── */
ChartJS.defaults.color          = '#7a8ba5'
ChartJS.defaults.borderColor    = 'rgba(255,255,255,0.06)'
ChartJS.defaults.font.family    = "'JetBrains Mono', monospace"
ChartJS.defaults.font.size      = 11

const ACCENT     = '#0ecfae'
const ACCENT_DIM = 'rgba(14,207,174,0.4)'

export default function Demo() {
  const [activeTab, setActiveTab] = useState(0)

  return (
    <div className={styles.page}>
      <div className="container">
        {/* Page header */}
        <div className={styles.header}>
          <span className="section-label">Interactive Demo</span>
          <h1 className={`display ${styles.title}`}>Try it live</h1>
          <p className={styles.sub}>
            Adjust parameters and see OssAI predict scaffold properties in real time.
            All computations run entirely in the browser.
          </p>
        </div>

        {/* Tabs */}
        <div className={styles.tabBar}>
          {TABS.map((label, i) => (
            <button
              key={label}
              className={`${styles.tab} ${activeTab === i ? styles.tabActive : ''}`}
              onClick={() => setActiveTab(i)}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Panel */}
        <div className={styles.panel}>
          {activeTab === 0 && <PredictPanel />}
          {activeTab === 1 && <InversePanel />}
          {activeTab === 2 && <ExplainPanel />}
        </div>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════ */
/* PREDICT PANEL                                                      */
/* ══════════════════════════════════════════════════════════════════ */
function PredictPanel() {
  const [vf, setVf] = useState(0.32)
  const [tt, setTt] = useState(0.48)
  const [ps, setPs] = useState(1.02)
  const [cd, setCd] = useState(0.61)

  const vals = simulatePredict(vf, tt, ps, cd)
  const unc  = computeUncertainty(vf, tt)
  const lvl  = uncertaintyLevel(unc)

  const chartData = {
    labels: TARGET_COLS,
    datasets: [{
      data: vals.map(v => +v.toFixed(3)),
      backgroundColor: vals.map((_, i) => (i === 8 || i === 12) ? ACCENT : ACCENT_DIM),
      borderRadius: 4,
      borderSkipped: false,
    }],
  }
  const chartOpts = {
    responsive: true, maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          title:  ctx => TARGET_LABELS[ctx[0].label] || ctx[0].label,
          label:  ctx => ' ' + ctx.raw.toFixed(3),
        },
      },
    },
    scales: {
      x: { grid: { display: false } },
      y: {
        max: Math.max(...vals) * 1.2,
        grid: { color: 'rgba(255,255,255,0.04)' },
        ticks: { callback: v => v.toFixed(1) },
      },
    },
  }

  const uncColor = lvl === 'low' ? '#0ecfae' : lvl === 'moderate' ? '#d4956a' : '#e85c5c'
  const uncMsg   = lvl === 'low' ? 'Low uncertainty — reliable prediction'
                 : lvl === 'moderate' ? 'Moderate uncertainty — review advised'
                 : 'High uncertainty — experimental only'

  return (
    <div className={styles.splitGrid}>
      {/* Controls */}
      <div className={styles.controls}>
        <h4 className={styles.controlsTitle}>Microstructure Parameters</h4>

        <SliderGroup label="Volume Fraction (VF)" value={vf} min={0.05} max={0.85} step={0.01} setValue={setVf} />
        <SliderGroup label="Trabecular Thickness (mm)" value={tt} min={0.10} max={2.00} step={0.01} setValue={setTt} />
        <SliderGroup label="Pore Size proxy (mm)" value={ps} min={0.20} max={3.00} step={0.01} setValue={setPs} />
        <SliderGroup label="Connectivity Density" value={cd} min={0.10} max={1.00} step={0.01} setValue={setCd} />

        {/* Safety badge */}
        <div className={styles.safetyBox}>
          <span className={styles.safetyLabel}>Biomedical safety filter</span>
          <div className={styles.safetyStatus}>
            <span className={styles.safetyDot} style={{ background: uncColor }} />
            <span style={{ color: uncColor, fontSize: '0.82rem' }}>{uncMsg}</span>
          </div>
        </div>

        {/* KPI trio */}
        <div className={styles.kpiGrid}>
          <KPI label="E_eff (y1)" value={vals[0].toFixed(2)} />
          <KPI label="Stiffness (y9)" value={vals[8].toFixed(2)} highlight />
          <KPI label="Strength (y13)" value={vals[12].toFixed(2)} highlight />
        </div>
      </div>

      {/* Chart */}
      <div className={styles.output}>
        <h4 className={styles.controlsTitle}>Predicted Properties — All 14 Targets</h4>
        <div className={styles.chartWrap}>
          <Bar data={chartData} options={chartOpts} />
        </div>
        <p className={styles.chartNote}>
          y9 (Stiffness) and y13 (Strength) highlighted. Hover any bar for the full property name.
        </p>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════ */
/* INVERSE DESIGN PANEL                                               */
/* ══════════════════════════════════════════════════════════════════ */
function InversePanel() {
  const [targetY9,  setTargetY9]  = useState(4.5)
  const [targetY13, setTargetY13] = useState(2.0)
  const [minPor,    setMinPor]    = useState(0.60)
  const [results,   setResults]   = useState(null)
  const [loading,   setLoading]   = useState(false)

  const handleSearch = () => {
    setLoading(true)
    setResults(null)
    setTimeout(() => {
      setResults(simulateInverse(targetY9, targetY13, minPor, 5))
      setLoading(false)
    }, 550)
  }

  return (
    <div className={styles.splitGrid}>
      <div className={styles.controls}>
        <h4 className={styles.controlsTitle}>Target Properties</h4>

        <div className={styles.inputGroup}>
          <label>Target Stiffness (y9)</label>
          <input type="number" value={targetY9} step="0.1" min="0.1" max="20"
            onChange={e => setTargetY9(+e.target.value)} />
        </div>
        <div className={styles.inputGroup}>
          <label>Target Strength (y13)</label>
          <input type="number" value={targetY13} step="0.1" min="0.1" max="10"
            onChange={e => setTargetY13(+e.target.value)} />
        </div>
        <div className={styles.inputGroup}>
          <label>Min Porosity (0–0.95)</label>
          <input type="number" value={minPor} step="0.05" min="0" max="0.95"
            onChange={e => setMinPor(+e.target.value)} />
        </div>

        <button className={`btn btn-primary ${styles.runBtn}`} onClick={handleSearch} disabled={loading}>
          {loading ? 'Searching…' : 'Search Design Library →'}
        </button>

        <p className={styles.hint}>
          Nearest-neighbour search over 50,000 synthetic designs generated via KDE sampling.
          Returns top-5 matches sorted by normalised property distance.
        </p>
      </div>

      <div className={styles.output}>
        <h4 className={styles.controlsTitle}>Matching Scaffold Designs</h4>
        {!results && !loading && (
          <p className={styles.placeholder}>Press "Search Design Library" to find matching scaffolds.</p>
        )}
        {loading && (
          <div className={styles.loadingWrap}>
            <span className={styles.spinner} />
            <span className="muted">Searching 50k-design library…</span>
          </div>
        )}
        {results && (
          <div className={styles.resultsList}>
            {results.map((d) => (
              <div key={d.rank} className={`${styles.resultCard} ${d.rank === 1 ? styles.topMatch : ''}`}>
                <div className={styles.resultHeader}>
                  <span className={styles.rank}>Rank #{d.rank} — dist {d.dist}</span>
                  <span className={`mono ${styles.uncBadge}`}>unc {d.unc}</span>
                </div>
                <div className={styles.resultProps}>
                  <Prop label="VF"      value={d.vf} />
                  <Prop label="Porosity" value={d.por + '%'} />
                  <Prop label="y9"      value={d.y9} />
                  <Prop label="y13"     value={d.y13} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════════ */
/* SHAP EXPLAIN PANEL                                                 */
/* ══════════════════════════════════════════════════════════════════ */
function ExplainPanel() {
  const [target, setTarget] = useState('y9')

  const raw    = SHAP_DATA[target] || SHAP_DATA.y9
  const paired = FEATURE_LABELS.map((f, i) => ({ f, v: raw[i] })).sort((a, b) => b.v - a.v)

  const chartData = {
    labels: paired.map(d => d.f),
    datasets: [{
      data:  paired.map(d => +d.v.toFixed(4)),
      backgroundColor: paired.map((_, i) =>
        i === 0 ? ACCENT : i < 3 ? 'rgba(14,207,174,0.55)' : 'rgba(14,207,174,0.25)'
      ),
      borderRadius: 4, borderSkipped: false,
    }],
  }
  const chartOpts = {
    indexAxis: 'y',
    responsive: true, maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: ctx => ' SHAP: ' + ctx.raw.toFixed(4) } },
    },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { callback: v => v.toFixed(2) } },
      y: { grid: { display: false } },
    },
  }

  return (
    <div>
      <div className={styles.explainHeader}>
        <div>
          <h4 className={styles.controlsTitle}>SHAP Feature Importance</h4>
          <p className={styles.hint} style={{ marginTop: '0.3rem' }}>
            Mean |SHAP| across 50 test scaffolds for target:{' '}
            <span className="accent">{SHAP_TARGETS.find(t => t.key === target)?.label}</span>
          </p>
        </div>
        <select value={target} onChange={e => setTarget(e.target.value)} className={styles.targetSel}>
          {SHAP_TARGETS.map(({ key, label }) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </div>

      <div className={styles.shapChartWrap}>
        <Bar data={chartData} options={chartOpts} />
      </div>

      <div className={styles.shapNote}>
        <strong className="accent">feat_0 (Volume Fraction)</strong> dominates mechanical properties,
        consistent with Gibson–Ashby power-law scaling (E ∝ VF²). Trabecular thickness (feat_1)
        governs anisotropy-related targets (y5). Switch targets above to explore the full SHAP landscape.
      </div>
    </div>
  )
}

/* ── Sub-components ─────────────────────────────────────────────── */
function SliderGroup({ label, value, min, max, step, setValue }) {
  return (
    <div className={styles.sliderGroup}>
      <div className={styles.sliderLabel}>
        <span>{label}</span>
        <span className={`mono ${styles.sliderVal}`}>{value.toFixed(2)}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => setValue(+e.target.value)} />
    </div>
  )
}
function KPI({ label, value, highlight }) {
  return (
    <div className={`${styles.kpi} ${highlight ? styles.kpiHighlight : ''}`}>
      <span className={`mono ${styles.kpiVal}`}>{value}</span>
      <span className={styles.kpiLabel}>{label}</span>
    </div>
  )
}
function Prop({ label, value }) {
  return (
    <div className={styles.propItem}>
      <span className={`mono ${styles.propVal}`}>{value}</span>
      <span className={styles.propKey}>{label}</span>
    </div>
  )
}
