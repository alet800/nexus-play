/* NEXUS PLAY — Halaman daftar game (GSAP + Lenis).
   Ganti gambar: timpa img/1.jpg, img/2.jpg, ... dengan cover asli (rasio 3:4).
   Ganti daftar: edit array G di bawah. [no foto, judul, kategori, platform, pemain, warna, label] */
(() => {
  const G = [
    [1, 'Grand Theft Auto IV', 'open', 'PS3', '1 pemain', '#e8c46a', 'Klasik'],
    [2, 'Grand Theft Auto V', 'open', 'PS4 · PS5', '1 pemain', '#72d9a8', 'Terlaris'],
    [3, 'Grand Theft Auto VI', 'open', 'PS5', '1 pemain', '#f28b82', 'Segera'],
    [4, 'Minecraft', 'coop', 'PS4 · PS5', '1–4 pemain', '#72d9a8', ''],
    [5, 'Mortal Kombat 1', 'fight', 'PS5', '1–2 pemain', '#f28b82', 'Seru berdua'],
    [6, 'It Takes Two', 'coop', 'PS4 · PS5', '2 pemain', '#e8c46a', 'Wajib berdua'],
    [7, "Marvel's Spider-Man 2", 'open', 'PS5', '1 pemain', '#f28b82', ''],
    [8, 'Red Dead Redemption 2', 'open', 'PS4', '1 pemain', '#e8c46a', ''],
    [9, 'eFootball 2025', 'sport', 'PS4 · PS5', '1–2 pemain', '#7c98ff', ''],
    [10, 'EA Sports FC 25', 'sport', 'PS4 · PS5', '1–4 pemain', '#72d9a8', 'Favorit'],
    [11, 'God of War Ragnarök', 'aksi', 'PS4 · PS5', '1 pemain', '#7c98ff', ''],
    [12, 'Tekken 8', 'fight', 'PS5', '1–2 pemain', '#f28b82', ''],
    [13, 'The Last of Us Part II', 'aksi', 'PS4 · PS5', '1 pemain', '#72d9a8', ''],
    [14, 'Gran Turismo 7', 'sport', 'PS4 · PS5', '1–2 pemain', '#7c98ff', '']
  ];
  const F = { all: 'Semua', open: 'Dunia terbuka', aksi: 'Aksi', coop: 'Main berdua', fight: 'Fighting', sport: 'Olahraga & balap' };
  const $ = s => document.querySelector(s);
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const arriving = document.documentElement.classList.contains('warp-in'); /* tiba lewat teleport */
  const img = n => `img/${n}.jpg`;

  /* Grid kartu */
  $('#grid').innerHTML = G.map(([n, t, k, p, pl, c, tag]) => `
    <li class="gm-card" data-k="${k}" style="--gc:${c}">
      <img src="${img(n)}" alt="Cover ${t}" loading="lazy" width="600" height="800">
      ${tag ? `<span class="gm-tag">${tag}</span>` : ''}
      <div class="gm-info"><h3>${t}</h3><p>${p} · ${pl}</p></div>
      <a href="index.html#sewa" data-warp aria-label="Sewa PS untuk main ${t}"></a>
    </li>`).join('');

  /* Filter */
  const flt = $('#flt');
  flt.innerHTML = Object.entries(F).map(([k, v]) => `<button type="button" data-k="${k}" aria-pressed="${k === 'all'}">${v}</button>`).join('');
  flt.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    flt.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    const cards = [...document.querySelectorAll('.gm-card')];
    cards.forEach(c => { c.hidden = b.dataset.k !== 'all' && c.dataset.k !== b.dataset.k; });
    if (!rm) gsap.fromTo(cards.filter(c => !c.hidden), { y: 30, opacity: 0, scale: .94 }, { y: 0, opacity: 1, scale: 1, duration: .6, stagger: .05, ease: 'power3.out', clearProps: 'all' });
    window.ScrollTrigger && ScrollTrigger.refresh();
  };

  /* Kolom poster di hero (3 kolom, isi diulang dari daftar foto) */
  const cols = $('#cols');
  [0, 1, 2].forEach(i => {
    const col = document.createElement('div'); col.className = 'gm-col';
    col.innerHTML = [0, 1, 2].map(j => `<img src="${img(G[(i * 4 + j * 3) % G.length][0])}" alt="" width="600" height="800">`).join('');
    cols.append(col);
  });

  /* Judul dipecah per kata untuk animasi masuk */
  const h1 = $('#ttl');
  h1.innerHTML = h1.textContent.split(' ').map(w => `<span class="w"><i>${w}</i></span>`).join(' ');

  /* Navbar mobile */
  const nav = $('#nav'), bg = $('#bg2');
  bg.onclick = () => bg.setAttribute('aria-expanded', nav.classList.toggle('open'));
  nav.querySelectorAll('.lk').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); bg.setAttribute('aria-expanded', false); }));

  if (rm) { $('#cnt').textContent = G.length; return; }

  /* Lenis + GSAP */
  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({ duration: 1.3, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), wheelMultiplier: .9, touchMultiplier: 1.4 });
  window._lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const t = document.querySelector(a.getAttribute('href')); if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -80 }); }
  }));
  lenis.on('scroll', ({ scroll, progress }) => {
    nav.classList.toggle('sm', scroll > 48);
    gsap.set('#bar', { scaleX: progress, transformOrigin: 'left' });
  });

  /* Satu momen utama: pembuka hero */
  const n = { v: 0 };
  const intro = gsap.timeline({ defaults: { ease: 'power4.out' } })
    .from('.gm-copy h1 .w > i', { yPercent: 115, rotate: 4, duration: 1.1, stagger: .09 })
    .from('.gm-lead, .gm-cta', { y: 24, opacity: 0, duration: .9, stagger: .12 }, '-=.6')
    .from('.gm-col', { y: 140, opacity: 0, duration: 1.4, stagger: .15 }, 0.1)
    .to(n, { v: G.length, duration: 1.4, ease: 'power2.out', onUpdate: () => $('#cnt').textContent = Math.round(n.v) }, 0.3);
  if (arriving) { intro.pause(); document.addEventListener('warp:open', () => intro.play(), { once: true }); setTimeout(() => intro.play(), 3500); }

  /* Kolom poster bergerak berlawanan saat scroll */
  document.querySelectorAll('.gm-col').forEach((c, i) => gsap.to(c, {
    yPercent: i % 2 ? 14 : -14, ease: 'none',
    scrollTrigger: { trigger: '.gm-hero', start: 'top top', end: 'bottom top', scrub: 1 }
  }));

  /* Kartu muncul bergelombang saat masuk layar */
  ScrollTrigger.batch('.gm-card', {
    start: 'top 92%', once: true,
    onEnter: b => gsap.from(b, { y: 60, opacity: 0, duration: .9, stagger: .08, ease: 'power3.out', clearProps: 'all' })
  });
})();
