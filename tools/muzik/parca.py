"""
Parça kurucu: nota yazımı, kanallar, kusursuz döngü, miks ve MP3 çıktısı.

    p = Parca('isletme-kantin', bpm=112, olcu=32, vurus=4)          # 32 ölçü 4/4
    p.cal(gitar, "C4:1 E4:.5 G4:.5 [C4 E4 G4]:2 -:1", bas=0, duzey=.6, pan=-.3, yanki=.2)
    p.ritim({kick: "x...x...", zil: "x.o.x.o."}, adim=.5, bas=0, tekrar=16, duzey=.5)
    p.bitir()

Nota yazımı: AD:süre(vuruş)[!şiddet]; '-' sus; [..] akor; süre yazılmazsa önceki. '|' yalnızca okuma kolaylığı.
Ritim yazımı: x güçlü, o orta, . sus, ' hafif hayalet vuruş; boşluk ve | yok sayılır.
Döngü: parçanın sonunu aşan kuyruklar ve yankı parçanın başına sarılır; ek yeri duyulmaz.
"""
import os
import re
import subprocess
import sys
import numpy as np
from enstruman import SR, hz, midi, suz

KOK = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CIKTI = os.environ.get('CIKTI', os.path.join(KOK, 'src', 'assets', 'ses'))
_PAT = re.compile(r'(\[[^\]]+\]|[^\s:!\[\]]+)(?::([\d./]+))?(?:!([\d.]+))?')


def coz(metin):
    """Nota yazımını (perdeler, süre, şiddet|None) listesine çevirir."""
    out, sure = [], 1.0
    for ad, s, v in _PAT.findall(metin.replace('|', ' ')):
        if s:
            a = s.split('/')
            sure = float(a[0]) / (float(a[1]) if len(a) > 1 else 1)
        per = [] if ad == '-' else ad.strip('[]').split()
        out.append((per, sure, float(v) if v else None))
    return out


def uzunluk(metin):
    return sum(s for _, s, _ in coz(metin))


def kaydir(metin, yarim):
    """Ezgiyi yarım ses cinsinden taşır."""
    ADLAR = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

    def f(m):
        n = midi(m.group(0)) + yarim
        t = int(np.floor(n))
        return f"{ADLAR[t % 12]}{t // 12 - 1}{'+' if n != t else ''}"
    return re.sub(r'[A-G][#b]*\d[+-]?', f, metin)


class Parca:
    def __init__(self, ad, bpm, olcu, vurus=4, tohum=7, salinim=0.0, oda=1.6):
        """salinim: 0 düz, 0.33 tam swing (ikinci sekizlikler gecikir). oda: yankı süresi (sn)."""
        self.ad, self.bpm, self.vb = ad, bpm, vurus
        self.toplam = olcu * vurus
        self.n = int(round(self.toplam * 60 / bpm * SR))
        self.kuru = np.zeros((2, self.n))
        self.islak = np.zeros((2, self.n))
        self.r = np.random.default_rng(tohum)
        self.salinim, self.oda, self._bellek = salinim, oda, {}
        self.notalar = []  # denetim için: (enstruman, vuruş, süre, midi)

    def _koy(self, y, vurus, duzey, pan, yanki):
        if self.salinim and abs((vurus % 1) - 0.5) < 0.02:
            vurus += self.salinim * 0.5
        i = int(round(vurus * 60 / self.bpm * SR + self.r.normal(0, 0.0035) * SR)) % self.n
        a = (pan + 1) * np.pi / 4
        for k, g in enumerate((np.cos(a), np.sin(a))):
            z, b = y * duzey * g, i
            while len(z):  # sonu aşan kısım başa sarılır
                m = min(len(z), self.n - b)
                self.kuru[k, b:b + m] += z[:m]
                if yanki:
                    self.islak[k, b:b + m] += yanki * z[:m]
                z, b = z[m:], 0

    def cal(self, enst, metin, bas=0.0, tekrar=1, duzey=0.5, pan=0.0, yanki=0.15, siddet=0.65, kisa=0.95, tarak=0.0, oktav=0):
        """bas: başlangıç vuruşu. kisa: notanın çalınan oranı. tarak: akoru sn aralıklarla açar (arpej). Bitiş vuruşunu döndürür."""
        v0 = bas
        for _ in range(tekrar):
            for per, sure, s in coz(metin):
                for j, p in enumerate(per):
                    sid = float(np.clip((s if s is not None else siddet) + self.r.normal(0, 0.035), 0.08, 1))
                    f, sn = hz(midi(p) + 12 * oktav), sure * kisa * 60 / self.bpm
                    an = (enst.__name__, round(f, 3), round(sn, 4), round(sid * 12))
                    if an not in self._bellek:
                        self._bellek[an] = enst(f, sn, round(sid * 12) / 12, np.random.default_rng(abs(hash((round(f), round(sn, 3)))) % 2**32))
                    self._koy(self._bellek[an], v0 + j * tarak * self.bpm / 60, duzey, pan, yanki)
                    self.notalar.append((enst.__name__, v0 % self.toplam, sure, midi(p) + 12 * oktav))
                v0 += sure
        if v0 > self.toplam + 1e-6:
            print(f'  UYARI {self.ad}: {enst.__name__} {v0} vuruşta bitiyor, parça {self.toplam}')
        return v0

    def ritim(self, kalip, adim=0.5, bas=0.0, tekrar=1, duzey=0.5, pan=0.0, yanki=0.06):
        """kalip: {davul: "x..o"}; her karakter bir adım (vuruş cinsinden)."""
        for davul, s in kalip.items():
            s = re.sub(r'[\s|]', '', s)
            for t in range(tekrar):
                for i, c in enumerate(s):
                    if c == '.':
                        continue
                    v = {'x': 0.9, 'o': 0.6, "'": 0.3}[c] + self.r.normal(0, 0.04)
                    # Dört ayrı rastgele örnek: makineli tüfek etkisi olmasın.
                    an = (davul, c, int(self.r.integers(4)))
                    if an not in self._bellek:
                        self._bellek[an] = davul(float(np.clip(v, .1, 1)), np.random.default_rng(an[2] + 11))
                    self._koy(self._bellek[an], bas + (t * len(s) + i) * adim, duzey, pan, yanki)

    def _yankila(self):
        """Dairesel evrişim: yankı da döngüye sarılır."""
        r = np.random.default_rng(5)
        m = min(self.n, int(self.oda * 1.3 * SR))
        t = np.arange(m) / SR
        out = np.zeros_like(self.kuru)
        for k in range(2):
            ir = suz(r.standard_normal(m) * np.exp(-6.9 * t / self.oda), 250, 5200, 1)
            ir *= np.clip((t - 0.012) / 0.02, 0, 1)
            ir /= np.sqrt(np.sum(ir ** 2))
            out[k] = np.fft.irfft(np.fft.rfft(self.islak[k]) * np.fft.rfft(ir, self.n), self.n)
        return out

    def miks(self):
        x = self.kuru + self._yankila()
        # Daireselliği bozmadan DC ve gümbürtü temizliği
        X = np.fft.rfft(x, axis=1)
        f = np.fft.rfftfreq(self.n, 1 / SR)
        X *= (f / 38) ** 2 / np.sqrt(1 + (f / 38) ** 4)
        x = np.fft.irfft(X, self.n, axis=1)
        x = x / np.sqrt(np.mean(x ** 2)) * 0.12
        return np.tanh(x * 1.15) / 1.15

    def bitir(self, lufs=-16.5):
        x = self.miks()
        os.makedirs(CIKTI, exist_ok=True)
        yol = os.path.join(CIKTI, f'muzik-{self.ad}.mp3')
        for _ in range(3):  # ölç, düzelt (yumuşak sınırlayıcı düzeyi biraz değiştirir)
            x = x * 10 ** ((lufs - olc(x)) / 20)
            x = np.where(np.abs(x) > .7, np.sign(x) * (.7 + .2 * np.tanh((np.abs(x) - .7) / .2)), x)
        yaz(x, yol)
        rapor(self, x, yol)
        return x


