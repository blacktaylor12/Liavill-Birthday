/* ============================================================
   LIAVILL.COM — script.js
   Cinematic Birthday Experience for Ophelia
   ============================================================ */

'use strict';

// ════════════════════════════════════════════════════════════
//  UTILITIES
// ════════════════════════════════════════════════════════════

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

const rand = (min, max) => Math.random() * (max - min) + min;
const randInt = (min, max) => Math.floor(rand(min, max));
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// ════════════════════════════════════════════════════════════
//  1. INTRO SEQUENCE
// ════════════════════════════════════════════════════════════

const Intro = (() => {
  const overlay     = $('#intro-overlay');
  const canvas      = $('#intro-canvas');
  const shootingStar = $('#shooting-star');
  const explosion   = $('#star-explosion');
  const introText   = $('#intro-text');
  const mainContent = $('#main-content');

  let ctx, W, H, animId;

  // --- Stars for intro canvas ---
  const stars = [];

  function initCanvas() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
    ctx = canvas.getContext('2d');

    stars.length = 0;
    const count = Math.floor((W * H) / 1800);
    for (let i = 0; i < count; i++) {
      stars.push({
        x:       rand(0, W),
        y:       rand(0, H),
        r:       rand(0.3, 1.6),
        alpha:   rand(0.3, 1),
        speed:   rand(0.003, 0.015),
        phase:   rand(0, Math.PI * 2),
      });
    }
  }

  function drawIntroStars(t) {
    ctx.clearRect(0, 0, W, H);

    stars.forEach(s => {
      const a = s.alpha * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 240, 220, ${a})`;
      ctx.fill();
    });

    animId = requestAnimationFrame(drawIntroStars);
  }

  // --- Sequence ---
  function run() {
    initCanvas();
    drawIntroStars(0);

    // Step 1 – shooting star after 900ms
    setTimeout(() => {
      shootingStar.classList.add('active');
    }, 900);

    // Step 2 – explosion at the midpoint
    setTimeout(() => {
      explosion.classList.add('active');
    }, 1700);

    // Step 3 – reveal intro text
    setTimeout(() => {
      introText.classList.add('visible');
    }, 2000);

    // Step 4 – hold, then fade out intro → show main
    setTimeout(() => {
      overlay.classList.add('fade-out');
      mainContent.classList.add('visible');

      setTimeout(() => {
        cancelAnimationFrame(animId);
        overlay.classList.add('hidden');
        // Kick off global star bg
        StarBg.init();
        // Kick off hero particles
        HeroParticles.init();
        // Start scroll watcher
        ScrollReveal.init();
      }, 1600);
    }, 4400);
  }

  window.addEventListener('resize', () => {
    if (!overlay.classList.contains('hidden')) initCanvas();
  });

  return { run };
})();

// ════════════════════════════════════════════════════════════
//  2. GLOBAL STAR BACKGROUND CANVAS
// ════════════════════════════════════════════════════════════

const StarBg = (() => {
  const canvas = $('#star-canvas');
  let ctx, W, H, stars = [], rafId;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function buildStars() {
    stars = [];
    const count = Math.floor((W * H) / 2200);
    for (let i = 0; i < count; i++) {
      stars.push({
        x:       rand(0, W),
        y:       rand(0, H),
        r:       rand(0.2, 1.4),
        alpha:   rand(0.15, 0.7),
        twinkle: rand(0.003, 0.012),
        phase:   rand(0, Math.PI * 2),
        color:   Math.random() > 0.8
          ? `rgba(255,210,180,`
          : `rgba(255,248,240,`,
      });
    }
  }

  let t = 0;
  function draw() {
    t++;
    ctx.clearRect(0, 0, W, H);
    stars.forEach(s => {
      const a = s.alpha * (0.5 + 0.5 * Math.sin(t * s.twinkle + s.phase));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.color + a + ')';
      ctx.fill();
    });
    rafId = requestAnimationFrame(draw);
  }

  function init() {
    ctx = canvas.getContext('2d');
    resize();
    buildStars();
    draw();
    window.addEventListener('resize', () => { resize(); buildStars(); });
  }

  return { init };
})();

// ════════════════════════════════════════════════════════════
//  3. CURSOR PARTICLE TRAIL
// ════════════════════════════════════════════════════════════

const CursorTrail = (() => {
  const canvas = $('#cursor-canvas');
  let ctx, W, H;
  const particles = [];
  let mx = -200, my = -200;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
    ctx = canvas.getContext('2d');
  }

  class Particle {
    constructor(x, y) {
      this.x    = x;
      this.y    = y;
      this.vx   = rand(-1.2, 1.2);
      this.vy   = rand(-2, 0);
      this.life = 1;
      this.decay = rand(0.02, 0.05);
      this.r    = rand(1.5, 4);
      this.hue  = rand(10, 40); // warm peach-gold range
    }

    update() {
      this.x    += this.vx;
      this.y    += this.vy;
      this.vy   += 0.04; // gravity
      this.life -= this.decay;
      this.r    *= 0.96;
    }

    draw() {
      ctx.save();
      ctx.globalAlpha = clamp(this.life, 0, 1);
      const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.r * 2);
      grad.addColorStop(0, `hsla(${this.hue}, 100%, 80%, 1)`);
      grad.addColorStop(1, `hsla(${this.hue}, 100%, 80%, 0)`);
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r * 2, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();
    }
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);

    // Spawn particle at cursor
    if (Math.random() > 0.4) {
      particles.push(new Particle(mx, my));
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      particles[i].update();
      particles[i].draw();
      if (particles[i].life <= 0) particles.splice(i, 1);
    }

    requestAnimationFrame(loop);
  }

  function init() {
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
    loop();
  }

  return { init };
})();

// ════════════════════════════════════════════════════════════
//  4. HERO FLOATING PARTICLES
// ════════════════════════════════════════════════════════════

const HeroParticles = (() => {
  const container = $('#hero-particles');
  const symbols   = ['✦', '✧', '⋆', '·', '✩', '❋', '✿', '·'];
  let particles   = [];

  function spawnParticle() {
    const el = document.createElement('div');
    el.style.cssText = `
      position: absolute;
      color: ${Math.random() > 0.5 ? 'rgba(255,184,154,0.6)' : 'rgba(240,201,122,0.5)'};
      font-size: ${rand(8, 18)}px;
      pointer-events: none;
      user-select: none;
      left: ${rand(10, 90)}%;
      top: ${rand(10, 90)}%;
      opacity: 0;
      will-change: transform, opacity;
      text-shadow: 0 0 8px currentColor;
    `;
    el.textContent = symbols[randInt(0, symbols.length)];
    container.appendChild(el);

    const duration = rand(4000, 8000);
    const startY   = parseFloat(el.style.top);
    const driftX   = rand(-60, 60);
    const driftY   = rand(-80, -30);
    let startTime  = null;

    function animate(ts) {
      if (!startTime) startTime = ts;
      const p = (ts - startTime) / duration;
      if (p >= 1) {
        el.remove();
        spawnParticle(); // replace
        return;
      }

      const fade = p < 0.2
        ? p / 0.2
        : p > 0.8
          ? (1 - p) / 0.2
          : 1;

      el.style.opacity    = fade * rand(0.4, 0.8);
      el.style.transform  = `translate(${driftX * p}px, ${driftY * p}px)`;
      requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
  }

  function init() {
    const count = window.innerWidth < 600 ? 8 : 16;
    for (let i = 0; i < count; i++) {
      setTimeout(() => spawnParticle(), i * 200);
    }
  }

  return { init };
})();

// ════════════════════════════════════════════════════════════
//  5. FINALE CANVAS — floating peach particles
// ════════════════════════════════════════════════════════════

const FinaleCanvas = (() => {
  const canvas = $('#finale-canvas');
  let ctx, W, H, particles = [], active = false, rafId;

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    W = canvas.width  = rect.width;
    H = canvas.height = rect.height;
  }

  class FinalParticle {
    constructor() { this.reset(true); }
    reset(init = false) {
      this.x     = rand(0, W);
      this.y     = init ? rand(0, H) : H + 10;
      this.vy    = rand(-0.4, -1.2);
      this.vx    = rand(-0.3, 0.3);
      this.r     = rand(1.5, 5);
      this.alpha = rand(0.2, 0.7);
      this.hue   = rand(10, 35);
      this.wave  = rand(0, Math.PI * 2);
    }
    update(t) {
      this.x    += this.vx + Math.sin(t * 0.005 + this.wave) * 0.3;
      this.y    += this.vy;
      if (this.y < -10) this.reset();
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${this.hue}, 100%, 75%, 1)`;
      ctx.shadowBlur  = this.r * 4;
      ctx.shadowColor = `hsla(${this.hue}, 100%, 75%, 0.5)`;
      ctx.fill();
      ctx.restore();
    }
  }

  let t = 0;
  function draw() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(t); p.draw(); });
    t++;
    rafId = requestAnimationFrame(draw);
  }

  function init() {
    ctx = canvas.getContext('2d');
    resize();
    const count = window.innerWidth < 600 ? 40 : 80;
    for (let i = 0; i < count; i++) particles.push(new FinalParticle());
    draw();
    window.addEventListener('resize', resize);
  }

  return { init };
})();

