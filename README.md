# OssAI — Bone Scaffold Intelligence Platform

> ML-powered bone scaffold property prediction and inverse design.  
> Physics-validated · Uncertainty-aware · Open-source

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)](https://vitejs.dev)
[![React Router](https://img.shields.io/badge/React_Router-v6-CA4245?logo=reactrouter&logoColor=white)](https://reactrouter.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## What is OssAI?

OssAI is a final-year B.Tech project in Metallurgical & Materials Engineering at IIT Ropar.
It applies modern machine learning to bone tissue engineering — predicting 14 mechanical and
biological properties of porous scaffolds directly from micro-CT microstructure features.

**Key results:**
- Mean test R² = **0.972** across all 14 targets
- Inference latency **< 5ms** per sample (CPU)
- 50,000-design synthetic library for inverse lookup
- Gibson–Ashby power-law physics validation

---

## The Routing Bug — Root Cause & Fix

### What was wrong

The original project was a **single HTML file** (`ossai.html`) where all "navigation" was
implemented as same-page anchor scrolling (`href="#demo"`, `href="#physics"`) and
JavaScript tab-switching. There was no real routing — every "button" just scrolled within
the same page.

```html
<!-- OLD — all pointing at anchors on the same page -->
<a href="#demo">Launch Demo</a>
<a href="#physics">See the Science</a>
<button onclick="document.getElementById('demo').scrollIntoView()">Try Demo</button>
```

### The fix

Refactored into a proper **Vite + React + React Router v6** multi-page SPA:

```
/ (Home)      → full landing page
/demo         → interactive 3-tab demo (Predict, Inverse Design, SHAP)
/physics      → physics validation + Gibson-Ashby chart
/about        → methodology, tech stack, author
*             → custom 404 page
```

Every link now uses React Router's `<Link>` and `<NavLink>` — no anchor hacks:

```jsx
// NEW — proper React Router navigation
import { Link, NavLink } from 'react-router-dom'

<Link to="/demo">Launch Demo</Link>
<NavLink to="/physics" className={({ isActive }) => isActive ? styles.active : ''}>
  Physics
</NavLink>
```

`ScrollToTop` resets scroll position on every route change. The Nav highlights the
active route via `NavLink`'s `isActive` prop. The `*` catch-all route renders a custom
404 page instead of a blank screen on unknown URLs.

---

## Project Structure

```
ossai/
├── index.html                  # Vite HTML entry
├── vite.config.js              # Base path + React plugin
├── package.json
├── README.md
└── src/
    ├── main.jsx                # ReactDOM root + BrowserRouter
    ├── App.jsx                 # <Routes> definition + ScrollToTop
    ├── index.css               # Design tokens + global reset
    ├── components/
    │   ├── Nav.jsx             # Fixed nav with NavLink + mobile drawer
    │   ├── Nav.module.css
    │   ├── Footer.jsx          # Footer with Link-based navigation
    │   ├── Footer.module.css
    │   ├── ScaffoldSVG.jsx     # Animated 3D lattice illustration
    │   └── ScaffoldSVG.module.css
    ├── pages/
    │   ├── Home.jsx            # Landing: hero, metrics, features, how, CTA
    │   ├── Home.module.css
    │   ├── Demo.jsx            # 3-tab interactive demo
    │   ├── Demo.module.css
    │   ├── Physics.jsx         # Gibson-Ashby validation + UQ section
    │   ├── Physics.module.css
    │   ├── About.jsx           # Project overview, timeline, tech, author
    │   ├── About.module.css
    │   ├── NotFound.jsx        # 404 catch-all
    │   └── NotFound.module.css
    └── lib/
        └── simulation.js       # Gibson-Ashby surrogate + SHAP data
```

---

## Running Locally

### Prerequisites

- Node.js >= 18  
- npm >= 9

### Steps

```bash
# 1. Clone the repo
git clone https://github.com/your-username/ossai.git
cd ossai

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

```bash
# Build for production
npm run build

# Preview the production build locally
npm run preview
```

---

## Deployment

### GitHub Pages

```bash
# Install the deploy helper
npm install --save-dev gh-pages

# Add to package.json scripts:
# "predeploy": "npm run build",
# "deploy": "gh-pages -d dist"

# Deploy
npm run deploy
```

> **Note:** Set `base: '/ossai/'` in `vite.config.js` if your repo is not at the root.  
> Also use `<HashRouter>` instead of `<BrowserRouter>` for GitHub Pages, since it doesn't
> support client-side routing for deep links.

### Netlify (Recommended — supports BrowserRouter)

1. Push your code to GitHub
2. Go to [app.netlify.com](https://app.netlify.com) → "Add new site" → "Import from Git"
3. Set **Build command**: `npm run build`
4. Set **Publish directory**: `dist`
5. Add a `_redirects` file to `public/`:

```
/*    /index.html   200
```

6. Click **Deploy site**

### Vercel

```bash
npm install -g vercel
vercel
```

Follow the CLI prompts. Vercel auto-detects Vite and handles SPA routing.  
No additional config needed.

---

## ML Pipeline (Python backend)

The ML pipeline lives in the Jupyter notebook and `model_core.py`.  
See `Bone_scaffold_fixed.py` and `model_core.py` for the full implementation.

```bash
# Install Python dependencies
pip install numpy pandas scikit-learn xgboost shap joblib fastapi uvicorn streamlit

# Run the FastAPI server
uvicorn model_core:app --reload --port 8000

# Run the Streamlit dashboard
streamlit run model_core.py
```

API endpoints:
- `POST /predict`  — predict 14 properties from feature vector
- `POST /inverse`  — nearest-neighbour inverse design lookup
- `POST /explain`  — SHAP feature attribution for a target

---

## Key Engineering Decisions

| Area | Decision |
|------|----------|
| Routing | React Router v6 with `<BrowserRouter>` — proper declarative routing, no anchor hacks |
| Styling | CSS Modules per component — zero class-name collisions, co-located styles |
| State | Local `useState` per panel — no global state library needed at this scale |
| Charts | `react-chartjs-2` wrapping Chart.js — React lifecycle-aware, no manual canvas cleanup |
| Fonts | Google Fonts `Instrument Serif` + `Syne` + `JetBrains Mono` — distinctive, not Inter |
| Build | Vite 5 — sub-second HMR, tree-shaking, optimised production bundle |
| 404 | `<Route path="*">` catch-all renders a custom page instead of blank screen |

---

## License

MIT — see [LICENSE](LICENSE)

---

*Built by Aryan · IIT Ropar · 2025*
