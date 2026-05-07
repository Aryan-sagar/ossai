/* =============================================================
   nav.js  —  Shared navigation injected on every page
   ============================================================= */

(function () {
  /* ── Determine current page for active link ──────────────── */
  const page = window.location.pathname.split('/').pop() || 'index.html';

  /* ── Inject nav HTML ─────────────────────────────────────── */
  const nav = document.getElementById('site-nav');
  if (!nav) return;

  nav.innerHTML = `
    <a class="nav-logo" href="index.html">
      <span class="nav-logo-dot"></span>OssAI
    </a>
    <ul class="nav-links">
      <li><a href="index.html"   data-page="index.html">Home</a></li>
      <li><a href="demo.html"    data-page="demo.html">Live Demo</a></li>
      <li><a href="about.html"   data-page="about.html">About</a></li>
      <li><a href="https://github.com/yourusername/ossai" target="_blank" rel="noopener">GitHub ↗</a></li>
    </ul>
    <a class="nav-cta btn" href="demo.html">Try Demo</a>
    <button class="nav-mobile-toggle" id="mobile-toggle" aria-label="Toggle navigation">
      <span></span><span></span><span></span>
    </button>
  `;

  /* ── Mark active link ─────────────────────────────────────── */
  nav.querySelectorAll('[data-page]').forEach(a => {
    if (a.dataset.page === page) a.classList.add('active');
  });

  /* ── Scroll shadow ────────────────────────────────────────── */
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });

  /* ── Mobile toggle ────────────────────────────────────────── */
  const toggle = document.getElementById('mobile-toggle');
  const links  = nav.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = links.style.display === 'flex';
      links.style.display = open ? '' : 'flex';
      links.style.flexDirection = 'column';
      links.style.position = 'absolute';
      links.style.top = 'var(--nav-h)';
      links.style.left = '0'; links.style.right = '0';
      links.style.background = 'var(--bg-card)';
      links.style.padding = '1.5rem 5vw 2rem';
      links.style.borderBottom = '1px solid var(--border)';
      if (open) { links.style.cssText = ''; }
    });
  }
})();

/* =============================================================
   footer.js  —  inject shared footer
   ============================================================= */
(function () {
  const el = document.getElementById('site-footer');
  if (!el) return;
  el.className = 'site-footer';
  el.innerHTML = `
    <div class="footer-grid">
      <div>
        <div class="nav-logo" style="font-size:1.1rem;font-weight:700;display:flex;align-items:center;gap:9px;">
          <span class="nav-logo-dot"></span>OssAI
        </div>
        <p class="footer-brand-desc">ML-powered bone scaffold property prediction and inverse design. Physics-grounded. Uncertainty-aware. Open source.</p>
      </div>
      <div class="footer-col">
        <p class="footer-col-title">Platform</p>
        <ul>
          <li><a href="demo.html#predict">Predict Properties</a></li>
          <li><a href="demo.html#inverse">Inverse Design</a></li>
          <li><a href="demo.html#explain">SHAP Explain</a></li>
          <li><a href="about.html#pareto">Pareto Fronts</a></li>
          <li><a href="about.html#api">API Docs</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <p class="footer-col-title">Research</p>
        <ul>
          <li><a href="about.html#physics">Gibson–Ashby Theory</a></li>
          <li><a href="about.html#dataset">Dataset</a></li>
          <li><a href="about.html#methodology">Methodology</a></li>
          <li><a href="about.html#validation">Validation</a></li>
          <li><a href="about.html#uq">Uncertainty Quantification</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <p class="footer-col-title">Resources</p>
        <ul>
          <li><a href="https://github.com/yourusername/ossai" target="_blank">GitHub ↗</a></li>
          <li><a href="about.html#docs">Documentation</a></li>
          <li><a href="about.html#notebook">Notebook</a></li>
          <li><a href="about.html#citation">Cite This Work</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <p>© 2025 OssAI — open-source research tool. MIT License.</p>
      <div class="footer-tech-pills">
        <span class="tech-pill">Random Forest</span>
        <span class="tech-pill">SHAP</span>
        <span class="tech-pill">FastAPI</span>
        <span class="tech-pill">Streamlit</span>
        <span class="tech-pill">Gibson–Ashby</span>
      </div>
    </div>
  `;
})();

/* =============================================================
   utils.js  —  scroll reveal + tab switcher
   ============================================================= */

/* Scroll reveal */
(function () {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
})();

/* Tab switcher — generic, used on demo.html and about.html */
function initTabs(tabsContainerId) {
  const container = document.getElementById(tabsContainerId);
  if (!container) return;
  const btns   = container.querySelectorAll('.tab-btn');
  const panels = container.querySelectorAll('.tab-panel');

  function activate(idx) {
    btns.forEach((b, i) => b.classList.toggle('active', i === idx));
    panels.forEach((p, i) => p.classList.toggle('active', i === idx));
    /* Update URL hash without scroll */
    const id = btns[idx].dataset.tab;
    if (id) history.replaceState(null, '', '#' + id);
  }

  btns.forEach((b, i) => b.addEventListener('click', () => activate(i)));

  /* Activate from URL hash */
  const hash = window.location.hash.slice(1);
  const fromHash = [...btns].findIndex(b => b.dataset.tab === hash);
  activate(fromHash >= 0 ? fromHash : 0);
}

/* Chart.js global defaults */
function applyChartDefaults() {
  if (!window.Chart) return;
  Chart.defaults.color            = '#6e82a0';
  Chart.defaults.borderColor      = 'rgba(255,255,255,0.07)';
  Chart.defaults.font.family      = "'JetBrains Mono', monospace";
  Chart.defaults.font.size        = 11;
  Chart.defaults.plugins.tooltip.backgroundColor = 'rgba(12,26,46,0.95)';
  Chart.defaults.plugins.tooltip.borderColor      = 'rgba(13,217,180,0.3)';
  Chart.defaults.plugins.tooltip.borderWidth      = 1;
  Chart.defaults.plugins.tooltip.padding          = 10;
  Chart.defaults.plugins.tooltip.titleColor       = '#e8e2d4';
  Chart.defaults.plugins.tooltip.bodyColor        = '#6e82a0';
}
