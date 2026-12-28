"""
Yedi işletmenin müzikleri. Bütün ezgiler özgün; hiçbir örnek ya da bilinen ezgi kullanılmaz.

    python3 isletme.py [kantin arsa ...]              # mp3 üretir (ad yoksa hepsi)
    DENETIM=1 CIKTI=/tmp/x python3 isletme.py kantin  # ayrıca ezgi/akor ve ezgi/eşlik denetimi yazar

Yöntem: her parçanın ölçü ölçü akor listesi vardır. Ezgi ve karşı ezgiler elle yazılır; bas ve eşlik,
akorlardan desenle türetilir. Eşlik sesleri bir önceki akordan en az hareketle bağlanır (seslendir) ve
o an çalan ezgiyle yarım ses sürtüşmeyen çevrim seçilir. Bu yüzden önce ezgi, sonra eşlik çalınır.
"""
import itertools
import os
import re
import numpy as np
import enstruman as e
from enstruman import SR, TAU, suz, zaman, zarf
from parca import Parca, calistir, coz

DENETIM = bool(os.environ.get('DENETIM'))

# ------------------------------------------------------------------ Bu dosyaya özgü enstrümanlar


@e._sesli
def parmakbas(f, d, v, r):
    """Elektro bas: üst harmonikleri belirgin, telefon hoparlöründe de seçilir."""
    y = e._telli(f, min(d + 0.06, 2.0), v, r, sonum=0.8, parlak=1500, nokta=0.17, vurus=0.12, vurus_hz=1800, atak=0.004, ust=4000)
    y = np.tanh(1.6 * y / (np.max(np.abs(y)) + 1e-9))
    return y * zarf(len(y), 0.001, 0.05)


@e._sesli
def porselen(f, d, v, r):
    """Porselen kâse: perdesi belli, uzun ve yumuşak çınlama; hafif dalgalanır."""
    y = e._cubuk(f, v, r, [(1, 1), (1.003, .5), (2.0, .16), (3.01, .10), (5.4, .04)], [.85, .8, .4, .2, .06], .04, 5000)
    return y * zarf(len(y), 0.006, 0.05)


@e._sesli
def timpani_perdeli(f, d, v, r):
    """Akorda göre akort edilen timpani."""
    t = zaman(1.6)
    faz = TAU * np.cumsum(f * (1 + .18 * np.exp(-t / .04))) / SR
    y = np.exp(-t / .5) * np.sin(faz) + .45 * np.exp(-t / .35) * np.sin(1.5 * faz) + .3 * np.exp(-t / .25) * np.sin(2 * faz)
    m = int(.04 * SR)
    y[:m] += .25 * v * suz(r.standard_normal(m) * np.exp(-np.arange(m) / (.008 * SR)), 120, 900)
    return y * zarf(len(y), .002, .1)


def _bardak(v, r):
    """İnce belli bardakta kaşık: iki küçük tık, kısa cam çınlaması."""
    t = zaman(.3)
    tik = sum(g * np.exp(-t / T) * np.sin(TAU * q * (1 + .01 * r.normal()) * t) for q, g, T in ((2350, 1, .06), (3920, .45, .035), (5600, .2, .02)))
    y = np.zeros(len(t) + int(.1 * SR))
    for b, k in ((0, 1), (.075, .55)):
        i = int(b * SR)
        y[i:i + len(tik)] += k * tik
    return y


cay_bardagi = e._vur(.2)(_bardak)

# ------------------------------------------------------------------ Akorlar

_TUR = {
    '': (0, 4, 7), 'm': (0, 3, 7), '6': (0, 4, 7, 9), 'm6': (0, 3, 7, 9), '7': (0, 4, 7, 10), 'm7': (0, 3, 7, 10),
    'M7': (0, 4, 7, 11), '9': (0, 4, 7, 10, 14), 'm9': (0, 3, 7, 10, 14), 'M9': (0, 4, 7, 11, 14), 'add9': (0, 4, 7, 14),
    'dim7': (0, 3, 6, 9), '7b9': (0, 4, 7, 10, 13), '7sus4': (0, 5, 7, 10), 'sus4': (0, 5, 7),
}


def akor(ad):
    """'Bb7/D' -> (kök perde sınıfı, aralıklar, bas perde sınıfı)."""
    ad, _, b = ad.partition('/')
    m = re.match(r'([A-G][#b]?)(.*)', ad)
    kok = midi(m.group(1) + '4') % 12
    return kok, _TUR[m.group(2)], midi(b + '4') % 12 if b else kok



def midi(a):
    return int(e.midi(a))  # bu dosyada çeyrek ses yok


_AD = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']


def ad(n):
    return f'{_AD[n % 12]}{n // 12 - 1}'


