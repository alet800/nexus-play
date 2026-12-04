/* ══════════════════════════════════════════════════════════════
   NEXUS PLAY — GSAP + Lenis Animation Layer
   Dipisah dari logic utama agar bersih dan mudah diatur.
   ══════════════════════════════════════════════════════════════ */

(function () {

  /* ── 0. Reduced motion check ──────────────────────────────── */
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── 1. LENIS SMOOTH SCROLL ──────────────────────────────── */
  let lenis;

  function initLenis() {
    lenis = new Lenis({
      duration: 1.3,
      easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),  // expo ease out
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.4,
      infinite: false,
    });

    /* Sync Lenis with GSAP ticker + ScrollTrigger for smooth coexistence */
    if (typeof ScrollTrigger !== 'undefined') {
      lenis.on('scroll', ScrollTrigger.update);
    }
    gsap.ticker.add(time => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    /* Expose globally so script.js can call lenis.scrollTo */
    window._lenis = lenis;
  }

  /* ── 2. SCROLL PROGRESS BAR ──────────────────────────────── */
  function initProgressBar() {
    const bar = document.getElementById('bar');
    if (!bar) return;
    lenis.on('scroll', ({ progress }) => {
      gsap.set(bar, { scaleX: progress, transformOrigin: 'left' });
    });
  }

  /* ── 3. NAVBAR SCROLL BEHAVIOUR ─────────────────────────── */
  function initNav() {
    const nav = document.getElementById('nav');
    if (!nav) return;

    let lastY = 0;
    lenis.on('scroll', ({ scroll }) => {
      nav.classList.toggle('sm', scroll > 48);
      /* hide nav on scroll down, show on scroll up */
      const dir = scroll - lastY;
      if (scroll > 160) {
        gsap.to(nav, {
          y: dir > 0 ? -nav.offsetHeight : 0,
          duration: .45, ease: 'power2.out', overwrite: true,
        });
      } else {
        gsap.to(nav, { y: 0, duration: .3, ease: 'power2.out', overwrite: true });
      }
      lastY = scroll;
    });
  }

  /* ── 4. PARALLAX ON SVG RING & HERO SILHOUETTES ──────────── */
  function initParallax() {
    const big   = document.querySelector('.big');
    const stick = document.querySelector('.hero-stick');
    const ps5   = document.querySelector('.hero-ps5');
    if (!big && !stick && !ps5) return;
    lenis.on('scroll', ({ scroll }) => {
      if (big)   gsap.set(big,   { y: scroll * 0.13 });
      if (stick) gsap.set(stick, { y: scroll * 0.05 });
      if (ps5)   gsap.set(ps5,   { y: scroll * 0.09 });
    });
  }

  /* ── 5. HERO ENTRANCE ────────────────────────────────────── */
  function heroEntrance() {
    const tl = gsap.timeline({ delay: .15 });

    /* HUD slides down */
    tl.from('#hud-widget', {
      y: -32, opacity: 0, duration: 1, ease: 'expo.out',
    }, 0);

    /* h1 lines mask-reveal */
    document.querySelectorAll('.ml > span').forEach((span, i) => {
      tl.to(span, {
        y: 0, duration: 1.1, ease: 'expo.out',
      }, 0.08 + i * 0.1);
    });

    /* Hero footer */
    tl.from('.hf', {
      y: 28, opacity: 0, duration: 1, ease: 'expo.out',
    }, 0.4);

    /* Hero PS5 tower + DualSense stick silhouettes emerge cleanly without colliding */
    if (document.querySelector('.hero-ps5')) {
      tl.from('.hero-ps5', {
        y: 36, scale: 0.93, opacity: 0, duration: 1.55, ease: 'expo.out',
      }, 0.14);
    }
    if (document.querySelector('.hero-stick')) {
      tl.from('.hero-stick', {
        y: 28, x: -16, scale: 0.93, opacity: 0, duration: 1.45, ease: 'expo.out',
      }, 0.24);
    }

    /* SVG orbit fades in */
    tl.from('.big', {
      scale: 0.88, opacity: 0, duration: 1.6, ease: 'expo.out',
    }, 0.1);
  }

  /* ── 6. SCROLL-TRIGGERED REVEALS ─────────────────────────── */
  function initReveal() {
    /* Generic .rv elements (kecuali .mi karena ditangani initMenuAnim) */
    document.querySelectorAll('.rv').forEach(el => {
      if (el.classList.contains('mi')) return;
      const xVal = parseFloat(getComputedStyle(el).getPropertyValue('--x')) || 0;
      const yVal = parseFloat(getComputedStyle(el).getPropertyValue('--y')) || 36;
      const delay = parseFloat(getComputedStyle(el).getPropertyValue('--d')) || 0;

      gsap.fromTo(el,
        { x: xVal, y: yVal, opacity: 0 },
        {
          x: 0, y: 0, opacity: 1,
          duration: 1,
          ease: 'expo.out',
          delay,
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            toggleActions: 'play none none none',
          },
        }
      );
    });

    /* h2 headings — word-by-word stagger (deduplicated) */
    const h2Set = new Set([
      ...document.querySelectorAll('h2.rv'),
      ...document.querySelectorAll('section h2'),
    ]);
    h2Set.forEach(h2 => {
      /* split into words manually (no SplitText plugin) */
      const words = h2.textContent.trim().split(/\s+/);
      h2.innerHTML = words
        .map(w => `<span class="word" style="display:inline-block;overflow:hidden;vertical-align:bottom;line-height:1.1"><span style="display:block">${w}</span></span>`)
        .join(' ');

      const spans = h2.querySelectorAll('.word > span');
      gsap.fromTo(spans,
        { y: '110%', skewY: 4 },
        {
          y: '0%', skewY: 0,
          duration: .9,
          stagger: .07,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: h2,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        }
      );
    });

    /* Console list items stagger */
    ScrollTrigger.create({
      trigger: '#lad',
      start: 'top 80%',
      onEnter: () => {
        gsap.from('#lad .lr', {
          x: -24, opacity: 0, duration: .7, stagger: .07, ease: 'expo.out',
        });
      },
      once: true,
    });

    /* Unit grid stagger */
    ScrollTrigger.create({
      trigger: '.ug',
      start: 'top 85%',
      onEnter: () => {
        gsap.from('.un', {
          scale: .88, opacity: 0, duration: .55, stagger: .04, ease: 'back.out(1.4)',
        });
      },
      once: true,
    });

    /* FAQ items */
    ScrollTrigger.create({
      trigger: 'details',
      start: 'top 85%',
      onEnter: () => {
        gsap.from('details', {
          y: 18, opacity: 0, duration: .6, stagger: .08, ease: 'expo.out',
        });
      },
      once: true,
    });

    /* Footer watermark slide */
    gsap.from('.wm', {
      x: -60, opacity: 0, duration: 1.4, ease: 'expo.out',
      scrollTrigger: { trigger: 'footer', start: 'top 90%' },
    });
  }

  /* ── 7. MAGNETIC BUTTONS ─────────────────────────────────── */
  function initMagnetic() {
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!fine) return;

    document.querySelectorAll('.mag').forEach(btn => {
      btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2)  * .28;
        const y = (e.clientY - r.top  - r.height / 2) * .32;
        gsap.to(btn, { x, y, duration: .4, ease: 'power2.out' });
      });
      btn.addEventListener('pointerleave', () => {
        gsap.to(btn, { x: 0, y: 0, duration: .6, ease: 'elastic.out(1,.5)' });
      });
    });
  }

  /* ── 8. CUSTOM CURSOR (GSAP-driven smooth lag) ───────────── */
  function initCursor() {
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!fine) return;

    document.documentElement.classList.add('cc');
    const cur = document.getElementById('cur');
    const lab = cur.querySelector('span');
    let mx = 0, my = 0;

    window.addEventListener('pointermove', e => {
      mx = e.clientX; my = e.clientY;
      gsap.set(cur, { opacity: 1 });
    });

    /* Smooth lag with GSAP ticker */
    gsap.ticker.add(() => {
      gsap.to(cur, {
        x: mx, y: my,
        duration: .08,
        ease: 'none',
        overwrite: true,
      });
    });

    document.addEventListener('pointerover', e => {
      const t = e.target.closest('a, button, summary, input, [data-tip]');
      cur.classList.toggle('h', !!t);
      lab.textContent = (t && t.dataset.tip) ? t.dataset.tip : '';
    });
  }

  /* ── 9. HORIZONTAL MARQUEE on footer watermark ───────────── */
  function initFooterFloat() {
    gsap.to('.wm', {
      x: 18, duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1,
    });
  }

  /* ── 10. PARTICLE CANVAS ────────────────────────────────── */
  function initParticles() {
    const cv = document.getElementById('particles');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    let W, H, pts = [];

    function resize() {
      W = cv.width  = window.innerWidth;
      H = cv.height = window.innerHeight;
      pts = Array.from({ length: 38 }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        r: Math.random() * 1.4 + .3,
        dx: (Math.random() - .5) * .28,
        dy: (Math.random() - .5) * .28,
        op: Math.random() * .5 + .08,
        dop: (Math.random() - .5) * .004,
        col: (() => {
          const t = Math.random();
          return t < .6 ? '232,196,106' : t < .8 ? '124,152,255' : '114,217,168';
        })(),
      }));
    }
    window.addEventListener('resize', resize);
    resize();

    let frame = 0;
    (function loop() {
      ctx.clearRect(0, 0, W, H);
      frame++;

      pts.forEach(p => {
        p.x += p.dx; p.y += p.dy;
        p.op += p.dop;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        if (p.op < .04 || p.op > .62) p.dop *= -1;

        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.col},${p.op})`;
        ctx.fill();

        /* soft glow halo */
        const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
        grd.addColorStop(0, `rgba(${p.col},${p.op * .3})`);
        grd.addColorStop(1, `rgba(${p.col},0)`);
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 5, 0, Math.PI * 2);
        ctx.fillStyle = grd;
        ctx.fill();
      });

      /* Connect nearby particles — every 2nd frame for perf */
      if (frame % 2 === 0) {
        for (let i = 0; i < pts.length; i++) {
          for (let j = i + 1; j < pts.length; j++) {
            const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d < 110) {
              ctx.beginPath();
              ctx.moveTo(pts[i].x, pts[i].y);
              ctx.lineTo(pts[j].x, pts[j].y);
              ctx.strokeStyle = `rgba(232,196,106,${.07 * (1 - d / 110)})`;
              ctx.lineWidth = .5;
              ctx.stroke();
            }
          }
        }
      }

      requestAnimationFrame(loop);
    })();
  }

  /* ── 11. HOVER TILT on order & ticket cards ──────────────── */
  function initTilt() {
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!fine) return;

    document.querySelectorAll('.mt, .tk2').forEach(card => {
      if (card._tilted) return;
      card._tilted = true;
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width  - .5;
        const ny = (e.clientY - r.top)  / r.height - .5;
        gsap.to(card, {
          rotateY: nx * 5,
          rotateX: -ny * 4,
          transformPerspective: 900,
          duration: .4,
          ease: 'power2.out',
        });
      });
      card.addEventListener('pointerleave', () => {
        gsap.to(card, { rotateY: 0, rotateX: 0, duration: .7, ease: 'elastic.out(1,.55)' });
      });
    });
  }

  /* ── 12. BACK TO TOP BUTTON ──────────────────────────────── */
  function initUpBtn() {
    const btn = document.getElementById('up');
    if (!btn) return;
    lenis.on('scroll', ({ scroll }) => {
      btn.classList.toggle('on', scroll > 700);
    });
    btn.addEventListener('click', () => {
      lenis.scrollTo(0, { duration: 1.6, easing: t => 1 - Math.pow(1 - t, 5) });
    });
  }

  /* ── 13. SMOOTH ANCHOR SCROLL (override script.js go()) ─── */
  function patchGo() {
    /* Override the go() function defined in script.js */
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || !lenis || a.classList.contains('logo')) return;   /* logo dipegang script.js (klik 3x = admin, 1x = teleport ke hero) */
      e.preventDefault();
      document.getElementById('nav').classList.remove('open');
      document.getElementById('bg2').setAttribute('aria-expanded', false);
      const target = document.querySelector(a.getAttribute('href'));
      if (target) lenis.scrollTo(target, { offset: -88, duration: 1.3, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    }, true); /* capture phase so it fires before script.js */
  }

  /* ── 14. SECTION-ACTIVE NAV LINKS ────────────────────────── */
  function initActiveLinks() {
    document.querySelectorAll('main > section').forEach(sec => {
      ScrollTrigger.create({
        trigger: sec,
        start: 'top 50%',
        end: 'bottom 50%',
        onToggle: self => {
          if (self.isActive) {
            document.querySelectorAll('.lk').forEach(a => {
              a.classList.toggle('on', a.getAttribute('href') === '#' + sec.id);
            });
          }
        },
      });
    });
  }

  /* ── 15. BACKDROP & SECTION SILHOUETTES (Harmony + Parallax) ── */
  function initBackdropSilhouettes() {
    /* Organic floating on fixed PlayStation geometric glyphs */
    const glyphCfg = [
      { sel: '.g-tri', dy: 14, rot: 5,  dur: 8.3 },
      { sel: '.g-cir', dy: -16, rot: -4, dur: 10.7 },
      { sel: '.g-crs', dy: 12, rot: 7,  dur: 9.1 },
      { sel: '.g-sqr', dy: -13, rot: -6, dur: 11.9 },
    ];
    glyphCfg.forEach(({ sel, dy, rot, dur }) => {
      const el = document.querySelector(sel);
      if (!el) return;
      gsap.to(el, {
        y: dy,
        rotation: `+=${rot}`,
        duration: dur,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });
    });

    /* Subtle scroll parallax on multi-plane horizon & glyphs */
    const hz = document.querySelector('.bg-horizon');
    if (hz) {
      lenis.on('scroll', ({ progress }) => {
        gsap.set(hz, { y: -progress * 26 });
      });
    }

    /* Section silhouettes: scroll-linked depth + subtle organic float on SVG */
    document.querySelectorAll('.sec-sil').forEach((wrap, i) => {
      const svg = wrap.querySelector('svg');
      if (svg) {
        gsap.to(svg, {
          y: i % 2 === 0 ? -8 : 8,
          rotation: i % 2 === 0 ? 1.3 : -1.3,
          duration: 6.4 + i * 1.1,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
        });
      }

      const sec = wrap.closest('.sec');
      if (!sec) return;

      gsap.from(wrap, {
        opacity: 0,
        scale: 0.94,
        duration: 1.25,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: sec,
          start: 'top 86%',
          toggleActions: 'play none none none',
        },
      });

      gsap.fromTo(wrap,
        { y: 18 },
        {
          y: -24,
          ease: 'none',
          scrollTrigger: {
            trigger: sec,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.2,
          },
        }
      );
    });

    /* In-flow left-column silhouettes (Sewa, Pesan, FAQ): safe float + fade without text overlap */
    document.querySelectorAll('.sec-sil--flow').forEach((wrap, i) => {
      const svg = wrap.querySelector('svg');
      if (svg) {
        gsap.to(svg, {
          y: i % 2 === 0 ? -5 : 5,
          rotation: i % 2 === 0 ? 1 : -1,
          duration: 6.8 + i * 0.9,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
        });
      }
      gsap.from(wrap, {
        opacity: 0,
        y: 18,
        scale: 0.95,
        duration: 1.15,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: wrap,
          start: 'top 90%',
          toggleActions: 'play none none none',
        },
      });
    });

    /* Desktop mouse parallax across backdrop depth planes */
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!fine) return;

    const aurora = document.querySelector('.bg-aurora');
    const glyphs = document.querySelector('.bg-glyphs');
    const qAx = aurora ? gsap.quickTo(aurora, 'x', { duration: 1.4, ease: 'power3.out' }) : null;
    const qAy = aurora ? gsap.quickTo(aurora, 'y', { duration: 1.4, ease: 'power3.out' }) : null;
    const qGx = glyphs ? gsap.quickTo(glyphs, 'x', { duration: 1.1, ease: 'power3.out' }) : null;
    const qGy = glyphs ? gsap.quickTo(glyphs, 'y', { duration: 1.1, ease: 'power3.out' }) : null;
    const qHx = hz     ? gsap.quickTo(hz,     'x', { duration: 1.6, ease: 'power3.out' }) : null;

    window.addEventListener('pointermove', e => {
      const nx = e.clientX / window.innerWidth  - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      if (qAx) { qAx(-nx * 24); qAy(-ny * 18); }
      if (qGx) { qGx(-nx * 16); qGy(-ny * 14); }
      if (qHx) { qHx(-nx * 10); }
    });
  }

  /* ── 16. ANIMATED HOUR PICKER (Chrono Dial + Pill Wave) ──── */
  const HP_CIRC = 326.726;

  function initHourPicker() {
    const wrap = document.getElementById('hpWrap');
    const orbit = document.getElementById('hpOrbit');
    const fill = document.getElementById('hpFill');
    const orb = document.getElementById('hpOrb');
    const rng = document.getElementById('rng');
    if (!wrap || !fill || !orb) return;

    const initHrs = rng ? (+rng.value || 0) : 2;
    orb.style.transform = '';

    /* Continuous chronograph outer bezel rotation */
    if (orbit) {
      gsap.to(orbit, {
        rotation: 360,
        svgOrigin: '70 70',
        duration: 48,
        ease: 'none',
        repeat: -1,
      });
    }

    /* Smooth dial sweep on first entry into viewport */
    const sweepDial = () => {
      const cur = rng ? (+rng.value || 0) : initHrs;
      const isOver = wrap.classList.contains('is-warn');
      window.animHourPicker(cur, 0, { over: isOver, newlyOver: isOver });
    };

    gsap.from('.hp-pill', {
      y: 12,
      opacity: 0,
      scale: 0.92,
      duration: .55,
      stagger: .028,
      ease: 'back.out(1.5)',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: wrap,
        start: 'top 86%',
        once: true,
      },
    });

    if (wrap.getBoundingClientRect().top > window.innerHeight * 0.9) {
      /* Start dial empty below viewport so entering #sewa performs a clean sweep */
      gsap.set(fill, { strokeDashoffset: HP_CIRC, opacity: 0 });
      gsap.set(orb,  { rotation: 0, svgOrigin: '70 70', opacity: 0 });
      ScrollTrigger.create({
        trigger: wrap,
        start: 'top 86%',
        once: true,
        onEnter: sweepDial,
      });
    } else {
      gsap.set(orb, { rotation: initHrs * 30, svgOrigin: '70 70', opacity: initHrs > 0 ? 1 : 0 });
      gsap.set(fill, { strokeDashoffset: HP_CIRC * (1 - initHrs / 12), opacity: initHrs > 0 ? 1 : 0 });
    }
  }

  window.animHourPicker = function(next, prev, opts = {}) {
    const wrap    = document.getElementById('hpWrap');
    const valEl   = document.getElementById('hpVal');
    const fill    = document.getElementById('hpFill');
    const orb     = document.getElementById('hpOrb');
    const dial    = document.getElementById('hpDialHit');
    const warnBox = document.getElementById('hpWarn');
    const warnMsg = document.getElementById('hpWarnMsg');
    const warnTag = document.getElementById('hpWarnTag');
    if (!fill || !orb) return;

    const over      = opts.over !== undefined ? !!opts.over : !!(wrap && wrap.classList.contains('is-warn'));
    const newlyOver = !!opts.newlyOver;
    const off       = HP_CIRC * (1 - next / 12);

    if (rm || typeof gsap === 'undefined') {
      if (valEl) valEl.textContent = next;
      fill.style.strokeDashoffset = off;
      fill.style.opacity = next ? 1 : 0;
      orb.style.transform = `rotate(${next * 30}deg)`;
      orb.style.opacity = next ? 1 : 0;
      return;
    }

    /* Smooth arc sweep & comet orb rotation */
    gsap.to(fill, {
      strokeDashoffset: off,
      opacity: next > 0 ? 1 : 0,
      duration: .6,
      ease: 'power3.out',
      overwrite: 'auto',
    });

    gsap.to(orb, {
      rotation: next * 30,
      svgOrigin: '70 70',
      opacity: next > 0 ? 1 : 0,
      scale: next > 0 ? 1 : 0.4,
      duration: .6,
      ease: 'power3.out',
      overwrite: 'auto',
    });

    if (next === prev && !newlyOver) {
      if (valEl) valEl.textContent = next;
      return;
    }

    /* Directional kinetic numeral flip inside dial */
    if (valEl) {
      const dir = next > prev ? 1 : -1;
      valEl.textContent = next;
      gsap.fromTo(valEl,
        { y: dir * 16, scale: 0.72, opacity: 0.2 },
        { y: 0, scale: 1, opacity: 1, duration: .38, ease: 'back.out(2.1)', overwrite: true }
      );
    }

    /* Active pill spring pop + subtle cascade on filled trail */
    const activeBtn = document.querySelector(`[data-hr="${next}"]`);
    if (activeBtn) {
      gsap.fromTo(activeBtn,
        { scale: 0.88 },
        { scale: 1, duration: .46, ease: 'elastic.out(1.15, 0.5)', overwrite: 'auto', clearProps: 'transform' }
      );
    }
    if (next > prev && next > 1) {
      const trail = [...document.querySelectorAll('.hp-pill.filled')];
      if (trail.length) {
        gsap.fromTo(trail,
          { y: -2 },
          { y: 0, duration: .32, stagger: .018, ease: 'power2.out', overwrite: 'auto', clearProps: 'transform' }
        );
      }
    }

    /* Opening-hours warning recoil & alert reveal OR discount celebration */
    const pulse = document.getElementById('hpPulse');
    const badge = document.getElementById('hpBadge');
    const hvEl  = document.getElementById('hv');

    if (over) {
      if (newlyOver && dial) {
        gsap.timeline({ overwrite: 'auto' })
          .to(dial, { x: -6, rotation: -3, duration: .07 })
          .to(dial, { x: 6,  rotation: 3,  duration: .08 })
          .to(dial, { x: -4, rotation: -2, duration: .08 })
          .to(dial, { x: 3,  rotation: 1,  duration: .07 })
          .to(dial, { x: 0,  rotation: 0,  duration: .12, ease: 'power2.out', clearProps: 'transform' });
      }
      if (newlyOver && pulse) {
        gsap.fromTo(pulse,
          { attr: { r: 50 }, opacity: 0.9, strokeWidth: 3.2 },
          { attr: { r: 74 }, opacity: 0, strokeWidth: 0.5, duration: .78, ease: 'expo.out', overwrite: true }
        );
      }
      if (warnBox && !warnBox.hidden) {
        if (newlyOver) {
          gsap.fromTo(warnBox,
            { y: 8, opacity: 0, scale: .97 },
            { y: 0, opacity: 1, scale: 1, duration: .44, ease: 'back.out(1.5)', overwrite: true, clearProps: 'transform' }
          );
        } else if (warnMsg) {
          gsap.fromTo(warnMsg,
            { x: -4, opacity: .55 },
            { x: 0, opacity: 1, duration: .28, ease: 'power2.out', overwrite: true }
          );
        }
      }
      if (warnTag && !warnTag.hidden) {
        gsap.fromTo(warnTag,
          { scale: newlyOver ? 0.72 : 0.9 },
          { scale: 1, duration: .48, ease: 'elastic.out(1.2, 0.5)', overwrite: true }
        );
      }
      if (hvEl) {
        gsap.fromTo(hvEl,
          { scale: 0.9, color: '#f28b82' },
          { scale: 1, color: '', duration: .5, ease: 'back.out(1.6)', overwrite: true }
        );
      }
    } else if (next > 3 && prev <= 3) {
      if (pulse) {
        gsap.fromTo(pulse,
          { attr: { r: 50 }, opacity: 0.85, strokeWidth: 3 },
          { attr: { r: 72 }, opacity: 0, strokeWidth: 0.4, duration: .75, ease: 'expo.out', overwrite: true }
        );
      }
      if (badge) {
        gsap.fromTo(badge,
          { scale: 0.82 },
          { scale: 1, duration: .58, ease: 'elastic.out(1.2, 0.45)', overwrite: true }
        );
      }
      if (hvEl) {
        gsap.fromTo(hvEl,
          { scale: 0.9, color: '#72d9a8' },
          { scale: 1, color: '', duration: .55, ease: 'back.out(1.8)', overwrite: true }
        );
      }
    } else if (hvEl) {
      gsap.fromTo(hvEl,
        { scale: 0.94 },
        { scale: 1, duration: .32, ease: 'power2.out', overwrite: true }
      );
    }
  };

  /* ── 17. LIVE COOKING SCENE ANIMATION ("Dimasak") ─────────── */
  let cookTls = [];

  window.initCookAnims = function() {
    cookTls.forEach(tl => tl.kill());
    cookTls = [];
    if (rm || typeof gsap === 'undefined') return;

    document.querySelectorAll('.cook-stage').forEach(stage => {
      const master = gsap.timeline();
      cookTls.push(master);

      master.from(stage, { opacity: 0, y: 12, duration: .45, ease: 'expo.out' }, 0);

      /* Chef head & toque bobbing in rhythm */
      const head = stage.querySelector('.cook-head');
      if (head) {
        cookTls.push(gsap.to(head, {
          rotation: 4, y: 2, svgOrigin: '130 58',
          duration: .46, ease: 'sine.inOut', yoyo: true, repeat: -1,
        }));
      }

      /* Chef torso subtle breathing sway */
      const torso = stage.querySelector('.cook-torso');
      if (torso) {
        cookTls.push(gsap.to(torso, {
          rotation: 2.2, y: 1.5, svgOrigin: '130 130',
          duration: .92, ease: 'sine.inOut', yoyo: true, repeat: -1,
        }));
      }

      /* Stirring spatula arm */
      const backArm = stage.querySelector('.cook-back-arm');
      if (backArm) {
        cookTls.push(gsap.to(backArm, {
          rotation: 8, x: 5, svgOrigin: '138 78',
          duration: .38, ease: 'sine.inOut', yoyo: true, repeat: -1,
        }));
      }

      /* Flickering stove flames */
      stage.querySelectorAll('.cook-flames path').forEach((fl, idx) => {
        cookTls.push(gsap.to(fl, {
          scaleY: 1.32, scaleX: .88, opacity: .72,
          svgOrigin: '254 121',
          duration: .19 + idx * .05, ease: 'sine.inOut', yoyo: true, repeat: -1,
        }));
      });

      /* Rising aromatic steam wisps */
      stage.querySelectorAll('.cook-steam path').forEach((st, idx) => {
        cookTls.push(gsap.fromTo(st,
          { y: 8, opacity: 0, scaleY: .85 },
          {
            y: -26, opacity: .62, scaleY: 1.15,
            duration: 1.9 + idx * .35, delay: idx * .5,
            ease: 'sine.inOut', repeat: -1,
            keyframes: {
              '0%':   { y: 8, opacity: 0 },
              '35%':  { opacity: .62 },
              '100%': { y: -26, opacity: 0 },
            },
          }
        ));
      });

      /* Warm stove embers drifting upward */
      stage.querySelectorAll('.cook-sparks circle').forEach((sp, idx) => {
        cookTls.push(gsap.fromTo(sp,
          { y: 0, x: 0, opacity: .9, scale: 1 },
          {
            y: -30 - idx * 4,
            x: (idx % 2 === 0 ? 1 : -1) * (6 + idx * 2),
            opacity: 0, scale: .3,
            duration: 1.2 + idx * .22, delay: idx * .32,
            ease: 'power1.out', repeat: -1,
          }
        ));
      });

      /* Signature 2-beat chef wok toss + leaping food cycle */
      const wok  = stage.querySelector('.cook-wok');
      const farm = stage.querySelector('.cook-front-arm');
      const bits = stage.querySelectorAll('.cook-food > *');
      if (wok && farm) {
        const toss = gsap.timeline({ repeat: -1 });
        cookTls.push(toss);

        /* Beat 1: simmering stir-jiggle */
        toss.to(wok, {
          y: -1.5, rotation: -2, duration: .22, ease: 'sine.inOut', yoyo: true, repeat: 3,
          svgOrigin: '170 96',
        }, 0)
        .to(farm, {
          y: -1, rotation: -2, duration: .22, ease: 'sine.inOut', yoyo: true, repeat: 3,
          svgOrigin: '124 80',
        }, 0);

        /* Beat 2: crisp chef wok-toss launch (shoulder anchored, wrist snaps wok up) */
        toss.to(wok, {
          x: 5, y: -7, rotation: -14, duration: .22, ease: 'power2.out', svgOrigin: '170 96',
        }, 0.96)
        .to(farm, {
          x: 4, rotation: -9, duration: .22, ease: 'power2.out', svgOrigin: '124 80',
        }, 0.96)
        .to(wok, {
          x: 0, y: 0, rotation: 0, duration: .34, ease: 'back.out(1.6)', svgOrigin: '170 96',
        }, 1.18)
        .to(farm, {
          x: 0, rotation: 0, duration: .34, ease: 'back.out(1.6)', svgOrigin: '124 80',
        }, 1.18);

        if (bits.length) {
          bits.forEach((b, idx) => {
            const peakY = -26 - (idx % 3) * 8;
            const driftX = (idx - 2.5) * 4.5;
            const spin = (idx % 2 === 0 ? 1 : -1) * (40 + idx * 14);
            toss.to(b, {
              y: peakY, x: driftX, rotation: spin,
              svgOrigin: '254 88',
              duration: .34, ease: 'power2.out',
            }, 0.96 + idx * 0.018)
            .to(b, {
              y: 0, x: 0, rotation: 0,
              duration: .34, ease: 'power2.in',
            }, 1.3 + idx * 0.018);
          });
        }
      }
    });
  };

  /* ── 18. ORDER COMPLETE NOTIFICATION & CELEBRATION ─────────── */
  let raBarTween = null;

  window.animOrderReady = function(orderId, alertEl) {
    if (rm || typeof gsap === 'undefined') return;

    if (alertEl) {
      gsap.fromTo(alertEl,
        { x: 40, y: -14, scale: .92, opacity: 0 },
        { x: 0, y: 0, scale: 1, opacity: 1, duration: .62, ease: 'back.out(1.65)', overwrite: true }
      );

      /* Ringing bell swing */
      const bell = alertEl.querySelector('.bell-body');
      if (bell) {
        gsap.timeline({ overwrite: true })
          .set(bell, { rotation: 0, svgOrigin: '24 8' })
          .to(bell, { rotation: -22, duration: .1 })
          .to(bell, { rotation: 20,  duration: .12 })
          .to(bell, { rotation: -16, duration: .12 })
          .to(bell, { rotation: 12,  duration: .12 })
          .to(bell, { rotation: -6,  duration: .11 })
          .to(bell, { rotation: 0,   duration: .16, ease: 'power2.out' });
      }

      /* Radiating bell sound-wave arcs */
      const waves = alertEl.querySelectorAll('.bell-wave');
      if (waves.length) {
        gsap.fromTo(waves,
          { scale: .8, opacity: .95, svgOrigin: '24 25' },
          { scale: 1.4, opacity: 0, duration: .7, stagger: .08, repeat: 1, ease: 'power2.out', overwrite: true }
        );
      }

      /* Mini spark burst */
      alertEl.querySelectorAll('.ra-sparks circle').forEach((dot, idx) => {
        const ang = (idx / 7) * Math.PI * 2;
        gsap.fromTo(dot,
          { x: 0, y: 0, scale: 1.3, opacity: 1 },
          { x: Math.cos(ang) * 14, y: Math.sin(ang) * 14, scale: 0, opacity: 0, duration: .85, ease: 'expo.out', overwrite: true }
        );
      });

      /* Auto-dismiss timer bar synced with hover */
      const bar = alertEl.querySelector('#raBar');
      if (bar) {
        if (raBarTween) raBarTween.kill();
        raBarTween = gsap.fromTo(bar, { scaleX: 1 }, { scaleX: 0, duration: 8.5, ease: 'none', overwrite: true });
        if (!alertEl._raHoverBound) {
          alertEl._raHoverBound = true;
          alertEl.addEventListener('pointerenter', () => { if (raBarTween) raBarTween.pause(); });
          alertEl.addEventListener('pointerleave', () => {
            if (raBarTween) raBarTween = gsap.to(bar, { scaleX: 0, duration: 4.5, ease: 'none', overwrite: true });
          });
        }
      }
    }

    /* Celebratory glow & pop on order card in #lacak */
    if (orderId) {
      const card = document.querySelector(`.mt[data-id="${orderId}"]`);
      if (card) {
        card.classList.add('is-ready-pop');
        gsap.fromTo(card, { scale: .97 }, { scale: 1.015, duration: .28, yoyo: true, repeat: 1, ease: 'back.out(1.6)', clearProps: 'scale' });
        setTimeout(() => card.classList.remove('is-ready-pop'), 5200);
      }
    }
  };

  /* ── 19. NUMBER COUNTER FLASH ────────────────────────────── */
  /* ── EXPOSE helpers for script.js dynamic content ───────── */
  window.initTiltCards = initTilt;

  window.flashNum = function(el) {
    if (typeof gsap === 'undefined') return;
    gsap.fromTo(el,
      { color: '#e8c46a', textShadow: '0 0 20px rgba(232,196,106,.9)' },
      { color: '', textShadow: 'none', duration: .6, ease: 'expo.out' }
    );
  };

  /* ── 20. FOOD RACK + 3D FRIDGE + COLD SMOKE (GSAP + LENIS) ── */
  const smokeState = {
    openMix: 0,
    burst: 0,
    scrollWind: 0,
    running: false,
  };
  let fridgeOpen = false;
  let focusedFoodId = null;

  function initFridgeSmoke() {
    const canvas = document.getElementById('fridgeSmoke');
    const stage  = document.getElementById('fridge3d');
    if (!canvas || !stage || rm) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let W = 0, H = 0, dpr = 1;
    const puffs = [];

    function resize() {
      const rect = stage.getBoundingClientRect();
      W = Math.max(220, Math.round(rect.width));
      H = Math.max(300, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width  = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(resize).observe(stage);
    } else {
      window.addEventListener('resize', resize);
    }

    function spawnPuff(isBurst) {
      const openAmt = smokeState.openMix;
      const fromTop = openAmt > 0.15;
      const x = fromTop
        ? W * (0.14 + Math.random() * 0.72)
        : W * (0.18 + Math.random() * 0.64);
      const y = fromTop
        ? H * (0.14 + Math.random() * 0.68)
        : H * (0.82 + Math.random() * 0.12);

      const speedBoost = isBurst ? 1.55 : 1;
      const r0 = (isBurst ? 26 : 16) + Math.random() * (fromTop ? 26 : 14);
      const palette = Math.random();
      const rgb = palette < 0.58
        ? '214,244,255'
        : palette < 0.85
          ? '168,232,255'
          : '148,238,214';

      puffs.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 0.75 * speedBoost + (fromTop ? (Math.random() - 0.32) * 0.45 : 0),
        vy: (fromTop ? (0.45 + Math.random() * 0.95) : (0.18 + Math.random() * 0.35)) * speedBoost,
        r: r0,
        grow: 0.22 + Math.random() * 0.32,
        alpha: 0,
        maxAlpha: (fromTop ? 0.19 : 0.065) * (isBurst ? 1.45 : 1) + Math.random() * 0.08,
        life: 0,
        ttl: (fromTop ? 78 : 54) + Math.random() * 44,
        phase: Math.random() * Math.PI * 2,
        freq: 0.03 + Math.random() * 0.03,
        rgb,
      });
    }

    smokeState.running = true;
    gsap.ticker.add(() => {
      if (!smokeState.running) return;
      ctx.clearRect(0, 0, W, H);

      const intensity = smokeState.openMix + smokeState.burst;
      const targetSpawn = smokeState.burst > 0.2
        ? Math.ceil(smokeState.burst * 3.2)
        : smokeState.openMix > 0.2
          ? (Math.random() < 0.72 ? 2 : 1)
          : (Math.random() < 0.18 ? 1 : 0);

      for (let i = 0; i < targetSpawn && puffs.length < 95; i++) {
        spawnPuff(smokeState.burst > 0.35);
      }

      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i];
        p.life++;
        if (p.life >= p.ttl) {
          puffs.splice(i, 1);
          continue;
        }

        const t = p.life / p.ttl;
        const fadeIn  = Math.min(1, t / 0.22);
        const fadeOut = 1 - Math.pow(Math.max(0, (t - 0.28) / 0.72), 1.35);
        p.alpha = p.maxAlpha * fadeIn * fadeOut;

        p.phase += p.freq;
        p.x += p.vx + Math.sin(p.phase) * 0.48 + smokeState.scrollWind * 0.22;
        p.y += p.vy - Math.abs(smokeState.scrollWind) * 0.05;
        p.r += p.grow * (0.85 + intensity * 0.25);

        const grad = ctx.createRadialGradient(p.x, p.y, p.r * 0.1, p.x, p.y, p.r);
        grad.addColorStop(0,   `rgba(${p.rgb},${p.alpha})`);
        grad.addColorStop(0.5, `rgba(${p.rgb},${p.alpha * 0.46})`);
        grad.addColorStop(1,   `rgba(${p.rgb},0)`);

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      }
    });
  }

  function applyFridgeState(nextOpen, instant = false) {
    const fridge = document.getElementById('fridge3d');
    const door   = document.getElementById('fridgeDoor');
    const toggle = document.getElementById('fridgeToggle');
    const lbl    = document.getElementById('fridgeToggleLbl');
    const stTxt  = document.getElementById('fridgeStateTxt');
    const lockEl = document.getElementById('doorScreenLock');
    const prompt = document.getElementById('fridgePrompt');
    const slots  = document.querySelectorAll('#gdrink .drink-slot');
    if (!fridge || !door) return;

    fridgeOpen = nextOpen;
    fridge.dataset.open = nextOpen ? 'true' : 'false';
    fridge.classList.toggle('is-open', nextOpen);
    door.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
    if (toggle) toggle.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
    if (lbl) lbl.textContent = nextOpen ? 'Tutup Kulkas' : 'Buka Kulkas';
    if (stTxt) stTxt.textContent = nextOpen ? 'TERBUKA · 3°C' : 'TERTUTUP';
    if (lockEl) lockEl.textContent = nextOpen ? 'AIRLOCK OPEN' : 'SEAL LOCKED';
    if (prompt) prompt.textContent = nextOpen ? '[ TUTUP PINTU ]' : '[ KETUK UNTUK BUKA ]';

    if (typeof updateDoorScreenStats === 'function') updateDoorScreenStats();

    if (instant || rm || typeof gsap === 'undefined') {
      door.style.transform = nextOpen ? 'rotateY(108deg)' : 'rotateY(0deg)';
      return;
    }

    const angle = window.innerWidth < 640 ? 92 : 112;

    if (nextOpen) {
      gsap.to(door, {
        rotationY: angle,
        transformOrigin: 'right center',
        duration: 1.02,
        ease: 'back.out(1.2)',
        overwrite: true,
      });

      /* Interior LED surge + chilled drink pop */
      gsap.fromTo('.fridge-led',
        { opacity: 0.35, scaleY: 0.85 },
        { opacity: 1, scaleY: 1, duration: 0.55, ease: 'expo.out', overwrite: true }
      );
      if (slots.length) {
        gsap.fromTo(slots,
          { z: -12, scale: 0.94, opacity: 0.72 },
          { z: 0, scale: 1, opacity: 1, duration: 0.56, stagger: 0.045, delay: 0.14, ease: 'back.out(1.6)', overwrite: 'auto', clearProps: 'transform' }
        );
      }

      /* Billowing cold smoke burst */
      gsap.to(smokeState, { openMix: 1, duration: 0.65, ease: 'power2.out', overwrite: 'auto' });
      gsap.fromTo(smokeState,
        { burst: 1.85 },
        { burst: 0, duration: 2.6, ease: 'power2.out', overwrite: 'auto' }
      );
    } else {
      gsap.to(door, {
        rotationY: 0,
        transformOrigin: 'right center',
        duration: 0.6,
        ease: 'power3.inOut',
        overwrite: true,
        onComplete: () => {
          gsap.fromTo(fridge,
            { scale: 0.988 },
            { scale: 1, duration: 0.36, ease: 'elastic.out(1.2, 0.45)', clearProps: 'scale' }
          );
          const screen = document.getElementById('fridgeScreen');
          if (screen) {
            gsap.fromTo(screen,
              { boxShadow: 'inset 0 0 36px rgba(112,228,255,.55)' },
              { boxShadow: 'inset 0 0 22px rgba(72,208,255,.22)', duration: 0.6, ease: 'power2.out', clearProps: 'boxShadow' }
            );
          }
        },
      });

      gsap.to(smokeState, { openMix: 0, duration: 0.9, ease: 'power2.out', overwrite: 'auto' });
      gsap.fromTo(smokeState,
        { burst: 0.35 },
        { burst: 0, duration: 0.95, ease: 'power2.out', overwrite: 'auto' }
      );
    }
  }

  let fridgeHovering = false;
  let lastDrinkQty = -1;

  function updateDoorScreenStats() {
    const pickEl = document.getElementById('doorScreenPick');
    if (!pickEl) return;
    let drinkQty = 0;
    document.querySelectorAll('#gdrink .drink-slot output').forEach(out => {
      drinkQty += (+out.textContent || 0);
    });
    const suffix = fridgeOpen ? 'AIRLOCK OPEN' : (drinkQty > 0 ? 'CHILLED' : 'READY');
    pickEl.textContent = `${String(drinkQty).padStart(2, '0')} DIPILIH · ${suffix}`;
    if (lastDrinkQty !== -1 && drinkQty !== lastDrinkQty && !rm && typeof gsap !== 'undefined') {
      gsap.fromTo(pickEl,
        { color: '#72d9a8', scale: 1.08 },
        { color: '#8fe8ff', scale: 1, duration: 0.4, ease: 'back.out(1.8)', clearProps: 'transform,color' }
      );
    }
    lastDrinkQty = drinkQty;
  }

  window.openFridge = function(forceOpen) {
    const next = forceOpen === undefined ? !fridgeOpen : !!forceOpen;
    if (next === fridgeOpen) return;
    applyFridgeState(next);
  };

  function initFridge3d() {
    const stage  = document.getElementById('fridgeStage');
    const fridge = document.getElementById('fridge3d');
    const door   = document.getElementById('fridgeDoor');
    const toggle = document.getElementById('fridgeToggle');
    if (!stage || !fridge || !door) return;

    initFridgeSmoke();

    const handleToggle = e => {
      if (e) e.stopPropagation();
      applyFridgeState(!fridgeOpen);
    };

    door.addEventListener('click', handleToggle);
    door.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleToggle(e);
      }
    });
    if (toggle) toggle.addEventListener('click', handleToggle);

    /* Clicking inside closed fridge interior opens the door smoothly */
    const interior = document.getElementById('fridgeInterior');
    if (interior) {
      interior.addEventListener('click', e => {
        if (!fridgeOpen) {
          e.stopPropagation();
          applyFridgeState(true);
        }
      });
    }

    if (rm || typeof gsap === 'undefined') return;

    /* Entrance 3D perspective glide + OLED screen boot-up via ScrollTrigger (synced with Lenis) */
    gsap.fromTo(fridge,
      { opacity: 0, y: 36, rotationY: -18, rotationX: 7 },
      {
        opacity: 1, y: 0, rotationY: 0, rotationX: 0,
        duration: 1.15, ease: 'expo.out',
        clearProps: 'opacity,y',
        scrollTrigger: {
          trigger: stage,
          start: 'top 84%',
          once: true,
          onEnter: () => {
            const tempEl = document.getElementById('doorScreenTemp');
            if (tempEl) {
              const tObj = { val: 12.4 };
              gsap.to(tObj, {
                val: 3.0,
                duration: 1.25,
                ease: 'expo.out',
                onUpdate: () => { tempEl.textContent = tObj.val.toFixed(1).padStart(4, '0') + '°C'; },
              });
            }
          },
        },
      }
    );

    /* Continuous OLED scanline & equalizer telemetry on door screen */
    const scanline = document.querySelector('#fridgeScreen .ds-scanline');
    if (scanline) {
      gsap.fromTo(scanline,
        { yPercent: -60 },
        { yPercent: 340, duration: 3.2, ease: 'none', repeat: -1 }
      );
    }
    const bars = document.querySelectorAll('#doorScreenBars i');
    bars.forEach((bar, i) => {
      gsap.to(bar, {
        scaleY: 0.45 + (i % 3) * 0.42,
        duration: 0.55 + (i % 4) * 0.14,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });
    });

    /* Subtle 3D mouse hover parallax on desktop */
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (fine) {
      const qRotY = gsap.quickTo(fridge, 'rotationY', { duration: 0.55, ease: 'power3.out' });
      const qRotX = gsap.quickTo(fridge, 'rotationX', { duration: 0.55, ease: 'power3.out' });
      stage.addEventListener('pointerenter', () => { fridgeHovering = true; });
      stage.addEventListener('pointermove', e => {
        const r = stage.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        qRotY(nx * (fridgeOpen ? 6 : 11));
        qRotX(-ny * 7);
      });
      stage.addEventListener('pointerleave', () => {
        fridgeHovering = false;
        qRotY(0);
        qRotX(0);
      });
    }
  }

  /* ── FOOD RACK (Selected Enlarges, Others Become Mini via GSAP Flip) ── */
  window.selectFoodRack = function(id, opts = {}) {
    const rack   = document.getElementById('foodRack');
    const grid   = document.getElementById('gfood');
    const reset  = document.getElementById('foodRackReset');
    const status = document.getElementById('foodRackStatus');
    if (!rack || !grid) return;

    const cards = [...grid.querySelectorAll('.food-slot')];
    if (!cards.length) return;

    if (opts.keepIfSame && id && focusedFoodId === id) {
      const curr = grid.querySelector(`.food-slot[data-food="${id}"]`);
      if (curr && !rm && typeof gsap !== 'undefined') {
        gsap.fromTo(curr, { scale: 0.985 }, { scale: 1, duration: 0.4, ease: 'elastic.out(1.2, 0.5)', clearProps: 'scale' });
      }
      return;
    }

    const nextId = (id === null || focusedFoodId === id) ? null : id;
    if (nextId === focusedFoodId) return;

    const useFlip = !rm && typeof gsap !== 'undefined' && typeof Flip !== 'undefined';
    const state = useFlip ? Flip.getState(cards) : null;

    focusedFoodId = nextId;
    rack.classList.toggle('has-focus', !!nextId);
    rack.dataset.focused = nextId || '';
    if (reset) reset.hidden = !nextId;

    let activeName = '';
    cards.forEach(card => {
      const cid = card.dataset.food;
      const isFocused = !!nextId && cid === nextId;
      const isMini    = !!nextId && cid !== nextId;
      card.classList.toggle('is-focused', isFocused);
      card.classList.toggle('is-mini', isMini);
      card.setAttribute('aria-pressed', isFocused ? 'true' : 'false');
      if (isFocused) {
        const b = card.querySelector('b');
        if (b) activeName = b.textContent;
      }
    });

    if (status) {
      status.textContent = nextId
        ? `Dipilih: ${activeName || nextId} · Klik lagi untuk normal`
        : 'Pilih menu untuk memperbesar';
    }

    if (useFlip && state) {
      Flip.from(state, {
        duration: 0.64,
        ease: 'expo.out',
        stagger: 0.022,
        nested: true,
        prune: true,
        clearProps: 'transform,width,height',
        onComplete: () => {
          if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
        },
      });

      if (nextId) {
        const activeCard = grid.querySelector(`.food-slot[data-food="${nextId}"]`);
        const media = activeCard ? activeCard.querySelector('.food-art .menu-photo, .food-art svg') : null;
        const shine = activeCard ? activeCard.querySelector('.photo-shine') : null;
        if (media) {
          gsap.fromTo(media,
            { scale: 1.16 },
            { scale: 1, duration: 0.78, ease: 'expo.out', overwrite: 'auto', clearProps: 'transform' }
          );
        }
        if (shine) {
          gsap.fromTo(shine,
            { xPercent: 0, opacity: 0.9 },
            { xPercent: 380, opacity: 0, duration: 0.85, ease: 'power2.out', overwrite: true }
          );
        }
      }
    }
  };

  function initFoodRack() {
    const rack  = document.getElementById('foodRack');
    const grid  = document.getElementById('gfood');
    const reset = document.getElementById('foodRackReset');
    if (!rack || !grid) return;

    if (reset) {
      reset.addEventListener('click', () => window.selectFoodRack(null));
    }

    grid.addEventListener('keydown', e => {
      const card = e.target.closest('.food-slot[data-food]');
      if (!card || e.target !== card) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        window.selectFoodRack(card.dataset.food);
      }
    });
  }

  function spawnMenuOrb(btnEl) {
    const target = document.getElementById('cn');
    if (!btnEl || !target || rm || typeof gsap === 'undefined') return;

    const r  = btnEl.getBoundingClientRect();
    const tr = target.getBoundingClientRect();
    const sx = r.left + r.width / 2;
    const sy = r.top + r.height / 2;
    const ex = tr.left + tr.width / 2;
    const ey = tr.top + tr.height / 2;
    const mx = (sx + ex) / 2 - 48;
    const my = Math.min(sy, ey) - 44;

    const orb = document.createElement('span');
    orb.className = 'mi-orb';
    orb.setAttribute('aria-hidden', 'true');
    document.body.appendChild(orb);

    gsap.timeline({ onComplete: () => orb.remove() })
      .set(orb, { x: sx, y: sy, scale: 0.4, opacity: 1 })
      .to(orb, { scale: 1.15, duration: 0.12, ease: 'power2.out' }, 0)
      .to(orb, {
        keyframes: [
          { x: mx, y: my, scale: 0.92, duration: 0.25, ease: 'power1.out' },
          { x: ex, y: ey, scale: 0.25, opacity: 0.15, duration: 0.27, ease: 'power2.in' },
        ],
      }, 0.04)
      .add(() => {
        gsap.fromTo(target,
          { scale: 1.13, boxShadow: '0 0 26px rgba(114,217,168,.65)' },
          { scale: 1, boxShadow: '', duration: 0.45, ease: 'elastic.out(1.2, 0.5)', clearProps: 'transform,boxShadow' }
        );
      });
  }

  function updateMenuHud() {
    const hud = document.getElementById('menuHud');
    if (!hud) return;

    let totalQty = 0;
    let totalRp  = 0;

    document.querySelectorAll('#menu .mi').forEach(li => {
      const outEl = li.querySelector('output');
      const prEl  = li.querySelector('.pr');
      const q = outEl ? (+outEl.textContent || 0) : 0;
      const p = prEl ? (parseInt(prEl.textContent.replace(/\D/g, ''), 10) || 0) : 0;
      totalQty += q;
      totalRp  += q * p;
    });

    const cntEl = document.getElementById('mhCount');
    const subEl = document.getElementById('mhSub');
    if (cntEl) cntEl.textContent = String(totalQty).padStart(2, '0') + ' ITEM';
    if (subEl) subEl.textContent = 'Rp' + totalRp.toLocaleString('id-ID');
    updateDoorScreenStats();

    const active = totalQty > 0;
    if (typeof gsap === 'undefined' || rm) {
      hud.hidden = !active;
      return;
    }

    if (active && hud.hidden) {
      hud.hidden = false;
      gsap.fromTo(hud,
        { y: 18, opacity: 0, scale: 0.97 },
        { y: 0, opacity: 1, scale: 1, duration: 0.48, ease: 'expo.out', overwrite: true, clearProps: 'transform' }
      );
    } else if (!active && !hud.hidden) {
      gsap.to(hud, {
        y: 12, opacity: 0, duration: 0.28, ease: 'power2.in', overwrite: true,
        onComplete: () => { hud.hidden = true; },
      });
    } else if (active && subEl) {
      gsap.fromTo(subEl,
        { scale: 1.12, color: '#72d9a8' },
        { scale: 1, color: '', duration: 0.38, ease: 'back.out(1.8)', overwrite: true }
      );
    }
  }

  function ensureMenuHud(menuSec) {
    if (!menuSec || document.getElementById('menuHud')) return;
    const hud = document.createElement('div');
    hud.id = 'menuHud';
    hud.className = 'menu-hud';
    hud.hidden = true;
    hud.innerHTML = `
      <div class="mh-stat">
        <span class="mh-dot" aria-hidden="true"></span>
        <span class="mh-tag">MENU_SYNC</span>
        <b id="mhCount">00 ITEM</b>
        <span class="mh-sep">//</span>
        <b id="mhSub" class="mh-rp">Rp0</b>
      </div>
      <button type="button" class="btn gd sm" id="mhGo">Lanjut ke Pesan ↓</button>
    `;
    menuSec.appendChild(hud);

    hud.querySelector('#mhGo').addEventListener('click', () => {
      const target = document.getElementById('pesan');
      if (!target) return;
      if (lenis) {
        lenis.scrollTo(target, {
          offset: -88,
          duration: 1.3,
          easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        });
      } else {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  function initMenuAnim() {
    const menuSec = document.getElementById('menu');
    if (!menuSec) return;

    initFoodRack();
    initFridge3d();
    ensureMenuHud(menuSec);

    if (rm || typeof gsap === 'undefined') return;

    /* Stagger masuk item rak makanan & minuman di dalam kulkas */
    const foodItems = menuSec.querySelectorAll('#gfood .food-slot');
    if (foodItems.length) {
      gsap.fromTo(foodItems,
        { opacity: 0, y: 22, scale: 0.94 },
        {
          opacity: 1, y: 0, scale: 1,
          duration: 0.68, stagger: 0.06, ease: 'expo.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#foodRack',
            start: 'top 84%',
            once: true,
          },
        }
      );
      const foodPhotos = menuSec.querySelectorAll('#gfood .menu-photo');
      if (foodPhotos.length) {
        gsap.fromTo(foodPhotos,
          { scale: 1.18, clipPath: 'inset(10% 0% 10% 0%)' },
          {
            scale: 1, clipPath: 'inset(0% 0% 0% 0%)',
            duration: 0.95, stagger: 0.06, ease: 'expo.out',
            clearProps: 'clipPath',
            scrollTrigger: {
              trigger: '#foodRack',
              start: 'top 84%',
              once: true,
            },
          }
        );
      }
    }

    const drinkItems = menuSec.querySelectorAll('#gdrink .drink-slot');
    if (drinkItems.length) {
      gsap.fromTo(drinkItems,
        { opacity: 0, y: 16 },
        {
          opacity: 1, y: 0,
          duration: 0.62, stagger: 0.05, ease: 'expo.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#fridgeStage',
            start: 'top 84%',
            once: true,
          },
        }
      );
      const drinkPhotos = menuSec.querySelectorAll('#gdrink .menu-photo');
      if (drinkPhotos.length) {
        gsap.fromTo(drinkPhotos,
          { scale: 1.12 },
          {
            scale: 1,
            duration: 0.85, stagger: 0.05, ease: 'expo.out',
            scrollTrigger: {
              trigger: '#fridgeStage',
              start: 'top 84%',
              once: true,
            },
          }
        );
      }
    }

    /* Interactive GSAP hover depth zoom on food & drink photos */
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (fine) {
      menuSec.querySelectorAll('.food-slot, .drink-slot').forEach(slot => {
        const photo = slot.querySelector('.menu-photo');
        if (!photo) return;
        slot.addEventListener('pointerenter', () => {
          gsap.to(photo, { scale: 1.07, duration: 0.45, ease: 'power3.out', overwrite: 'auto' });
        });
        slot.addEventListener('pointerleave', () => {
          gsap.to(photo, { scale: 1, duration: 0.55, ease: 'expo.out', overwrite: 'auto' });
        });
      });
    }

    /* Sinkronisasi kecepatan scroll Lenis pada rak makanan, kulkas 3D solid, layar OLED, foto & asap dingin */
    if (lenis) {
      const foodCol    = document.getElementById('foodRack');
      const fridgeEl   = document.getElementById('fridge3d');
      const glareEl    = document.querySelector('#fridgeDoor .fridge-glare');
      const screenEl   = document.getElementById('fridgeScreen');
      const barsWrap   = document.getElementById('doorScreenBars');
      const photos     = [...menuSec.querySelectorAll('.menu-photo')];
      const qFoodY     = foodCol  ? gsap.quickTo(foodCol,  'y', { duration: 0.55, ease: 'power3.out' }) : null;
      const qFridgeY   = fridgeEl ? gsap.quickTo(fridgeEl, 'y', { duration: 0.55, ease: 'power3.out' }) : null;
      const qFridgeRX  = fridgeEl ? gsap.quickTo(fridgeEl, 'rotationX', { duration: 0.6, ease: 'power3.out' }) : null;
      const qFridgeRY  = fridgeEl ? gsap.quickTo(fridgeEl, 'rotationY', { duration: 0.6, ease: 'power3.out' }) : null;
      const qGlareX    = glareEl  ? gsap.quickTo(glareEl,  'xPercent', { duration: 0.55, ease: 'power2.out' }) : null;
      const qScreenZ   = screenEl ? gsap.quickTo(screenEl, 'z', { duration: 0.5, ease: 'power2.out' }) : null;
      const qBarsScale = barsWrap ? gsap.quickTo(barsWrap, 'scaleY', { duration: 0.35, ease: 'power2.out' }) : null;
      const qWind      = gsap.quickTo(smokeState, 'scrollWind', { duration: 0.5, ease: 'power2.out' });
      const qPhotoYs   = photos.map(p => gsap.quickTo(p, 'y', { duration: 0.6, ease: 'power3.out' }));

      if (barsWrap) gsap.set(barsWrap, { transformOrigin: 'bottom center' });

      lenis.on('scroll', ({ velocity }) => {
        if (!ScrollTrigger.isInViewport(menuSec)) return;
        const shift      = gsap.utils.clamp(-12, 12, velocity * 0.36);
        const photoShift = gsap.utils.clamp(-6, 6, velocity * 0.22);
        const velNorm    = gsap.utils.clamp(-1, 1, velocity / 24);

        if (qFoodY)   qFoodY(shift);
        if (qFridgeY) qFridgeY(-shift * 0.75);
        if (!fridgeHovering) {
          if (qFridgeRX) qFridgeRX(velNorm * -4.5);
          if (qFridgeRY) qFridgeRY(velNorm * (fridgeOpen ? 2.5 : -6.5));
        }
        if (qGlareX)    qGlareX(velNorm * 55);
        if (qScreenZ)   qScreenZ(3 + Math.abs(velNorm) * 8);
        if (qBarsScale) qBarsScale(1 + Math.min(0.65, Math.abs(velocity) * 0.032));

        qWind(gsap.utils.clamp(-4, 4, velocity * 0.16));
        qPhotoYs.forEach((fn, idx) => fn(idx % 2 === 0 ? photoShift : -photoShift));
      });
    }
  }

  window.animMenuPick = function(id, delta, qty, btnEl) {
    const outEl = document.getElementById('q-' + id);
    const li    = outEl ? outEl.closest('.mi') : null;
    if (!li) return;

    li.classList.toggle('picked', qty > 0);
    updateMenuHud();

    if (rm || typeof gsap === 'undefined') return;

    if (outEl) {
      gsap.fromTo(outEl,
        { y: delta > 0 ? -12 : 12, scale: 0.75, color: delta > 0 ? '#72d9a8' : '#f28b82' },
        { y: 0, scale: 1, color: '', duration: 0.36, ease: 'back.out(2.2)', overwrite: true }
      );
    }

    if (btnEl) {
      gsap.fromTo(btnEl,
        { scale: 0.78 },
        { scale: 1, duration: 0.44, ease: 'elastic.out(1.25, 0.45)', overwrite: true, clearProps: 'transform' }
      );

      const pulse = document.createElement('span');
      pulse.className = 'qty-pulse';
      btnEl.appendChild(pulse);
      gsap.fromTo(pulse,
        { scale: 0.8, opacity: 0.9 },
        { scale: 1.9, opacity: 0, duration: 0.48, ease: 'expo.out', onComplete: () => pulse.remove() }
      );

      if (delta > 0) spawnMenuOrb(btnEl);
    }

    const artMedia = li.querySelector('.food-art .menu-photo, .drink-art .menu-photo, .food-art svg, .drink-art svg');
    if (artMedia && delta > 0) {
      gsap.fromTo(artMedia,
        { scale: 1.14 },
        { scale: 1, duration: 0.52, ease: 'back.out(1.7)', overwrite: 'auto', clearProps: 'transform' }
      );
    }
    const shine = li.querySelector('.photo-shine');
    if (shine && delta > 0) {
      gsap.fromTo(shine,
        { xPercent: 0, opacity: 0.8 },
        { xPercent: 380, opacity: 0, duration: 0.72, ease: 'power2.out', overwrite: true }
      );
    }
  };

  window.syncMenuVisuals = function(cartObj) {
    document.querySelectorAll('#menu .mi').forEach(li => {
      const btn = li.querySelector('[data-i]');
      const id  = btn ? btn.dataset.i : '';
      const q   = (cartObj && cartObj[id]) || 0;
      li.classList.toggle('picked', q > 0);
    });
    updateMenuHud();
  };

  /* ── BOOT SEQUENCE ────────────────────────────────────────── */
  function showFallback() {
    document.querySelectorAll('.rv').forEach(el => el.classList.add('in'));
    document.querySelectorAll('.ml > span').forEach(s => { s.style.transform = 'none'; });
  }

  function boot() {
    if (rm || typeof gsap === 'undefined' || typeof Lenis === 'undefined' || typeof ScrollTrigger === 'undefined') {
      /* Graceful fallback for reduced-motion or offline CDN */
      showFallback();
      initFoodRack();
      initFridge3d();
      ensureMenuHud(document.getElementById('menu'));
      if (!rm) initParticles();
      return;
    }

    /* Register GSAP plugins */
    gsap.registerPlugin(ScrollTrigger);
    if (typeof Flip !== 'undefined') gsap.registerPlugin(Flip);

    initLenis();
    initProgressBar();
    initNav();
    initParallax();
    initUpBtn();
    patchGo();
    initActiveLinks();
    initCursor();
    initMagnetic();
    initParticles();
    initBackdropSilhouettes();
    initHourPicker();
    window.initCookAnims();
    initFooterFloat();
    heroEntrance();
    initReveal();
    initMenuAnim();

    /* Tilt needs cards to exist — slight delay */
    requestAnimationFrame(initTilt);

    /* Refresh ScrollTrigger after dynamic content renders */
    setTimeout(() => ScrollTrigger.refresh(), 600);
  }

  /* ── Wait for DOM + first paint ─────────────────────────── */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    requestAnimationFrame(boot);
  }

})();