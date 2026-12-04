/* ══════════════════════════════════════════════════════════════
   NEXUS PLAY — App Logic (bebas dari animasi, anim.js yg pegang)
   ══════════════════════════════════════════════════════════════ */
const $  = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const root = document.documentElement;
const rm   = matchMedia('(prefers-reduced-motion:reduce)').matches;
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const rp   = n => (n < 0 ? '-' : '') + 'Rp' + Math.abs(Math.round(n)).toLocaleString('id-ID');
const esc  = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ── DATA ─────────────────────────────────────────────────────── */
const CON = [
  {id:'PS1',p:5000, y:'1994',t:'Nostalgia klasik',      g:'Crash Bandicoot, Tekken 3'},
  {id:'PS2',p:6000, y:'2000',t:'Legenda sejuta game',    g:'GTA San Andreas, PES 6'},
  {id:'PS3',p:8000, y:'2006',t:'Era HD pertama',         g:'God of War 3, The Last of Us'},
  {id:'PS4',p:12000,y:'2013',t:'Standar kompetitif',     g:'FIFA 24, Spider-Man'},
  {id:'PS5',p:18000,y:'2020',t:'4K 120 fps, SSD ngebut', g:'Astro Bot, Gran Turismo 7'},
];
const FOOD  = [['f1','Nasi Goreng Nexus',18000,7],['f2','Mie Goreng Telur',14000,5],['f3','Ayam Geprek',20000,8],['f4','Kentang Goreng',12000,4],['f5','Roti Bakar Coklat Keju',13000,4],['f6','Sosis Bakar',10000,3]];
const DRINK = [['d1','Es Teh Manis',5000,1],['d2','Kopi Susu Gula Aren',15000,2],['d3','Thai Tea',12000,2],['d4','Es Jeruk',8000,1],['d5','Cola Dingin',8000,1],['d6','Matcha Latte',17000,3]];
const ALL   = {};
[...FOOD,...DRINK].forEach(([id,n,p,m]) => ALL[id] = {id,n,p,m});

const MENU_META = {
  f1: {
    tag: 'Signature',
    desc: 'Nasi goreng smokey bumbu rahasia, telur mata sapi, dan kerupuk renyah.',
    svg: `<svg viewBox="0 0 88 88" fill="none" aria-hidden="true">
      <ellipse cx="44" cy="64" rx="34" ry="11" fill="#171d38" stroke="#e8c46a" stroke-opacity=".48" stroke-width="1.4"/>
      <ellipse cx="44" cy="62" rx="26" ry="7.5" fill="#101428"/>
      <path d="M22 57 C23 36 33 28 44 28 C55 28 65 36 66 57 Z" fill="#d99a4e"/>
      <path d="M25 54 C28 39 36 32 44 32 C52 32 60 39 63 54" stroke="#f2d88a" stroke-opacity=".45" stroke-width="1.4" stroke-linecap="round"/>
      <ellipse cx="45" cy="39" rx="13" ry="8.5" fill="#f5f1e4" transform="rotate(-8 45 39)"/>
      <circle cx="46" cy="38.5" r="4.5" fill="#ffb338"/>
      <circle cx="31" cy="48" r="2.2" fill="#72d9a8"/>
      <circle cx="57" cy="49" r="2.2" fill="#f28b82"/>
      <circle cx="38" cy="52" r="1.8" fill="#f2d88a"/>
      <path d="M23 58 L16 50" stroke="#72d9a8" stroke-width="3" stroke-linecap="round"/>
    </svg>`
  },
  f2: {
    tag: 'Favorit',
    desc: 'Mie kenyal tumis kecap manis dengan telur rebus lembut dan sawi segar.',
    svg: `<svg viewBox="0 0 88 88" fill="none" aria-hidden="true">
      <path d="M16 46 C18 68 30 74 44 74 C58 74 70 68 72 46 Z" fill="#192040" stroke="#e8c46a" stroke-opacity=".5" stroke-width="1.4"/>
      <ellipse cx="44" cy="46" rx="28" ry="8" fill="#11162c" stroke="#e8c46a" stroke-opacity=".3"/>
      <path d="M22 44 Q30 34 38 44 T54 44 T66 43" stroke="#f2c464" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M24 49 Q34 38 44 48 T64 48" stroke="#e5a94c" stroke-width="2.8" stroke-linecap="round"/>
      <ellipse cx="53" cy="39" rx="8" ry="6" fill="#f5f1e4" transform="rotate(10 53 39)"/>
      <circle cx="54" cy="39" r="3" fill="#ffad33"/>
      <circle cx="32" cy="40" r="4.5" fill="#72d9a8" opacity=".88"/>
      <path d="M54 20 L70 40 M60 18 L73 38" stroke="#e8c46a" stroke-width="2" stroke-linecap="round"/>
    </svg>`
  },
  f3: {
    tag: 'Pedas Nampol',
    desc: 'Ayam crispy geprek sambal bawang segar plus lalapan timun & kemangi.',
    svg: `<svg viewBox="0 0 88 88" fill="none" aria-hidden="true">
      <ellipse cx="44" cy="64" rx="34" ry="11" fill="#171d38" stroke="#e8c46a" stroke-opacity=".48" stroke-width="1.4"/>
      <path d="M25 56 C24 41 34 33 48 34 C60 35 66 44 63 56 C57 61 32 61 25 56 Z" fill="#c97b36" stroke="#f2d88a" stroke-opacity=".35" stroke-width="1.2"/>
      <path d="M33 43 C40 37 52 38 56 46 C51 50 38 49 33 43 Z" fill="#e6483d"/>
      <circle cx="42" cy="44" r="1.8" fill="#ffb84d"/>
      <circle cx="50" cy="44" r="1.6" fill="#ffd27d"/>
      <circle cx="26" cy="54" r="4.5" fill="#72d9a8" opacity=".9"/>
      <path d="M24 54 Q27 51 29 54" stroke="#163b2b" stroke-width="1.2"/>
    </svg>`
  },
  f4: {
    tag: 'Camilan',
    desc: 'Kentang goreng renyah taburan seasoning gurih dengan cocolan saus.',
    svg: `<svg viewBox="0 0 88 88" fill="none" aria-hidden="true">
      <rect x="28" y="24" width="6" height="28" rx="2.5" fill="#f2c96b" transform="rotate(-10 31 38)"/>
      <rect x="36" y="18" width="6" height="32" rx="2.5" fill="#ffd97d" transform="rotate(-3 39 34)"/>
      <rect x="44" y="16" width="6" height="34" rx="2.5" fill="#e8b84e" transform="rotate(3 47 33)"/>
      <rect x="52" y="21" width="6" height="30" rx="2.5" fill="#f5d073" transform="rotate(11 55 36)"/>
      <path d="M24 42 L64 42 L58 72 C57 74 31 74 30 72 Z" fill="#1b2244" stroke="#e8c46a" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M33 56 H55" stroke="#e8c46a" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>
      <circle cx="64" cy="67" r="7" fill="#181e3b" stroke="#f28b82" stroke-width="1.2"/>
      <circle cx="64" cy="67" r="4.2" fill="#e6534b"/>
    </svg>`
  },
  f5: {
    tag: 'Manis Gurih',
    desc: 'Roti panggang mentega renyah isi lelehan coklat & parutan keju melimpah.',
    svg: `<svg viewBox="0 0 88 88" fill="none" aria-hidden="true">
      <ellipse cx="44" cy="66" rx="32" ry="9" fill="#171d38" stroke="#e8c46a" stroke-opacity=".44" stroke-width="1.3"/>
      <path d="M22 46 C22 36 28 32 44 32 C60 32 66 36 66 46 V60 H22 Z" fill="#d89d54" stroke="#9e6224" stroke-width="1.5"/>
      <path d="M22 47 H66 V52 C58 55 52 49 44 53 C36 56 30 50 22 52 Z" fill="#4e2a1e"/>
      <path d="M26 38 L34 35 M38 39 L47 36 M50 38 L59 35 M32 43 L42 41 M48 43 L57 41" stroke="#ffd86b" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`
  },
  f6: {
    tag: 'Panggang',
    desc: 'Sosis jumbo bakar olesan saus BBQ manis-gurih beraroma smokey.',
    svg: `<svg viewBox="0 0 88 88" fill="none" aria-hidden="true">
      <ellipse cx="44" cy="65" rx="32" ry="9" fill="#171d38" stroke="#e8c46a" stroke-opacity=".44" stroke-width="1.3"/>
      <path d="M18 58 L64 26" stroke="#e8c46a" stroke-width="1.6" stroke-linecap="round"/>
      <rect x="26" y="34" width="38" height="14" rx="7" fill="#c7523e" transform="rotate(-34 45 41)" stroke="#f2a27c" stroke-opacity=".5" stroke-width="1.2"/>
      <path d="M36 44 L40 49 M44 38 L48 43 M52 33 L56 38" stroke="#471812" stroke-width="2" stroke-linecap="round"/>
      <path d="M30 48 Q44 38 56 32" stroke="#ffd27d" stroke-opacity=".65" stroke-width="1.4" stroke-linecap="round"/>
    </svg>`
  },
  d1: {
    tag: 'Segar',
    svg: `<svg viewBox="0 0 72 88" fill="none" aria-hidden="true">
      <path d="M40 24 L48 10 L56 12" stroke="#e8c46a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M20 24 H52 L48 74 C47.5 77 45 79 42 79 H30 C27 79 24.5 77 24 74 Z" fill="rgba(195,120,44,.24)" stroke="rgba(166,232,255,.55)" stroke-width="1.5"/>
      <path d="M22 34 H50 L47 73 C46.7 75.2 44.8 77 42 77 H30 C27.2 77 25.3 75.2 25 73 Z" fill="rgba(218,136,48,.78)"/>
      <rect x="27" y="37" width="9" height="9" rx="2" fill="rgba(224,248,255,.65)" transform="rotate(12 31 41)"/>
      <rect x="38" y="43" width="8" height="8" rx="2" fill="rgba(224,248,255,.55)" transform="rotate(-14 42 47)"/>
      <circle cx="48" cy="28" r="6.5" fill="#ffd966" stroke="#fff3c4" stroke-width="1"/>
    </svg>`
  },
  d2: {
    tag: 'Best Seller',
    svg: `<svg viewBox="0 0 72 88" fill="none" aria-hidden="true">
      <rect x="21" y="25" width="30" height="53" rx="6" fill="rgba(240,236,224,.12)" stroke="rgba(166,232,255,.55)" stroke-width="1.5"/>
      <rect x="23" y="54" width="26" height="22" rx="4" fill="#6b3e26"/>
      <rect x="23" y="36" width="26" height="20" fill="#dfc7a7"/>
      <path d="M23 36 C29 41 42 35 49 40 V50 H23 Z" fill="#8f5b38" opacity=".82"/>
      <rect x="27" y="18" width="18" height="7" rx="2.5" fill="#e8c46a"/>
      <circle cx="31" cy="44" r="2.2" fill="rgba(255,255,255,.5)"/>
    </svg>`
  },
  d3: {
    tag: 'Creamy',
    svg: `<svg viewBox="0 0 72 88" fill="none" aria-hidden="true">
      <path d="M36 22 L43 9" stroke="#72d9a8" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M20 26 H52 L48 74 C47.5 77 45 79 42 79 H30 C27 79 24.5 77 24 74 Z" fill="rgba(255,148,66,.22)" stroke="rgba(166,232,255,.55)" stroke-width="1.5"/>
      <path d="M22 35 H50 L47 73 C46.7 75.2 44.8 77 42 77 H30 C27.2 77 25.3 75.2 25 73 Z" fill="#ee8338"/>
      <path d="M21 31 C28 28 44 28 51 31 L50 38 C43 41 29 41 22 38 Z" fill="#f7efe2"/>
      <rect x="30" y="44" width="9" height="9" rx="2" fill="rgba(255,244,230,.45)" transform="rotate(16 34 48)"/>
    </svg>`
  },
  d4: {
    tag: 'Vitamin C',
    svg: `<svg viewBox="0 0 72 88" fill="none" aria-hidden="true">
      <path d="M40 24 L49 11" stroke="#ff9f59" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M20 25 H52 L48 74 C47.5 77 45 79 42 79 H30 C27 79 24.5 77 24 74 Z" fill="rgba(255,176,56,.2)" stroke="rgba(166,232,255,.55)" stroke-width="1.5"/>
      <path d="M22 35 H50 L47 73 C46.7 75.2 44.8 77 42 77 H30 C27.2 77 25.3 75.2 25 73 Z" fill="#ffa726"/>
      <circle cx="48" cy="27" r="7" fill="#ff8f00" stroke="#ffe082" stroke-width="1.3"/>
      <rect x="28" y="41" width="8" height="8" rx="2" fill="rgba(230,250,255,.65)" transform="rotate(-12 32 45)"/>
      <circle cx="38" cy="60" r="2" fill="#ffe082"/>
    </svg>`
  },
  d5: {
    tag: 'Extra Fizz',
    svg: `<svg viewBox="0 0 72 88" fill="none" aria-hidden="true">
      <rect x="22" y="21" width="28" height="56" rx="5" fill="#7a1622" stroke="rgba(195,235,255,.65)" stroke-width="1.5"/>
      <rect x="24" y="18" width="24" height="5" rx="2" fill="#b8c8dc"/>
      <rect x="24" y="73" width="24" height="4" rx="2" fill="#9fb0c7"/>
      <path d="M22 44 Q36 39 50 44 V56 Q36 51 22 56 Z" fill="#e63946"/>
      <circle cx="29" cy="34" r="1.4" fill="#d9f4ff"/>
      <circle cx="43" cy="62" r="1.6" fill="#d9f4ff"/>
      <circle cx="33" cy="66" r="1.2" fill="#d9f4ff"/>
    </svg>`
  },
  d6: {
    tag: 'Premium',
    svg: `<svg viewBox="0 0 72 88" fill="none" aria-hidden="true">
      <path d="M38 24 L46 11" stroke="#e8c46a" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M20 25 H52 L48 74 C47.5 77 45 79 42 79 H30 C27 79 24.5 77 24 74 Z" fill="rgba(114,217,168,.18)" stroke="rgba(166,232,255,.55)" stroke-width="1.5"/>
      <path d="M24 52 H48 L47 73 C46.7 75.2 44.8 77 42 77 H30 C27.2 77 25.3 75.2 25 73 Z" fill="#ece6d8"/>
      <path d="M22 34 H50 L48.5 55 C41 59 31 52 23.5 56 Z" fill="#5fb878"/>
      <rect x="29" y="39" width="8" height="8" rx="2" fill="rgba(232,255,244,.55)" transform="rotate(14 33 43)"/>
    </svg>`
  }
};

