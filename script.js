/* =====================================================
   ICETAI 2025 – Premium JavaScript
   Features: Canvas particles, Custom cursor, Page loader,
   Navbar + progress, Theme, Countdown, Scroll reveal,
   Counter animation, Hamburger, Back-to-top, Active nav
   ===================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initLoader();
  initCursor();
  initNavbar();
  initTheme();
  initCountdown();
  initScrollReveal();
  initCounters();
  initHamburger();
  initBackToTop();
  initSmoothScroll();
});

/* =====================================================
   PAGE LOADER
   ===================================================== */
function initLoader() {
  const loader = document.getElementById('pageLoader');
  const fill   = document.getElementById('loaderFill');
  if (!loader) return;

  let w = 0;
  const interval = setInterval(() => {
    w += Math.random() * 12 + 4;
    if (w >= 100) {
      w = 100;
      clearInterval(interval);
      setTimeout(() => {
        loader.classList.add('hidden');
        // Init canvas after loader hides
        initHeroCanvas();
      }, 300);
    }
    if (fill) fill.style.width = w + '%';
  }, 60);
}

/* =====================================================
   HERO CANVAS — floating particles
   ===================================================== */
function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let W, H, particles;

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x  = Math.random() * W;
      this.y  = Math.random() * H;
      this.r  = Math.random() * 1.5 + 0.3;
      this.vx = (Math.random() - 0.5) * 0.25;
      this.vy = (Math.random() - 0.5) * 0.25 - 0.1;
      // Gold or blue-ish
      this.gold = Math.random() > 0.5;
      this.alpha = Math.random() * 0.5 + 0.15;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.y < -10 || this.x < -10 || this.x > W + 10) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = this.gold
        ? `rgba(200,150,62,${this.alpha})`
        : `rgba(77,170,255,${this.alpha * 0.6})`;
      ctx.fill();
    }
  }

  function build() {
    particles = Array.from({ length: 120 }, () => new Particle());
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });

    // Draw connections for nearby gold particles
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i], b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(200,150,62,${0.06 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(tick);
  }

  resize();
  build();
  tick();
  window.addEventListener('resize', () => { resize(); build(); });
}

/* =====================================================
   CUSTOM CURSOR
   ===================================================== */
function initCursor() {
  const dot  = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  if (!dot || !ring) return;

  let mx = 0, my = 0, rx = 0, ry = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.left  = mx + 'px';
    dot.style.top   = my + 'px';
  });

  (function animRing() {
    rx += (mx - rx) * 0.14;
    ry += (my - ry) * 0.14;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(animRing);
  })();

  // Grow ring on hoverable elements
  document.querySelectorAll('a, button, .track-card, .spk-card, .reg-card').forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('hovered'));
    el.addEventListener('mouseleave', () => ring.classList.remove('hovered'));
  });
}

/* =====================================================
   NAVBAR — sticky + reading progress
   ===================================================== */
function initNavbar() {
  const nav  = document.getElementById('navbar');
  const prog = document.getElementById('navProgress');
  if (!nav) return;

  function update() {
    const scrolled = window.scrollY > 60;
    nav.classList.toggle('scrolled', scrolled);

    if (prog) {
      const docH   = document.documentElement.scrollHeight - window.innerHeight;
      const pct    = docH > 0 ? (window.scrollY / docH) * 100 : 0;
      prog.style.width = pct + '%';
    }
  }

  window.addEventListener('scroll', update, { passive: true });
  update();

  // Highlight active nav link on scroll
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav-link');

  const sObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(l => {
          l.classList.toggle('active', l.getAttribute('href') === `#${e.target.id}`);
        });
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => sObs.observe(s));
}

/* =====================================================
   THEME TOGGLE
   ===================================================== */
function initTheme() {
  const btn  = document.getElementById('themeToggle');
  const icon = document.getElementById('themeIcon');
  const html = document.documentElement;
  if (!btn) return;

  const saved = localStorage.getItem('icetai-theme') || 'dark';
  applyTheme(saved);

  btn.addEventListener('click', () => {
    applyTheme(html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  function applyTheme(t) {
    html.setAttribute('data-theme', t);
    localStorage.setItem('icetai-theme', t);
    if (icon) icon.className = t === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
  }
}

/* =====================================================
   COUNTDOWN TIMER
   ===================================================== */
function initCountdown() {
  const dEl = document.getElementById('days');
  const hEl = document.getElementById('hours');
  const mEl = document.getElementById('minutes');
  const sEl = document.getElementById('seconds');
  if (!dEl) return;

  // Conference: December 5, 2025 09:00 IST
  const TARGET = new Date('2025-12-05T09:00:00+05:30').getTime();

  function pad(n, l = 2) { return String(n).padStart(l, '0'); }

  function tick() {
    const diff = TARGET - Date.now();
    if (diff <= 0) {
      [dEl, hEl, mEl, sEl].forEach(el => { if (el) el.textContent = '00'; });
      if (dEl) dEl.textContent = '000';
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);

    if (dEl) dEl.textContent = pad(d, 3);
    if (hEl) hEl.textContent = pad(h);
    if (mEl) mEl.textContent = pad(m);
    if (sEl) sEl.textContent = pad(s);
  }

  tick();
  setInterval(tick, 1000);
}

/* =====================================================
   SCROLL REVEAL
   ===================================================== */
function initScrollReveal() {
  const els = document.querySelectorAll('.scroll-reveal');
  if (!els.length) return;

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  els.forEach(el => obs.observe(el));
}

/* =====================================================
   COUNTER ANIMATION
   ===================================================== */
function initCounters() {
  const counters = document.querySelectorAll('[data-target]');
  if (!counters.length) return;

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        animateNum(e.target);
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => obs.observe(el));
}

function animateNum(el) {
  const target = parseInt(el.dataset.target, 10);
  const dur    = 2200;
  const start  = performance.now();

  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  function step(now) {
    const t = Math.min((now - start) / dur, 1);
    el.textContent = Math.round(easeOut(t) * target);
    if (t < 1) requestAnimationFrame(step);
    else el.textContent = target;
  }
  requestAnimationFrame(step);
}

/* =====================================================
   HAMBURGER MENU
   ===================================================== */
function initHamburger() {
  const ham   = document.getElementById('hamburger');
  const links = document.getElementById('navLinks');
  if (!ham || !links) return;

  ham.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    ham.classList.toggle('active', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  links.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      links.classList.remove('open');
      ham.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  document.addEventListener('click', e => {
    if (!ham.contains(e.target) && !links.contains(e.target)) {
      links.classList.remove('open');
      ham.classList.remove('active');
      document.body.style.overflow = '';
    }
  });
}

/* =====================================================
   BACK TO TOP
   ===================================================== */
function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 500);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* =====================================================
   SMOOTH SCROLL — anchor links
   ===================================================== */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const href = a.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}
