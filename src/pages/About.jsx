import { Link } from 'react-router-dom'
import styles from './About.module.css'

const TECH = [
  {
    category: 'Machine Learning',
    items: [
      { name: 'Random Forest',        desc: '500-tree ensemble, multi-output regressor for all 14 targets' },
      { name: 'XGBoost',              desc: 'Gradient boosted baseline; compared via 5-fold CV' },
      { name: 'SHAP (TreeExplainer)', desc: 'Interventional feature attribution per target' },
      { name: 'Quantile Regression',  desc: 'GBR q=0.05/0.50/0.95 for calibrated prediction intervals' },
    ],
  },
  {
    category: 'Data & Validation',
    items: [
      { name: 'Gibson–Ashby Theory',  desc: 'Power-law validation: E = C·VF^n fit per target' },
      { name: 'KDE Sampling',         desc: '50k synthetic designs via kernel density estimation on training set' },
      { name: 'Conformal-style UQ',   desc: '80th-percentile uncertainty filter for biomedical safety' },
      { name: 'Pareto Optimisation',  desc: 'Correct non-dominated sort for porosity–stiffness–strength trade-off' },
    ],
  },
  {
    category: 'Production Stack',
    items: [
      { name: 'FastAPI',    desc: '/predict, /inverse, /explain REST endpoints with Pydantic validation' },
      { name: 'Streamlit',  desc: 'Clinical dashboard — no-code interface for research teams' },
      { name: 'React + Vite', desc: 'This website — multi-page SPA with React Router v6' },
      { name: 'joblib',     desc: 'Serialised RF model with LRU-cached synthetic library loading' },
    ],
  },
]

const TIMELINE = [
  { phase: 'Phase 1', title: 'EDA',                  desc: 'Target & feature distributions, power-law checks, outlier audit' },
  { phase: 'Phase 2', title: 'Baseline Models',       desc: 'Linear, Ridge, RF single-target (y9) with 5-fold CV and OOB score' },
  { phase: 'Phase 3', title: 'Multi-output RF + XGB', desc: '5-fold CV for all 14 targets; per-target MAPE/R² comparison' },
  { phase: 'Phase 4', title: 'Uncertainty Quant.',    desc: 'Tree-variance UQ, coverage calibration, quantile regression' },
  { phase: 'Phase 5', title: 'SHAP Interpretability', desc: 'Per-target feature attribution with interventional TreeExplainer' },
  { phase: 'Phase 6', title: 'Physics Validation',    desc: 'Gibson–Ashby power-law fit; ΔR² vs baseline per target' },
  { phase: 'Phase 7', title: 'Design Space',          desc: '50k synthetic scaffolds via KDE (training-set only, no leakage)' },
  { phase: 'Phase 8', title: 'Pareto Optimisation',   desc: 'Correct 2D/3D non-dominated sort; knee-point analysis' },
  { phase: 'Phase 9', title: 'Inverse Design',        desc: 'Lookup, differential evolution, and constraint-based approaches' },
]

const RESULTS = [
  { metric: 'Mean test R²',          value: '0.972', note: 'Across all 14 targets' },
  { metric: 'Best single target',    value: '0.981', note: 'y1 (E_eff)' },
  { metric: 'Mean MAPE',             value: '3.4%',  note: 'Original-scale predictions' },
  { metric: '90% CI coverage',       value: '91.4%', note: 'y9 stiffness (calibrated)' },
  { metric: 'Inference latency',     value: '<5ms',  note: 'Single sample, CPU' },
  { metric: 'Synthetic library',     value: '50,000',note: 'KDE-sampled designs' },
]