/* ── STATE ────────────────────────────────────────────────────── */
let sel = 'PS5', hrs = 2, cart = {}, seq = 100, opened = null, pend = null,
    admin = false, auto = true, tries = 0, lock = 0,
    seat = null, pk = null, chosen = 0, asel = null, rdy = 0,
    orders = [];

/* ── RENDER LISTS ─────────────────────────────────────────────── */
$('#lad').innerHTML = CON.map((c,i) =>
  `<li class="rv" style="--d:${i*.07}s"><button class="lr" data-c="${c.id}" data-tip="Pilih ${c.id}" aria-pressed="false">
    <span class="yr">${c.y}</span><span class="nm">${c.id}</span>
    <span class="pp">${rp(c.p)}/jam</span><span class="tg">${c.t}</span>
  </button></li>`
).join('');

/* Foto menu lokal (folder makan-minum/img/1.jpg .. 12.jpg):
   1-6 = Makanan (f1..f6), 7-12 = Minuman (d1..d6).
   Ganti file 1.jpg..12.jpg di makan-minum/img/ untuk foto asli menu. */
const MENU_IMG_NO = { f1:1, f2:2, f3:3, f4:4, f5:5, f6:6, d1:7, d2:8, d3:9, d4:10, d5:11, d6:12 };
const menuImgUrl = (n, dir = 'makan-minum/img') => `${dir}/${n}.jpg`;

$('#gfood').innerHTML = FOOD.map(([id,n,p,m], i) => {
  const meta = MENU_META[id] || {};
  const no = MENU_IMG_NO[id] || (i + 1);
  return `<li class="mi food-slot" data-food="${id}" tabindex="0" role="button" aria-pressed="false" aria-label="${n}, ${rp(p)}, klik untuk memperbesar" style="--d:${i*.06}s">
    <div class="food-art food-photo" data-img-no="${no}">
      <img class="menu-photo" src="${menuImgUrl(no)}" alt="${n}" width="640" height="440" loading="lazy">
      <span class="photo-shine" aria-hidden="true"></span>
    </div>
    <div class="food-info">
      <span class="food-tag">${meta.tag || 'Menu'}</span>
      <b>${n}</b>
      <p class="food-desc">${meta.desc || ''}</p>
      <small>±${m} menit</small>
    </div>
    <div class="food-foot">
      <span class="pr">${rp(p)}</span>
      <div class="qty">
        <button aria-label="Kurangi ${n}" data-i="${id}" data-d="-1">−</button>
        <output id="q-${id}" aria-label="Jumlah ${n}">0</output>
        <button aria-label="Tambah ${n}" data-i="${id}" data-d="1">+</button>
      </div>
    </div>
  </li>`;
}).join('');

$('#gdrink').innerHTML = DRINK.map(([id,n,p,m], i) => {
  const meta = MENU_META[id] || {};
  const no = MENU_IMG_NO[id] || (FOOD.length + i + 1);
  return `<li class="mi drink-slot" data-drink="${id}" style="--d:${i*.06}s">
    <div class="drink-art drink-photo" data-img-no="${no}">
      <img class="menu-photo" src="${menuImgUrl(no)}" alt="${n}" width="480" height="620" loading="lazy">
      <span class="drink-frost" aria-hidden="true"></span>
    </div>
    <div class="drink-info">
      <span class="drink-tag">${meta.tag || 'Dingin'}</span>
      <b>${n}</b>
      <small>±${m} menit · 3°C</small>
    </div>
    <div class="drink-foot">
      <span class="pr">${rp(p)}</span>
      <div class="qty">
        <button aria-label="Kurangi ${n}" data-i="${id}" data-d="-1">−</button>
        <output id="q-${id}" aria-label="Jumlah ${n}">0</output>
        <button aria-label="Tambah ${n}" data-i="${id}" data-d="1">+</button>
      </div>
    </div>
  </li>`;
}).join('');

