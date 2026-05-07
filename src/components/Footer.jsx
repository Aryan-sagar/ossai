import { Link } from 'react-router-dom'
import styles from './Footer.module.css'

const NAV = [
  { to: '/',        label: 'Home'    },
  { to: '/demo',    label: 'Demo'    },
  { to: '/physics', label: 'Physics' },
  { to: '/about',   label: 'About'   },
]
const RESOURCES = [
  { href: 'https://github.com', label: 'GitHub' },
  { href: '#',                  label: 'Documentation' },
  { href: '#',                  label: 'Notebook (.ipynb)' },
  { href: '#',                  label: 'model_core.py' },
]
const SCIENCE = [
  { href: '#', label: 'Gibson–Ashby Theory' },
  { href: '#', label: 'Dataset (micro-CT)' },
  { href: '#', label: 'Methodology' },
  { href: '#', label: 'Validation Results' },
]

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <div className={styles.logo}>
            <span className={styles.dot} />OssAI
          </div>
          <p>ML-powered bone scaffold property prediction and inverse design. Physics-grounded, uncertainty-aware, open-source.</p>
          <div className={styles.stack}>
            {['Random Forest','SHAP','FastAPI','React'].map(t => (
              <span key={t} className={styles.stackTag}>{t}</span>
            ))}
          </div>
        </div>

        <div className={styles.col}>
          <h5>Pages</h5>
          <ul>{NAV.map(({ to, label }) => (
            <li key={to}><Link to={to}>{label}</Link></li>
          ))}</ul>
        </div>

        <div className={styles.col}>
          <h5>Science</h5>
          <ul>{SCIENCE.map(({ href, label }) => (
            <li key={label}><a href={href}>{label}</a></li>
          ))}</ul>
        </div>

        <div className={styles.col}>
          <h5>Resources</h5>
          <ul>{RESOURCES.map(({ href, label }) => (
            <li key={label}><a href={href} target="_blank" rel="noreferrer">{label}</a></li>
          ))}</ul>
        </div>
      </div>

      <div className={styles.bottom}>
        <p>© 2025 OssAI — Open-source research tool by Aryan</p>
        <p>Built with Vite · React · React Router · Chart.js</p>
      </div>
    </footer>
  )
}
