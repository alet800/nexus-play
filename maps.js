/* NEXUS PLAY — Halaman lokasi (GSAP + Lenis). Ganti alamat/peta langsung di maps.html. */
(() => {
  const $ = s => document.querySelector(s);
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const arriving = document.documentElement.classList.contains('warp-in');

  const h1 = $('#ttl');
  h1.innerHTML = h1.textContent.split(' ').map(w => `<span class="w"><i>${w}</i></span>`).join(' ');

  const nav = $('#nav'), bg = $('#bg2');
  bg.onclick = () => bg.setAttribute('aria-expanded', nav.classList.toggle('open'));
  nav.querySelectorAll('.lk').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); bg.setAttribute('aria-expanded', false); }));
  if (rm || typeof gsap === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({ duration: 1.3, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), wheelMultiplier: .9, touchMultiplier: 1.4 });
  window._lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.on('scroll', ({ scroll, progress }) => {
    nav.classList.toggle('sm', scroll > 48);
    gsap.set('#bar', { scaleX: progress, transformOrigin: 'left' });
  });

  /* Pembuka: judul per kata, lalu peta "menyala" dari garis tengah */
  const intro = gsap.timeline({ defaults: { ease: 'power4.out' } })
    .from('.mp-hero h1 .w > i', { yPercent: 115, rotate: 4, duration: 1.1, stagger: .09 })
    .from('.mp-lead', { y: 24, opacity: 0, duration: .9 }, '-=.6');
  if (arriving) { intro.pause(); document.addEventListener('warp:open', () => intro.play(), { once: true }); setTimeout(() => intro.play(), 3500); }

  gsap.from('#frame', { clipPath: 'inset(49% 0 49% 0)', duration: 1.2, ease: 'power4.inOut',
    scrollTrigger: { trigger: '#frame', start: 'top 88%', once: true }, clearProps: 'clipPath' });
  gsap.from('.mp-card, .mp-act', { x: 40, opacity: 0, duration: .9, stagger: .1, ease: 'power3.out',
    scrollTrigger: { trigger: '.mp-info', start: 'top 85%', once: true }, clearProps: 'all' });
  gsap.from('.mp-end > *', { y: 40, opacity: 0, duration: .9, stagger: .12, ease: 'power3.out',
    scrollTrigger: { trigger: '.mp-end', start: 'top 85%', once: true }, clearProps: 'all' });
})();