/* Fallback otomatis jika folder foto memakai varian nama lain */
$$('#menu img.menu-photo').forEach(img => {
  img.addEventListener('error', () => {
    const wrap = img.closest('[data-img-no]');
    const no = wrap ? wrap.dataset.imgNo : '';
    const step = +(img.dataset.errStep || 0);
    if (no && step === 0) { img.dataset.errStep = '1'; img.src = menuImgUrl(no, 'makan minum/img'); return; }
    if (no && step === 1) { img.dataset.errStep = '2'; img.src = menuImgUrl(no, 'img/makan-minum'); return; }
    const card = img.closest('[data-food],[data-drink]');
    const id = card ? (card.dataset.food || card.dataset.drink) : '';
    if (wrap && MENU_META[id]?.svg) {
      img.remove();
      wrap.insertAdjacentHTML('afterbegin', MENU_META[id].svg);
    }
  });
});

/* ── CALC ─────────────────────────────────────────────────────── */
function calc() {
  const c = CON.find(x => x.id === sel), base = hrs ? c.p * hrs : 0, disc = hrs > 3 ? base * .15 : 0;
  let f = 0;
  for (const id in cart) f += cart[id] * ALL[id].p;
  return { c, base, disc, rent: base - disc, total: base - disc + f };
}

/* ── ANIMATED NUMBER COUNTER ──────────────────────────────────── */
function tw(el, v) {
  /* Flash gold on change */
  if (el._v !== undefined && el._v !== v && typeof window.flashNum === 'function') {
    window.flashNum(el);
  }
  const f = el._v || 0, t0 = performance.now();
  el._v = v;
  cancelAnimationFrame(el._r);
  const s = t => {
    const k = Math.min(1, (t - t0) / 580);
    el.textContent = rp(f + (v - f) * (1 - Math.pow(1 - k, 3)));
    if (k < 1) el._r = requestAnimationFrame(s);
  };
  el._r = requestAnimationFrame(s);
}

/* ── FLIP ANIMATION (console name) ───────────────────────────── */
function flip(el, t) { el.classList.remove('f'); void el.offsetWidth; el.textContent = t; el.classList.add('f'); }

/* ── OPENING HOURS (10.00–02.00) ───────────────────────────────── */
const OPEN_H = 10, CLOSE_H = 2;
const fmtJam = ts => new Date(ts).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(/:/g, '.');

function closeInfo(now = Date.now()) {
  const d = new Date(now), h = d.getHours();
  const closed = h >= CLOSE_H && h < OPEN_H;
  const closeAt = new Date(d.getFullYear(), d.getMonth(), d.getDate() + (h >= OPEN_H ? 1 : 0), CLOSE_H, 0, 0, 0).getTime();
  return { closed, closeAt };
}

function rentWarnInfo(h, now = Date.now()) {
  const { closed, closeAt } = closeInfo(now);
  const maxHrs = closed ? 0 : Math.max(0, Math.floor((closeAt - now) / 36e5));
  const endAt = now + h * 36e5;
  const over = h > 0 && (closed || endAt > closeAt);
  return { closed, closeAt, maxHrs, endAt, over };
}

/* ── RENDER ALL ───────────────────────────────────────────────── */
let prevHrs = hrs, prevWarn = false;
const HP_CIRC = 326.726;

function syncHourGaugeFallback(h) {
  const valEl = $('#hpVal'), fill = $('#hpFill'), orb = $('#hpOrb');
  if (valEl) valEl.textContent = h;
  if (fill) {
    fill.style.strokeDashoffset = HP_CIRC * (1 - h / 12);
    fill.style.opacity = h ? 1 : 0;
  }
  if (orb) {
    orb.style.transform = `rotate(${h * 30}deg)`;
    orb.style.opacity = h ? 1 : 0;
  }
}

