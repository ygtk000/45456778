"""Ana ekrana ekleme filminin sesi: python3 yukle-ses.py <zaman.json> <çıktı.wav>"""
import json, os, re, subprocess, sys, wave, numpy as np
K = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../src/assets/ses/'); SR = 48000
def oku(ad): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', K + ad, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float)
z = json.load(open(sys.argv[1])); N = int(z['SURE'] * SR); y = oku('muzik-isletme-kantin.mp3')[:N] * .5; t = np.arange(N) / SR
y *= np.interp(t, [0, .3, z['SURE'] - 2, z['SURE']], [0, 1, 1, 0])[:, None]
def ef(ad, sn, kaz):
    e = oku('sfx-' + ad + '.wav'); i = int(sn * SR); e = e[:N - i]; y[i:i + len(e)] += e * kaz
for a in z['ZA']: ef('woosh', a - .1, .16)
for d in z['dokunus']: ef('tik', d, .8)
ef('dogru', z['EV'] + .3, .45); ef('rozet', z['SON'], .45)
y /= max(1, np.abs(y).max() * 1.02); ham = sys.argv[2] + '.ham.wav'
with wave.open(ham, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype('<i2').tobytes())
o = subprocess.run(['ffmpeg', '-hide_banner', '-i', ham, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; L = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', o)[-1])
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', ham, '-af', f'volume={-15 - L}dB,alimiter=limit=0.84:level=false', '-ar', str(SR), sys.argv[2]], check=True); os.remove(ham)
