/* NEXUS PLAY — Transisi teleport (GSAP + Lenis).
   Aktif untuk semua tautan di #nav dan tautan ber-atribut data-warp.
   Tautan beda halaman: tirai menutup → pindah halaman → tirai membuka di halaman tujuan.
   Tautan #bagian di halaman yang sama: tirai menutup → Lenis lompat ke bagian → tirai membuka. */
(() => {
  const D = document, H = D.documentElement;
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const release = () => { H.classList.remove('warp-in'); D.dispatchEvent(new Event('warp:open')); };
  if (typeof gsap === 'undefined' || rm) { try { sessionStorage.removeItem('warp'); } catch (_) {} release(); return; }

  const el = D.createElement('div');
  el.id = 'warp'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="wp-slats">' + '<i></i>'.repeat(10) + '</div><canvas class="wp-fx"></canvas><div class="wp-scan"></div><div class="wp-pulse"></div>' +
    '<div class="wp-hud"><s></s><s></s><s></s><s></s><div class="wp-ring"><svg viewBox="0 0 120 120"><circle class="c" cx="60" cy="60" r="58"/><circle class="a" cx="60" cy="60" r="50" pathLength="100"/></svg><span class="wp-pct">000%</span></div><div class="wp-txt"><b class="wp-lbl"></b><span class="wp-sub"></span></div></div>';
  D.body.append(el);
  const $ = s => el.querySelector(s), slats = el.querySelectorAll('.wp-slats i');
  const cv = $('.wp-fx'), ctx = cv.getContext('2d'), hud = $('.wp-hud'), lbl = $('.wp-lbl'), sub = $('.wp-sub'),
        pctEl = $('.wp-pct'), ring = $('.wp-ring .a'), scan = $('.wp-scan'), pulse = $('.wp-pulse');
  const S = { v: 0 }, P = { v: 0 };
  let W, Ht, busy = false, on = false;

  /* Bintang melesat (efek hyperspace) */
  const mk = () => ({ a: Math.random() * 6.283, r: Math.random() * .5 + .02, z: Math.random() * .8 + .2, g: Math.random() < .18 });
  const stars = Array.from({ length: 170 }, mk);
  const size = () => { const d = Math.min(devicePixelRatio || 1, 2); W = cv.width = innerWidth * d; Ht = cv.height = innerHeight * d; };
  size(); addEventListener('resize', size);
  const draw = () => {
    ctx.clearRect(0, 0, W, Ht);
    const mx = W / 2, my = Ht / 2, m = Math.hypot(mx, my), k = W / 1400 + .6;
    for (const s of stars) {
      const tail = s.r; s.r += (.003 + S.v * .045) * s.z * (.4 + s.r * 2.4);
      if (s.r > 1) { Object.assign(s, mk(), { r: .02 }); continue; }
      const head = s.r, t2 = Math.max(0, head - S.v * .16 * s.z * head - .004), c = Math.cos(s.a), n = Math.sin(s.a);
      ctx.strokeStyle = s.g ? 'rgba(232,196,106,.95)' : 'rgba(185,200,255,.95)';
      ctx.lineWidth = (1 + head * 2.2) * k; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(mx + c * t2 * m, my + n * t2 * m); ctx.lineTo(mx + c * head * m, my + n * head * m); ctx.stroke();
    }
  };
  const run = f => { if (f && !on) { gsap.ticker.add(draw); on = true; } else if (!f && on) { gsap.ticker.remove(draw); on = false; ctx.clearRect(0, 0, W, Ht); } };

  const CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/<>+';
  const scr = (txt, dur) => { const o = { p: 0 }; return gsap.to(o, { p: 1, duration: dur, ease: 'none', onUpdate: () => {
    const k = Math.floor(o.p * txt.length);
    lbl.textContent = txt.slice(0, k) + [...txt.slice(k)].map(c => c === ' ' ? ' ' : CH[Math.random() * CH.length | 0]).join(''); } }); };
  const pct = () => { pctEl.textContent = String(Math.round(P.v)).padStart(3, '0') + '%'; };
  const hex = () => '0x' + Math.floor(Math.random() * 65535).toString(16).toUpperCase().padStart(4, '0');

  /* Tutup: tirai menutup layar */
  const cover = (label, instant) => {
    el.classList.add('on'); run(true); P.v = 0;
    gsap.set(slats, { transformOrigin: i => i % 2 ? '50% 100%' : '50% 0%' });
    gsap.set(hud, { scale: 1 });
    sub.textContent = 'JALUR TERKUNCI · ' + hex();
    if (instant) {
      gsap.set(slats, { scaleY: 1 }); gsap.set(cv, { autoAlpha: 1 }); gsap.set(hud, { autoAlpha: 1 }); gsap.set(ring, { strokeDashoffset: 0 });
      S.v = .6; P.v = 62; pct(); lbl.textContent = label; return gsap.timeline();
    }
    gsap.set(slats, { scaleY: 0 }); gsap.set(ring, { strokeDashoffset: 100 }); gsap.set(hud, { autoAlpha: 0 }); lbl.textContent = '';
    return gsap.timeline()
      .fromTo(cv, { autoAlpha: 0 }, { autoAlpha: 1, duration: .3 }, 0)
      .to(S, { v: 1, duration: .7, ease: 'power2.in' }, 0)
      .to(slats, { scaleY: 1, duration: .5, ease: 'power4.inOut', stagger: { each: .045, from: 'center' } }, .05)
      .fromTo(scan, { top: '-4%', autoAlpha: 1 }, { top: '108%', duration: .7, ease: 'power1.inOut' }, .1)
      .to(scan, { autoAlpha: 0, duration: .1 }, .8)
      .to(hud, { autoAlpha: 1, duration: .2 }, .3)
      .to(ring, { strokeDashoffset: 0, duration: .55, ease: 'power2.out' }, .3)
      .add(scr(label, .5), .3)
      .to(P, { v: 62, duration: .6, ease: 'power2.out', onUpdate: pct }, .2)
      .fromTo(pulse, { scale: 1, autoAlpha: .9 }, { scale: 7, autoAlpha: 0, duration: .8, ease: 'power2.out' }, .45);
  };

  /* Buka: tirai terbelah, tujuan terlihat */
  const open = () => {
    const done = () => { run(false); el.classList.remove('on'); gsap.set([cv, hud, scan, pulse], { clearProps: 'all' }); S.v = 0; busy = false; window._lenis && window._lenis.start(); };
    return gsap.timeline({ onComplete: done })
      .to(P, { v: 100, duration: .35, ease: 'power2.out', onUpdate: pct }, 0)
      .add(scr('TERHUBUNG', .35), 0)
      .to(S, { v: 0, duration: .8, ease: 'power3.out' }, .15)
      .to(hud, { autoAlpha: 0, scale: 1.18, duration: .3, ease: 'power2.in' }, .4)
      .set(slats, { transformOrigin: i => i % 2 ? '50% 0%' : '50% 100%' }, .4)
      .to(slats, { scaleY: 0, duration: .6, ease: 'power4.inOut', stagger: { each: .045, from: 'edges' } }, .45)
      .to(cv, { autoAlpha: 0, duration: .45 }, .6);
  };

  const jump = h => {
    const t = h && h.length > 1 && D.querySelector(h), L = window._lenis;
    if (L) L.scrollTo(t || 0, { immediate: true, force: true, offset: t ? -88 : 0 });
    else if (t) t.scrollIntoView({ behavior: 'instant' }); else scrollTo(0, 0);
  };
  const file = p => p.split('/').pop() || 'index.html';
  const LB = { '#sewa': 'SEWA', '#unit': 'UNIT', '#menu': 'MENU', '#lacak': 'ANTREAN', '#pesan': 'RINGKASAN', '#top': 'BERANDA', 'games.html': 'DAFTAR GAME', 'maps.html': 'LOKASI', 'index.html': 'BERANDA' };

  /* Jalankan teleport ke sebuah URL (dipakai klik navbar dan logo) */
  const teleport = (u, label) => {
    if (busy) return; busy = true;
    const nav = D.getElementById('nav'), bg = D.getElementById('bg2');
    nav && nav.classList.remove('open'); bg && bg.setAttribute('aria-expanded', false);
    window._lenis && window._lenis.stop();
    const same = file(u.pathname) === file(location.pathname);
    label = label || LB[u.hash] || LB[file(u.pathname)] || 'TUJUAN';
    cover(label).eventCallback('onComplete', () => {
      if (same) { jump(u.hash); setTimeout(open, 180); return; }
      try { sessionStorage.setItem('warp', label); sessionStorage.setItem('warp-h', u.hash); } catch (_) {}
      location.href = u.href;
      setTimeout(() => { if (busy) { release(); open(); } }, 4000);
    });
  };
  /* Dipanggil script.js: klik logo satu kali di index = teleport ke hero (klik 3x tetap membuka admin) */
  window.warpGo = (hash, label) => teleport(new URL(hash, location.href), label);

  /* Tangkap klik lebih awal dari handler lain (fase capture pada window) */
  addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('#nav a, a[data-warp]');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin) return;
    /* Logo di halaman yang sama dipegang script.js (hitung klik untuk mode admin): jangan dicegat */
    if (a.classList.contains('logo') && file(u.pathname) === file(location.pathname)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    teleport(u, LB[u.hash] || LB[file(u.pathname)] || a.textContent.trim().toUpperCase());
  }, true);

  /* Tombol Back (bfcache): jangan biarkan tirai menutup halaman */
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    run(false); el.classList.remove('on'); gsap.set(slats, { scaleY: 0 }); busy = false; window._lenis && window._lenis.start();
  });

  /* Tiba di halaman tujuan: mulai dalam keadaan tertutup lalu buka */
  if (H.classList.contains('warp-in')) {
    let lab = '', h = '';
    try { lab = sessionStorage.getItem('warp') || ''; h = sessionStorage.getItem('warp-h') || ''; sessionStorage.removeItem('warp'); sessionStorage.removeItem('warp-h'); } catch (_) {}
    busy = true; cover(lab, true);
    const ready = new Promise(r => D.readyState === 'complete' ? r() : addEventListener('load', r, { once: true }));
    Promise.race([ready, new Promise(r => setTimeout(r, 1800))]).then(() => setTimeout(() => { h && jump(h); release(); open(); }, 350));
  } else release();
})();
