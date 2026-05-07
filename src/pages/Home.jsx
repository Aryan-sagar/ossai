import { Link } from 'react-router-dom'
import ScaffoldSVG from '../components/ScaffoldSVG'
import styles from './Home.module.css'

const METRICS = [
  { value: '14',     label: 'Predicted properties' },
  { value: '97.2%',  label: 'Mean test R²' },
  { value: '<5ms',   label: 'Inference latency' },
  { value: '50k',    label: 'Design library size' },
]

const FEATURES = [
  {
    icon: <BarIcon />,
    title: 'Surrogate Prediction',
    desc:  'Input 35 microstructure features and get all 14 mechanical, biological, and transport properties in one inference pass — with calibrated epistemic uncertainty bounds.',
    tag:   'RF + UQ',
  },
  {
    icon: <HexIcon />,
    title: 'Inverse Design',
    desc:  'Specify target mechanical properties and let OssAI search a 50,000-design library — or run gradient-free optimisation with differential evolution.',
    tag:   'lookup + DE',
  },
  {
    icon: <GlobeIcon />,
    title: 'Physics Validation',
    desc:  'Every prediction is benchmarked against Gibson–Ashby theory. Power-law exponents, anisotropy descriptors, and porosity scaling laws are verified before output.',
    tag:   'Gibson–Ashby',
  },
  {
    icon: <RankIcon />,
    title: 'SHAP Interpretability',
    desc:  'Understand which microstructural features drive each property. Per-target SHAP analysis with interventional sampling gives actionable insight, not just a number.',
    tag:   'TreeSHAP',
  },
  {
    icon: <LineIcon />,
    title: 'Pareto Optimisation',
    desc:  'Navigate the porosity–stiffness–strength trade-off space with correct multi-objective Pareto fronts. Find knee points for maximum clinical utility.',
    tag:   'Multi-objective',
  },
  {
    icon: <GridIcon />,
    title: 'REST API & Dashboard',
    desc:  'Production-ready FastAPI endpoints for batch prediction, inverse lookup, and SHAP — plus a Streamlit dashboard for clinical teams with no coding experience.',
    tag:   'FastAPI + Streamlit',
  },
]

const STEPS = [
  { num: '01', title: 'Microstructure features',  body: 'Upload 35 features extracted from micro-CT scans — volume fraction, trabecular parameters, morphometric descriptors.' },
  { num: '02', title: 'Surrogate inference',       body: 'Random Forest surrogate predicts all 14 properties with calibrated uncertainty bands in under 5ms per sample.' },
  { num: '03', title: 'Physics check',             body: 'Predictions are cross-referenced against Gibson–Ashby bounds. High-uncertainty samples are flagged automatically.' },
  { num: '04', title: 'Inverse optimisation',      body: 'Supply clinical targets and get ranked scaffold designs with Pareto front analysis to navigate trade-offs.' },
]