def _ham(x):
    return (np.clip(x, -1, 1).T * 32767).astype('<i2').tobytes()


def olc(x):
    """Bütünleşik gürlük (LUFS), ffmpeg ebur128."""
    e = subprocess.run(['ffmpeg', '-hide_banner', '-f', 's16le', '-ar', str(SR), '-ac', str(len(x)), '-i', '-', '-af', 'ebur128', '-f', 'null', '-'], input=_ham(x), capture_output=True).stderr.decode()
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1])


def yaz(x, yol, kbps=96):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', str(len(x)), '-i', '-', '-b:a', f'{kbps}k', yol], input=_ham(x), check=True)


def rapor(p, x, yol):
    """Kulak yerine geçen ölçümler: gürlük, tepe, ek yeri, bölge enerjisi, bölüm başına düzey."""
    m = x.mean(0)
    ek = abs(m[0] - m[-1]) / (np.percentile(np.abs(np.diff(m)), 99.9) + 1e-9)
    F = np.abs(np.fft.rfft(m)) ** 2
    f = np.fft.rfftfreq(len(m), 1 / SR)
    b = [F[(f >= a) & (f < c)].sum() / F.sum() * 100 for a, c in ((0, 120), (120, 500), (500, 2000), (2000, 6000), (6000, 20000))]
    d = [20 * np.log10(np.sqrt(np.mean(q ** 2)) + 1e-9) for q in np.array_split(m, 8)]
    print(f"{p.ad}: {p.n / SR:.1f} sn, {olc(x):.1f} LUFS, tepe {np.abs(x).max():.2f}, ek {ek:.2f} (<1 iyi), {os.path.getsize(yol) // 1024} KB")
    print('  bölge % <120|500|2k|6k|üst:', ' '.join(f'{v:.0f}' for v in b), '| sekizde bir düzey dB:', ' '.join(f'{v:.0f}' for v in d))
    _uyum(p)


def _uyum(p):
    """Güçlü vuruşta aynı anda basılan, birbirine yarım ses (ya da küçük dokuzlu) uzaklıktaki uzun notaları listeler."""
    kotu = {}
    N = [n for n in p.notalar if n[2] >= 0.5]
    N.sort(key=lambda n: n[1])
    for i, a in enumerate(N):
        for b in N[i + 1:]:
            if b[1] >= a[1] + a[2] - 0.05:
                if b[1] > a[1] + 16:
                    break
                continue
            if min(a[1] + a[2], b[1] + b[2]) - b[1] < 0.5:
                continue
            u = abs(a[3] - b[3])
            if u in (1, 13) or (u % 1):
                kotu.setdefault((a[0], b[0]), []).append(round(b[1], 2))
    for (a, b), v in sorted(kotu.items(), key=lambda q: -len(q[1]))[:6]:
        print(f'  sürtünme {a}/{b}: {len(v)} kez, ilk vuruşlar {v[:6]}')


def calistir(parcalar):
    """Komut satırı: python3 dosya.py [ad ...] (ad yoksa hepsi)."""
    sec = sys.argv[1:]
    for ad, f in parcalar.items():
        if not sec or ad in sec:
            f()