function rall() {
  if (rdy) runit();
  rstp();
  const now = Date.now();
  const k = calc(), n = $('#mnote'), c = k.c, w = rentWarnInfo(hrs, now);
  $$('.lr').forEach(b => { const on = b.dataset.c === sel && hrs > 0; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  if ($('#pvn').textContent !== sel) flip($('#pvn'), sel);
  $('#pvt').textContent = c.t;
  $('#pvg').textContent = c.g;
  $('#pvp').textContent = rp(c.p) + ' per jam';
  $('#hv').textContent  = hrs ? hrs + ' jam' : 'Tanpa sewa';
  $('#rng').value = hrs;
  $('#rng').style.setProperty('--p', hrs / 12 * 100 + '%');

  /* Hour picker UI sync */
  const hpWrap = $('#hpWrap'), hpBadge = $('#hpBadge'), hpUnit = $('#hpUnit'), dial = $('#hpDialHit');
  const hpWarn = $('#hpWarn'), hpWarnMsg = $('#hpWarnMsg'), hpWarnTag = $('#hpWarnTag'), hpClamp = $('#hpClamp');
  if (hpWrap) {
    hpWrap.classList.toggle('is-disc', hrs > 3);
    hpWrap.classList.toggle('is-zero', hrs === 0);
    hpWrap.classList.toggle('is-warn', w.over);
  }
  if (hpBadge) {
    hpBadge.textContent = hrs > 3 ? 'Diskon 15% aktif' : 'Hemat 15% ≥ 4 jam';
    hpBadge.classList.toggle('ok', hrs > 3);
  }
  if (hpWarnTag) {
    hpWarnTag.hidden = !w.over;
    hpWarnTag.textContent = w.closed ? 'Di luar jam buka' : 'Lewat tutup 02.00';
  }
  if (hpWarn && hpWarnMsg) {
    hpWarn.hidden = !w.over;
    if (w.over) {
      hpWarnMsg.innerHTML = w.closed
        ? `Di luar jam buka (<b>10.00–02.00</b>). Pilihan <b>${hrs} jam</b> melewati jam operasional.`
        : `Selesai <b>${fmtJam(w.endAt)}</b> — melewati jam tutup <b>02.00</b>.${w.maxHrs >= 1 ? ` Maks. sesuai jam buka: <b>${w.maxHrs} jam</b>.` : ' Waktu buka tersisa kurang dari 1 jam.'}`;
      if (hpClamp) {
        const showFix = !w.closed && w.maxHrs >= 1 && w.maxHrs !== hrs;
        hpClamp.hidden = !showFix;
        if (showFix) {
          hpClamp.textContent = `Sesuaikan ${w.maxHrs} jam`;
          hpClamp.dataset.max = w.maxHrs;
        }
      }
    }
  }
  if (hpUnit) hpUnit.textContent = hrs ? 'jam' : 'nonaktif';
  if (dial) dial.setAttribute('aria-valuenow', hrs);
  if ($('#hpDec')) $('#hpDec').disabled = hrs <= 0;
  if ($('#hpInc')) $('#hpInc').disabled = hrs >= 12;

  $$('[data-hr]').forEach(b => {
    const h = +b.dataset.hr, on = h === hrs;
    b.classList.toggle('on', on);
    b.setAttribute('aria-checked', on);
    if (b.classList.contains('hp-pill')) {
      b.classList.toggle('filled', hrs > 0 && h > 0 && h < hrs);
      b.classList.toggle('is-over', h > 0 && (w.closed || h > w.maxHrs));
    }
  });
  $$('#hpTicks [data-tick]').forEach(t => {
    const tk = +t.dataset.tick;
    t.classList.toggle('lit', hrs > 0 && tk <= hrs);
    t.classList.toggle('curr', hrs > 0 && tk === hrs);
  });

  const newlyWarn = w.over && !prevWarn;
  if (typeof window.animHourPicker === 'function') {
    window.animHourPicker(hrs, prevHrs, { over: w.over, newlyOver: newlyWarn });
  } else {
    syncHourGaugeFallback(hrs);
  }
  prevHrs = hrs;
  prevWarn = w.over;

  n.textContent = !hrs ? 'Pilih jam sewa atau putar dial untuk mulai main.' :
    hrs > 3 ? 'Diskon 15% aktif · hemat ' + rp(k.disc) + ' untuk sewa ' + hrs + ' jam.' :
    'Tambah ' + (4 - hrs) + ' jam lagi untuk diskon 15%.';
  n.className = hrs > 3 ? 'ok' : '';
  tw($('#pb'),  k.base);
  tw($('#pd'), -k.disc);
  tw($('#pr2'), k.rent);
  tw($('#cn'),  k.total);
  tw($('#tt'),  k.total);
  $('#sum').innerHTML = sumH(k) || '<p class="mut">Belum ada pesanan. Pilih durasi sewa atau tambah menu.</p>';
}

function setHrs(next) {
  const v = Math.max(0, Math.min(12, Math.round(next)));
  chosen = 1;
  if (v === hrs && $('#hpDialHit')?.getAttribute('aria-valuenow') === String(v)) return;
  hrs = v;
  rall();
}

function sumH(k) {
  const row = (a, b, c = '') => `<div class="rw ${c}"><span>${a}</span><b>${rp(b)}</b></div>`;
  let h = '';
  if (hrs) h += row(`Sewa ${sel} · ${hrs} jam${seat ? ' · kursi ' + seat : ''}`, k.base) + (k.disc ? row('Diskon 15%', -k.disc, 'dc') : '');
  for (const id in cart) h += row(`${ALL[id].n} ×${cart[id]}`, ALL[id].p * cart[id]);
  return h;
}

/* ── TOAST ────────────────────────────────────────────────────── */
function toast(m) {
  const t = $('#ts');
  t.textContent = m;
  t.classList.add('on');
  clearTimeout(t._t);
  t._t = setTimeout(() => t.classList.remove('on'), 3200);
}

/* ── NAVIGATE (Lenis-aware) ───────────────────────────────────── */
const wipe = $('#wipe');
function go(h) {
  const target = $(h);
  if (!target) return;
  /* If Lenis is ready, use it; otherwise fallback */
  if (window._lenis) {
    wipe.classList.add('on');
    setTimeout(() => {
      window._lenis.scrollTo(target, { offset: -88, duration: 1.3, immediate: false });
      setTimeout(() => wipe.classList.remove('on'), 100);
    }, 460);
  } else {
    if (rm) { target.scrollIntoView(); return; }
    wipe.classList.add('on');
    setTimeout(() => { target.scrollIntoView({ behavior: 'instant' }); wipe.classList.remove('on'); }, 480);
  }
}

/* ── EVENT DELEGATION ─────────────────────────────────────────── */
document.addEventListener('click', e => {
  /* Anchor nav — anim.js handles smooth scroll in capture phase first;
     this fallback fires only when Lenis not ready yet */
  const a = e.target.closest('a[href^="#"]');
  if (a && !window._lenis) {
    e.preventDefault();
    $('#nav').classList.remove('open');
    $('#bg2').setAttribute('aria-expanded', false);
    go(a.getAttribute('href'));
  }
  /* Console selector */
  const c = e.target.closest('[data-c]');
  if (c) { sel = c.dataset.c; chosen = 1; if (!hrs) hrs = 2; rall(); }
  /* Hour pill selector */
  const hrBtn = e.target.closest('[data-hr]');
  if (hrBtn) setHrs(+hrBtn.dataset.hr);
  /* Qty buttons */
  const qi = e.target.closest('[data-i]');
  if (qi) {
    const id = qi.dataset.i, d = +qi.dataset.d, q = Math.max(0, (cart[id] || 0) + d);
    q ? cart[id] = q : delete cart[id];
    $('#q-' + id).textContent = q;
    if (id.startsWith('f') && d > 0 && typeof window.selectFoodRack === 'function') {
      window.selectFoodRack(id, { keepIfSame: true });
    }
    if (id.startsWith('d') && typeof window.openFridge === 'function') {
      window.openFridge(true);
    }
    if (typeof window.animMenuPick === 'function') window.animMenuPick(id, d, q, qi);
    rall();
    return;
  }
  /* Food rack card click to enlarge selected & shrink others */
  const foodCard = e.target.closest('.food-slot[data-food]');
  if (foodCard && typeof window.selectFoodRack === 'function') {
    window.selectFoodRack(foodCard.dataset.food);
    return;
  }
  /* Show receipt */
  const rc = e.target.closest('[data-rc]'); if (rc) showRc(rc.dataset.rc);
  /* Copy */
  const cp = e.target.closest('[data-cp]'); if (cp) copy(cp.dataset.cp, cp);
});

$('#rng').oninput = e => setHrs(+e.target.value);
if ($('#hpDec')) $('#hpDec').onclick = () => setHrs(hrs - 1);
if ($('#hpInc')) $('#hpInc').onclick = () => setHrs(hrs + 1);

/* Circular dial click & drag + keyboard navigation */
(() => {
  const dial = $('#hpDialHit');
  if (!dial) return;
  let dragging = false;

  const angleToHrs = (e, isDrag) => {
    const r = dial.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    let deg = Math.atan2(dy, dx) * 180 / Math.PI + 90;
    if (deg < 0) deg += 360;
    let h = Math.round(deg / 30) || 12;
    if (isDrag) {
      if (h - hrs > 6) h = 0;
      else if (hrs - h > 6) h = 12;
    }
    return h;
  };

  dial.addEventListener('pointerdown', e => {
    dragging = true;
    dial.classList.add('is-dragging');
    if (dial.setPointerCapture) dial.setPointerCapture(e.pointerId);
    setHrs(angleToHrs(e, false));
  });
  dial.addEventListener('pointermove', e => {
    if (!dragging) return;
    setHrs(angleToHrs(e, true));
  });
  const endDrag = () => { dragging = false; dial.classList.remove('is-dragging'); };
  dial.addEventListener('pointerup', endDrag);
  dial.addEventListener('pointercancel', endDrag);

  const onHourKey = e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp')   { e.preventDefault(); setHrs(hrs + 1); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); setHrs(hrs - 1); }
    else if (e.key === 'Home') { e.preventDefault(); setHrs(0); }
    else if (e.key === 'End')  { e.preventDefault(); setHrs(12); }
  };
  dial.addEventListener('keydown', onHourKey);
  if ($('#hpPills')) $('#hpPills').addEventListener('keydown', onHourKey);
})();
$('#bg2').onclick = () => { const o = $('#nav').classList.toggle('open'); $('#bg2').setAttribute('aria-expanded', o); };

/* #up handled by anim.js; fallback if anim not loaded */
$('#up').onclick = () => window._lenis ? window._lenis.scrollTo(0, { duration: 1.4 }) : go('#top');

/* ── COPY ─────────────────────────────────────────────────────── */
async function copy(id, b) {
  const t = b.textContent;
  try { await navigator.clipboard.writeText(id); b.textContent = 'Tersalin ✓'; setTimeout(() => b.textContent = t, 1600); }
  catch (e) { toast('Tidak bisa menyalin. Catat nomor: ' + id); }
}
$('#rcp').onclick = e => copy(opened, e.currentTarget);

/* ── VALIDASI & ORDER ─────────────────────────────────────────── */
const nm = $('#nm'), er = $('#er');
function err(m, bad) { er.textContent = m; nm.setAttribute('aria-invalid', !!bad); }
nm.oninput = () => { err('', 0); rstp(); };

$('#go').onclick = () => {
  const k = calc(), name = nm.value.trim();
  if (!k.total)       { err('Pilih durasi sewa atau tambah menu dulu.', 0); return; }
  if (hrs && !seat)   { err('Pilih tempat duduk dulu di peta unit.', 0); chosen = 1; runit(); go('#unit'); return; }
  if (name.length < 2){ err('Isi nama pemesan, minimal 2 huruf.', 1); nm.focus(); return; }
  err('', 0);
  pend = name;
  $('#cfs').innerHTML = sumH(k) + `<div class="rw tot"><span>Total</span><b>${rp(k.total)}</b></div><p class="mut" style="margin:6px 0 0">Atas nama ${esc(name)}</p>`;
  $('#cf').showModal();
};
$('#no').onclick = () => $('#cf').close();
$('#ok').onclick = () => {
  const b = $('#ok');
  b.disabled = true;
  b.innerHTML = '<span class="sp"></span>Memproses';
  setTimeout(() => {
    const k = calc(),
      items = Object.keys(cart).map(id => ({ n: ALL[id].n, q: cart[id], p: ALL[id].p })),
      prep  = Math.min(25, Math.max(2, Object.keys(cart).reduce((s, i) => s + ALL[i].m * cart[i], 0)));
    orders.push({ id: 'NX-' + (++seq), name: pend, mine: 1, items, con: hrs ? sel : null, seat: hrs ? seat : null, hrs, base: k.base, disc: k.disc, total: k.total, prep, left: prep, st: 'q', t: new Date() });
    if (hrs && seat) unit[seat] = { on: 1, until: Date.now() + hrs * 36e5, by: 'NX-' + seq };
    seat = null; chosen = 0; cart = {}; hrs = 0;
    $('#rng').value = 0;
    $$('output[id^=q-]').forEach(s => s.textContent = 0);
    if (typeof window.syncMenuVisuals === 'function') window.syncMenuVisuals(cart);
    nm.value = '';
    b.disabled = false; b.textContent = 'Ya, pesan';
    $('#cf').close(); rall(); rtrack(); runit();
    toast('Pesanan berhasil masuk antrean.');
    go('#lacak');
  }, 900);
};

/* ── SOUND NOTIFICATION ENGINE (Web Audio Chime) ──────────────── */
let soundOn = true, audioCtx = null;

function unlockAudio() {
  if (!soundOn) return null;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  } catch (e) { return null; }
}
['pointerdown', 'keydown'].forEach(ev =>
  document.addEventListener(ev, () => unlockAudio(), { once: true, passive: true })
);

function playReadySound(shortPreview = false) {
  if (!soundOn) return;
  const ctx = unlockAudio();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + 0.02;
    const notes = shortPreview
      ? [{ f: 659.25, t: 0, d: 0.28 }, { f: 987.77, t: 0.1, d: 0.45 }]
      : [
          { f: 659.25, t: 0.00, d: 0.34 }, // E5
          { f: 830.61, t: 0.11, d: 0.34 }, // G#5
          { f: 987.77, t: 0.22, d: 0.38 }, // B5
          { f: 1318.51, t: 0.34, d: 0.85 }, // E6 bell tail
          { f: 2637.02, t: 0.34, d: 0.45, v: 0.045 }, // bright overtone
        ];
    notes.forEach(({ f, t, d, v = 0.12 }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = f > 1400 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, now + t);
      gain.gain.setValueAtTime(0.0001, now + t);
      gain.gain.exponentialRampToValueAtTime(v, now + t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + t + d);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + t);
      osc.stop(now + t + d + 0.03);
    });
  } catch (e) {}
}

if ($('#sndToggle')) {
  $('#sndToggle').onclick = () => {
    soundOn = !soundOn;
    $('#sndToggle').classList.toggle('on', soundOn);
    $('#sndToggle').setAttribute('aria-pressed', soundOn);
    $('#sndLbl').textContent = soundOn ? 'Suara notifikasi aktif' : 'Suara notifikasi bisu';
    if (soundOn) playReadySound(true);
    toast(soundOn ? 'Suara notifikasi diaktifkan.' : 'Suara notifikasi dibisukan.');
  };
}