export default function Home() {
  return (
    <>
      {/* ── HERO ──────────────────────────────────────────── */}
      <section className={styles.hero}>
        <div className={styles.heroBg} />
        <div className={`container ${styles.heroInner}`}>
          <div className={styles.heroText}>
            <div className={`tag fade-up fade-up-1 ${styles.eyebrow}`}>
              <span className={styles.pulse} />
              ML-powered scaffold design
            </div>
            <h1 className={`display fade-up fade-up-2 ${styles.h1}`}>
              Design <em>better</em> bone<br />scaffolds, faster.
            </h1>
            <p className={`fade-up fade-up-3 ${styles.heroSub}`}>
              OssAI predicts 14 mechanical and biological properties of porous bone scaffolds
              in milliseconds — using a physics-validated Random Forest surrogate trained on
              654 micro-CT samples.
            </p>
            <div className={`fade-up fade-up-4 ${styles.heroActions}`}>
              <Link to="/demo" className="btn btn-primary">Launch Demo</Link>
              <Link to="/physics" className="btn btn-ghost">See the science</Link>
              <a
                href="https://github.com"
                target="_blank" rel="noreferrer"
                className="btn btn-ghost"
              >
                GitHub ↗
              </a>
            </div>
          </div>
          <ScaffoldSVG />
        </div>
      </section>

      {/* ── METRICS STRIP ─────────────────────────────────── */}
      <div className={styles.metrics}>
        {METRICS.map(({ value, label }) => (
          <div key={label} className={styles.metricItem}>
            <span className={`mono ${styles.metricValue}`}>{value}</span>
            <span className={styles.metricLabel}>{label}</span>
          </div>
        ))}
      </div>

      {/* ── FEATURES ──────────────────────────────────────── */}
      <section className={`section ${styles.featuresSection}`}>
        <div className="container">
          <span className="section-label">Capabilities</span>
          <h2 className="section-title">Everything you need to design at scale</h2>
          <p className="section-sub">
            From raw microstructure parameters to clinical-ready scaffold designs — one unified platform.
          </p>
          <div className={styles.featuresGrid}>
            {FEATURES.map(({ icon, title, desc, tag }) => (
              <div key={title} className={`card ${styles.featureCard}`}>
                <div className={styles.featureIcon}>{icon}</div>
                <h3>{title}</h3>
                <p>{desc}</p>
                <span className="tag">{tag}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ──────────────────────────────────── */}
      <section className={`section ${styles.howSection}`}>
        <div className="container">
          <span className="section-label">Process</span>
          <h2 className="section-title">From scan to design in four steps</h2>
          <div className={styles.steps}>
            {STEPS.map(({ num, title, body }, i) => (
              <div key={num} className={styles.step}>
                <span className={`mono ${styles.stepNum}`}>{num}</span>
                <h4>{title}</h4>
                <p>{body}</p>
                {i < STEPS.length - 1 && <span className={styles.stepArrow}>→</span>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────── */}
      <section className={`section ${styles.ctaSection}`}>
        <div className={`container text-center ${styles.ctaInner}`}>
          <div className={styles.ctaBg} />
          <span className="section-label">Get started</span>
          <h2 className={`display ${styles.ctaTitle}`}>Ready to accelerate scaffold design?</h2>
          <p className="section-sub" style={{ margin: '0 auto 2.5rem' }}>
            OssAI is open-source and research-ready. Try the interactive demo or explore the physics behind the model.
          </p>
          <div className={styles.ctaActions}>
            <Link to="/demo"    className="btn btn-primary">Launch Demo</Link>
            <Link to="/physics" className="btn btn-ghost">Physics Validation</Link>
            <Link to="/about"   className="btn btn-ghost">About the Project</Link>
          </div>
        </div>
      </section>
    </>
  )
}

/* ── Inline icon components ───────────────────────────────────────── */
function BarIcon() {
  return <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <rect x="2" y="10" width="3" height="8" rx="1" fill="#0ecfae" opacity="0.45"/>
    <rect x="7" y="6" width="3" height="12" rx="1" fill="#0ecfae" opacity="0.7"/>
    <rect x="12" y="2" width="3" height="16" rx="1" fill="#0ecfae"/>
    <rect x="17" y="7" width="3" height="11" rx="1" fill="#0ecfae" opacity="0.55"/>
  </svg>
}
function HexIcon() {
  return <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <path d="M10 2L18 7v6l-8 5-8-5V7z" stroke="#0ecfae" strokeWidth="1.2" fill="none" opacity="0.55"/>
    <circle cx="10" cy="11" r="2.2" fill="#0ecfae"/>
  </svg>
}
function GlobeIcon() {
  return <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <circle cx="10" cy="10" r="7" stroke="#0ecfae" strokeWidth="1.2" fill="none" opacity="0.45"/>
    <path d="M10 3v14M3 10h14" stroke="#0ecfae" strokeWidth="0.8" opacity="0.3"/>
    <circle cx="10" cy="10" r="2.5" fill="#0ecfae"/>
  </svg>
}
function RankIcon() {
  return <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <rect x="2" y="4" width="16" height="3" rx="1" fill="#0ecfae" opacity="0.28"/>
    <rect x="2" y="9" width="11" height="3" rx="1" fill="#0ecfae" opacity="0.6"/>
    <rect x="2" y="14" width="7" height="3" rx="1" fill="#0ecfae"/>
  </svg>
}
function LineIcon() {
  return <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <path d="M3 14l4-5 4 3 3-6 3 4" stroke="#0ecfae" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
    <circle cx="17" cy="10" r="2" fill="#0ecfae"/>
  </svg>
}
function GridIcon() {
  return <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <rect x="3" y="3" width="6" height="6" rx="1.5" stroke="#0ecfae" strokeWidth="1.2" fill="none"/>
    <rect x="11" y="3" width="6" height="6" rx="1.5" stroke="#0ecfae" strokeWidth="1.2" fill="none" opacity="0.45"/>
    <rect x="3" y="11" width="6" height="6" rx="1.5" stroke="#0ecfae" strokeWidth="1.2" fill="none" opacity="0.45"/>
    <rect x="11" y="11" width="6" height="6" rx="1.5" fill="#0ecfae" opacity="0.7"/>
  </svg>
}