export default function About() {
  return (
    <div className={styles.page}>
      <div className="container">

        {/* Hero */}
        <div className={styles.header}>
          <span className="section-label">About the project</span>
          <h1 className={`display ${styles.title}`}>
            Bone scaffold design,<br /><em>reimagined with ML.</em>
          </h1>
          <p className={styles.sub}>
            OssAI is a final-year B.Tech project in Metallurgical &amp; Materials Engineering at IIT Ropar.
            It applies modern machine learning to an open problem in bone tissue engineering —
            predicting the mechanical and biological properties of porous scaffolds directly from
            micro-CT microstructure features, at inference speeds that enable real-time design exploration.
          </p>
          <div className={styles.headerActions}>
            <Link to="/demo"    className="btn btn-primary">Try the Demo</Link>
            <a href="https://github.com" target="_blank" rel="noreferrer" className="btn btn-ghost">View on GitHub ↗</a>
          </div>
        </div>

        {/* Results strip */}
        <div className={styles.resultsStrip}>
          {RESULTS.map(({ metric, value, note }) => (
            <div key={metric} className={styles.resultItem}>
              <span className={`mono ${styles.resultValue}`}>{value}</span>
              <span className={styles.resultMetric}>{metric}</span>
              <span className={styles.resultNote}>{note}</span>
            </div>
          ))}
        </div>

        {/* Pipeline timeline */}
        <section className={styles.section}>
          <span className="section-label">Methodology</span>
          <h2 className="section-title">9-phase ML pipeline</h2>
          <p className="section-sub">
            The project follows a rigorous end-to-end pipeline from raw data to production deployment.
          </p>
          <div className={styles.timeline}>
            {TIMELINE.map(({ phase, title, desc }, i) => (
              <div key={phase} className={styles.timelineItem}>
                <div className={styles.timelineLeft}>
                  <span className={`mono ${styles.phaseNum}`}>{phase}</span>
                  <div className={`${styles.timelineLine} ${i === TIMELINE.length - 1 ? styles.last : ''}`} />
                </div>
                <div className={styles.timelineContent}>
                  <h4>{title}</h4>
                  <p>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Tech stack */}
        <section className={styles.section}>
          <span className="section-label">Tech Stack</span>
          <h2 className="section-title">Built with precision</h2>
          <div className={styles.techGrid}>
            {TECH.map(({ category, items }) => (
              <div key={category} className={`card ${styles.techCard}`}>
                <h3 className={styles.techCategory}>{category}</h3>
                <div className={styles.techItems}>
                  {items.map(({ name, desc }) => (
                    <div key={name} className={styles.techItem}>
                      <span className={`mono ${styles.techName}`}>{name}</span>
                      <p className={styles.techDesc}>{desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Key fixes / engineering decisions */}
        <section className={styles.section}>
          <span className="section-label">Engineering rigour</span>
          <h2 className="section-title">Key technical decisions</h2>
          <div className={styles.decisionsGrid}>
            <Decision
              tag="Bug fix"
              title="No data leakage in KDE"
              body="The synthetic library KDE is fitted on training data only (X_tr_all), not the full dataset. This prevents test-set distribution information from leaking into the 50k design library."
            />
            <Decision
              tag="Bug fix"
              title="Correct Pareto front"
              body="The original fast_pareto_front was incorrect for non-monotone objectives. Replaced with a proper O(n²) non-dominated sort for 3 objectives and a correct O(n log n) 2D algorithm."
            />
            <Decision
              tag="Performance"
              title="LRU-cached model loading"
              body="model_core.py wraps both the RF model and the 50k CSV in @lru_cache(maxsize=1), so disk reads happen once per process — cutting lookup latency from ~200ms to microseconds."
            />
            <Decision
              tag="Correctness"
              title="SHAP target parameter"
              body="explain() now takes an explicit target: int|str. Previously it silently returned shap_values[0] regardless of which property was requested — a silent correctness bug in the multi-output case."
            />
            <Decision
              tag="Validation"
              title="5-fold CV for multi-output"
              body="Phase 3 originally used a single train/test split for the multi-output models. Added proper 5-fold cross-validation with per-fold mean R² reporting across all 14 targets."
            />
            <Decision
              tag="Reproducibility"
              title="Self-contained Phase 3"
              body="vf_bins (the stratification variable) was computed in Phase 2 and silently re-used in Phase 3. Now recomputed locally so each phase runs independently without notebook-order dependency."
            />
          </div>
        </section>

        {/* Author CTA */}
        <section className={`${styles.section} ${styles.authorSection}`}>
          <div className={styles.authorCard}>
            <div className={styles.authorInfo}>
              <div className={styles.authorAvatar}>A</div>
              <div>
                <h3>Aryan</h3>
                <p>B.Tech · Metallurgical &amp; Materials Engineering · IIT Ropar · 2026</p>
                <p className={styles.authorBio}>
                  Transitioning into data science and ML engineering.
                  Focused on production-grade ML systems at the intersection of materials science and AI.
                </p>
              </div>
            </div>
            <div className={styles.authorLinks}>
              <a href="https://github.com" target="_blank" rel="noreferrer" className="btn btn-ghost">GitHub</a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="btn btn-accent-outline">LinkedIn</a>
            </div>
          </div>
        </section>

      </div>
    </div>
  )
}

function Decision({ tag, title, body }) {
  return (
    <div className={`card ${styles.decision}`}>
      <span className={`tag tag-warm ${styles.decisionTag}`}>{tag}</span>
      <h4>{title}</h4>
      <p>{body}</p>
    </div>
  )
}