/* ── ANTREAN & COOKING STAGE ──────────────────────────────────── */
const stT = { q: 'Antri', c: 'Dimasak', r: 'Selesai' };

function renderCookScene(o) {
  const cap = o.items && o.items.length
    ? 'Menyiapkan ' + o.items.map(i => i.n).slice(0, 2).join(', ') + (o.items.length > 2 ? '…' : '')
    : 'Menyiapkan sesi ' + (o.con || 'main') + (o.seat ? ' · ' + o.seat : '');
  return `<div class="cook-stage" aria-label="Animasi dapur sedang memasak pesanan">
    <div class="cook-hud">
      <span class="cook-live"><i class="cook-dot"></i>Dapur live · Sedang dimasak</span>
      <span class="cook-cap">${esc(cap)}</span>
      <span class="cook-eq" aria-hidden="true"><i></i><i></i><i></i></span>
    </div>
    <svg class="cook-svg" viewBox="0 0 380 152" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="ckApron" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#222a52"/>
          <stop offset="100%" stop-color="#11162e"/>
        </linearGradient>
        <linearGradient id="ckWok" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#272e4f"/>
          <stop offset="50%" stop-color="#3a4268"/>
          <stop offset="100%" stop-color="#1c223d"/>
        </linearGradient>
        <radialGradient id="ckGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="rgba(255,152,64,.42)"/>
          <stop offset="60%" stop-color="rgba(232,196,106,.14)"/>
          <stop offset="100%" stop-color="transparent"/>
        </radialGradient>
      </defs>

      <!-- Kitchen shelf & warm burner ambience -->
      <line x1="22" y1="26" x2="132" y2="26" stroke="rgba(240,236,224,.12)" stroke-width="1.5" stroke-linecap="round"/>
      <rect x="34" y="12" width="12" height="14" rx="2" fill="rgba(232,196,106,.12)" stroke="rgba(232,196,106,.24)" stroke-width="1"/>
      <rect x="52" y="15" width="10" height="11" rx="2" fill="rgba(124,152,255,.12)" stroke="rgba(124,152,255,.22)" stroke-width="1"/>
      <path d="M84 26 v14 M84 40 a4 4 0 1 0 0 .1" stroke="rgba(240,236,224,.18)" stroke-width="1.3"/>
      <ellipse cx="256" cy="118" rx="68" ry="26" fill="url(#ckGlow)"/>

      <!-- Kitchen counter & gas burner stove -->
      <rect x="20" y="132" width="340" height="12" rx="4" fill="#12172f" stroke="rgba(240,236,224,.12)" stroke-width="1"/>
      <rect x="198" y="122" width="114" height="10" rx="3" fill="#1b2242" stroke="rgba(232,196,106,.26)" stroke-width="1.1"/>
      <path d="M214 122 l6-7 h70 l6 7" stroke="rgba(240,236,224,.32)" stroke-width="1.6" stroke-linecap="round"/>

      <!-- Flickering stove flames -->
      <g class="cook-flames">
        <path d="M226 121 C222 111 229 102 232 108 C235 101 241 111 236 121 Z" fill="#ff7b3b" opacity=".88"/>
        <path d="M244 121 C240 107 248 96 254 104 C260 96 266 108 262 121 Z" fill="#ffb84d" opacity=".92"/>
        <path d="M268 121 C264 110 272 101 275 108 C279 102 284 112 280 121 Z" fill="#ff7b3b" opacity=".88"/>
        <path d="M247 121 C245 114 251 108 254 113 C257 108 262 114 260 121 Z" fill="#7cb8ff" opacity=".85"/>
      </g>

      <!-- Rising steam wisps -->
      <g class="cook-steam">
        <path d="M234 78 Q226 62 236 48 T232 18" stroke="rgba(240,236,224,.34)" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M256 74 Q266 56 254 40 T260 12" stroke="rgba(232,196,106,.34)" stroke-width="2" stroke-linecap="round"/>
        <path d="M278 80 Q270 64 280 48 T276 22" stroke="rgba(240,236,224,.28)" stroke-width="1.6" stroke-linecap="round"/>
      </g>

      <!-- Tiny glowing embers -->
      <g class="cook-sparks">
        <circle cx="236" cy="112" r="1.5" fill="#ffd27d"/>
        <circle cx="258" cy="110" r="1.8" fill="#ff8f4c"/>
        <circle cx="272" cy="113" r="1.4" fill="#ffd27d"/>
        <circle cx="246" cy="114" r="1.3" fill="#72d9a8"/>
      </g>

      <!-- Back stirring arm + spatula (sodet) -->
      <g class="cook-back-arm">
        <path d="M138 78 Q166 78 192 84" stroke="#d9b77c" stroke-width="8" stroke-linecap="round"/>
        <path d="M188 83 L244 96" stroke="#c8cedd" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M241 94 L254 99 L249 104 L237 98 Z" fill="#e8c46a"/>
      </g>

      <!-- Chef torso & apron -->
      <g class="cook-torso">
        <path d="M98 132 L106 72 C108 62 118 58 130 58 C142 58 150 64 152 76 L156 132 Z" fill="url(#ckApron)" stroke="rgba(232,196,106,.45)" stroke-width="1.4"/>
        <!-- Apron bib & gold accent pocket -->
        <path d="M116 74 H144 L147 132 H113 Z" fill="rgba(240,236,224,.08)" stroke="rgba(232,196,106,.35)" stroke-width="1"/>
        <path d="M123 102 H139 V114 H123 Z" fill="rgba(232,196,106,.16)" stroke="rgba(232,196,106,.35)" stroke-width="1"/>
      </g>

      <!-- Chef head + toque hat -->
      <g class="cook-head">
        <circle cx="129" cy="48" r="13" fill="#232a4e" stroke="rgba(232,196,106,.55)" stroke-width="1.3"/>
        <circle cx="136" cy="46" r="1.6" fill="#f0ece0"/>
        <path d="M134 52 Q138 54 140 51" stroke="#e8c46a" stroke-width="1.3" stroke-linecap="round"/>
        <!-- Iconic Chef Toque Hat -->
        <path d="M117 39 L115 26 C110 22 113 12 122 13 C126 8 135 8 138 13 C146 13 148 22 142 26 L140 39 Z" fill="#f0ece0" stroke="#e8c46a" stroke-width="1.3" stroke-linejoin="round"/>
        <rect x="116" y="34" width="25" height="5" rx="1.5" fill="#e8c46a"/>
      </g>

      <!-- Tossed wok & tossed food morsels -->
      <g class="cook-wok">
        <!-- Pan handle + deep wok bowl -->
        <path d="M168 95 L206 101" stroke="#e8c46a" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M204 95 C212 118 292 118 304 95 Z" fill="url(#ckWok)" stroke="rgba(232,196,106,.58)" stroke-width="1.5"/>
        <ellipse cx="254" cy="95" rx="50" ry="5.5" fill="#171d38" stroke="rgba(232,196,106,.48)" stroke-width="1.2"/>
        <!-- Tossed ingredients leaping in the air inside/above wok -->
        <g class="cook-food">
          <path d="M232 90 Q242 82 252 90" stroke="#f2d88a" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M254 88 Q265 80 274 88" stroke="#e8c46a" stroke-width="2.4" stroke-linecap="round"/>
          <ellipse cx="242" cy="86" rx="4.2" ry="2.6" fill="#ff9f59"/>
          <ellipse cx="266" cy="85" rx="3.8" ry="2.4" fill="#ffd27d"/>
          <circle cx="253" cy="83" r="2.6" fill="#72d9a8"/>
          <circle cx="277" cy="90" r="2.2" fill="#72d9a8"/>
        </g>
      </g>

      <!-- Chef front arm holding wok handle -->
      <g class="cook-front-arm">
        <path d="M122 80 Q140 96 171 95" stroke="#e8c46a" stroke-width="9" stroke-linecap="round"/>
        <circle cx="172" cy="95" r="5" fill="#f2d88a"/>
      </g>
    </svg>
  </div>`;
}

function mineT(o) {
  const n = o.st === 'q' ? 1 : o.st === 'c' ? 2 : 3;
  return `<article class="mt${o.st === 'r' ? ' is-ready' : ''}" data-id="${o.id}">
    <div class="th"><b class="disp">${o.id}</b><span>${esc(o.name)}</span><em class="chip ${o.st}">${stT[o.st]}</em></div>
    <ol class="steps">${['Diterima','Dimasak','Selesai'].map((s,i) => `<li class="${i<n?'on':''}">${s}</li>`).join('')}</ol>
    ${o.st === 'c' ? renderCookScene(o) : ''}
    <div class="ti"><span class="ps2"></span><span class="eta"></span></div>
    <div class="cta">
      <button class="btn sm" data-cp="${o.id}">Salin no. pesanan</button>
      ${o.st === 'r' ? `<button class="btn gd sm" data-rc="${o.id}">Lihat struk</button>` : ''}
    </div>
  </article>`;
}

function qrow(o) {
  return `<li class="qr ${o.mine ? 'me' : ''}" data-id="${o.id}">
    <b>${o.id}</b><span>${esc(o.name)}</span>
    <em class="chip ${o.st}">${stT[o.st]}</em>
    <div class="pb"><i></i></div>
    <span class="eta"></span>
  </li>`;
}

