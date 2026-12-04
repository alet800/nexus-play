/* ══════════════════════════════════════════════════════════════
   NEXUS PLAY — Gerbang verifikasi wajah admin (file tambahan)

   Tidak mengubah file lain. Cara kerjanya: dialog admin (#ad) dibungkus
   di level runtime, jadi setelah kode admin benar, wajah diverifikasi
   dulu lewat server Python (face_server.py) sebelum panel admin terbuka.
   Kamera dibuka lewat getUserMedia dan dimatikan begitu gerbang ditutup.
   ══════════════════════════════════════════════════════════════ */
(() => {
  'use strict';

  const ad = document.getElementById('ad');
  if (!ad || typeof ad.showModal !== 'function') return;   // tidak ada panel admin: diam saja

  const VERSION = '3';                  // harus sama dengan VERSION di face_server.py
  const RM   = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const NEED = 4;                       // deteksi stabil berurutan sebelum pindai otomatis
  const COL  = { boot:[124,152,255], wait:[124,152,255], scan:[232,196,106], verify:[232,196,106],
                 ok:[114,217,168], fail:[242,139,130], locked:[242,139,130], error:[242,139,130] };
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  /* ── Muat CSS & sisipkan DOM ──────────────────────────────── */
  const me = document.currentScript;
  if (!document.querySelector('link[data-face-css]')) {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = new URL('face.css', me && me.src ? me.src : location.href).href;
    l.dataset.faceCss = '';
    document.head.appendChild(l);
  }

  document.body.insertAdjacentHTML('beforeend', `
<dialog id="faceGate" aria-labelledby="fgTitle" data-lenis-prevent data-s="boot" data-m="verify">
  <div class="fg-shell">
    <div class="fg-stage" id="fgStage">
      <video class="fg-video" id="fgVideo" autoplay playsinline muted></video>
      <div class="fg-tint"></div><div class="fg-lines"></div><div class="fg-dots"></div><div class="fg-vig"></div>
      <div class="fg-ring" aria-hidden="true">
        <svg viewBox="0 0 300 400" fill="none" stroke="currentColor">
          <ellipse class="r1" cx="150" cy="200" rx="146" ry="196" stroke-width="1.2" stroke-dasharray="2 9" stroke-linecap="round"/>
          <ellipse class="r2" cx="150" cy="200" rx="132" ry="182" stroke-width="1.6" stroke-dasharray="70 26 14 26" opacity=".7"/>
          <ellipse class="r3" cx="150" cy="200" rx="150" ry="200" stroke-width="5" stroke-dasharray="1.5 22" opacity=".55"/>
          <ellipse cx="150" cy="200" rx="112" ry="162" stroke-width=".8" opacity=".35"/>
          <path class="arc" id="fgArc" pathLength="100" stroke-width="3.5" stroke-linecap="round"
                d="M150 38 A112 162 0 1 1 150 362 A112 162 0 1 1 150 38"/>
        </svg>
      </div>
      <div class="fg-beam"></div>
      <canvas class="fg-fx" id="fgFx"></canvas>
      <i class="fg-corner tl"></i><i class="fg-corner tr"></i><i class="fg-corner bl"></i><i class="fg-corner br"></i>
      <div class="fg-flash"></div><div class="fg-pulse"></div>
      <div class="fg-result" aria-hidden="true">
        <svg viewBox="0 0 92 92"><circle cx="46" cy="46" r="40" opacity=".45"/>
          <path class="chk" d="M26 48 L40 62 L67 32"/><path class="crs" d="M31 31 L61 61 M61 31 L31 61"/></svg>
        <b id="fgResT">Akses diterima</b>
      </div>
      <div class="fg-off"><b id="fgOffT"></b><p id="fgOffP"></p></div>
      <div class="fg-msg" id="fgMsg" role="status" aria-live="polite">Menyiapkan sensor…</div>
    </div>
    <aside class="fg-side">
      <div class="fg-head">
        <div>
          <h3 id="fgTitle" class="disp">Verifikasi wajah</h3>
          <p id="fgSub">Hadapkan wajah ke kamera. Pemindaian berjalan otomatis.</p>
        </div>
        <button type="button" class="fg-x" id="fgClose" aria-label="Batalkan verifikasi">✕</button>
      </div>
      <ol class="fg-steps" id="fgSteps" aria-label="Tahap verifikasi">
        <li data-k="cam"><i>1</i>Kamera aktif</li>
        <li data-k="face"><i>2</i>Wajah terkunci</li>
        <li data-k="match"><i>3</i>Pencocokan identitas</li>
      </ol>
      <ul class="fg-log" id="fgLog" aria-hidden="true"></ul>
      <div class="fg-act">
        <button type="button" class="btn gd sm" id="fgGo" hidden>Daftarkan wajah</button>
        <button type="button" class="btn gd sm" id="fgRetry" hidden>Coba lagi</button>
        <button type="button" class="btn sm" id="fgCancel">Batal</button>
      </div>
      <p class="fg-tip" id="fgTip">Foto tidak disimpan. Server hanya menyimpan ciri wajah berupa deretan angka.</p>
    </aside>
  </div>
</dialog>`);

  const dlg   = document.getElementById('faceGate');
  const q     = s => dlg.querySelector(s);
  const stage = q('#fgStage'), vid = q('#fgVideo'), fx = q('#fgFx'), ctx = fx.getContext('2d');
  const arc   = q('#fgArc'), msgEl = q('#fgMsg'), logEl = q('#fgLog');
  const btnGo = q('#fgGo'), btnRetry = q('#fgRetry'), btnCancel = q('#fgCancel');

  /* ── State ────────────────────────────────────────────────── */
  const S = {
    open:false, state:'boot', mode:'verify', run:0, api:null, stream:null, cb:null, passed:false,
    timer:0, endTimer:0, cdTimer:0, raf:0, lt:0, busy:false, netFail:0,
    good:0, goodNow:false, target:null, seenAt:0, cur:null, curLm:null, alpha:0, score:0,
    prog:0, pv:0, W:0, H:0, lastHint:'', lockLeft:0, hold:0,
  };
  const stale = run => !S.open || run !== S.run;

  /* ── Util tampilan ────────────────────────────────────────── */
  function say(t) { if (msgEl.textContent !== t) msgEl.textContent = t; }
  function sayLive(t) { if (performance.now() >= S.hold) say(t); }   // pesan tahan baca tidak langsung ditimpa
  function log(t, tone) {
    const li = document.createElement('li');
    li.textContent = t; if (tone) li.className = tone;
    logEl.appendChild(li);
    while (logEl.children.length > 7) logEl.removeChild(logEl.firstChild);
  }
  function steps(k) {   // k: 0 belum ada, 1 kamera, 2 wajah, 3 pencocokan, 4 selesai
    q('#fgSteps').querySelectorAll('li').forEach((li, i) => {
      li.className = i + 1 < k ? 'done' : i + 1 === k ? 'on' : '';
      if (k >= 4) li.className = 'done';
    });
  }
  function setProg(v) { S.prog = Math.max(0, Math.min(100, v)); if (RM) S.pv = S.prog; }
  function shake() {
    if (RM || !dlg.animate) return;
    dlg.animate([{ translate:'0 0' }, { translate:'-12px 0', offset:.18 }, { translate:'10px 0', offset:.36 },
                 { translate:'-6px 0', offset:.58 }, { translate:'3px 0', offset:.78 }, { translate:'0 0' }],
                { duration:500, easing:'ease-out' });
  }
  function refreshButtons() {
    const enroll = S.mode === 'enroll';
    btnGo.hidden = !(enroll && S.state === 'wait');
    btnGo.disabled = !(S.state === 'wait' && S.goodNow);
    btnRetry.hidden = !(S.state === 'error' || (S.state === 'locked' && S.lockLeft <= 0));
  }
  function setState(s) { S.state = s; dlg.dataset.s = s; refreshButtons(); }
  function setMode(m) {
    S.mode = m; dlg.dataset.m = m;
    q('#fgTitle').textContent = m === 'enroll' ? 'Daftarkan wajah admin' : 'Verifikasi wajah';
    q('#fgSub').textContent = m === 'enroll'
      ? 'Belum ada wajah terdaftar. Posisikan wajah di lingkaran, lalu tekan Daftarkan wajah.'
      : 'Hadapkan wajah ke kamera. Pemindaian berjalan otomatis.';
    refreshButtons();
  }
  function toastMsg(t) { if (typeof toast === 'function') toast(t); }
  function revokeAdmin() { try { admin = false; } catch (e) { /* variabel admin tidak ada: abaikan */ } }

  /* ── Jaringan ─────────────────────────────────────────────── */
  async function req(url, opt, ms) {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms || 6000);
    try {
      const r = await fetch(url, Object.assign({ cache:'no-store', signal:ac.signal }, opt));
      let data = null; try { data = await r.json(); } catch (e) { /* bukan JSON */ }
      return { status:r.status, data };
    } finally { clearTimeout(t); }
  }
  const post = (path, body, ms) => req(S.api + path, {
    method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify(body) }, ms);

  async function findApi() {
    const list = [window.FACE_API, /^https?:/.test(location.protocol) ? location.origin : '', 'http://127.0.0.1:5055']
      .filter(Boolean).map(u => u.replace(/\/$/, ''));
    for (const base of [...new Set(list)]) {
      try {
        const { data } = await req(base + '/api/face/status', {}, 2500);
        if (data && data.service === 'nexus-face') { S.api = base; return data; }
      } catch (e) { /* coba kandidat berikutnya */ }
    }
    return null;
  }

  /* ── Kamera & bingkai ─────────────────────────────────────── */
  const cv = document.createElement('canvas'), cx = cv.getContext('2d');
  const lv = document.createElement('canvas'), lx = lv.getContext('2d', { willReadFrequently:true });
  lv.width = 24; lv.height = 18;

  function grab(w, quality) {
    const vw = vid.videoWidth, vh = vid.videoHeight;
    if (!vw || !vh) return null;
    const s = Math.min(1, w / vw);
    cv.width = Math.round(vw * s); cv.height = Math.round(vh * s);
    cx.drawImage(vid, 0, 0, cv.width, cv.height);
    return cv.toDataURL('image/jpeg', quality);
  }
  function tooDark() {
    try {
      lx.drawImage(vid, 0, 0, 24, 18);
      const d = lx.getImageData(0, 0, 24, 18).data; let sum = 0;
      for (let i = 0; i < d.length; i += 4) sum += d[i] * .299 + d[i + 1] * .587 + d[i + 2] * .114;
      return sum / (d.length / 4) < 38;
    } catch (e) { return false; }
  }
  async function startCamera() {
    if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia)
      throw { code:'insecure' };
    S.stream = await navigator.mediaDevices.getUserMedia({
      video:{ facingMode:'user', width:{ ideal:960 }, height:{ ideal:720 } }, audio:false });
    vid.srcObject = S.stream;
    try { await vid.play(); } catch (e) { /* autoplay ditangani atribut muted */ }
    if (vid.readyState < 2) await new Promise(r => vid.addEventListener('loadeddata', r, { once:true }));
  }
  function stopWork() {
    S.run++; clearTimeout(S.timer); clearTimeout(S.endTimer); clearInterval(S.cdTimer);
    if (S.stream) { S.stream.getTracks().forEach(t => t.stop()); S.stream = null; }
    vid.srcObject = null; stage.classList.remove('fg-live'); S.busy = false;
  }
  function camText(e) {
    const n = e && e.name;
    if (e && e.code === 'insecure') return ['Kamera tidak tersedia di alamat ini',
      'Browser hanya mengizinkan kamera lewat <code>https</code> atau <code>localhost</code>. Buka situs lewat <code>http://localhost:5055</code>.'];
    if (n === 'NotAllowedError' || n === 'SecurityError') return ['Izin kamera ditolak',
      'Izinkan akses kamera untuk situs ini di pengaturan browser, lalu tekan Coba lagi.'];
    if (n === 'NotFoundError' || n === 'OverconstrainedError') return ['Kamera tidak ditemukan',
      'Sambungkan kamera, lalu tekan Coba lagi.'];
    if (n === 'NotReadableError') return ['Kamera sedang dipakai',
      'Tutup aplikasi lain yang memakai kamera, lalu tekan Coba lagi.'];
    return ['Kamera gagal dibuka', 'Muat ulang halaman, lalu ulangi.'];
  }
  function showError(title, html) {
    stopWork();
    q('#fgOffT').textContent = title; q('#fgOffP').innerHTML = html;   // html: string tetap dari kode ini
    steps(0); setProg(0); S.target = null; S.good = 0; S.goodNow = false;
    log(title, 'bad'); setState('error');
  }

  /* ── Alur: buka gerbang ───────────────────────────────────── */
  async function boot() {
    stopWork(); const run = S.run;
    S.target = null; S.cur = null; S.good = 0; S.goodNow = false; S.netFail = 0; S.lockLeft = 0; S.hold = 0; setProg(0); S.pv = 0;
    setState('boot'); steps(0); say('Menyiapkan sensor…'); log('inisialisasi sensor biometrik');
    const st = await findApi();
    if (stale(run)) return;
    if (!st) return showError('Server verifikasi wajah belum berjalan',
      'Jalankan <code>python face_server.py</code>, lalu buka situs lewat <code>http://localhost:5055</code> dan coba lagi.');
    if (String(st.version) !== VERSION) return showError('Versi file tidak sepasang',
      'face_server.py dan face.js berasal dari versi berbeda. Ganti keduanya dengan versi terbaru, hentikan server lama (Ctrl+C), jalankan ulang, lalu muat ulang halaman.');
    log('server wajah terhubung', 'ok');
    setMode(st.enrolled ? 'verify' : 'enroll');
    try { await startCamera(); } catch (e) { if (stale(run)) return; const [t, p] = camText(e); return showError(t, p); }
    if (stale(run)) return;
    stage.classList.add('fg-live'); steps(2); log('kamera aktif', 'ok');
    setState('wait'); say(S.mode === 'enroll' ? 'Posisikan wajah di lingkaran, lalu daftarkan' : 'Hadapkan wajah ke kamera');
    loop(run);
  }

  function openGate(cb) {
    if (S.open) return;
    S.open = true; S.cb = cb; logEl.textContent = '';
    syncVV(); dlg.showModal();
    S.lt = 0; cancelAnimationFrame(S.raf); S.raf = requestAnimationFrame(draw);
    boot();
  }
  function teardown() { stopWork(); S.open = false; cancelAnimationFrame(S.raf); }
  function cancelGate(note) {
    if (!S.open) return;
    teardown(); if (dlg.open) dlg.close();
    revokeAdmin(); S.passed = false; S.cb = null;
    if (note) toastMsg('Verifikasi wajah dibatalkan.');
  }
  function passGate() {
    const cb = S.cb; S.cb = null; S.passed = true;
    teardown(); if (dlg.open) dlg.close();
    if (cb) cb();
  }

  /* ── Alur: deteksi langsung ───────────────────────────────── */
  function loop(run) {
    const tick = async () => {
      if (stale(run)) return;
      if (S.state === 'wait' && !S.busy) {
        S.busy = true;
        try {
          const dark = tooDark(), frame = grab(320, .6);
          if (frame) {
            const { status, data } = await post('/api/face/detect', { image:frame }, 4000);
            if (stale(run)) return;
            if (status !== 200 || !data || !data.ok) throw new Error('detect');
            S.netFail = 0;
            if (S.state === 'wait') onDetect(data.faces || [], dark);
          }
        } catch (e) {
          if (stale(run)) return;
          if (++S.netFail >= 3) return showError('Koneksi ke server wajah terputus',
            'Pastikan <code>python face_server.py</code> masih berjalan, lalu tekan Coba lagi.');
        } finally { S.busy = false; }
      }
      if (!stale(run)) S.timer = setTimeout(tick, 150);
    };
    tick();
  }

  // Posisi wajah relatif terhadap cincin pemandu (selaras dengan ukuran di CSS)
  function ringFit(box) {
    const m = mapInfo(); if (!m) return null;
    const ringH = S.H * .84, innerH = ringH * .81, innerW = innerH * .69;
    const fh = box[3] * m.vh * m.sc;
    const cxp = m.ox + (1 - (box[0] + box[2] / 2)) * m.vw * m.sc, cyp = m.oy + (box[1] + box[3] / 2) * m.vh * m.sc;
    return { ratio: fh / innerH, dx: Math.abs(cxp - S.W / 2) / (innerW / 2), dy: Math.abs(cyp - S.H / 2) / (innerH / 2) };
  }
  function onDetect(faces, dark) {
    let hint = '', ok = false;
    if (faces.length === 0) { hint = 'Wajah tidak terdeteksi. Hadapkan wajah ke kamera'; S.good = 0; }
    else if (faces.length > 1) { hint = 'Terlihat lebih dari satu wajah. Pastikan hanya kamu di bingkai'; S.good = 0; }
    else {
      const f = faces[0], fit = ringFit(f.box);
      S.target = { box:f.box, lm:f.lm }; S.seenAt = performance.now(); S.score = f.score;
      if (!fit) hint = '';
      else if (fit.ratio < .5) hint = 'Dekatkan wajah ke kamera';
      else if (fit.ratio > 1.02) hint = 'Mundur sedikit';
      else if (fit.dx > .4 || fit.dy > .4) hint = 'Pusatkan wajah di dalam lingkaran';
      else if (dark) hint = 'Pencahayaan terlalu gelap. Cari tempat yang lebih terang';
      else ok = true;
      if (!ok) S.good = 0;
    }
    S.goodNow = ok;
    if (ok) {
      S.good++;
      if (S.mode === 'verify') { sayLive(`Mengunci wajah… ${Math.min(S.good, NEED)}/${NEED}`); if (S.good === 1) log('wajah terdeteksi', 'hot'); }
      else sayLive('Wajah siap. Tekan Daftarkan wajah');
    } else { sayLive(hint); if (hint && hint !== S.lastHint) log(hint); }
    S.lastHint = hint;
    refreshButtons();
    if (ok && S.mode === 'verify' && S.good >= NEED) runVerify();
  }

  /* ── Alur: pindai & cocokkan ──────────────────────────────── */
  async function series(n, gap, width, quality, run, from, to) {
    const shots = [];
    for (let i = 0; i < n; i++) {
      const s = grab(width, quality); if (s) shots.push(s);
      setProg(from + (to - from) * (i + 1) / n);
      await sleep(gap);
      if (stale(run)) return null;
    }
    return shots;
  }
  function backToWait(text, hold) {
    S.good = 0; S.goodNow = false; setProg(0);
    S.hold = hold ? performance.now() + hold : 0;
    setState('wait'); steps(2); say(text || 'Hadapkan wajah ke kamera');
  }
  function lockOut(sec) {
    S.lockLeft = Math.max(1, Math.ceil(sec)); setState('locked'); steps(2);
    q('#fgResT').textContent = 'Terkunci'; shake(); log('terlalu banyak percobaan', 'bad');
    clearInterval(S.cdTimer);
    const upd = () => { say(S.lockLeft > 0 ? `Terlalu banyak percobaan. Coba lagi dalam ${S.lockLeft} detik` : 'Kunci berakhir. Coba lagi'); };
    upd();
    S.cdTimer = setInterval(() => { S.lockLeft--; upd(); if (S.lockLeft <= 0) { clearInterval(S.cdTimer); refreshButtons(); } }, 1000);
  }
  function reasonText(r) {
    return r === 'many' ? 'Terlihat lebih dari satu wajah' : r === 'small' ? 'Wajah terlalu jauh. Dekatkan ke kamera'
         : 'Wajah hilang saat pemindaian. Coba lagi';
  }

  async function runVerify() {
    if (S.state !== 'wait') return;
    const run = S.run;
    setState('scan'); steps(3); setProg(0); say('Memindai…'); log('pemindaian dimulai', 'hot');
    try {
      const shots = await series(3, 420, 640, .85, run, 0, 70);
      if (!shots) return;
      if (!shots.length) throw new Error('frame');
      setState('verify'); setProg(88); say('Mencocokkan identitas…'); log('mencocokkan dengan data admin');
      const { status, data } = await post('/api/face/verify', { images:shots }, 20000);
      if (stale(run)) return;
      if (status === 409 && data && data.reason === 'not_enrolled') { setMode('enroll'); log('wajah belum terdaftar'); return backToWait('Belum ada wajah terdaftar. Daftarkan dulu', 2500); }
      if (!data || (status !== 200 && status !== 429)) throw new Error('verify');

      if (data.verified) {
        S.score = data.score; setProg(100); steps(4); q('#fgResT').textContent = 'Akses diterima';
        setState('ok'); say('Identitas terverifikasi'); log(`kecocokan ${data.score.toFixed(2)} (min ${data.threshold.toFixed(2)})`, 'ok'); log('akses diterima', 'ok');
        S.endTimer = setTimeout(() => { if (!stale(run)) passGate(); }, RM ? 500 : 1500);
        return;
      }
      if (data.reason === 'locked') return lockOut(data.locked_for || 60);
      if (data.reason === 'mismatch') {
        setProg(100); q('#fgResT').textContent = 'Tidak cocok'; setState('fail'); shake();
        log(`kecocokan ${data.score.toFixed(2)} di bawah ${data.threshold.toFixed(2)}`, 'bad');
        if (data.locked_for > 0) return lockOut(data.locked_for);
        say(`Wajah tidak cocok. Sisa percobaan: ${data.remaining}`);
        S.endTimer = setTimeout(() => { if (!stale(run) && S.state === 'fail') backToWait('Hadapkan wajah ke kamera'); }, 2300);
        return;
      }
      log(reasonText(data.reason), 'bad'); backToWait(reasonText(data.reason), 2200);
    } catch (e) {
      if (stale(run)) return;
      showError('Verifikasi gagal dikirim', 'Server wajah tidak merespons. Pastikan <code>python face_server.py</code> berjalan, lalu tekan Coba lagi.');
    }
  }

  async function runEnroll() {
    if (S.state !== 'wait' || S.mode !== 'enroll') return;
    if (!S.goodNow) { say('Posisikan wajah di dalam lingkaran dulu'); return; }
    const run = S.run;
    setState('scan'); steps(3); setProg(0); say('Merekam ciri wajah… diam sebentar'); log('merekam ciri wajah', 'hot');
    try {
      const shots = await series(6, 330, 640, .88, run, 0, 80);
      if (!shots) return;
      setState('verify'); setProg(92); say('Menyimpan ciri wajah…');
      const { status, data } = await post('/api/face/enroll', { images:shots }, 25000);
      if (stale(run)) return;
      if (data && data.ok && data.enrolled) {
        log('wajah admin terdaftar', 'ok'); setMode('verify'); S.good = 0;
        setState('wait'); steps(2); setProg(0); say('Terdaftar. Verifikasi sekarang…'); S.hold = performance.now() + 1200;
        return;
      }
      const reason = data && data.reason;
      if (reason === 'already') { setMode('verify'); log('wajah sudah terdaftar'); return backToWait(); }
      if (reason === 'forbidden') { log('pendaftaran ditolak server', 'bad'); return backToWait('Pendaftaran hanya bisa dari jaringan lokal', 3000); }
      const m = (data && data.message) || 'Pendaftaran gagal. Coba lagi';
      log(m, 'bad'); backToWait(m, 2800);
    } catch (e) {
      if (stale(run)) return;
      showError('Pendaftaran gagal dikirim', 'Server wajah tidak merespons. Pastikan <code>python face_server.py</code> berjalan, lalu tekan Coba lagi.');
    }
  }

  /* ── Efek HUD di kanvas ───────────────────────────────────── */
  function mapInfo() {
    const vw = vid.videoWidth, vh = vid.videoHeight;
    if (!vw || !vh || !S.W) return null;
    const sc = Math.max(S.W / vw, S.H / vh);
    return { vw, vh, sc, ox:(S.W - vw * sc) / 2, oy:(S.H - vh * sc) / 2 };
  }
  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    S.W = stage.clientWidth; S.H = stage.clientHeight;
    fx.width = Math.round(S.W * dpr); fx.height = Math.round(S.H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
  window.addEventListener('resize', resize);

  function draw(t) {
    S.raf = requestAnimationFrame(draw);
    if (!S.W) resize();
    const dt = Math.min(.05, (t - (S.lt || t)) / 1000); S.lt = t;
    ctx.clearRect(0, 0, S.W, S.H);

    // progres cincin (halus)
    S.pv += (S.prog - S.pv) * (RM ? 1 : 1 - Math.pow(.0008, dt));
    arc.style.strokeDashoffset = (100 - S.pv).toFixed(2);

    const m = mapInfo();
    const live = S.state === 'wait' || S.state === 'boot';
    const fresh = !!S.target && (live ? performance.now() - S.seenAt < 700 : true);
    S.alpha += ((fresh ? 1 : 0) - S.alpha) * (RM ? 1 : 1 - Math.pow(.0004, dt));
    if (!m || !S.target || S.alpha < .02) { if (!fresh) S.cur = null; return; }

    // target dalam piksel kanvas (video dicerminkan)
    const b = S.target.box;
    const tgt = { x: m.ox + (1 - (b[0] + b[2])) * m.vw * m.sc, y: m.oy + b[1] * m.vh * m.sc, w: b[2] * m.vw * m.sc, h: b[3] * m.vh * m.sc };
    const tlm = S.target.lm.map(p => ({ x: m.ox + (1 - p[0]) * m.vw * m.sc, y: m.oy + p[1] * m.vh * m.sc }));
    const k = RM || !S.cur ? 1 : 1 - Math.pow(.0005, dt);
    if (!S.cur) { S.cur = Object.assign({}, tgt); S.curLm = tlm.map(p => Object.assign({}, p)); }
    else {
      for (const key of ['x', 'y', 'w', 'h']) S.cur[key] += (tgt[key] - S.cur[key]) * k;
      tlm.forEach((p, i) => { S.curLm[i].x += (p.x - S.curLm[i].x) * k; S.curLm[i].y += (p.y - S.curLm[i].y) * k; });
    }

    const c = COL[S.state] || COL.wait, scanning = S.state === 'scan' || S.state === 'verify';
    const pad = 8, x1 = S.cur.x - pad, y1 = S.cur.y - pad, x2 = S.cur.x + S.cur.w + pad, y2 = S.cur.y + S.cur.h + pad;
    const L = Math.min(x2 - x1, y2 - y1) * .22;

    ctx.save();
    ctx.globalAlpha = S.alpha; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = rgba(c, 1); ctx.fillStyle = rgba(c, 1); ctx.shadowColor = rgba(c, .9); ctx.shadowBlur = 10; ctx.lineWidth = 2;

    // siku pengunci
    ctx.beginPath();
    ctx.moveTo(x1, y1 + L); ctx.lineTo(x1, y1); ctx.lineTo(x1 + L, y1);
    ctx.moveTo(x2 - L, y1); ctx.lineTo(x2, y1); ctx.lineTo(x2, y1 + L);
    ctx.moveTo(x2, y2 - L); ctx.lineTo(x2, y2); ctx.lineTo(x2 - L, y2);
    ctx.moveTo(x1 + L, y2); ctx.lineTo(x1, y2); ctx.lineTo(x1, y2 - L);
    ctx.stroke();

    // garis tipis & penanda tengah sisi
    ctx.shadowBlur = 0; ctx.lineWidth = 1; ctx.globalAlpha = S.alpha * .28;
    ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; ctx.globalAlpha = S.alpha * .8;
    ctx.beginPath();
    ctx.moveTo(mx - 6, y1); ctx.lineTo(mx + 6, y1); ctx.moveTo(mx - 6, y2); ctx.lineTo(mx + 6, y2);
    ctx.moveTo(x1, my - 6); ctx.lineTo(x1, my + 6); ctx.moveTo(x2, my - 6); ctx.lineTo(x2, my + 6);
    ctx.stroke();

    // jaring titik wajah
    const P = S.curLm;
    ctx.globalAlpha = S.alpha * (scanning ? .85 : .4); ctx.lineWidth = 1;
    ctx.beginPath();
    for (const [a, d] of [[0,1],[0,2],[1,2],[2,3],[2,4],[3,4],[0,3],[1,4]]) { ctx.moveTo(P[a].x, P[a].y); ctx.lineTo(P[d].x, P[d].y); }
    ctx.stroke();
    ctx.globalAlpha = S.alpha;
    P.forEach((p, i) => {
      const r = 2.4 + (RM ? 0 : Math.sin(t / 240 + i * 1.3) * 1.1);
      ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.2832); ctx.fill();
      ctx.shadowBlur = 0; ctx.globalAlpha = S.alpha * .35; ctx.beginPath(); ctx.arc(p.x, p.y, r * 3.2, 0, 6.2832); ctx.stroke(); ctx.globalAlpha = S.alpha;
    });

    // sapuan & kisi saat memindai
    if (scanning && !RM) {
      ctx.save(); ctx.beginPath(); ctx.rect(x1, y1, x2 - x1, y2 - y1); ctx.clip();
      ctx.globalAlpha = S.alpha * .16; ctx.lineWidth = 1; ctx.beginPath();
      for (let i = 1; i < 6; i++) {
        const gx = x1 + (x2 - x1) * i / 6, gy = y1 + (y2 - y1) * i / 6;
        ctx.moveTo(gx, y1); ctx.lineTo(gx, y2); ctx.moveTo(x1, gy); ctx.lineTo(x2, gy);
      }
      ctx.stroke();
      const ph = (t / (S.state === 'scan' ? 650 : 1000)) % 1, sy = y1 + (y2 - y1) * (ph < .5 ? ph * 2 : 2 - ph * 2);
      const g = ctx.createLinearGradient(0, sy - 26, 0, sy);
      g.addColorStop(0, rgba(c, 0)); g.addColorStop(1, rgba(c, .5));
      ctx.globalAlpha = S.alpha; ctx.fillStyle = g; ctx.fillRect(x1, sy - 26, x2 - x1, 26);
      ctx.fillStyle = rgba(c, 1); ctx.shadowColor = rgba(c, 1); ctx.shadowBlur = 12; ctx.fillRect(x1, sy - 1, x2 - x1, 2);
      ctx.restore();
    }

    // label data
    const label = S.state === 'scan' ? `Memindai ${Math.round(S.pv)}%` : S.state === 'verify' ? 'Mencocokkan…'
      : S.state === 'ok' ? `Cocok ${Number(S.score).toFixed(2)}` : (S.state === 'fail' || S.state === 'locked') ? 'Tidak cocok'
      : S.good > 0 ? `Mengunci ${Math.min(S.good, NEED)}/${NEED}` : `Wajah ${Math.round((S.score || 0) * 100)}%`;
    ctx.shadowBlur = 0; ctx.globalAlpha = S.alpha; ctx.fillStyle = rgba(c, 1);
    ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    ctx.textBaseline = y1 > 20 ? 'bottom' : 'top';
    ctx.fillText(label, x1, y1 > 20 ? y1 - 6 : y2 + 6);
    ctx.restore();
  }

  /* ── Layar HP: tempatkan gerbang tepat di area yang terlihat ── */
  const vv = window.visualViewport;
  function syncVV() {
    if (!vv) return;
    const st = dlg.style;
    st.setProperty('--fg-vx', vv.offsetLeft + 'px'); st.setProperty('--fg-vy', vv.offsetTop + 'px');
    st.setProperty('--fg-vw', vv.width + 'px');      st.setProperty('--fg-vh', vv.height + 'px');
  }
  if (vv) { vv.addEventListener('resize', syncVV); vv.addEventListener('scroll', syncVV); }

  /* ── Event ────────────────────────────────────────────────── */
  q('#fgClose').addEventListener('click', () => cancelGate(true));
  btnCancel.addEventListener('click', () => cancelGate(true));
  dlg.addEventListener('close', () => { if (S.open) cancelGate(true); });   // Esc
  btnGo.addEventListener('click', runEnroll);
  btnRetry.addEventListener('click', () => {
    if (S.state === 'locked' && S.stream) return backToWait();
    boot();
  });

  /* ── Pasang ke panel admin: bungkus showModal() milik #ad ──── */
  const origShow = ad.showModal.bind(ad);
  ad.showModal = function () {
    if (ad.open) return;
    if (S.passed) { origShow(); return; }
    openGate(() => origShow());
  };
  const logout = document.getElementById('alo');
  if (logout) logout.addEventListener('click', () => { S.passed = false; });   // keluar admin: wajib verifikasi lagi
})();
