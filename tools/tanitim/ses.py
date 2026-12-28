"""Fragmanın sesi: müzik vuruş sınırlarında kesilir, efektler kesmelere oturur. python3 ses.py <çıktı.wav>"""
import subprocess, sys, os, numpy as np
K = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../src/assets/ses/'); SR = 48000; V = 60 / 115
def oku(ad): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', K + ad, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float)
N = int((111.6 * V + .4) * SR); m = oku('muzik-rektorluk.mp3'); y = np.zeros((N, 2)); G = int(.012 * SR)
# (film vuruşu, film sonu, müzik vuruşu): aynı parçanın sakin, coşkulu ve bitiş bölümleri
for a, b, c in [(0, 63, 0), (63, 79, 95), (79, 95, 143), (95, 112.5, 191)]:
    i, n, j = int(a * V * SR), int((b - a) * V * SR), int(c * V * SR); s = m[max(0, j - G):j + n].copy()
    if j < G: s = np.vstack([np.zeros((G - j, 2)), s])
    r = np.ones(len(s)); r[:G] = np.sin(np.linspace(0, np.pi / 2, G)) ; r[-G:] = np.cos(np.linspace(0, np.pi / 2, G)); s *= r[:, None]
    k = max(0, i - G); s = s[max(0, G - i):][:N - k]; y[k:k + len(s)] += s
# sakin bölümleri yükselt; coşkulu bölümle aradaki fark kalsın
t = np.arange(N) / SR; db = np.interp(t, np.array([0, 15.5, 30.4, 30.9, 62.8, 63.2, 71.8, 72.3, 78.8, 79.1, 200]) * V, [7, 6, 4, 0, 0, 8, 8, 4, 4, 0, 0]); y *= 10 ** (db / 20)[:, None]
onbellek = {}
def ef(ad, vurus, kaz=1., kay=0.):
    e = onbellek.setdefault(ad, oku('sfx-' + ad + '.wav')); i = int((vurus * V + kay) * SR)
    if i < 0: i = 0
    e = e[:N - i]; y[i:i + len(e)] += e * kaz
for b in (7, 11, 15, 19, 21, 23, 25): ef('sayfa', b, .55)
ef('woosh', 27, .35); ef('woosh', 31, .5, -.3); ef('fanfar', 31, .4); ef('woosh', 38, .4, -.05); ef('woosh', 43, .4, -.05)
for i in range(8): ef('tik', 39 + i * .5, .38)
for i in range(4): ef('alim', 43.6 + i * .85, .32)
for i in range(7): ef('secim', 47 + i, .4)
for i in range(4): ef('woosh', 55 + i * .5, .22)
for b in (57.5, 59.5, 61): ef('dogru', b, .28)
ef('tiktak', 65, .5); ef('tiktak', 66, .5); ef('woosh', 68, .4)
ef('denetim', 72, .75); ef('denetim', 74, .45)
ef('rebirth', 79, .45)
for i in range(4): ef('seviye', 83 + i, .3)
for b in (87, 89, 91): ef('topluAlim', b, .32)
ef('rozet', 95, .45); ef('dogru', 100, .35)
son = np.interp(t, [111.6 * V - 1.6, 111.6 * V], [1, 0]); y *= son[:, None]
import wave
def yaz(yol, x):
    with wave.open(yol, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
y /= max(1, np.abs(y).max() * 1.02); ham = sys.argv[1] + '.ham.wav'; yaz(ham, y)
import re
o = subprocess.run(['ffmpeg', '-hide_banner', '-i', ham, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; L = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', o)[-1])
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', ham, '-af', f'volume={-14 - L}dB,alimiter=limit=0.84:level=false', '-ar', str(SR), sys.argv[1]], check=True); os.remove(ham); print('ham', L, 'LUFS')