function rtrack() {
  const m = orders.filter(o => o.mine).reverse();
  const a = orders.filter(o => o.st !== 'r');
  const d = orders.filter(o => o.st === 'r').reverse().slice(0, 5);
  $('#mine').innerHTML  = m.map(mineT).join('') || '<p class="mut">Belum ada pesananmu. <a href="#pesan" style="color:var(--gold);border-bottom:1px solid">Buat pesanan</a> dan pantau di sini.</p>';
  $('#board').innerHTML = [...a, ...d].map(qrow).join('') || '<li class="mut" style="padding:18px 0">Antrean kosong. Belum ada pesanan masuk.</li>';
  upd();
  if ($('#ad').open) radm();
  if (typeof window.initCookAnims === 'function') window.initCookAnims();
  if (window._lenis && typeof window.initTiltCards === 'function') window.initTiltCards();
}

function upd() {
  let run = 0, rank = 0;
  orders.forEach(o => {
    if (o.st !== 'r') { run += o.left; rank++; }
    const ai = document.querySelector(`input[data-ae="${o.id}"]`);
    if (ai && auto && document.activeElement !== ai) ai.value = Math.ceil(o.left);
    $$(`[data-id="${o.id}"]`).forEach(el => {
      const b  = el.querySelector('.pb i');
      const p  = el.querySelector('.ps2');
      const te = el.querySelector('.eta');
      if (b)  b.style.width  = (o.st === 'r' ? 100 : (1 - o.left / o.prep) * 100) + '%';
      if (p)  p.textContent  = o.st === 'r' ? 'Siap diambil' : o.st === 'c' ? 'Sedang dimasak' : 'Antrean ke-' + rank;
      if (te) te.textContent = o.st === 'r' ? 'Selesai' : 'Estimasi ≈ ' + Math.max(1, Math.ceil(run)) + ' menit';
    });
  });
}

/* ── ORDER COMPLETE NOTIFICATION (Alert + Sound + Auto-Receipt) ─ */
let raOrderId = null, raTimer = null, raRcTimer = null;

function hideReadyAlert() {
  const el = $('#readyAlert');
  if (!el) return;
  clearTimeout(raTimer);
  clearTimeout(raRcTimer);
  el.classList.remove('on');
  try { if (el.matches(':popover-open') && el.hidePopover) el.hidePopover(); } catch (e) {}
  el.hidden = true;
  raOrderId = null;
}

function notifyOrderReady(o, { autoReceipt = true } = {}) {
  if (!o) return;
  playReadySound();
  toast('Pesanan ' + o.id + ' selesai! Siap diambil.');

  const el = $('#readyAlert');
  if (el) {
    raOrderId = o.id;
    $('#raTitle').textContent = `${o.id} · ${o.name}`;
    const info = sumO(o);
    $('#raDesc').textContent = (info !== '—' ? info + ' · ' : '') + 'Silakan ambil pesanan & cek strukmu.';
    el.hidden = false;
    el.classList.add('on');
    try { if (el.showPopover && !el.matches(':popover-open')) el.showPopover(); } catch (e) {}

    if (typeof window.animOrderReady === 'function') {
      window.animOrderReady(o.id, el);
    }

    clearTimeout(raTimer);
    raTimer = setTimeout(hideReadyAlert, 8500);
  }

  clearTimeout(raRcTimer);
  if (autoReceipt && !opened && !$('#cf').open && !$('#ad').open && !$('#lg').open) {
    raRcTimer = setTimeout(() => {
      if (!opened && !$('#cf').open && !$('#ad').open && !$('#lg').open) {
        showRc(o.id);
      }
    }, 2200);
  }
}

if ($('#raClose'))   $('#raClose').onclick   = hideReadyAlert;
if ($('#raSound'))   $('#raSound').onclick   = () => playReadySound(false);
if ($('#raReceipt')) $('#raReceipt').onclick = () => { const id = raOrderId; hideReadyAlert(); if (id) showRc(id); };
if ($('#readyAlert')) {
  $('#readyAlert').addEventListener('pointerenter', () => clearTimeout(raTimer));
  $('#readyAlert').addEventListener('pointerleave', () => {
    if (raOrderId) { clearTimeout(raTimer); raTimer = setTimeout(hideReadyAlert, 4500); }
  });
}

/* Auto-queue demo */
setInterval(() => {
  if (!auto) return;
  const o = orders.find(x => x.st !== 'r');
  if (!o) return;
  if (o.st === 'q') { o.st = 'c'; rtrack(); }
  o.left -= 1 / 12;
  if (o.left <= 0) {
    o.left = 0; o.st = 'r'; rtrack();
    if (o.mine) notifyOrderReady(o, { autoReceipt: true });
  }
  upd();
}, 500);

/* ── STRUK ────────────────────────────────────────────────────── */
function lines(o) {
  const L = [{c:1,b:1,t:'NEXUS PLAY'},{c:1,t:'Rental PS 1–5 · Food & Drink'},{s:1},{a:'No',b:o.id},{a:'Tanggal',b:o.t.toLocaleString('id-ID',{dateStyle:'short',timeStyle:'short'})},{a:'Pelanggan',b:o.name},...(o.seat?[{a:'Tempat duduk',b:o.seat}]:[]),{s:1}];
  if (o.con) { L.push({a:`Sewa ${o.con} ${o.hrs} jam`,b:rp(o.base)}); if (o.disc) L.push({a:'Diskon 15%',b:'-'+rp(o.disc)}); }
  o.items.forEach(i => L.push({a:`${i.n} x${i.q}`,b:rp(i.p*i.q)}));
  L.push({s:1},{a:'TOTAL',b:rp(o.total),t2:1},{s:1},{c:1,t:'Pesanan selesai. Terima kasih!'},{c:1,t:'Sampai jumpa di sesi berikutnya'});
  return L;
}

function showRc(id) {
  const o = orders.find(x => x.id === id);
  if (!o) return;
  opened = id;
  $('#paper').innerHTML = lines(o).map(l =>
    l.s ? '<hr>' :
    l.c ? `<p class="c ${l.b ? 'bigt' : ''}">${esc(l.t)}</p>` :
    `<p class="r ${l.t2 ? 't2' : ''}"><span>${esc(l.a)}</span><span>${esc(l.b)}</span></p>`
  ).join('');
  if (!$('#rc').open) $('#rc').showModal();
}
$('#cl').onclick = () => $('#rc').close();
$('#rc').addEventListener('close', () => opened = null);
$('#rc').addEventListener('click', e => { if (e.target.id === 'rc') $('#rc').close(); });

/* PNG download */
function png(o) {
  const L=lines(o),W=480,H=L.length*32+70,c=document.createElement('canvas');
  c.width=W*2;c.height=H*2;
  const x=c.getContext('2d'),F='"Courier New",monospace';
  x.scale(2,2);x.fillStyle='#fffdf5';x.fillRect(0,0,W,H);
  x.fillStyle=x.strokeStyle='#000';x.lineWidth=1.5;x.setLineDash([6,5]);
  let y=50;
  L.forEach(l=>{
    if(l.s){x.beginPath();x.moveTo(28,y-8);x.lineTo(W-28,y-8);x.stroke();}
    else if(l.c){x.font=(l.b?'700 26px ':'700 15px ')+F;x.textAlign='center';x.fillText(l.t,W/2,y);}
    else{x.font=(l.t2?'700 20px ':'700 16px ')+F;x.textAlign='left';x.fillText(l.a,28,y);x.textAlign='right';x.fillText(l.b,W-28,y);}
    y+=32;
  });
  return new Promise(r=>c.toBlob(r,'image/png'));
}
function saveBlob(name,blob){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);}
$('#dl').onclick = async () => {
  const o=orders.find(x=>x.id===opened);if(!o)return;
  try{saveBlob('struk-'+o.id+'.png',await png(o));toast('Struk berhasil diunduh.');}
  catch(e){toast('Struk gagal diunduh. Coba lagi.');}
};

/* ── PRELOADER ────────────────────────────────────────────────── */
const fin = () => { $('#pre').classList.add('x'); document.body.classList.add('go'); };
if (rm) {
  fin();
} else if (document.documentElement.classList.contains('warp-in')) {
  /* Tiba lewat teleport: tampilkan hero tepat saat tirai membuka */
  document.addEventListener('warp:open', fin, { once: true });
  setTimeout(fin, 3500);
} else {
  let n = 0;
  const t = setInterval(() => {
    n = Math.min(100, n + Math.ceil(Math.random() * 9) + 3);
    $('#pc').textContent = n;
    if (n >= 100) { clearInterval(t); setTimeout(fin, 300); }
  }, 55);
  setTimeout(fin, 4200);
}

if ($('#hpClamp')) $('#hpClamp').onclick = () => { const m = +$('#hpClamp').dataset.max || 0; if (m) setHrs(m); };

/* ── HUD CLOCK ────────────────────────────────────────────────── */
let lastHourSig = '';
const tickHud = () => {
  const now = Date.now();
  $('#hc').textContent = new Date(now).toLocaleTimeString('id-ID', {hour12:false}).replace(/\./g,':');
  $('#hq').textContent = orders.filter(o => o.st !== 'r').length + ' pesanan';
  const w = rentWarnInfo(hrs, now), sig = `${w.closed},${w.maxHrs}`;
  if (lastHourSig && sig !== lastHourSig && rdy) rall();
  lastHourSig = sig;
};
tickHud();
setInterval(tickHud, 1000);

