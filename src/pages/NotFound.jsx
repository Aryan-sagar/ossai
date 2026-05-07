import { Link } from 'react-router-dom'
import styles from './NotFound.module.css'

export default function NotFound() {
  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <span className={`mono ${styles.code}`}>404</span>
        <h1 className={`display ${styles.title}`}>Page not found</h1>
        <p className={styles.sub}>
          This route doesn't exist in the design space.
          Try navigating back to a known scaffold.
        </p>
        <div className={styles.actions}>
          <Link to="/"      className="btn btn-primary">Back to Home</Link>
          <Link to="/demo"  className="btn btn-ghost">Open Demo</Link>
        </div>
        {/* Mini scaffold decoration */}
        <svg className={styles.deco} viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg" aria-hidden>
          <line x1="40" y1="40" x2="160" y2="40" stroke="rgba(14,207,174,0.2)" strokeWidth="1.2"/>
          <line x1="40" y1="80" x2="160" y2="80" stroke="rgba(14,207,174,0.2)" strokeWidth="1.2"/>
          <line x1="40" y1="120" x2="160" y2="120" stroke="rgba(14,207,174,0.12)" strokeWidth="1.2"/>
          <line x1="40" y1="40" x2="40"  y2="120" stroke="rgba(14,207,174,0.2)" strokeWidth="1.2"/>
          <line x1="100" y1="40" x2="100" y2="120" stroke="rgba(14,207,174,0.2)" strokeWidth="1.2"/>
          <line x1="160" y1="40" x2="160" y2="120" stroke="rgba(14,207,174,0.12)" strokeWidth="1.2"/>
          <circle cx="40"  cy="40"  r="3.5" fill="#0ecfae"/>
          <circle cx="100" cy="40"  r="4.5" fill="#0ecfae"/>
          <circle cx="160" cy="40"  r="2.5" fill="rgba(14,207,174,0.3)"/>
          <circle cx="40"  cy="80"  r="4"   fill="#0ecfae"/>
          <circle cx="100" cy="80"  r="5"   fill="#0ecfae" opacity="0.85"/>
          <circle cx="160" cy="80"  r="2.5" fill="rgba(14,207,174,0.3)"/>
          <circle cx="40"  cy="120" r="3"   fill="rgba(14,207,174,0.3)"/>
          <circle cx="100" cy="120" r="3.5" fill="rgba(14,207,174,0.3)"/>
          <circle cx="160" cy="120" r="2"   fill="rgba(14,207,174,0.15)"/>
        </svg>
      </div>
    </div>
  )
}