// ════════════════════════════════════════════════════════════
//  6. SCROLL REVEAL
// ════════════════════════════════════════════════════════════

const ScrollReveal = (() => {
  let observer;

  function init() {
    observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold:  0.12,
      rootMargin: '0px 0px -40px 0px',
    });

    $$('.reveal-up, .reveal-scale').forEach(el => observer.observe(el));
  }

  return { init };
})();

// ════════════════════════════════════════════════════════════
//  7. GALLERY MODAL
// ════════════════════════════════════════════════════════════

const Modal = (() => {
  const modal      = $('#modal');
  const modalImg   = $('#modal-img');
  const closeBtn   = $('#modal-close');
  const backdrop   = modal.querySelector('.modal-backdrop');

  function open(src) {
    modalImg.src = src;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    modal.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(() => { modalImg.src = ''; }, 400);
  }

  function init() {
    $$('.gallery-item').forEach(item => {
      item.addEventListener('click', () => {
        const img = item.querySelector('img');
        if (img) open(img.src);
      });
    });

    closeBtn.addEventListener('click', close);
    backdrop.addEventListener('click', close);

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && modal.classList.contains('open')) close();
    });
  }

  return { init };
})();

// ════════════════════════════════════════════════════════════
//  8. PARALLAX — subtle section depth
// ════════════════════════════════════════════════════════════