/* ── STEP TRACKER ─────────────────────────────────────────────── */
function rstp() {
  [hrs > 0 && !!seat, Object.keys(cart).length > 0, nm.value.trim().length >= 2]
    .forEach((on, i) => $('#s' + (i + 1)).classList.toggle('on', on));
  const nt = 'NX-' + (seq + 1);
  if ($('#nx').textContent !== nt) flip($('#nx'), nt);
}
rstp();

/* ── UNITS ────────────────────────────────────────────────────── */
const mkU  = (p, n) => Array.from({length:n}, (_,i) => p + '-' + (i+1));
const LEFT  = [...mkU('PS4',5), ...mkU('PS5',3)];
const RIGHT = [...mkU('PS1',1), ...mkU('PS2',4), ...mkU('PS3',3)];
const unit = {}, avail = {};
[...LEFT,...RIGHT].forEach(u => unit[u] = {on:0,until:0});
Object.keys(ALL).forEach(id => avail[id] = 1);

const fmt = ms => {
  const s = Math.max(0, Math.floor(ms/1000));
  return Math.floor(s/3600) + ':' + String(Math.floor(s%3600/60)).padStart(2,'0') + ':' + String(s%60).padStart(2,'0');
};

const cell = (u, tag) => {
  const s = unit[u];
  return `<${tag} class="un ${s.on?'on':''}${seat===u&&tag==='div'?' sel':''}" data-u="${u}"${tag==='button'?` aria-pressed="${!!s.on}" aria-label="${u} ${s.on?'dipakai':'kosong'}"`:''}>
    <b>${u}</b><span class="us">${s.on?'Dipakai':'Kosong'}</span><span class="ut"></span>
  </${tag}>`;
};

function runit() {
  vseat();
  const g = (id, a, t) => $(id).innerHTML = a.map(u => cell(u, t)).join('');
  $('#ugl').innerHTML = LEFT.map(pcell).join('');
  $('#ugr').innerHTML = RIGHT.map(pcell).join('');
  pk = null;
  g('#agl', LEFT,  'button');
  g('#agr', RIGHT, 'button');
  const n = [...LEFT,...RIGHT].filter(u => unit[u].on).length;
  $('#ulg').innerHTML = `<span>Kosong<b>${16-n}</b></span><span>Dipakai<b>${n}</b></span>`;
  tickU(); rseat(); rctl();
}

function tickU() {
  const now = Date.now();
  $$('.un').forEach(el => {
    const s = unit[el.dataset.u], t = el.querySelector('.ut');
    if (!s) return;
    el.classList.toggle('ex', !!(s.on && s.until && s.until < now));
    t.textContent = s.on && s.until ? (s.until > now ? fmt(s.until - now) : 'Waktu habis') : '';
  });
}
setInterval(tickU, 1000);
runit();

/* Click events for unit tabs & admin tabs */
document.addEventListener('click', e => {
  const ca = e.target.closest('#ad button.un');
  if (ca) { asel = asel === ca.dataset.u ? null : ca.dataset.u; rctl(); }

  const ta = e.target.closest('[data-at]');
  if (ta) { $$('[data-at]').forEach(b => b.classList.toggle('on', b===ta)); $$('.ap').forEach(p => p.hidden = p.dataset.ap !== ta.dataset.at); }

  const ku = e.target.closest('[data-ut]');
  if (ku) { $$('[data-ut]').forEach(b => b.classList.toggle('on', b===ku)); $('#upl').classList.toggle('on', ku.dataset.ut==='l'); $('#upr').classList.toggle('on', ku.dataset.ut==='r'); }
});

/* ── AVAILABILITY ─────────────────────────────────────────────── */
const avRow = ([id,n,p]) =>
  `<li><span>${n}<small>${rp(p)}</small></span>
    <label class="sw"><input type="checkbox" data-av="${id}" checked><i></i><span class="sr">${n} tersedia</span></label>
  </li>`;
$('#avf').innerHTML = FOOD.map(avRow).join('');
$('#avd').innerHTML = DRINK.map(avRow).join('');

function rmenu() {
  Object.keys(ALL).forEach(id => {
    const li = $('#q-'+id).closest('li'), a = avail[id];
    li.classList.toggle('out', !a);
    li.querySelectorAll('button').forEach(b => b.disabled = !a);
    if (!a && cart[id]) { delete cart[id]; $('#q-'+id).textContent = 0; }
  });
  if (typeof window.syncMenuVisuals === 'function') window.syncMenuVisuals(cart);
  rall();
}
$('#ad').addEventListener('change', e => {
  const a = e.target.closest('[data-av]'); if (!a) return;
  avail[a.dataset.av] = a.checked ? 1 : 0;
  rmenu();
  toast(ALL[a.dataset.av].n + (a.checked ? ' tersedia lagi' : ' ditandai habis'));
});

/* ── SEAT ─────────────────────────────────────────────────────── */
function rseat() {
  if (hrs && chosen) {
    const l = sel === 'PS4' || sel === 'PS5';
    $('#upl').classList.toggle('on', l);
    $('#upr').classList.toggle('on', !l);
    $$('[data-ut]').forEach(b => b.classList.toggle('on', (b.dataset.ut==='l') === l));
  }
  $('#sts').innerHTML = hrs
    ? `<a class="btn sm" href="#unit" style="grid-column:1/-1;justify-self:start" data-tip="Buka peta unit">${seat ? 'Ganti tempat duduk' : 'Pilih di peta unit'} ↓</a>`
    : '<p class="mut" style="grid-column:1/-1;margin:0">Pilih durasi sewa dulu untuk memilih tempat duduk.</p>';
  $('#uh').innerHTML = !hrs || !chosen
    ? '<span class="mut">Pilih konsol dan durasi di bagian Sewa untuk memilih tempat duduk.</span>'
    : seat
      ? `<span>Tempat duduk <b class="disp" style="color:var(--gold)">${seat}</b> dipilih.</span><a class="btn gd sm" href="#pesan">Lanjut ke pemesanan</a>`
      : `<span>Pilih unit <b>${sel}</b> yang menyala. Unit lain diburamkan.</span>`;
  $('#stv').textContent = hrs ? (seat || 'Belum dipilih') : '—';
}

function pcell(u) {
  const s = unit[u], on = hrs > 0 && chosen, m = on && u.startsWith(sel + '-'), can = m && !s.on, tag = can ? 'button' : 'div';
  return `<${tag} class="un${s.on?' on':''}${on?(m?' hl':' dim'):''}${seat===u?' pick':''}${pk===u&&seat===u?' pop':''}" data-u="${u}"${can?` data-seat="${u}" aria-pressed="${seat===u}" aria-label="Pilih tempat duduk ${u}"`:''}>
    <b>${u}</b><span class="us">${s.on?'Dipakai':seat===u?'Dipilih':'Kosong'}</span><span class="ut"></span>
  </${tag}>`;
}

function vseat() {
  const ok = seat && hrs > 0 && seat.startsWith(sel + '-');
  if (ok && unit[seat].on) { toast(seat + ' baru saja dipakai. Pilih tempat lain.'); seat = null; }
  else if (!ok) seat = null;
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-seat]'); if (!b) return;
  seat = seat === b.dataset.seat ? null : b.dataset.seat;
  pk = seat; rstp(); runit();
});

rdy = 1; runit(); rall(); rtrack();

/* ── ADMIN ────────────────────────────────────────────────────── */
const HASH = 'b8cf0d158f5d623824fd5e32b6816f799b50f33f10a7eedcc98fdf9c5b030972';
const sha  = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(x => x.toString(16).padStart(2,'0')).join('');
const manual = () => { if (auto) { auto = false; $('#atg').checked = false; toast('Mode otomatis dimatikan. Status kini diatur manual.'); } };

function openAdmin() {
  if (admin) { radm(); $('#ad').showModal(); return; }
  $('#ac').value = ''; $('#ae').textContent = ''; $('#lg').showModal(); $('#ac').focus();
}

let lc = 0, lt;
$('.logo').addEventListener('click', e => {
  e.preventDefault(); e.stopPropagation(); lc++; clearTimeout(lt);
  if (lc >= 3) { lc = 0; openAdmin(); return; }
  lt = setTimeout(() => { lc = 0; $('#nav').classList.remove('open'); $('#bg2').setAttribute('aria-expanded', false); window.warpGo ? window.warpGo('#top') : go('#top'); }, 400);
});
$('#lgx').onclick = () => $('#lg').close();

async function login() {
  const lg = $('#lg'), er2 = $('#ae'), now = Date.now();
  if (now < lock) { er2.textContent = 'Terlalu banyak percobaan. Coba lagi dalam ' + Math.ceil((lock-now)/1000) + ' detik.'; return; }
  let ok = false;
  try { ok = await sha($('#ac').value) === HASH; } catch(x) { er2.textContent = 'Browser ini tidak bisa memverifikasi kode.'; return; }
  if (ok) { tries = 0; admin = true; lg.close(); radm(); $('#ad').showModal(); toast('Mode admin aktif.'); }
  else {
    if (++tries >= 5) { lock = Date.now() + 30000; tries = 0; }
    er2.textContent = 'Kode salah.'; $('#ac').select();
    lg.classList.remove('sk'); void lg.offsetWidth; lg.classList.add('sk');
  }
}
$('#lgo').onclick = login;
$('#ac').addEventListener('keydown', e => { if (e.key === 'Enter') login(); });

