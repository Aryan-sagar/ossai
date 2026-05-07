/* main.js — shared across all pages */
'use strict';

// ── Active nav link ────────────────────────────────────────────────────────
(function markActiveNav() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('#main-nav .nav-links a, .nav-mobile-menu a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });
})();

// ── Scroll: darken nav ─────────────────────────────────────────────────────
(function scrollNav() {
  const nav = document.getElementById('main-nav');
  if (!nav) return;
  const update = () => nav.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', update, { passive: true });
  update();
})();

// ── Mobile hamburger ───────────────────────────────────────────────────────
(function mobileMenu() {
  const btn  = document.querySelector('.nav-hamburger');
  const menu = document.querySelector('.nav-mobile-menu');
  if (!btn || !menu) return;
  btn.addEventListener('click', () => {
    const open = btn.classList.toggle('open');
    menu.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });
  menu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      btn.classList.remove('open');
      menu.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
})();

// ── Scroll-reveal (IntersectionObserver) ──────────────────────────────────
(function scrollReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        // Stagger siblings in same parent
        const siblings = [...e.target.parentElement.querySelectorAll('.reveal')];
        const idx = siblings.indexOf(e.target);
        setTimeout(() => e.target.classList.add('visible'), idx * 80);
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  els.forEach(el => io.observe(el));
})();

// ── Smooth anchor scroll (same-page #links) ────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - 80;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

// ── Toast notification (utility) ───────────────────────────────────────────
window.showToast = function(msg, type = 'info', duration = 3000) {
  const existing = document.querySelector('.oss-toast');
  if (existing) existing.remove();

  const t = document.createElement('div');
  t.className = 'oss-toast';
  t.textContent = msg;
  Object.assign(t.style, {
    position:     'fixed',
    bottom:       '2rem',
    right:        '2rem',
    background:   type === 'success' ? 'var(--accent)' : type === 'error' ? 'var(--danger)' : 'var(--bg-elevated)',
    color:        type === 'success' ? 'var(--bg)' : 'var(--text)',
    border:       '1px solid ' + (type === 'success' ? 'var(--accent-border)' : 'var(--border-med)'),
    padding:      '0.75rem 1.25rem',
    borderRadius: '8px',
    fontSize:     '0.875rem',
    fontFamily:   'var(--font-body)',
    zIndex:       '9999',
    boxShadow:    '0 4px 24px rgba(0,0,0,0.4)',
    animation:    'toastIn 0.3s ease forwards',
  });

  if (!document.getElementById('toast-style')) {
    const s = document.createElement('style');
    s.id = 'toast-style';
    s.textContent = `@keyframes toastIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}`;
    document.head.appendChild(s);
  }

  document.body.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity 0.3s'; setTimeout(() => t.remove(), 300); }, duration);
};

// ── Page entry animation ───────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  document.body.classList.add('page-enter');
});

// ── External link safety (open in new tab) ────────────────────────────────
document.querySelectorAll('a[href^="http"]').forEach(a => {
  if (!a.target) {
    a.target = '_blank';
    a.rel    = 'noopener noreferrer';
  }
});