const Parallax = (() => {
  let scrollY = 0;
  const heroInner = $('.hero-inner');

  function update() {
    scrollY = window.scrollY;
    if (heroInner) {
      heroInner.style.transform = `translateY(${scrollY * 0.18}px)`;
    }
  }

  function init() {
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  return { init };
})();

// ════════════════════════════════════════════════════════════
//  9. QUOTE CARD 3D TILT
// ════════════════════════════════════════════════════════════

const CardTilt = (() => {
  function init() {
    $$('.quote-card, .gallery-item').forEach(card => {
      card.addEventListener('mousemove', e => {
        const rect   = card.getBoundingClientRect();
        const cx     = rect.left + rect.width  / 2;
        const cy     = rect.top  + rect.height / 2;
        const dx     = (e.clientX - cx) / (rect.width  / 2);
        const dy     = (e.clientY - cy) / (rect.height / 2);
        const rotX   = -dy * 6;
        const rotY   =  dx * 6;

        card.style.transform    = `perspective(600px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-4px)`;
        card.style.transition   = 'transform 0.1s ease';
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform  = '';
        card.style.transition = 'transform 0.5s cubic-bezier(0.34,1.56,0.64,1)';
      });
    });
  }

  return { init };
})();

// ════════════════════════════════════════════════════════════
//  10. FINALE OBSERVER — init finale canvas when in view
// ════════════════════════════════════════════════════════════

const FinaleObserver = (() => {
  function init() {
    const section = $('#finale');
    if (!section) return;

    let launched = false;
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && !launched) {
        launched = true;
        FinaleCanvas.init();
        obs.disconnect();
      }
    }, { threshold: 0.1 });

    obs.observe(section);
  }
  return { init };
})();

// ════════════════════════════════════════════════════════════
//  11. SMOOTH SCROLL — nav/anchor
// ════════════════════════════════════════════════════════════

function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const target = document.querySelector(link.getAttribute('href'));
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

// ════════════════════════════════════════════════════════════
//  BOOT — run everything
// ════════════════════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {

  // Start cursor trail immediately
  CursorTrail.init();

  // Modal is always needed
  Modal.init();

  // Smooth scroll
  initSmoothScroll();

  // Parallax
  Parallax.init();

  // Card tilt (works even before main is visible)
  CardTilt.init();

  // Finale observer
  FinaleObserver.init();

  // 🎬 Run the cinematic intro — it kicks off StarBg, HeroParticles, ScrollReveal
  Intro.run();

});