const sumO = o => [o.con ? `${o.con} ${o.hrs} jam${o.seat?' · '+o.seat:''}` : '', ...(o.items||[]).map(i=>`${i.n} ×${i.q}`)].filter(Boolean).join(', ') || '—';

function radm() {
  const n = s => orders.filter(o => o.st === s).length;
  $('#ast').innerHTML = [['Antri',n('q')],['Dimasak',n('c')],['Selesai',n('r')],['Pendapatan',rp(orders.reduce((s,o)=>s+(o.total||0),0))]].map(([a,b]) => `<div><b>${b}</b><span>${a}</span></div>`).join('');
  $('#atg').checked = auto;
  $('#atb').innerHTML = orders.slice().reverse().map(o =>
    `<tr><td><b>${o.id}</b></td><td>${esc(o.name)}</td><td>${esc(sumO(o))}</td><td>${rp(o.total||0)}</td>
     <td>${o.t?o.t.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}):'—'}</td>
     <td><div class="seg" role="group" aria-label="Status ${o.id}">${['q','c','r'].map(s=>`<button class="${o.st===s?'on':''}" aria-pressed="${o.st===s}" data-st="${s}" data-o="${o.id}">${stT[s]}</button>`).join('')}</div></td>
     <td><input type="number" min="0" max="60" data-ae="${o.id}" value="${Math.ceil(o.left)}" aria-label="Estimasi menit ${o.id}" ${o.st==='r'?'disabled':''}></td></tr>`
  ).join('') || '<tr><td colspan="7" class="mut">Belum ada pesanan.</td></tr>';
}

document.addEventListener('click', e => {
  const s = e.target.closest('[data-st]'); if (!s) return;
  const o = orders.find(x => x.id === s.dataset.o); if (!o || o.st === s.dataset.st) return;
  manual(); o.st = s.dataset.st;
  if (o.st === 'r') o.left = 0; else if (o.left <= 0) o.left = Math.max(1, Math.round(o.prep/2));
  rtrack(); radm();
  if (o.st === 'r' && o.mine) notifyOrderReady(o, { autoReceipt: false });
  else toast(o.id + ' → ' + stT[o.st]);
});
if ($('#cf')) $('#cf').addEventListener('click', e => { if (e.target.id === 'cf') $('#cf').close(); });
if ($('#lg')) $('#lg').addEventListener('click', e => { if (e.target.id === 'lg') $('#lg').close(); });
$('#ad').addEventListener('change', e => {
  const a = e.target.closest('[data-ae]'); if (!a) return;
  const o = orders.find(x => x.id === a.dataset.ae), v = Math.max(0, Math.min(60, +a.value||0));
  manual(); o.left = v; o.prep = Math.max(o.prep, v, 1); a.value = v; upd();
});
$('#atg').onchange = e => { auto = e.target.checked; toast(auto ? 'Antrean berjalan otomatis (demo).' : 'Mode manual aktif.'); };
$('#acl').onclick = () => $('#ad').close();
$('#alo').onclick = () => { admin = false; $('#ad').close(); toast('Keluar dari mode admin.'); };

/* ── ADMIN UNIT CONTROLS ──────────────────────────────────────── */
function canExtendUnit(s, mins, now = Date.now()) {
  const { closed, closeAt } = closeInfo(now);
  if (closed) return { ok: false, reason: 'closed', closeAt, endAt: now + mins * 6e4 };
  const base = s.on ? Math.max(s.until || 0, now) : now;
  const endAt = base + mins * 6e4;
  return { ok: endAt <= closeAt, reason: endAt > closeAt ? 'over' : '', closeAt, endAt };
}

function adurMins() { return Math.max(.5, Math.min(12, +$('#adur').value || 1)) * 60; }
function ctlSig(u) {
  const s = unit[u], now = Date.now();
  return s.on
    ? [1, locked(u), canExtendUnit(s, 30, now).ok, canExtendUnit(s, 60, now).ok, canExtendUnit(s, 120, now).ok].join(',')
    : [0, canExtendUnit(s, adurMins(), now).ok].join(',');
}

function locked(u) { const s = unit[u]; return !!(s.on && s.by && s.until > Date.now()); }
function animEl(q, c) { const el = $(q); if (!el) return; el.classList.remove(c); void el.offsetWidth; el.classList.add(c); }
function mark() { $$('#ad button.un').forEach(b => { b.classList.toggle('sel', b.dataset.u === asel); b.classList.toggle('lkd', locked(b.dataset.u)); }); }

function rctl() {
  mark();
  const c = $('#ctl');
  if (!asel) { c.innerHTML = '<p class="mut" style="margin:0">Pilih unit di atas untuk menambah jam atau mengubah statusnya.</p>'; return; }
  const u = asel, s = unit[u], lk = locked(u), now = Date.now();
  const { closed, closeAt } = closeInfo(now);

  if (s.on) {
    const adds = [[30,'+30 menit'],[60,'+1 jam'],[120,'+2 jam']].map(([m, lbl]) => {
      const ok = canExtendUnit(s, m, now).ok;
      return `<button class="btn sm${ok?'':' lockd'}" data-add="${m}" aria-disabled="${!ok}">${lbl}</button>`;
    }).join('');
    const leftMin = Math.max(0, Math.floor((closeAt - Math.max(s.until || 0, now)) / 6e4));
    const endTxt = s.until ? `Selesai ${fmtJam(s.until)} · ` : '';
    const closeMsg = closed
      ? '<p class="lkm mut">Di luar jam buka (10.00–02.00). Tidak bisa menambah jam karena sudah melewati jam tutup 02.00.</p>'
      : leftMin < 120
        ? `<p class="lkm mut">${leftMin < 30 ? 'Sudah mendekati/melewati batas jam tutup 02.00. Tambah jam dinonaktifkan.' : `Batas tutup pukul 02.00 (sisa ruang tambah maks. ${leftMin} menit).`}</p>`
        : '';
    c.innerHTML = `<div class="ch"><b class="disp">${u}</b><span class="chip ${s.on?'c':'r'}">Dipakai</span>${s.by?`<span class="mut">Dipesan lewat ${s.by}</span>`:''}<span class="mut">${endTxt}Tutup 02.00</span></div>` +
      `<div class="cta">${adds}<button class="btn sm${lk?' lockd':''}" data-free>Kosongkan</button></div>` +
      (lk ? '<p class="lkm mut">Terkunci: unit ini baru dipesan pelanggan, jadi baru bisa dikosongkan setelah waktu sewa habis.</p>' : '') +
      closeMsg;
  } else {
    const chk = canExtendUnit(s, adurMins(), now);
    const msg = !chk.ok
      ? `<p class="lkm mut">${chk.reason === 'closed' ? 'Di luar jam buka (10.00–02.00). Tidak bisa menandai unit dipakai.' : 'Durasi yang dipilih melewati jam tutup pukul 02.00.'}</p>`
      : '';
    c.innerHTML = `<div class="ch"><b class="disp">${u}</b><span class="chip r">Kosong</span><span class="mut">Jam buka 10.00–02.00</span></div>` +
      `<div class="cta"><button class="btn gd sm${chk.ok?'':' lockd'}" data-use aria-disabled="${!chk.ok}">Tandai dipakai</button></div>${msg}`;
  }
  c.dataset.sig = ctlSig(u);
}

if ($('#adur')) $('#adur').addEventListener('input', () => { if (asel) rctl(); });

document.addEventListener('click', e => {
  const t = e.target.closest('[data-add],[data-free],[data-use]');
  if (!t || !asel) return;
  const u = asel, s = unit[u], now = Date.now();
  if (t.dataset.add) {
    const m = +t.dataset.add;
    const chk = canExtendUnit(s, m, now);
    if (!chk.ok) {
      animEl('#ctl', 'shk');
      toast(chk.reason === 'closed'
        ? 'Sudah di atas jam tutup (02.00). Tidak bisa menambah jam.'
        : 'Tidak bisa menambah jam melewati batas tutup pukul 02.00.');
      rctl();
      return;
    }
    s.until = chk.endAt;
    runit(); animEl('#ctl .ch','bump'); animEl(`#ad .un[data-u="${u}"]`,'bump');
    toast(u + ' ditambah ' + (m >= 60 ? m/60 + ' jam' : m + ' menit') + ' (selesai ' + fmtJam(s.until) + ')');
  } else if (t.hasAttribute('data-free')) {
    if (locked(u)) { animEl('#ctl','shk'); toast(u + ' baru dipesan pelanggan dan terkunci sampai waktu sewa habis.'); return; }
    unit[u] = {on:0,until:0}; runit(); animEl(`#ad .un[data-u="${u}"]`,'bump'); toast(u + ' dikosongkan');
  } else {
    const mins = adurMins();
    const chk = canExtendUnit(s, mins, now);
    if (!chk.ok) {
      animEl('#ctl', 'shk');
      toast(chk.reason === 'closed'
        ? 'Sudah di atas jam tutup (02.00). Tidak bisa memakai unit.'
        : 'Durasi melebihi jam tutup pukul 02.00. Kurangi durasi dulu.');
      rctl();
      return;
    }
    unit[u] = {on:1, until: chk.endAt};
    runit(); animEl(`#ad .un[data-u="${u}"]`,'bump'); toast(u + ' ditandai dipakai');
  }
});

setInterval(() => {
  if (!$('#ad').open) return;
  mark();
  if (asel && $('#ctl').dataset.sig !== ctlSig(asel)) rctl();
}, 1000);