class Isletme(Parca):
    """Akor listesini bilen parça. akorlar: 'F6 | Gm7 C7 | Em7:2 A7:2.5' (ölçü içinde süre yazılmazsa eşit bölünür)."""

    def __init__(self, isim, bpm, akorlar, vurus=4, **kw):
        olculer = [o.split() for o in akorlar.split('|')]
        super().__init__('isletme-' + isim, bpm, len(olculer), vurus, **kw)
        self.akorlar = []  # (başlangıç vuruşu, süre, ad)
        for i, o in enumerate(olculer):
            v = i * vurus
            for a in o:
                a, _, s = a.partition(':')
                s = float(s) if s else vurus / len(o)
                self.akorlar.append((v, s, a))
                v += s
            assert abs(v - (i + 1) * vurus) < 1e-6, f'{isim} {i + 1}. ölçünün akor süresi tutmuyor'
        self.ezgiler, self.rol, self.izler, self._sesler = [], 'eslik', {}, {}

    def _koy(self, y, vurus, duzey, pan, yanki):
        if DENETIM:  # rol başına mono iz: ezgi ile eşliği ayrı ölçmek için
            iz = self.izler.setdefault(self.rol, np.zeros(self.n))
            i = int(round(vurus * 60 / self.bpm * SR))
            np.add.at(iz, (i + np.arange(len(y))) % self.n, y * duzey)
        super()._koy(y, vurus, duzey, pan, yanki)

    def akor_bul(self, vurus):
        vurus %= self.toplam
        return next(i for i, (b, s, _) in enumerate(self.akorlar) if b - 1e-6 <= vurus < b + s - 1e-6)

    def ezgi(self, enst, metin, olcu, siddet=.62, sekil=.09, ana=True, **kw):
        """Elle yazılmış satır; '|' ölçü ayırır, her ölçünün süresi denetlenir. olcu: 1'den başlar.
        Dört ölçülük cümleler ortaya doğru hafifçe yükselip iner (sekil), ölçü başı biraz vurguludur."""
        parca, v0 = [], (olcu - 1) * self.vb
        for i, o in enumerate(metin.split('|')):
            v, notalar = v0 + i * self.vb, coz(o)
            t = sum(n[1] for n in notalar)
            assert abs(t - self.vb) < 1e-6, f'{self.ad} {olcu + i}. ölçü {t} vuruş: {o}'
            for per, s, vel in notalar:
                yer = ((v - v0) % (4 * self.vb)) / (4 * self.vb)
                sid = (vel or siddet) + sekil * np.sin(np.pi * yer) - sekil / 2 + (.04 if abs(v % self.vb) < 1e-6 else 0)
                parca.append(f"{'[' + ' '.join(per) + ']' if per else '-'}:{s:.6f}!{np.clip(sid, .1, .98):.3f}")
                for p in per:
                    self.ezgiler.append((v, s, midi(p) + 12 * kw.get('oktav', 0), ana, enst.__name__))
                v += s
        self.rol = 'ezgi' if ana else 'karsi'
        self.cal(enst, ' '.join(parca), bas=v0, **kw)
        self.rol = 'eslik'

    def seslendir(self, alt, ust, n=3):
        """Her akora [alt, ust] içinde n sesli çevrim seçer: önceki akordan en az hareket, ezgiyle sürtüşme yok."""
        alt, ust = midi(alt), midi(ust)
        if (alt, ust, n) in self._sesler:
            return self._sesler[alt, ust, n]
        out, onceki = [], None
        for i, (b, s, a) in enumerate(self.akorlar):
            komsu = [m for q in self._sesler.values() for m in q[i]]  # daha önce kurulan eşlik katmanları
            kok, tur, _ = akor(a)
            sinif = [(kok + t) % 12 for t in tur]
            # Olmazsa olmazlar: üçlü (ya da sus dörtlüsü) ve yedili/altılı; yer kalmazsa kök ve beşli düşer (kök basta).
            sart = {sinif[1]} | ({sinif[3]} if len(tur) > 3 else set())
            havuz = [p for p in range(alt, ust + 1) if p % 12 in sinif]
            calan = [m for (v, q, m, *_) in self.ezgiler if q >= .5 and v < b + s - .05 and v + q > b + .05]
            en, sec = 1e9, None
            for c in itertools.combinations(havuz, n):
                if len({p % 12 for p in c}) < min(n, len(sinif)) or not sart <= {p % 12 for p in c}:
                    continue
                if any(y - x in (1, 13) for x, y in itertools.combinations(c, 2)) or c[-1] - c[0] > 16:
                    continue
                ceza = .25 * abs(np.mean(c) - (alt + ust) / 2)
                if onceki:
                    ceza += sum(abs(x - y) for x, y in zip(c, onceki)) + .3 * max(abs(x - y) for x, y in zip(c, onceki))
                ceza += 7 * sum(abs(p - m) in (1, 13) for p in c for m in calan)
                ceza += 4 * sum(abs(p - m) in (1, 13) for p in c for m in komsu)
                if ceza < en:
                    en, sec = ceza, c
            assert sec, f'{self.ad}: {a} için çevrim yok'
            out.append(sec)
            onceki = sec
        self._sesler[alt, ust, n] = out
        return out

    def esli(self, enst, desen, olcu, kac, alt, ust, n=3, **kw):
        """Eşlik deseni: rakamlar çevrimin sesleri (0 en pes), * bütün akor. Desen ölçü sayısınca yinelenir."""
        ses = self.seslendir(alt, ust, n)
        self._desen(enst, desen, olcu, kac, lambda t, v: [ad(p) for p in (ses[self.akor_bul(v)] if t == '*' else [ses[self.akor_bul(v)][int(t)]])], **kw)

    def bas(self, enst, desen, olcu, kac, alt='E1', **kw):
        """Bas deseni: 1 bas sesi, 3 5 7 akor sesleri, 8 oktav, y sonraki basa yarım sesle, d tam sesle (yukarıdan) yaklaşma."""
        alt = midi(alt)

        def pes(sinif):
            return alt + (sinif - alt) % 12

        def f(t, v):
            i = self.akor_bul(v)
            kok, tur, b = akor(self.akorlar[i][2])
            q = pes(b)
            if t == '1':
                return [ad(q)]
            if t == '8':
                return [ad(q + 12)]
            if t in 'yd':
                s = pes(akor(self.akorlar[(i + 1) % len(self.akorlar)][2])[2])
                return [ad(s - 1 if t == 'y' and s > alt else s + 2 if t == 'd' else s + 1)]
            k = {'3': 1, '5': 2, '7': 3}[t]
            p = kok + (tur[k] if k < len(tur) else 12)
            return [ad(q + (p - q) % 12 or q)]
        self._desen(enst, desen, olcu, kac, f, **kw)

    def _desen(self, enst, desen, olcu, kac, cevir, siddet=.55, **kw):
        olculer = desen.split('|')
        for i in range(kac):
            v = v0 = (olcu - 1 + i) * self.vb
            parca = []
            for per, s, vel in coz(olculer[i % len(olculer)]):
                sesler = [q for t in per for q in cevir(t, v)]
                # Nota akor değişimini aşmasın: eski akorun sesi yenisinin üstünde kalırsa sürtüşür.
                k = next((b - v for b, _, _ in self.akorlar if v + 1e-6 < b < v + s - 1e-6), s)
                parca.append(f"{'[' + ' '.join(sesler) + ']' if sesler else '-'}:{k:.6f}!{vel or siddet:.3f}")
                if k < s:
                    parca.append(f'-:{s - k:.6f}')
                v += s
            assert abs(v - v0 - self.vb) < 1e-6, f'{self.ad}: desen {v - v0} vuruş: {desen}'
            self.cal(enst, ' '.join(parca), bas=v0, **kw)

    def davul(self, kalip, olcu, kac, adim=.5, **kw):
        """Bir ölçülük davul kalıbı, kac ölçü boyunca."""
        for d, s in kalip.items():
            m = len(re.sub(r'[\s|]', '', s)) * adim / self.vb
            assert abs(m - round(m)) < 1e-6 and kac % round(m) == 0, f'{self.ad}: davul kalıbı ölçüye uymuyor {s}'
            self.ritim({d: s}, adim=adim, bas=(olcu - 1) * self.vb, tekrar=kac // round(m), **kw)

    def miks(self):
        """Telefon hoparlörü için hafif ton dengesi: 2.2 kHz üstü +4 dB, 110 Hz altı -2 dB (dairesel, ek yeri bozulmaz)."""
        X = np.fft.rfft(super().miks(), axis=1)
        f = np.fft.rfftfreq(self.n, 1 / SR)
        ust, alt = (f / 2200) ** 2 / (1 + (f / 2200) ** 2), 1 / (1 + (f / 110) ** 4)
        return np.fft.irfft(X * 10 ** ((4 * ust - 2 * alt) / 20), self.n, axis=1)

    def bitir(self, **kw):
        x = super().bitir(**kw)
        if DENETIM:
            self.denetle(x)
        return x

    def denetle(self, x):
        """Kulağın yerine: güçlü vuruşta akor dışı sesler, ses alanı, bölüm başına ezgi/eşlik düzeyi."""
        disi = []
        for v, s, m, ana, en in self.ezgiler:
            guclu = abs(v % 1) < 1e-6 and (s >= 1 or v % self.vb < 1e-6)
            kok, tur, b = akor(self.akorlar[self.akor_bul(v)][2])
            if guclu and m % 12 not in {(kok + t) % 12 for t in tur} | {b}:
                disi.append(f'{en} ölçü {int(v // self.vb) + 1} vuruş {v % self.vb + 1:g} {ad(m)}/{self.akorlar[self.akor_bul(v)][2]}')
        print('  güçlü vuruşta akor dışı:', '; '.join(disi) or 'yok')
        P = [m for _, _, m, ana, _ in self.ezgiler if ana]
        dolu = sum({v: s for v, s, _, ana, _ in self.ezgiler if ana}.values()) / self.toplam
        print(f'  ana ezgi alanı {ad(min(P))}-{ad(max(P))}, zamanın %{100 * dolu:.0f} kadarında çalıyor')
        # 500-4000 Hz bandında ezginin çaldığı vuruşlarda ezgi - geri kalan farkı, dörder ölçü
        s = {k: suz(y, 500, 4000, 3) for k, y in self.izler.items()}
        geri = sum(y for k, y in s.items() if k != 'ezgi')
        w, fark = int(self.n / self.toplam), []
        for a in range(0, int(self.toplam), 4 * int(np.ceil(self.vb))):
            A = B = 0
            for v, q, m, ana, _ in self.ezgiler:
                if ana and a <= v < a + 4 * np.ceil(self.vb):
                    i = slice(int(v * w), int((v + min(q, 1)) * w))
                    A += np.sum(s['ezgi'][i] ** 2)
                    B += np.sum(geri[i] ** 2)
            fark.append(f'{10 * np.log10(A / (B + 1e-9)):.0f}' if A else '-')
        print('  ezgi - eşlik (500-4000 Hz) dB:', ' '.join(fark))
        F = np.abs(np.fft.rfft(x.mean(0))) ** 2
        f = np.fft.rfftfreq(self.n, 1 / SR)
        print(f'  8 kHz üstü %{100 * F[f > 8000].sum() / F.sum():.2f}, 2.5-5 kHz %{100 * F[(f > 2500) & (f < 5000)].sum() / F.sum():.1f}')


# ------------------------------------------------------------------ Kantin: öğle telaşı, fa majör, swing

def kantin():
    p = Isletme('kantin', 122, (
        'F6 | F6 | Gm7 | C7 | Bb | Bbm6 | Am7 D7 | Gm7 C7 |'        # A   1
        'F6 | F6 | Gm7 | C7 | Bb Bdim7 | F6/C D7 | Gm7 C7 | F6 |'   # A'  9
        'Dm7 | Dm7 | Gm7 | A7 | Dm7 | G7 | Gm7 | C7 |'              # B   17 (re minör, marimba)
        'Bb6 | C7 | Am7 D7 | Gm7 C7 |'                              # ara 25 (ocak başı: ezgi susar)
        'F6 | F6 | Gm7 | C7 | Bb | Bbm6 | Am7 D7 | Gm7 C7'          # A'' 29 (soru klarnette, cevap marimbada)
    ), salinim=.3, tohum=21, oda=1.0)
    K = dict(duzey=.42, pan=-.12, yanki=.14, kisa=.86)
    p.ezgi(e.klarnet, '''-:.5 C5:.5 D5:.5 F5:.5 D5:1 C5:1 | A4:.5 C5:1 A4:.5 F4:1 -:1 |
        -:.5 Bb4:.5 D5:.5 F5:.5 D5:1 Bb4:1 | G4:.5 Bb4:1 G4:.5 E4:1 -:1 |
        F4:.5 Bb4:.5 D5:1 F5:1.5 D5:.5 | Db5:1.5 Bb4:.5 G4:1 F4:1 |
        E4:.5 G4:.5 C5:1 A4:.5 F#4:.5 A4:1 | Bb4:1 A4:.5 G4:.5 E4:1 -:1''', 1, **K)
    p.ezgi(e.klarnet, '''-:.5 C5:.5 D5:.5 F5:.5 D5:1 C5:1 | A4:.5 C5:1 F5:.5 D5:.5 C5:1 -:.5 |
        -:.5 Bb4:.5 D5:.5 F5:.5 G5:1 D5:1 | E5:.5 C5:1 Bb4:.5 G4:1 -:1 |
        D5:1 F5:1 F5:.5 D5:.5 B4:1 | C5:.5 D5:.5 C5:1 A4:.5 C5:.5 F#4:1 |
        G4:.5 A4:.5 Bb4:1 G4:.5 E4:.5 G4:1 | F4:2 -:2''', 9, siddet=.66, **K)
    p.ezgi(e.marimba, '''D5:.5 F5:.5 A5:.5 F5:.5 E5:.5 D5:1 -:.5 | -:.5 A4:.5 C5:.5 E5:.5 F5:1 D5:1 |
        G5:.5 F5:.5 D5:.5 Bb4:.5 D5:1 -:1 | C#5:.5 E5:.5 G5:1 E5:1 -:1 |
        F5:.5 A5:.5 F5:.5 D5:.5 C5:1 A4:1 | B4:.5 D5:.5 F5:1 D5:1 -:1 |
        Bb4:.5 D5:.5 G5:1 F5:.5 D5:.5 Bb4:1 | C5:.5 D5:.5 E5:.5 G5:.5 Bb5:1 -:1''', 17, duzey=.62, pan=.15, yanki=.16, siddet=.7)
    # Klarnet B'de geri çekilir, uzun seslerle marimbanın altından yürür.
    p.ezgi(e.klarnet, '''-:1 A4:3 | F4:2 A4:2 | Bb4:3 -:1 | A4:2 G4:2 | F4:3 -:1 | F4:2 G4:2 | F4:2 G4:2 | E4:3 -:1''',
           17, ana=False, duzey=.24, pan=-.3, yanki=.2, siddet=.45)
    p.ezgi(e.klarnet, '''-:.5 C5:.5 D5:.5 F5:.5 A5:1 F5:1 | -:4 | -:.5 Bb4:.5 D5:.5 F5:.5 G5:1 D5:1 | -:4 |
        F5:1 D5:.5 F5:.5 Bb5:1 A5:.5 F5:.5 | G5:1.5 F5:.5 Db5:1 Bb4:1 |
        C5:.5 E5:.5 A5:1 F#5:.5 A5:.5 D5:1 | Bb4:.5 D5:.5 G5:1 E5:1 -:1''', 29, siddet=.66, **{**K, 'duzey': .34})
    p.ezgi(e.marimba, '''-:4 | -:.5 A5:.5 F5:.5 D5:.5 C5:1 -:1 | -:4 | -:.5 G5:.5 E5:.5 D5:.5 C5:1 -:1''', 29, duzey=.44, pan=.2, yanki=.18, siddet=.68)
    # Ara: pizzicato, "sıradaki!" der gibi kısa kısa
    p.ezgi(e.pizzicato, '''F4:.5 D4:.5 F4:.5 G4:.5 -:2 | G4:.5 E4:.5 G4:.5 Bb4:.5 -:2 |
        C5:.5 A4:.5 G4:.5 E4:.5 F#4:1 -:1 | Bb4:.5 G4:.5 D4:1 E4:.5 G4:.5 Bb4:.5 C5:.5''', 25, ana=False, duzey=.55, pan=.25, yanki=.2, siddet=.7)

    p.bas(e.kontrbas, '1:1 3:1 5:1 y:1 | 1:1 5:1 3:1 d:1', 1, 16, alt='F1', duzey=.50, kisa=.9)
    p.bas(e.kontrbas, '1:2 5:1 y:1 | 1:1.5 5:.5 8:1 y:1', 17, 8, alt='F1', duzey=.50)
    p.bas(e.kontrbas, '1:.5 1:.5 8:1 5:1 y:1', 25, 4, alt='F1', duzey=.52)
    p.bas(e.kontrbas, '1:1 3:1 5:1 y:1 | 1:1 5:1 3:1 d:1', 29, 8, alt='F1', duzey=.52, kisa=.9)
    # Gitar 2 ve 4'te kısa keser; B'de iki vuruşta bir açılır.
    G = dict(alt='C3', ust='E4', duzey=.46, pan=.38, yanki=.08)
    p.esli(e.gitar, '-:1 *:1 -:1 *:1!.62', 1, 16, kisa=.25, **G)
    p.esli(e.gitar, '-:1 *:1 -:1.5 *:.5', 17, 8, kisa=.4, **G)
    p.esli(e.gitar, '*:1 *:1!.45 *:1 *:1!.45', 25, 4, kisa=.25, **G)
    p.esli(e.gitar, '-:1 *:1 -:1 *:1!.62', 29, 8, kisa=.25, **G)
    # A' içinde marimba, klarnetin boşluklarına arpej serper.
    p.esli(e.marimba, '-:4 | -:3 2:.5 1:.5', 9, 8, 'F4', 'G5', duzey=.34, pan=.35, yanki=.2)

    p.davul({e.firca: "x.ox x.o'"}, 1, 16, duzey=.9, pan=.1)
    p.davul({e.yumusak_kick: 'x...o...'}, 1, 24, duzey=.42)
    p.davul({e.firca: "o.x. o.x'"}, 17, 8, duzey=.9, pan=.1)
    p.davul({e.firca: "xoxo xoxo", e.tahta: "..x. .x.."}, 25, 4, duzey=.4, pan=-.2)
    p.davul({e.firca: "x.ox x.oo"}, 29, 8, duzey=.9, pan=.1)
    p.davul({e.yumusak_kick: 'x...x...'}, 29, 8, duzey=.42)
    # Çay bardakları: cümle sonlarında, ezginin sustuğu yerde
    p.davul({cay_bardagi: '........ ......x. ........ ......xo'}, 1, 16, duzey=.42, pan=-.55, yanki=.25)
    p.davul({cay_bardagi: 'x...o... ..x...o. x...o... ..x.....'}, 25, 4, duzey=.42, pan=-.5, yanki=.25)
    p.davul({cay_bardagi: '........ ......x. ........ ......o.'}, 29, 8, duzey=.42, pan=.55, yanki=.25)
    return p.bitir()


# ------------------------------------------------------------------ Arsa: kendinden emin emlakçı, sol dor, funk

def arsa():
    p = Isletme('arsa', 102, (
        'Gm7 | C9 | Gm7 | C9 | EbM7 | Dm7 | Cm7 | D7 |'
        'Gm7 | C9 | Gm7 | C9 | EbM7 | Dm7 | Cm7 D7 | Gm7 |'
        'EbM7 | F7 | Dm7 | Gm7 | Cm7 | F7 | Bb6 | D7 |'             # B 17 (si bemol majör)
        'Gm7 | Gm7 | Cm7 | D7 |'                                    # ara 25: bas konuşur
        'Gm7 | C9 | EbM7 | Cm7 D7'                                  # A'' 29
    ), tohum=33, oda=1.1)
    T = dict(duzey=.27, pan=.1, yanki=.18, kisa=.82)
    p.ezgi(e.surdinli, '''-:.5 D5:.25 F5:.25 G5:.5 F5:.5 D5:.75 C5:.25 Bb4:1 | -:.5 C5:.5 D5:.5 E5:1 C5:.5 -:1 |
        -:.5 D5:.25 F5:.25 G5:.5 Bb5:.5 G5:.75 F5:.25 D5:1 | E5:.75 D5:.25 C5:1 G4:.5 -:1.5 |
        G5:1.5 F5:.25 G5:.25 F5:.5 D5:.5 Bb4:1 | A4:.5 C5:.5 D5:1 F5:.5 D5:1 -:.5 |
        Eb5:1 D5:.5 C5:.5 G4:1 Bb4:1 | A4:1 F#4:.5 A4:.5 -:2''', 1, **T)
    p.ezgi(e.surdinli, '''-:.5 D5:.25 F5:.25 G5:.5 F5:.5 D5:.75 C5:.25 Bb4:1 | -:4 |
        -:.5 D5:.25 F5:.25 G5:.5 Bb5:.5 G5:.75 F5:.25 D5:1 | -:4 |
        G5:.75 F5:.25 D5:.5 Bb4:.5 C5:.5 D5:1 -:.5 | F5:.75 D5:.25 C5:.5 A4:.5 C5:1 D5:1 |
        Eb5:.5 G5:1 Eb5:.5 D5:.5 C5:.5 A4:1 | G4:1.5 -:2.5''', 9, siddet=.66, **T)
    # Elpiyano, trompetin sözünü keser
    p.ezgi(e.elpiyano, '''-:4 | -:1 G5:.25 E5:.25 D5:.5 C5:.5 Bb4:.5 C5:1 | -:4 | -:1 E5:.25 G5:.25 A5:.5 G5:.5 E5:.5 C5:1''',
           9, duzey=.35, pan=-.25, yanki=.18, siddet=.7)
    p.ezgi(e.elpiyano, '''Bb4:.75 D5:.75 G5:1.5 F5:1 | Eb5:.75 C5:.75 A4:1.5 -:1 | A4:.75 D5:.75 F5:1.5 C5:1 | D5:.75 Bb4:.75 G4:1.5 -:1 |
        G4:.75 C5:.75 Eb5:1.5 D5:1 | C5:.75 Eb5:.75 F5:1.5 -:1 | D5:.75 F5:.75 Bb5:1.5 G5:1 | A5:1 F#5:1 D5:1 -:1''',
           17, duzey=.38, pan=-.15, yanki=.2, siddet=.7)
    p.ezgi(e.surdinli, '''-:4 | -:3 C5:.25 C5:.25 Eb5:.5 | -:4 | -:3 D5:.25 D5:.25 F5:.5 | -:4 | -:3 F5:.25 F5:.25 A5:.5 | -:4 | -:3 D5:.25 C5:.25 A4:.5''',
           17, ana=False, duzey=.34, pan=.35, yanki=.22, siddet=.6, kisa=.7)
    # Ara: bas söyler, klavye tek kelimeyle onaylar
    p.ezgi(parmakbas, '''G2:.75 G2:.25 -:.5 Bb2:.25 C3:.25 D3:.5 F3:.5 D3:1 | G2:.75 G2:.25 -:.5 F3:.25 D3:.25 C3:.5 Bb2:.5 G2:1 |
        C3:.75 C3:.25 -:.5 Eb3:.25 F3:.25 G3:.5 Eb3:.5 C3:1 | D3:.75 D3:.25 -:.5 F#3:.5 A3:.5 C4:.5 A3:.5 F#3:.5''',
           25, ana=False, duzey=.72, yanki=.06, siddet=.75)
    p.ezgi(e.surdinli, '''-:.5 D5:.25 F5:.25 G5:.5 F5:.5 D5:.75 C5:.25 Bb4:1 | E5:.75 D5:.25 C5:1 G4:.5 -:1.5 |
        G5:1.5 F5:.25 G5:.25 F5:.5 D5:.5 Bb4:1 | Eb5:.5 D5:.5 C5:1 A4:.5 F#4:.5 -:1''', 29, siddet=.68, **T)

    B1 = '1:.75 1:.25 -:.5 8:.25 7:.25 -:.25 5:.75 y:1 | 1:.75 1:.25 -:.5 5:.5 8:.5 7:.5 5:.5 y:.5'
    p.bas(parmakbas, B1, 1, 16, alt='G1', duzey=.52, kisa=.8, yanki=.03)
    p.bas(parmakbas, '1:1.5 1:.5 5:1 8:.5 y:.5', 17, 8, alt='G1', duzey=.52, kisa=.9, yanki=.03)
    p.bas(parmakbas, B1, 29, 4, alt='G1', duzey=.52, kisa=.8, yanki=.03)
    E = dict(alt='D3', ust='G4', duzey=.46, pan=-.35, yanki=.12)
    p.esli(e.elpiyano, '-:.5 *:.5 -:.75 *:.25!.4 -:.5 *:.5 -:1 | -:.5 *:.5 -:1.25 *:.75!.6 -:1', 1, 16, kisa=.6, **E)
    p.esli(e.elpiyano, '*:.5!.7 -:1 *:.5 -:2', 25, 4, kisa=.6, **E)
    p.esli(e.elpiyano, '-:.5 *:.5 -:.75 *:.25!.4 -:.5 *:.5 -:1', 29, 4, kisa=.6, **E)
    # B: gitar kırık akor, altta ılık zemin
    p.esli(e.gitar, '0:.5 1:.5 2:.5 1:.5 0:.5 2:.5 1:1', 17, 8, 'D3', 'G4', duzey=.44, pan=.35, yanki=.12)
    p.esli(e.ped, '*:4', 17, 8, 'D3', 'G4', duzey=.18, yanki=.2, siddet=.4)

    p.davul({e.kick: 'x..x..x. ..x.....', e.trampet: "....x..' ....x..."}, 1, 16, adim=.25, duzey=.40)
    p.davul({e.zil: "x'o'x'o' x'o'x'oo"}, 1, 24, adim=.25, duzey=.85, pan=.25)
    p.davul({e.kick: 'x.....x. x.......', e.trampet: "....o... ....x..."}, 17, 8, adim=.25, duzey=.38)
    p.davul({e.el_cirpma: '..x...x.', e.kick: 'x...x...'}, 25, 4, duzey=.38, pan=.1, yanki=.14)
    p.davul({e.tahta: ".o..o.x."}, 25, 4, duzey=.3, pan=-.4, yanki=.14)
    p.davul({e.kick: 'x..x..x. ..x.....', e.trampet: "....x..' ....x..o"}, 29, 4, adim=.25, duzey=.40)
    p.davul({e.zil: "x'o'x'o' x'o'x'oo"}, 29, 4, adim=.25, duzey=.85, pan=.25)
    return p.bitir()


# ------------------------------------------------------------------ Çiftlik: güneşli, 9/8 (2+2+2+3), re miksolidyen

def ciftlik():
    p = Isletme('ciftlik', 100, (
        'D | C | G | D | D | C | Em7:2 A7:2.5 | D |'
        'D | C | G | D | D | C | Em7:2 A7:2.5 | D |'
        'G | A7 | F#m7 | Bm7 | G | Em7 | A7 | A7 |'                 # B 17: flüt, uzun nefes
        'D | C | G | D | A7b9 | Gm | A7b9 | A7'                     # A'' 25, son dört ölçü hicaz rengi, re'ye açılır
    ), vurus=4.5, tohum=45, oda=1.4)
    S = dict(duzey=.62, pan=-.15, yanki=.16)
    p.ezgi(e.baglama, '''D5:1 A4:.5 B4:.5 A4:1 F#4:.5 G4:.5 A4:.5 | G4:1 E4:.5 G4:.5 C5:1 B4:.5 A4:.5 G4:.5 |
        B4:1 D5:.5 B4:.5 G4:1 A4:.5 B4:.5 C5:.5 | A4:2 F#4:1 -:1.5 |
        D5:1 A4:.5 B4:.5 D5:1 F#5:.5 E5:.5 D5:.5 | E5:1 C5:.5 D5:.5 C5:1 B4:.5 A4:.5 G4:.5 |
        G4:1 B4:1 A4:1 C#5:.5 B4:.5 A4:.5 | D5:2 -:2.5''', 1, siddet=.68, **S)
    p.ezgi(e.flut, '''F#5:1 E5:.5 D5:.5 A5:1 G5:.5 F#5:.5 E5:.5 | E5:1 G5:.5 E5:.5 C5:1 D5:.5 E5:.5 G5:.5 |
        D5:1 B4:.5 D5:.5 G5:1 F#5:.5 E5:.5 D5:.5 | F#5:2 A5:1 -:1.5 |
        A5:1 F#5:.5 E5:.5 D5:1 E5:.5 F#5:.5 A5:.5 | G5:1 E5:.5 D5:.5 E5:1 C5:.5 D5:.5 E5:.5 |
        G5:1 E5:1 E5:1 C#5:.5 D5:.5 E5:.5 | D5:3 -:1.5''', 9, duzey=.36, pan=.2, yanki=.24, siddet=.6)
    # Bağlama, flütün nefes aldığı yerlerde karşılık verir
    p.ezgi(e.baglama, '''D4:2 A4:1 -:1.5 | C4:2 G4:1 -:1.5 | D4:2 B4:1 -:1.5 | -:3 A4:.5 B4:.5 C5:.5 |
        D5:1 A4:1 F#4:1 -:1.5 | C5:1 G4:1 E4:1 -:1.5 | B4:1 G4:1 A4:1 -:1.5 | -:3 D5:.25 C5:.25 B4:.5 A4:.5''',
           9, ana=False, duzey=.34, pan=-.3, yanki=.16, siddet=.6)
    p.ezgi(e.flut, '''D5:2 B4:1 G4:.5 A4:.5 B4:.5 | C#5:2 A4:1 -:1.5 | A4:1 C#5:1 F#5:1 E5:.5 C#5:1 | D5:3 -:1.5 |
        G5:2 F#5:.5 E5:.5 D5:1.5 | E5:1 G5:.5 E5:.5 B4:1 -:1.5 | C#5:1 E5:1 G5:1 F#5:.5 E5:1 | -:4.5''',
           17, duzey=.36, pan=.15, yanki=.26, siddet=.6)
    p.ezgi(e.baglama, '''-:4.5 | -:3 A4:.5 B4:.5 C#5:.5 | -:4.5 | -:3 F#4:.5 A4:.5 B4:.5 | -:4.5 | -:3 G4:.5 A4:.5 B4:.5 | -:4.5 | E5:1 C#5:.5 B4:.5 A4:1 G4:.5 F#4:.5 E4:.5''',
           17, ana=False, duzey=.42, pan=-.3, yanki=.18, siddet=.6)
    p.ezgi(e.baglama, '''D5:1 A4:.5 B4:.5 A4:1 F#4:.5 G4:.5 A4:.5 | G4:.5 E4:.5 E4:.5 G4:.5 C5:1 B4:.5 A4:.5 G4:.5 |
        B4:1 D5:.5 B4:.5 G4:1 A4:.5 B4:.5 C5:.5 | A4:2 F#4:1 -:1.5 |
        C#5:1 Bb4:.5 C#5:.5 E5:1 D5:.5 C#5:.5 Bb4:.5 | Bb4:1 A4:.5 G4:.5 Bb4:1 D5:.5 C5:.5 Bb4:.5 |
        A4:1 Bb4:.5 C#5:.5 E5:1 D5:.5 C#5:.5 Bb4:.5 | A4:2 E4:1 -:1.5''', 25, siddet=.7, **S)
    p.ezgi(e.flut, '''-:4.5 | -:4.5 | -:4.5 | -:3 A4:.5 B4:.5 C#5:.5 | E5:4.5 | D5:4.5 | C#5:3 E5:1.5 | C#5:3 -:1.5''',
           25, ana=False, duzey=.14, pan=.3, yanki=.3, siddet=.45)

    # Gitar: aksağın 2+2+2+3 yürüyüşü; B'de daha açık arpej
    G = dict(alt='D3', ust='F#4', duzey=.36, pan=.32, yanki=.12)
    p.esli(e.gitar, '0:.5 1:.5 2:.5 1:.5 0:.5 2:.5 *:.5 1:.5 2:.5!.45', 1, 16, **G)
    p.esli(e.gitar, '*:2 1:1 0:.5 1:.5 2:.5', 17, 8, tarak=.018, **G)
    p.esli(e.gitar, '0:.5 1:.5 2:.5 1:.5 0:.5 2:.5 *:.5 1:.5 2:.5!.45', 25, 8, **G)
    p.bas(e.kontrbas, '1:2 5:1 1:1 5:.5 | 1:1 5:1 8:1 5:1.5', 1, 16, alt='G1', duzey=.46)
    p.bas(e.kontrbas, '1:3 5:1.5', 17, 8, alt='G1', duzey=.46)
    p.bas(e.kontrbas, '1:2 5:1 1:1 5:.5', 25, 8, alt='G1', duzey=.46)

    p.davul({e.dum: 'x...x....', e.tek: "..x...x.o", e.ka: ".'.'.'.'."}, 1, 16, duzey=.40, pan=-.05, yanki=.1)
    p.davul({e.seyker: "x'o'o'x'o"}, 9, 8, duzey=.9, pan=.45)
    p.davul({e.dum: 'x........', e.tek: "....o.o.."}, 17, 8, duzey=.36, yanki=.12)
    p.davul({e.seyker: "o.o.o.o.'"}, 17, 8, duzey=.9, pan=.45)
    p.davul({e.dum: 'x...x....', e.tek: "..x...xoo", e.ka: ".'.'.'.'."}, 25, 8, duzey=.40, yanki=.1)
    p.davul({e.tef: "o.'.o.x.'"}, 25, 8, duzey=.6, pan=.4, yanki=.12)
    return p.bitir()


# ------------------------------------------------------------------ Yurt: akşam, mi bemol majör, ağır lo-fi

def yurt():
    p = Isletme('yurt', 80, (
        'AbM7 | Gm7 | Fm7 | Bb7 | EbM7 | Cm7 | Fm7 | Bb7sus4 Bb7 |'
        'Cm7 | Fm7 | Bb7 | EbM7 | AbM7 | Abm6 | Gm7 C7 | Fm7 Bb7 |'   # B 9: gitar
        'AbM7 | Gm7 | Fm7 | Bb7sus4 |'                                # ara 17: yalnız akorlar
        'AbM7 | Gm7 | Fm7 | Bb7 | EbM7 | Cm7 | Fm7 | Bbm7 Eb7'        # A' 21, son ölçü La bemol'e çözülür
    ), salinim=.2, tohum=57, oda=1.9)
    V = dict(duzey=.35, pan=.15, yanki=.26)
    p.ezgi(e.vibrafon, '''-:1 G5:1 Eb5:.5 F5:.5 Eb5:1 | D5:2 Bb4:1 -:1 | -:1 Ab4:.5 C5:.5 Eb5:1 C5:1 | D5:1.5 C5:.5 Bb4:2 |
        -:1 Bb4:.5 Eb5:.5 G5:1 Bb5:1 | G5:2 Eb5:1 -:1 | C5:1 Ab4:1 Eb5:1.5 C5:.5 | F5:1 Eb5:1 D5:1 -:1''', 1, siddet=.55, **V)
    p.ezgi(e.gitar, '''G4:1.5 C5:.5 Eb5:2 | C5:1 Ab4:1 F4:1 -:1 | F4:1.5 Ab4:.5 D5:2 | Bb4:2 G4:1 -:1 |
        C5:1.5 Eb5:.5 G5:2 | F5:1 Eb5:1 B4:1 -:1 | D5:1 Bb4:1 E5:1 C5:1 | C5:1 Ab4:1 Bb4:1 -:1''', 9, duzey=.42, pan=-.2, yanki=.24, siddet=.66)
    p.ezgi(e.vibrafon, '''-:4 | -:3 Eb5:.5 C5:.5 | -:4 | -:3 F5:.5 D5:.5 | -:4 | -:3 F5:.5 Eb5:.5 | -:4 | -:3 F5:.5 G5:.5''',
           9, ana=False, duzey=.30, pan=.3, yanki=.32, siddet=.45)
    p.ezgi(e.vibrafon, '''-:1 G5:1 Eb5:.5 F5:.5 Eb5:1 | D5:2 Bb4:1 -:1 | -:1 Ab4:.5 C5:.5 Eb5:1 C5:1 | D5:1.5 F5:.5 Bb4:2 |
        -:1 Bb4:.5 Eb5:.5 G5:1.5 Bb5:.5 | G5:2 Eb5:1 -:1 | C5:1 Eb5:1 Ab5:1.5 G5:.5 | F5:1 Db5:1 Bb4:1 -:1''', 21, siddet=.6, **V)
    # A' altında gitarın karşı sesi: ağır, içeriden inen çizgi
    p.ezgi(e.gitar, '''C4:3 Eb4:1 | D4:3 F4:1 | Eb4:2 C4:2 | Ab4:2 F4:2 | G4:3 D4:1 | Eb4:3 Bb3:1 | Ab3:2 C4:2 | Db4:2 G4:2''',
           21, ana=False, duzey=.36, pan=-.35, yanki=.2, siddet=.55)

    E = dict(alt='D3', ust='Bb4', n=4, pan=-.12, yanki=.16)
    p.esli(e.elpiyano, '*:1.5 -:1 *:1.5!.4 | *:2.5 *:1.5!.38', 1, 8, duzey=.36, siddet=.5, **E)
    p.esli(e.elpiyano, '*:2 -:.5 *:1.5!.4', 9, 8, duzey=.34, siddet=.48, **E)
    p.esli(e.elpiyano, '0:.5 1:.5 2:.5 3:1 2:.5 *:1!.45', 17, 4, duzey=.44, siddet=.55, **E)
    p.esli(e.elpiyano, '*:1.5 -:1 *:1.5!.4 | *:2.5 *:1.5!.38', 21, 8, duzey=.36, siddet=.5, **E)
    p.bas(e.kontrbas, '1:1.5 5:.5 1:1 5:1 | 1:2.5 5:.5 y:1', 1, 16, alt='F1', duzey=.46)
    p.bas(e.kontrbas, '1:3 5:1', 17, 4, alt='F1', duzey=.5)
    p.bas(e.kontrbas, '1:1.5 5:.5 1:1 5:1 | 1:2.5 5:.5 y:1', 21, 8, alt='F1', duzey=.46)
    p.davul({e.yumusak_kick: 'x....x..'}, 1, 16, duzey=.42)
    p.davul({e.firca: "..x...x'"}, 1, 16, duzey=.8, yanki=.08)
    p.davul({e.seyker: "o'o'o'o'"}, 5, 12, duzey=.8, pan=.35)
    p.davul({e.yumusak_kick: 'x.......', e.tahta: '......o.'}, 17, 4, duzey=.36, yanki=.2)
    p.davul({e.yumusak_kick: 'x....x..'}, 21, 8, duzey=.42)
    p.davul({e.firca: "..x...x'", e.seyker: "o'o'o'o'"}, 21, 8, duzey=.8, yanki=.08)
    return p.bitir()


# ------------------------------------------------------------------ Seramik: fırın sıcağı, la minör, 6/8

def seramik():
    p = Isletme('seramik', 102, (
        'Am7 | F | C | G | Am7 | F | Dm7 | Em7 |'
        'Am7 | F | C | G | Am7 | F | Dm7 E7 | Am7 |'
        'F | G | Em7 | Am7 | F | G | C | E7 |'                      # B 17: porselen kâseler
        'Dm | Am7 | Bb | F | Dm | Am7 | Bb | E7 |'                  # C 25: kürdi rengi, kanun
        'Am7 | F | C | G | Am7 | F | Dm7 | E7'                      # A'' 33
    ), vurus=3, tohum=63, oda=2.0)
    M = dict(duzey=.46, pan=-.12, yanki=.18)
    p.ezgi(e.marimba, '''E5:1 C5:.5 A4:1 B4:.5 | C5:1.5 -:.5 A4:.5 C5:.5 | E5:1 G5:.5 E5:1 D5:.5 | D5:2 -:1 |
        E5:1 C5:.5 A4:1 C5:.5 | F5:1.5 -:.5 C5:.5 F5:.5 | A5:1 F5:.5 D5:1 F5:.5 | E5:1.5 B4:1 -:.5''', 1, siddet=.68, **M)
    N = dict(duzey=.60, pan=.18, yanki=.2)
    p.ezgi(e.kanun, '''E5:1 C5:.25 E5:.25 A5:1 G5:.25 E5:.25 | F5:1.5 C5:.5 D5:.5 F5:.5 | E5:1 G5:.5 C6:1 G5:.5 | B5:1 G5:.5 D5:1 -:.5 |
        E5:1 C5:.25 E5:.25 A5:1 G5:.25 E5:.25 | A5:1.5 F5:.5 G5:.5 A5:.5 | F5:1 D5:.5 E5:1 G#4:.5 | A4:2 -:1''', 9, siddet=.62, **N)
    p.ezgi(porselen, '''A5:1.5 C5:1.5 | D5:3 | G5:2 E5:1 | C5:1.5 -:1.5 | A4:1.5 F5:1.5 | G5:1.5 D5:1.5 | E5:2 -:1 | -:3''',
           17, duzey=.50, pan=.05, yanki=.32, siddet=.62)
    p.ezgi(e.kanun, '''D5:1 F5:.5 A5:1 F5:.5 | E5:1.5 C5:1 -:.5 | D5:1 Bb4:.5 F5:1 D5:.5 | C5:2 -:1 |
        F5:.5 E5:.5 D5:.5 A4:1 D5:.5 | C5:1 E5:.5 A5:1.5 | Bb5:1 A5:.25 F5:.25 D5:1.5 | E5:1 D5:.25 B4:.25 G#4:1 -:.5''', 25, siddet=.64, **N)
    p.ezgi(e.marimba, '''E5:1 C5:.5 A4:1 B4:.5 | C5:1.5 -:1.5 | E5:1 G5:.5 E5:1 D5:.5 | D5:1.5 -:1.5 |
        E5:1 C5:.5 A4:1 C5:.5 | F5:1.5 -:1.5 | F5:1 D5:.5 A4:1 D5:.5 | B4:1 G#4:.5 E4:1 -:.5''', 33, siddet=.7, **M)
    p.ezgi(e.kanun, '''-:3 | -:1.5 F5:.25 G5:.25 A5:.5 F5:.5 | -:3 | -:1.5 D5:.25 E5:.25 G5:.5 B5:.5 | -:3 | -:1.5 C5:.25 D5:.25 F5:.5 A5:.5 | -:3 | -:3''',
           33, siddet=.62, **N)

    # Fırının nefesi: dört yarım vuruşta bir kabaran pes zemin
    W = dict(alt='A2', ust='C4', pan=0, yanki=.14)
    p.esli(e.ped, '*:1.5!.55 *:1.5!.32', 1, 40, duzey=.21, kisa=.5, **W)
    p.bas(e.kontrbas, '1:1.5 5:1.5 | 1:2.5 5:.5', 1, 16, alt='F1', duzey=.42)
    p.bas(e.kontrbas, '1:3', 17, 8, alt='F1', duzey=.42)
    p.bas(e.kontrbas, '1:1.5 5:1 1:.5', 25, 16, alt='F1', duzey=.42)
    # Ezgiyi marimba bırakınca eşliğe geçer: A' ve C'de seyrek, B'de akan arpej
    p.esli(e.marimba, '0:1 2:.5 1:1 2:.5', 9, 8, 'E4', 'E5', duzey=.28, pan=-.35, yanki=.18)
    p.esli(e.marimba, '0:.5 1:.5 2:.5 1:.5 2:.5 1:.5', 17, 8, 'C4', 'C5', duzey=.36, pan=-.3, yanki=.18)
    p.esli(e.arp, '0:1.5 2:1 1:.5', 1, 8, 'E3', 'G4', duzey=.34, pan=.3, yanki=.2)
    p.esli(e.arp, '0:.5 1:.5 2:.5 1:1 2:.5', 25, 16, 'E3', 'G4', duzey=.30, pan=-.3, yanki=.2)
    # Raftaki seramikler: yalnızca cümle sonlarında tek tık
    p.esli(e.cam, '-:3 | -:3 | -:3 | -:1.5 2:.5 1:1', 1, 16, 'E5', 'E6', duzey=.18, pan=.55, yanki=.4)
    p.esli(e.cam, '-:3 | -:1.5 1:1.5', 17, 8, 'E5', 'E6', duzey=.15, pan=-.55, yanki=.4)
    p.esli(e.cam, '-:3 | -:3 | -:3 | -:1.5 2:.5 1:1', 25, 16, 'E5', 'E6', duzey=.18, pan=.55, yanki=.4)
    p.davul({e.yumusak_kick: 'x.....'}, 1, 16, duzey=.34)
    p.davul({e.seyker: "o.'o.'"}, 1, 16, duzey=.9, pan=.4)
    p.davul({e.yumusak_kick: 'x.....'}, 17, 8, duzey=.32)
    p.davul({e.dum: 'x..o..', e.ka: "..o.o."}, 25, 16, duzey=.34, yanki=.1)
    p.davul({e.seyker: "o''o''"}, 25, 16, duzey=.9, pan=.4)
    return p.bitir()


# ------------------------------------------------------------------ Teknokent: iyimser girişim, re majör, sağa ve yukarı

def teknokent():
    p = Isletme('teknokent', 118, (
        'D | A/C# | Bm7 | G | Em7 | D/F# | G | A |'
        'D | A/C# | Bm7 | G | Em7 | D/F# | G A | D |'
        'Bm7 | F#m7 | G | D | Bm7 | E7 | G | A7 |'                  # B 17
        'Em7 | F#m7 | G | A7 |'                                     # ara 25: grafik tırmanır
        'D | A/C# | Bm7 | G | Em7 | D/F# | G | A7'                  # A'' 29
    ), tohum=71, oda=1.0)
    A1 = '''-:.5 A4:.5 D5:.5 E5:.5 F#5:1 D5:1 | E5:.5 C#5:1 A4:.5 -:2 | -:.5 B4:.5 D5:.5 F#5:.5 A5:1 F#5:1 | G5:.5 D5:1 B4:.5 -:2 |
        -:.5 E5:.5 G5:.5 E5:.5 B4:1 D5:1 | F#5:.5 D5:1 A4:.5 -:2 | '''
    son = ['B4:.5 D5:.5 G5:.5 D5:.5 B5:1 A5:.5 G5:.5 | E5:1.5 C#5:.5 E5:1 -:1',
           'B4:.5 D5:.5 G5:1 E5:.5 C#5:.5 E5:1 | D5:2 -:2',
           'B4:.5 D5:.5 G5:.5 A5:.5 B5:1 G5:1 | A5:1.5 G5:.5 E5:1 -:1']
    for o, s, v in ((1, son[0], .64), (9, son[1], .68), (29, son[2], .7)):
        p.ezgi(e.cinpluk, A1 + s, o, siddet=v, duzey=.44, pan=-.08, yanki=.16)
        p.ezgi(e.sinyal, A1 + s, o, siddet=v - .15, duzey=.17, pan=.08, yanki=.2, kisa=.8)  # tıngırtının altında gövde
    p.ezgi(e.sinyal, '''F#5:3 D5:1 | C#5:2 A4:2 | B4:1.5 D5:.5 G5:2 | F#5:3 -:1 | D5:1.5 F#5:.5 B5:2 | G#5:2 E5:1 -:1 |
        G5:1.5 D5:.5 B4:2 | C#5:1 E5:1 G5:1 -:1''', 17, duzey=.24, pan=.05, yanki=.26, siddet=.62)
    # Boşluklara elpiyano cevabı (A' ve A'')
    CV = '''-:4 | -:2 E5:.5 A4:.5 C#5:.5 E5:.5 | -:4 | -:2 D5:.5 B4:.5 D5:.5 G5:.5 | -:4 | -:2 A4:.5 D5:.5 F#5:.5 A5:.5'''
    p.ezgi(e.elpiyano, CV, 9, ana=False, duzey=.36, pan=.4, yanki=.22, siddet=.6)
    p.ezgi(e.elpiyano, CV, 29, ana=False, duzey=.38, pan=.4, yanki=.22, siddet=.62)
    # Ara: her ölçü bir basamak daha yukarıdan başlayan merdiven
    p.ezgi(e.cinpluk, '''E4:.5 G4:.5 B4:.5 D5:.5 E5:1 -:1 | F#4:.5 A4:.5 C#5:.5 E5:.5 F#5:1 -:1 | G4:.5 B4:.5 D5:.5 G5:.5 B5:1 -:1 | A4:.5 C#5:.5 E5:.5 G5:.5 A5:1 -:1''',
           25, duzey=.42, pan=-.05, yanki=.22, siddet=.62)

    p.bas(e.sentbas, '1:.75 1:.25 -:.5 1:.5 8:.5 1:.5 5:.5 1:.5', 1, 16, alt='G1', duzey=.31, kisa=.75, yanki=.02)
    p.bas(e.sentbas, '1:1.5 1:.5 1:1 5:.5 8:.5', 17, 8, alt='G1', duzey=.31, kisa=.9, yanki=.02)
    p.bas(e.sentbas, '1:.5 1:.5 1:.5 1:.5 1:.5 1:.5 8:.5 5:.5', 25, 4, alt='G1', duzey=.32, kisa=.6, yanki=.02)
    p.bas(e.sentbas, '1:.75 1:.25 -:.5 1:.5 8:.5 1:.5 5:.5 1:.5', 29, 8, alt='G1', duzey=.31, kisa=.75, yanki=.02)
    p.esli(e.ped, '*:4', 1, 36, 'D3', 'A4', duzey=.19, siddet=.45, yanki=.16)
    p.esli(e.elpiyano, '*:.75 -:.75 *:.5 -:2', 1, 16, 'D3', 'A4', duzey=.36, pan=-.35, yanki=.12, kisa=.6)
    p.esli(e.cinpluk, '0:.5 1:.5 2:.5 1:.5 0:.5 2:.5 1:.5 2:.5', 17, 8, 'D4', 'A5', duzey=.30, pan=-.4, yanki=.24, siddet=.4)
    p.esli(e.elpiyano, '*:.75 -:.75 *:.5 -:2', 29, 8, 'D3', 'A4', duzey=.36, pan=-.35, yanki=.12, kisa=.6)

    p.davul({e.kick: 'x...x..o', e.el_cirpma: '..x...x.'}, 1, 16, duzey=.38)
    p.davul({e.zil: "'.x.'.x'"}, 1, 8, duzey=.9, pan=.25)
    p.davul({e.zil: "o'x'o'x'o'x'o'xo"}, 9, 8, adim=.25, duzey=.8, pan=.25)
    p.davul({e.kick: 'x....x..', e.tahta: '..o...o.'}, 17, 8, duzey=.36, pan=.1)
    p.davul({e.seyker: "o'o'o'o'"}, 17, 8, duzey=.9, pan=.3)
    p.davul({e.kick: 'x.x.x.x.'}, 25, 4, duzey=.32)
    p.davul({e.zil: "'x'x'x'x"}, 25, 4, duzey=.8, pan=.25)
    p.davul({e.trampet: "........ ........ ....'.'. '.'.'.oo"}, 25, 4, duzey=.26, yanki=.12)
    p.davul({e.kick: 'x...x..o', e.el_cirpma: '..x...x.'}, 29, 8, duzey=.38)
    p.davul({e.zil: "o'x'o'x'o'x'o'xo"}, 29, 8, adim=.25, duzey=.8, pan=.25)
    return p.bitir()


# ------------------------------------------------------------------ Uzay: hayret ve geri sayım, mi minör / do lidyen

def uzay():
    p = Isletme('uzay', 104, (
        'CM7 | D | Em7 | Bm7 | C6 | D | G | B7 |'
        'Am7 | Bm7 | CM7 | D | Em7 | A7 | CM7 | D |'                # A' 9: koro
        'Em7 | Em7 | Fadd9 | Fadd9 | Am7 | Am7 | B7sus4 | B7 |'         # B 17: geri sayım
        'CM7 | D | Em7 | Bm7 | C6 | D | G | B7'                    # A'' 25: kalkış
    ), tohum=88, oda=2.6)
    Z = '''E5:1.5 G5:.5 B5:2 | A5:3 -:1 | G5:1.5 F#5:.5 E5:1 B4:1 | D5:3 -:1 | E5:1.5 G5:.5 C6:2 | A5:2 F#5:1 D5:1 |'''
    p.ezgi(e.sinyal, Z + 'G5:1 B5:1 D6:1.5 B5:.5 | A5:1 F#5:1 D#5:1 -:1', 1, duzey=.37, pan=.1, yanki=.34, siddet=.58)
    p.ezgi(e.koro, '''C5:2 E5:2 | D5:3 F#5:1 | G5:2 E5:2 | F#5:3 -:1 | G5:2 B5:2 | A5:2 G5:1 E5:1 | G5:2 E5:2 | F#5:2 D5:1 -:1''',
           9, duzey=.52, yanki=.3, siddet=.62)
    p.ezgi(e.sinyal, '''-:4 | -:4 | -:4 | -:2 D5:.5 F#5:.5 A5:1 | -:4 | -:4 | -:4 | -:2.5 A5:.5 F#5:.5 D5:.5''', 9, ana=False, duzey=.24, pan=.4, yanki=.4, siddet=.5)
    # Geri sayım: önce ezgi susar, sonra yaylılar basamak basamak kabarır
    p.ezgi(e.yaylilar, '''-:4 | -:4 | -:4 | -:4 | E5:2 C5:2 | A4:2 C5:2 | E5:2 F#5:2 | D#5:2 F#5:1 A5:1''', 17, duzey=.50, yanki=.24, siddet=.66)
    # On bip: 22. ölçünün ortasından 24. ölçünün sonuna, her vuruşta bir; öncesinde seyrek
    p.ezgi(e.sinyal, 'E5:.25 -:3.75 | E5:.25 -:3.75 | E5:.25 -:1.75 E5:.25 -:1.75 | E5:.25 -:1.75 E5:.25 -:1.75', 17, ana=False, duzey=.30, pan=-.3, yanki=.4, siddet=.55)
    p.ezgi(e.sinyal, '''-:4 | -:2 E5:.25 -:.75 E5:.25 -:.75 | B4:.25 -:.75 B4:.25 -:.75 B4:.25 -:.75 B4:.25 -:.75 | B4:.25 -:.75 B4:.25 -:.75 B4:.25 -:.75 B4:.25 -:.75''',
           21, ana=False, duzey=.26, pan=-.3, yanki=.35, siddet=.55)
    p.ezgi(e.sinyal, Z + 'G5:1 B5:1 D6:1.5 B5:.5 | A5:1 F#5:1 D#5:1 -:1', 25, duzey=.38, pan=.1, yanki=.32, siddet=.68)
    p.ezgi(e.koro, 'G4:4 | F#4:4 | G4:4 | F#4:4 | G4:4 | A4:4 | B4:4 | A4:2 F#4:2', 25, ana=False, duzey=.28, pan=-.2, yanki=.3, siddet=.55)

    p.esli(e.ped, '*:4', 1, 32, 'E3', 'B4', duzey=.27, siddet=.5, yanki=.26)
    # 3+3+2 arpej: yörünge dönüşü
    Y = dict(alt='B3', ust='E5', n=4, pan=-.3, yanki=.28)
    p.esli(e.arp, '0:.5 1:.5 2:.5 3:.5 1:.5 2:.5 3:.5 2:.5', 1, 8, duzey=.30, siddet=.5, **Y)
    p.esli(e.arp, '0:1.5 2:1.5 1:1', 9, 8, duzey=.34, siddet=.5, **Y)
    p.esli(e.arp, '0:.5 1:.5 2:.5 0:.5 1:.5 2:.5 3:.5 2:.5', 17, 8, duzey=.36, siddet=.55, **Y)
    p.esli(e.arp, '0:.5 1:.5 2:.5 3:.5 1:.5 2:.5 3:.5 2:.5', 25, 8, duzey=.32, siddet=.55, **Y)
    p.bas(e.sentbas, '1:4', 1, 8, alt='A1', duzey=.48, siddet=.45, yanki=.05)
    p.bas(e.sentbas, '1:3 5:1', 9, 8, alt='A1', duzey=.48, siddet=.45, yanki=.05)
    p.bas(e.sentbas, '1:.5 1:.5 1:.5 1:.5 1:.5 1:.5 1:.5 1:.5', 17, 8, alt='A1', duzey=.40, siddet=.5, kisa=.6, yanki=.05)
    p.bas(e.sentbas, '1:1.5 1:1.5 5:1', 25, 8, alt='A1', duzey=.46, siddet=.55, yanki=.05)
    p.bas(timpani_perdeli, '1:4 | -:4', 9, 8, alt='E2', duzey=.34, siddet=.5, yanki=.2)
    p.bas(timpani_perdeli, '1:4 | -:3 1:.5 1:.5', 17, 6, alt='E2', duzey=.36, siddet=.55, yanki=.2)
    p.bas(timpani_perdeli, '1:1!.45 1:1!.5 1:1!.55 1:1!.6 | 1:.5!.5 1:.5!.55 1:.5!.6 1:.5!.6 1:.5!.65 1:.5!.7 1:.5!.75 1:.5!.8', 23, 2, alt='E2', duzey=.34, yanki=.2)
    p.bas(timpani_perdeli, '1:3 1:1', 25, 8, alt='E2', duzey=.38, siddet=.65, yanki=.2)
    p.davul({e.crash: 'o' + '.' * 63}, 25, 8, duzey=.35, pan=.2, yanki=.3)
    p.davul({e.seyker: "'.o.'.o."}, 9, 8, duzey=.8, pan=.35)
    p.davul({e.seyker: "o'o'o'o'"}, 17, 8, duzey=.85, pan=.35)
    p.davul({e.yumusak_kick: 'x..x....'}, 25, 8, duzey=.40)
    p.davul({e.firca: '....x...', e.seyker: "o'o'o'o'"}, 25, 8, duzey=.85, pan=.05, yanki=.14)
    return p.bitir()


if __name__ == '__main__':
    calistir({'kantin': kantin, 'arsa': arsa, 'ciftlik': ciftlik, 'yurt': yurt, 'seramik': seramik, 'teknokent': teknokent, 'uzay': uzay})
