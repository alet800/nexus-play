#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
NEXUS PLAY - Server verifikasi wajah admin (Python + OpenCV)

Pasang        : pip install flask opencv-python numpy cryptography
Mode laptop   : python face_server.py          -> buka http://localhost:5055
Mode HP       : python face_server.py --hp     -> buka alamat https://192.168.x.x:5055
                (tercetak di terminal; HP dan laptop harus satu Wi-Fi)

- Pendaftaran wajah tanpa kode: siapa pun yang pertama mendaftar saat belum ada wajah
  terdaftar akan menjadi wajah admin. Daftarkan segera setelah server pertama kali
  dinyalakan. Pendaftaran hanya diterima dari jaringan lokal (bukan dari internet).
- Model YuNet (deteksi) + SFace (pengenalan) diunduh otomatis sekali ke face_models/
- Yang disimpan hanya vektor 128 angka (bukan foto) di face_data/admin_face.npy
- Daftar ulang wajah: hapus face_data/admin_face.npy, lalu jalankan ulang server
- Variabel opsional: FACE_PORT, FACE_THRESHOLD (default 0.40),
  FACE_ALLOWED_ORIGINS (pisahkan dengan koma, bila situs disajikan dari tempat lain)
"""
import base64
import ipaddress
import os
import socket
import sys
import threading
import time
import urllib.request
from collections import Counter
from pathlib import Path

import cv2
import numpy as np
from flask import Flask, abort, jsonify, request, send_from_directory

# ── KONFIGURASI ─────────────────────────────────────────────────
BASE      = Path(__file__).resolve().parent
MODEL_DIR = BASE / 'face_models'
DATA_DIR  = BASE / 'face_data'
TEMPLATE  = DATA_DIR / 'admin_face.npy'

VERSION   = '3'          # harus sama dengan VERSION di face.js
HP_MODE   = '--hp' in sys.argv[1:] or os.environ.get('FACE_HP') == '1'
PORT      = int(os.environ.get('FACE_PORT', '5055'))
HOST      = '0.0.0.0' if HP_MODE else '127.0.0.1'            # mode HP: bisa dijangkau dari HP
SCHEME    = 'https' if HP_MODE else 'http'                  # kamera HP wajib lewat https
THRESHOLD = float(os.environ.get('FACE_THRESHOLD', '0.40'))   # cosine; bawaan OpenCV 0.363

VERIFY_MAX_FAILS = 5      # gagal beruntun sebelum dikunci
VERIFY_LOCK_SEC  = 60
MAX_B64          = 2_500_000   # batas ukuran satu gambar (karakter base64)

_extra = [o.strip().rstrip('/') for o in os.environ.get('FACE_ALLOWED_ORIGINS', '').split(',') if o.strip()]
ALLOWED_ORIGINS = {f'{SCHEME}://localhost:{PORT}', f'{SCHEME}://127.0.0.1:{PORT}', *_extra}

# Hanya file ini yang boleh disajikan (face_data/, face_models/, *.py tidak pernah terbuka)
SITE_FILES = {
    'index.html', 'style.css', 'script.js', 'anim.js', 'face.js', 'face.css',
    'games.html', 'games.css', 'games.js',      # halaman daftar game
    'maps.html', 'maps.css', 'maps.js',         # halaman lokasi
    'warp.css', 'warp.js',                      # transisi teleport
}
IMG_EXT = ('.jpg', '.jpeg', '.png', '.webp')    # gambar cover game: hanya img/<nama>.<ekstensi>

YUNET = 'face_detection_yunet_2023mar.onnx'
SFACE = 'face_recognition_sface_2021dec.onnx'
MODELS = {
    YUNET: (100_000, [
        'https://github.com/opencv/opencv_zoo/raw/main/models/face_detection_yunet/' + YUNET,
        'https://huggingface.co/opencv/face_detection_yunet/resolve/main/' + YUNET,
    ]),
    SFACE: (10_000_000, [
        'https://github.com/opencv/opencv_zoo/raw/main/models/face_recognition_sface/' + SFACE,
        'https://huggingface.co/opencv/face_recognition_sface/resolve/main/' + SFACE,
    ]),
}

app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 8 * 1024 * 1024
app.config['SEND_FILE_MAX_AGE_DEFAULT'] = 0

_det = None
_rec = None
_cv_lock = threading.Lock()


# ── MODEL ───────────────────────────────────────────────────────
def ensure_models():
    MODEL_DIR.mkdir(exist_ok=True)
    for name, (min_size, urls) in MODELS.items():
        path = MODEL_DIR / name
        if path.exists() and path.stat().st_size >= min_size:
            continue
        done = False
        for url in urls:
            tmp = path.with_suffix('.part')
            try:
                print(f'Mengunduh {name} ...')
                req = urllib.request.Request(url, headers={'User-Agent': 'nexus-face/1.0'})
                with urllib.request.urlopen(req, timeout=60) as r, open(tmp, 'wb') as f:
                    while True:
                        chunk = r.read(1 << 16)
                        if not chunk:
                            break
                        f.write(chunk)
                if tmp.stat().st_size < min_size:
                    raise ValueError('ukuran file terlalu kecil')
                tmp.replace(path)
                done = True
                break
            except Exception as e:
                print(f'  gagal dari {url}: {e}')
                if tmp.exists():
                    tmp.unlink()
        if not done:
            sys.exit(
                f'\nModel {name} tidak bisa diunduh otomatis.\n'
                f'Unduh manual dari salah satu tautan ini lalu taruh di {path}:\n  ' + '\n  '.join(urls)
            )


def init_models():
    global _det, _rec
    ensure_models()
    _det = cv2.FaceDetectorYN.create(str(MODEL_DIR / YUNET), '', (320, 320), 0.6, 0.3, 5000)
    _rec = cv2.FaceRecognizerSF.create(str(MODEL_DIR / SFACE), '')


# ── WAJAH ───────────────────────────────────────────────────────
def decode_image(data):
    if not isinstance(data, str) or not data.startswith('data:image/') or ',' not in data:
        return None
    b64 = data.split(',', 1)[1]
    if len(b64) > MAX_B64:
        return None
    try:
        raw = base64.b64decode(b64, validate=True)
        img = cv2.imdecode(np.frombuffer(raw, np.uint8), cv2.IMREAD_COLOR)
    except Exception:
        return None
    if img is None:
        return None
    h, w = img.shape[:2]
    if min(h, w) < 64:
        return None
    m = max(h, w)
    if m > 1280:
        s = 1280 / m
        img = cv2.resize(img, (int(w * s), int(h * s)), interpolation=cv2.INTER_AREA)
    return img


def face_rows(img, min_score):
    """Baris YuNet: x, y, w, h, 5 titik (10 angka), skor."""
    h, w = img.shape[:2]
    with _cv_lock:
        _det.setInputSize((w, h))
        _, faces = _det.detect(img)
    if faces is None:
        return []
    return [f for f in faces if float(f[14]) >= min_score]


def embedding(img, row):
    with _cv_lock:
        feat = _rec.feature(_rec.alignCrop(img, row))
    v = np.asarray(feat, dtype=np.float32).reshape(-1)
    n = float(np.linalg.norm(v))
    return v / n if n else v


def cosine(a, b):
    return float(np.dot(a, b))      # keduanya sudah dinormalisasi


def analyse(img):
    """-> (status, vektor). status: ok | no_face | many | small"""
    faces = face_rows(img, 0.85)
    if not faces:
        return 'no_face', None
    if len(faces) > 1:
        return 'many', None
    f = faces[0]
    if float(f[2]) < 0.15 * img.shape[1]:
        return 'small', None
    return 'ok', embedding(img, f)


def load_template():
    try:
        v = np.asarray(np.load(TEMPLATE), dtype=np.float32).reshape(-1)
        return v if v.size == 128 else None
    except Exception:
        return None


def save_template(vec):
    DATA_DIR.mkdir(exist_ok=True)
    tmp = DATA_DIR / 'admin_face.tmp.npy'
    np.save(tmp, vec.astype(np.float32))
    os.replace(tmp, TEMPLATE)


# ── BATAS PERCOBAAN ─────────────────────────────────────────────
_fails = {}
_flock = threading.Lock()


def locked_for(key):
    with _flock:
        rec = _fails.get(key)
        if rec and rec[1] > time.time():
            return int(rec[1] - time.time()) + 1
    return 0


def note_fail(key, limit, seconds):
    """-> (sisa percobaan, detik terkunci)"""
    with _flock:
        rec = _fails.setdefault(key, [0, 0.0])
        rec[0] += 1
        if rec[0] >= limit:
            rec[0] = 0
            rec[1] = time.time() + seconds
            return 0, seconds
        return limit - rec[0], 0


def clear_fail(key):
    with _flock:
        _fails.pop(key, None)


def client_id():
    return request.remote_addr or 'x'


def from_local_network():
    try:
        ip = ipaddress.ip_address(request.remote_addr or '')
        return ip.is_private or ip.is_loopback
    except ValueError:
        return False


def origin_ok(origin):
    o = origin.rstrip('/')
    return o == request.host_url.rstrip('/') or o in ALLOWED_ORIGINS     # same-origin atau daftar putih


def jerr(msg, code=400, **extra):
    return jsonify(ok=False, message=msg, **extra), code


# ── CORS & KEAMANAN DASAR ───────────────────────────────────────
@app.before_request
def guard():
    if not request.path.startswith('/api/'):
        return None
    origin = request.headers.get('Origin')
    if origin and not origin_ok(origin):
        return jerr('Asal permintaan tidak diizinkan.', 403)
    if request.method == 'OPTIONS':
        return '', 204
    return None


@app.after_request
def headers(resp):
    resp.headers['X-Content-Type-Options'] = 'nosniff'
    resp.headers['Cache-Control'] = 'no-store'          # file baru langsung terpakai, tanpa tersangkut cache
    if request.path.startswith('/api/'):
        origin = request.headers.get('Origin')
        if origin and origin_ok(origin):
            resp.headers['Access-Control-Allow-Origin'] = origin
            resp.headers['Access-Control-Allow-Headers'] = 'Content-Type'
            resp.headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS'
            resp.headers['Access-Control-Allow-Private-Network'] = 'true'
            resp.headers['Vary'] = 'Origin'
    return resp


@app.errorhandler(413)
def too_big(_e):
    return jerr('Data terlalu besar.', 413)


# ── API ─────────────────────────────────────────────────────────
@app.get('/api/face/status')
def api_status():
    return jsonify(ok=True, service='nexus-face', version=VERSION, enrolled=load_template() is not None, threshold=THRESHOLD)


@app.post('/api/face/detect')
def api_detect():
    img = decode_image((request.get_json(silent=True) or {}).get('image'))
    if img is None:
        return jerr('Gambar tidak valid.')
    h, w = img.shape[:2]
    out = []
    for f in face_rows(img, 0.7)[:5]:
        out.append({
            'box': [float(f[0]) / w, float(f[1]) / h, float(f[2]) / w, float(f[3]) / h],
            'lm':  [[float(f[4 + 2 * i]) / w, float(f[5 + 2 * i]) / h] for i in range(5)],
            'score': float(f[14]),
        })
    return jsonify(ok=True, faces=out)


@app.post('/api/face/verify')
def api_verify():
    key = 'v:' + client_id()
    wait = locked_for(key)
    if wait:
        return jsonify(ok=True, verified=False, reason='locked', locked_for=wait), 429
    tpl = load_template()
    if tpl is None:
        return jerr('Wajah admin belum didaftarkan.', 409, reason='not_enrolled')
    images = (request.get_json(silent=True) or {}).get('images')
    if not isinstance(images, list) or not 1 <= len(images) <= 5:
        return jerr('Kirim 1 sampai 5 gambar.')

    scores, states = [], []
    for d in images:
        img = decode_image(d)
        if img is None:
            states.append('bad')
            continue
        st, vec = analyse(img)
        states.append(st)
        if st == 'ok':
            scores.append(cosine(vec, tpl))

    if not scores:   # tidak ada wajah yang bisa dibandingkan: bukan percobaan gagal
        c = Counter(states)
        reason = 'many' if c['many'] else 'small' if c['small'] else 'no_face'
        return jsonify(ok=True, verified=False, reason=reason)

    passed = sum(s >= THRESHOLD for s in scores)
    need = max(1, (len(images) + 1) // 2)
    if passed >= need:
        clear_fail(key)
        good = [s for s in scores if s >= THRESHOLD]
        return jsonify(ok=True, verified=True, score=round(sum(good) / len(good), 2), threshold=THRESHOLD)

    remaining, lock = note_fail(key, VERIFY_MAX_FAILS, VERIFY_LOCK_SEC)
    return jsonify(ok=True, verified=False, reason='mismatch', score=round(max(scores), 2),
                   threshold=THRESHOLD, remaining=remaining, locked_for=lock)


@app.post('/api/face/enroll')
def api_enroll():
    if not from_local_network():
        return jerr('Pendaftaran wajah hanya bisa dari jaringan lokal.', 403, reason='forbidden')
    if load_template() is not None:
        return jerr('Wajah sudah terdaftar. Hapus face_data/admin_face.npy untuk mendaftar ulang.', 409,
                    reason='already')
    images = (request.get_json(silent=True) or {}).get('images')
    if not isinstance(images, list) or not 4 <= len(images) <= 10:
        return jerr('Kirim 4 sampai 10 gambar.')

    vecs = []
    for d in images:
        img = decode_image(d)
        if img is None:
            continue
        st, vec = analyse(img)
        if st == 'ok':
            vecs.append(vec)
    if len(vecs) < 4:
        return jerr('Wajah kurang jelas di sebagian besar gambar. Coba lagi dengan cahaya cukup.', 422,
                    reason='few_faces')
    mean = np.mean(vecs, axis=0)
    mean = mean / np.linalg.norm(mean)
    if min(cosine(v, mean) for v in vecs) < 0.5:
        return jerr('Wajah berubah-ubah selama pemindaian. Diam sebentar dan ulangi.', 422, reason='inconsistent')
    save_template(mean)
    return jsonify(ok=True, enrolled=True)


# ── SITUS (daftar putih) ────────────────────────────────────────
@app.get('/')
def home():
    return send_from_directory(BASE, 'index.html')


@app.get('/favicon.ico')
def favicon():
    return '', 204


@app.get('/<path:name>')
def site(name):
    parts = name.split('/')
    is_game_img = len(parts) == 2 and parts[0] == 'img' and name.lower().endswith(IMG_EXT)
    is_menu_img = len(parts) == 3 and parts[0] in ('makan-minum', 'makan minum') and parts[1] == 'img' and name.lower().endswith(IMG_EXT)
    is_sub_img  = len(parts) == 3 and parts[0] == 'img' and parts[1] == 'makan-minum' and name.lower().endswith(IMG_EXT)
    if name not in SITE_FILES and not (is_game_img or is_menu_img or is_sub_img):
        abort(404)
    return send_from_directory(BASE, name)


# ── JALANKAN ────────────────────────────────────────────────────
def port_busy():
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    try:
        s.bind((HOST, PORT))
        return False
    except OSError:
        return True
    finally:
        s.close()


def lan_ips():
    ips = set()
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(('10.255.255.255', 1))          # tidak mengirim apa pun; hanya menanyakan rute
        ips.add(s.getsockname()[0])
        s.close()
    except OSError:
        pass
    try:
        for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            ips.add(info[4][0])
    except OSError:
        pass
    good = []
    for i in ips:
        try:
            ip = ipaddress.ip_address(i)
            if ip.is_private and not ip.is_loopback and not ip.is_link_local:
                good.append(i)
        except ValueError:
            pass
    return sorted(good)


def ensure_cert(ips):
    """Sertifikat self-signed (disimpan, dipakai ulang selama alamat IP laptop sama)."""
    try:
        import datetime
        from cryptography import x509
        from cryptography.hazmat.primitives import hashes, serialization
        from cryptography.hazmat.primitives.asymmetric import rsa
        from cryptography.x509.oid import NameOID
    except ImportError:
        sys.exit('\nMode HP butuh paket cryptography. Jalankan: pip install cryptography')
    DATA_DIR.mkdir(exist_ok=True)
    crt, key, meta = DATA_DIR / 'cert.pem', DATA_DIR / 'key.pem', DATA_DIR / 'cert_ips.txt'
    want = ','.join(ips)
    if crt.exists() and key.exists() and meta.exists() and meta.read_text().strip() == want:
        return str(crt), str(key)
    k = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    name = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, 'NEXUS PLAY face server')])
    san = [x509.DNSName('localhost'), x509.IPAddress(ipaddress.ip_address('127.0.0.1'))]
    san += [x509.IPAddress(ipaddress.ip_address(i)) for i in ips]
    now = datetime.datetime.now(datetime.timezone.utc)
    cert = (x509.CertificateBuilder().subject_name(name).issuer_name(name).public_key(k.public_key())
            .serial_number(x509.random_serial_number())
            .not_valid_before(now - datetime.timedelta(days=1))
            .not_valid_after(now + datetime.timedelta(days=397))
            .add_extension(x509.SubjectAlternativeName(san), critical=False)
            .add_extension(x509.BasicConstraints(ca=False, path_length=None), critical=True)
            .sign(k, hashes.SHA256()))
    key.write_bytes(k.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.TraditionalOpenSSL,
                                    serialization.NoEncryption()))
    crt.write_bytes(cert.public_bytes(serialization.Encoding.PEM))
    meta.write_text(want)
    return str(crt), str(key)


def main():
    if port_busy():
        sys.exit(
            f'\nPort {PORT} sudah dipakai. Kemungkinan server ini masih berjalan di terminal lain.\n'
            'Tutup terminal itu (tekan Ctrl+C) lalu jalankan ulang. Kode setup hanya berlaku\n'
            'untuk server yang benar-benar melayani browser.\n'
            'Atau pakai port lain, misalnya (Windows): set FACE_PORT=5056'
        )
    ssl_ctx = None
    ips = lan_ips() if HP_MODE else []
    if HP_MODE:
        ssl_ctx = ensure_cert(ips)
    init_models()
    DATA_DIR.mkdir(exist_ok=True)
    line = '=' * 60
    print(line)
    print(f' NEXUS PLAY - server verifikasi wajah admin (versi {VERSION})')
    if HP_MODE:
        if ips:
            for i in ips:
                print(f' Buka di HP  : https://{i}:{PORT}')
        else:
            print(' Alamat IP laptop tidak terdeteksi. Cek IP Wi-Fi laptop, lalu buka https://<IP>:%d' % PORT)
        print(f' Di laptop   : https://localhost:{PORT}')
        print(' (Peringatan "tidak aman" di browser wajar: lanjutkan saja.)')
    else:
        print(f' Buka situs  : http://localhost:{PORT}   (untuk HP: python face_server.py --hp)')
    if load_template() is None:
        print(' Wajah admin : BELUM terdaftar - daftarkan segera lewat layar kamera')
    else:
        print(' Wajah admin : sudah terdaftar')
    print(line)
    app.run(host=HOST, port=PORT, threaded=True, debug=False, ssl_context=ssl_ctx)


if __name__ == '__main__':
    main()
