"""
Prologun sekiz bölüm müziği. Hepsi bu dosyada yazılmış özgün bestedir; örnek ses ve alıntı ezgi yoktur.

    python3 prolog.py                 # hepsi -> src/assets/ses/muzik-bolum-<id>.mp3
    python3 prolog.py eskisehir yok   # yalnız seçilenler
    DENETIM=1 CIKTI=/tmp/x python3 prolog.py lise   # taslak + ayrıntılı ölçüm

"Hasan motifi": dizinin 3-5-4-2-5. dereceleri (Do majörde Mi Sol Fa Re -> Sol). Dört ses kendi içine kıvrılır, beşincisi
yukarı sıçrar: soru soran çocuk. Sekiz parçanın hepsinde vardır; ölçüsü, makamı ve çalgısı bölümle birlikte değişir:
    eskisehir 3/4 müzik kutusu, yalın   | lise    sekizliklerle zıplar      | odtu   ağırlığı ikinci vuruşta, gitarlı
    newcastle 6/8 minör, piyano         | doçentlik her ölçüde bir basamak yukarı taşınır (ısrar)
    sabanci   senkoplu, yaylı           | yok     9/8 ağır adım             | tubitak iki kat yavaş, bakır üflemeliyle

Yazım kolaylığı: notalar Do majör / La minör yazılır, `ton` bütün parçayı yarım ses cinsinden taşır.
Armoni `akorlar` satırında bir kez yazılır; eşlik dokuları, bas ve denetim oradan okunur.
"""
import itertools
import os
import re
import numpy as np
from enstruman import (SR, TAU, zaman, suz, midi as _midi, _vur, _g, _dusen, _ust,
                       gitar, baglama, kanun, pizzicato, piyano, arp, kontrbas, marimba, ksilofon, vibrafon, glokenspiel,
                       muzik_kutusu, cam, yaylilar, keman, staccato, klarnet, flut, akordeon, pirinc, koro, ped, cinpluk,
                       elpiyano, sinyal, sentbas, yumusak_kick, trampet, firca, zil, seyker, tef, tahta, halka, timpani, tom)
from parca import Parca, calistir, coz, kaydir

DENETIM = os.environ.get('DENETIM')
ADLAR = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
MAJOR = {0, 2, 4, 5, 7, 9, 11}
TUR = {'': (0, 4, 7), 'm': (0, 3, 7), '7': (0, 4, 7, 10), 'm7': (0, 3, 7, 10), 'maj7': (0, 4, 7, 11), 'sus4': (0, 5, 7),
       '7sus4': (0, 5, 7, 10), '6': (0, 4, 7, 9), 'add9': (0, 2, 4, 7), 'm7b5': (0, 3, 6, 10)}


# ------------------------------------------------------------------ Bu dosyaya özgü küçük sesler

damla = _vur(.25)(lambda v, r: np.sin(TAU * np.cumsum(1500 + 900 * (1 - np.exp(-zaman(.12) / .02))) / SR) * np.exp(-zaman(.12) / .016))  # yağmur damlası
parmak = _vur(.3)(lambda v, r: _ust(_g(r, .12, .012, 1200, 4200), _dusen(1900, 1500, .01, .01, .1), .3))  # parmak şıklatma
daktilo = _vur(.22)(lambda v, r: _ust(_g(r, .06, .004, 900, 4500), _dusen(700, 600, .01, .008, .06), .4))  # tuş sesi
muhur = _vur(.5)(lambda v, r: _ust(_dusen(210, 120, .02, .05, .25), _g(r, .06, .008, 250, 1800), .5))  # masaya inen mühür


# ------------------------------------------------------------------ Armoniyi bilen parça

def midi(ad):
    return int(_midi(ad))  # bu dosyada çeyrek ses yok


def _ad(m):
    return f'{ADLAR[m % 12]}{m // 12 - 1}'


def _akor(ad):
    """'F#m7/A' -> (kök sınıfı, ses sınıfları, bas sınıfı)"""
    ana, _, alt = ad.partition('/')
    kok, tur = re.fullmatch(r'([A-G][#b]?)(.*)', ana).groups()
    k = midi(kok + '4') % 12
    return k, [(k + a) % 12 for a in TUR[tur]], (midi(alt + '4') % 12 if alt else k)


class Bolum(Parca):
    def __init__(self, ad, bpm, akorlar, vurus=4, ton=0, guclu=(0, 2), parlak=3.0, **k):
        """akorlar: '|' ile ayrılmış ölçüler, her ölçüde 'Am' ya da 'Am:2 E7:2'. guclu: ölçünün güçlü vuruşları.
        parlak: 2 kHz üstüne raf (dB); çekilen teller ve üflemeliler telefonda boğuk kalmasın diye."""
        olculer = [o.split() for o in akorlar.replace('\n', ' ').split('|') if o.strip()]
        super().__init__('bolum-' + ad, bpm, len(olculer), vurus, **k)
        self.ton, self.guclu, self.olcu, self.diz, self.parlak = ton, guclu, len(olculer), [], parlak
        for i, o in enumerate(olculer):
            b = i * vurus
            for s in o:
                a, _, d = s.partition(':')
                d = float(d) if d else vurus
                self.diz.append((b, d) + _akor(a))
                b += d
            assert abs(b - (i + 1) * vurus) < 1e-6, f'{ad}: {i + 1}. ölçünün akorları {b - i * vurus} vuruş'
        self.ezgiler, self._ses = [], {}
        self._onde, self.on = False, np.zeros(self.n)

    def cal(self, enst, metin, **k):
        return super().cal(enst, kaydir(metin, self.ton) if self.ton else metin, **k)

    def _koy(self, y, vurus, duzey, pan, yanki):
        if self._onde and DENETIM:  # öndeki ezgiyi ayrıca biriktir: düzeyi eşlikle karşılaştırılacak
            i = (int(vurus * 60 / self.bpm * SR) + np.arange(len(y))) % self.n
            np.add.at(self.on, i, y * duzey * .7071)
        super()._koy(y, vurus, duzey, pan, yanki)

    def ritim(self, kalip, adim=0.5, bas=0.0, tekrar=1, duzey=0.5, **k):
        """Uzun tekrarlarda her 4. ölçünün sonuna hafif süs, her 8. ölçünün sonuna nefes (sus) koyar."""
        for t in range(tekrar):
            kal = {}
            for i, (d, s) in enumerate(kalip.items()):
                s = re.sub(r'[\s|]', '', s)
                if tekrar >= 8 and abs(len(s) * adim - self.vb) < 1e-6 and len(s) >= 6:
                    if t % 8 == 7:
                        s = s[:-2] + '..'
                    elif t % 4 == 3 and i == len(kalip) - 1:
                        s = s[:-3] + "''" + s[-1]
                kal[d] = s
            super().ritim(kal, adim, bas + t * len(s) * adim, 1, duzey * 1.35, **k)

    def miks(self):
        x = super().miks()
        f = np.fft.rfftfreq(self.n, 1 / SR)
        q = (f / 2000) ** 2
        g = 10 ** (self.parlak / 20)
        return np.fft.irfft(np.fft.rfft(x, axis=1) * (1 + g * q) / (1 + q), self.n, axis=1)  # dairesel: ek yeri bozulmaz

    def akor_at(self, b):
        b %= self.toplam
        return next(a for a in self.diz if a[0] - 1e-6 <= b < a[0] + a[1] - 1e-6)

    # ---- ezgi
    def ezgi(self, enst, metin, olcu, siddet=.62, onde=True, kayit=True, **k):
        """'|' ile ayrılmış ölçüler. Ölçü sürelerini denetler; cümleye nefes verir: tepe notalar öne çıkar, cümle sonu yumuşar."""
        cubuk = [o for o in metin.replace('\n', ' ').split('|') if o.strip()]
        sure, out, b = 1.0, [], olcu * self.vb
        for i, o in enumerate(cubuk):
            t = 0
            for per, s, v in coz(o):
                assert re.search(r':', o), o
                out.append([per, s, v, b + t])
                t += s
            assert abs(t - self.vb) < 1e-6, f'{self.ad}: ezgi ölçüsü {olcu + i + 1} {t} vuruş: {o}'
            b += self.vb
        tiz = [midi(p) for per, *_ in out for p in per]
        orta, acik = np.mean(tiz), max(4, max(tiz) - min(tiz))
        s = []
        for i, (per, d, v, b) in enumerate(out):
            if not per:
                s.append(f'-:{d}')
                continue
            ic = ((b / self.vb - olcu) % 4) / 4  # dört ölçülük cümlenin neresinde
            g = v or siddet + .16 * (midi(per[-1]) - orta) / acik + .06 * np.sin(np.pi * ic) + (.04 if b % self.vb == 0 else 0) - (.05 if d <= .25 else 0)
            s.append(f"{'[' + ' '.join(per) + ']' if len(per) > 1 else per[0]}:{d}!{g:.3f}")
            if kayit and onde:
                self.ezgiler += [(b, d, midi(p)) for p in per]
        self._onde = onde
        self.cal(enst, ' '.join(s), bas=olcu * self.vb, **k)
        self._onde = False

    def altses(self, metin, olcu):
        """Ezginin altına ikinci ses: akorda olan üçlü/altılı (yoksa dizideki üçlü) yeğlenir."""
        out, b = [], olcu * self.vb
        for per, d, _ in coz(metin):
            if not per:
                out.append(f'-:{d}')
            else:
                m, pc = midi(per[-1]), self.akor_at(b)[3]
                c = min(range(3, 10), key=lambda u: ({3: 0, 4: 0, 5: 2, 6: 6, 7: 4, 8: 1, 9: 1}[u]
                        + (0 if (m - u) % 12 in pc else (1.5 if d < 1 else 5)) + (0 if (m - u) % 12 in MAJOR | set(pc) else 9)))
                out.append(f'{_ad(m - c)}:{d}')
            b += d
            if abs(b / self.vb - round(b / self.vb)) < 1e-6:
                out.append('|')
        return ' '.join(out)

    # ---- eşlik
    def sesler(self, alt, ust, n=3):
        """Akorların en az hareketle bağlanan dizilişleri. Döngüseldir: son akor ilk akora da yakındır.
        Üçlü ve yedili bulunur; o âna kadar yazılmış ezgi ve karşı seslere yarım ses çarpan diziliş cezalıdır
        (bu yüzden parçalarda önce ezgiler, sonra eşlik yazılır)."""
        an = (alt, ust, n)
        if an in self._ses:
            return self._ses[an]
        lo, hi = midi(alt), midi(ust)
        aday = []
        for b, d, k, pc, _ in self.diz:
            sart = {pc[1]} | ({pc[3]} if len(pc) > 3 and n > 2 else set())
            uzun = {round(m - self.ton) for _, eb, ed, m in self.notalar if ed >= .5 and eb < b + d and eb + ed > b}
            l = []
            for c in itertools.combinations([m for m in range(lo, hi + 1) if m % 12 in pc], n):
                q = {m % 12 for m in c}
                if not sart <= q or len(q) < min(n, len(pc)):
                    continue
                ceza = sum(6 for x, y in zip(c, c[1:]) if y - x < 2) + sum(1.5 for x, y in zip(c, c[1:]) if y - x == 2 or y - x > 9)
                ceza += sum(4 for m in c for e in uzun if abs(m - e) in (1, 13)) + .15 * abs(np.mean(c) - (lo + hi) / 2)
                l.append((c, ceza))
            assert l, f'{self.ad}: {pc} için {alt}-{ust} arasında diziliş yok'
            aday.append(l)
        sec = [min(l, key=lambda q: q[1])[0] for l in aday]
        for _ in range(3):
            for i, l in enumerate(aday):
                o, s = sec[i - 1], sec[(i + 1) % len(sec)]
                sec[i] = min(l, key=lambda q: q[1] + sum(abs(x - y) + .5 * abs(x - z) for x, y, z in zip(q[0], o, s)))[0]
        self._ses[an] = sec
        return sec

    def _aralik(self, o1, o2):
        return [(i, a) for i, a in enumerate(self.diz) if o1 * self.vb - 1e-6 <= a[0] < o2 * self.vb - 1e-6]

    def zemin(self, enst, o1, o2, alt='G3', ust='E5', n=3, **k):
        """Uzun tutulan akorlar."""
        v = self.sesler(alt, ust, n)
        for i, a in self._aralik(o1, o2):
            self.cal(enst, f"[{' '.join(map(_ad, v[i]))}]:{a[1]}", bas=a[0], **k)

    def doku(self, enst, o1, o2, kalip, adim=.5, alt='G3', ust='E5', n=3, vurgu=.08, siddet=.5, **k):
        """Akorun seslerini kalıpla dolaşır: '0' en pes ses, '012' birlikte, '.' sus. Kalıp ölçü başından okunur."""
        v, kal = self.sesler(alt, ust, n), kalip.split()
        assert abs(len(kal) * adim % self.vb) < 1e-6 or abs(len(kal) * adim % self.vb - self.vb) < 1e-6, kalip
        for i, a in self._aralik(o1, o2):
            s = []
            for t in range(int(round(a[1] / adim))):
                yer = a[0] + t * adim
                c = kal[int(round((yer - o1 * self.vb) / adim)) % len(kal)]
                g = siddet + (vurgu if any(abs(yer % self.vb - q) < 1e-6 for q in self.guclu) else 0)
                s.append('-' + f':{adim}' if c == '.' else f"[{' '.join(_ad(v[i][int(x)]) for x in c)}]:{adim}!{g:.2f}")
            self.cal(enst, ' '.join(s), bas=a[0], **k)

    def bas(self, enst, o1, o2, kalip, pes='E2', **k):
        """kalip: {akor süresi: 'R:1.5 5:.5 R:1 A:1'}. R kök/bas, 5 beşli, 3 üçlü, 8 oktav, A sonraki köke adım."""
        lo = midi(pes)
        for i, (b, d, kok, pc, bs) in self._aralik(o1, o2):
            r = lo + (bs - lo) % 12
            sk = self.diz[(i + 1) % len(self.diz)]
            sr = lo + (sk[4] - lo) % 12
            s = []
            for t, u, v in ((t, u, v) for t, u, v in re.findall(r'(\S+?):([\d.]+)(?:!([\d.]+))?', kalip[d])):
                if t == '-':
                    s.append(f'-:{u}')
                    continue
                if t == 'A':
                    # dizide olan, o anki akorun bir sesine yarım ses çarpmayan komşu ses; yoksa beşli
                    m = next((sr + q for q in ((-1, -2, 1, 2) if r <= sr else (2, 1, -1, -2))
                              if (sr + q) % 12 in MAJOR | set(pc) and (sr + q + 1) % 12 not in pc and (sr + q - 1) % 12 not in pc and sr + q >= lo - 1 and sr + q != r), r + (pc[2] - bs) % 12)
                else:
                    m = {'R': r, '8': r + 12, '5': r + (pc[2] - bs) % 12, '3': r + (pc[1] - bs) % 12}[t]
                s.append(f'{_ad(m)}:{u}' + (f'!{v}' if v else ''))
            self.cal(enst, ' '.join(s), bas=b, **k)

    # ---- denetim
    def bitir(self, **k):
        x = super().bitir(**k)
        if DENETIM:
            self._denetle()
        return x

    def _denetle(self):
        kotu = []
        for b, d, m in self.ezgiler:
            if d >= .5 and any(abs(b % self.vb - g) < 1e-6 for g in self.guclu) and m % 12 not in self.akor_at(b)[3]:
                kotu.append(f'ö{int(b // self.vb) + 1}v{b % self.vb:g} {_ad(m)}')
        t = [m + self.ton for *_, m in self.ezgiler]
        print(f'  ezgi alanı {_ad(min(t))}-{_ad(max(t))}; güçlü vuruşta akor dışı: {", ".join(kotu) or "yok"}')
        N = sorted((n for n in self.notalar if n[2] >= .5), key=lambda n: n[1])
        gor = set()
        for i, x in enumerate(N):
            for y in N[i + 1:]:
                if y[1] > x[1] + 8:
                    break
                ort = min(x[1] + x[2], y[1] + y[2]) - y[1]
                if ort >= .45 and round(abs(x[3] - y[3])) in (1, 13):
                    gor.add(f'ö{int(y[1] // self.vb) + 1}v{y[1] % self.vb:g} {x[0]} {_ad(round(x[3] - self.ton))} / {y[0]} {_ad(round(y[3] - self.ton))} ({ort:g} vuruş)')
        for g in sorted(gor, key=lambda q: int(re.match(r'ö(\d+)', q)[1])):
            print('   çarpma', g)
        on = suz(self.on, 500, 4000)
        ark = suz(self.kuru.mean(0) * 1.0 - self.on, 500, 4000)
        w = int(.1 * SR)
        e = lambda y: np.sqrt(np.mean(y[: len(y) // w * w].reshape(-1, w) ** 2, 1))
        a, c = e(on), e(ark)
        fark = []
        for q in np.array_split(np.arange(len(a)), self.olcu // 4):
            z = q[a[q] > .15 * a.max()]
            fark.append(20 * np.log10(np.sqrt(np.mean(a[z] ** 2)) / np.sqrt(np.mean(c[z] ** 2))) if len(z) else -99)
        print('  ezgi/eşlik 500-4000 Hz, dörder ölçü dB:', ' '.join(f'{v:+.0f}' for v in fark))


# ------------------------------------------------------------------ 1. Eskişehir

def eskisehir():
    """3/4, Sol majör, 108. Güneşli çocukluk: müzik kutusunda yalın motif, gitar; ortada bağlama; A B C A."""
    p = Bolum('eskisehir', 108, """
        C:2 F:1 | G | Am | F | F | C | Dm7 | G7        |  C:2 F:1 | G | Am | F | Dm7 | G7 | C | C
      | Am | Em | F | C | Dm | Am | D7 | G       |  Fmaj7 | G | Em | Am | F | C | Dm7 | G7
      | C:2 F:1 | G/B | Am | F | F | C/E | Dm7 | G7""", vurus=3, parlak=4.5, ton=-5, guclu=(0,), tohum=11, oda=1.7)
    A = """E5:1.5 G5:.5 F5:1 | D5:1 G5:2 | E5:1.5 D5:.5 C5:1 | A4:2 -:1
         | A4:1 C5:1 F5:1 | E5:1.5 D5:.5 C5:1 | F5:1 E5:1 D5:1 | D5:2 -:1"""
    A2 = """E5:1.5 G5:.5 F5:1 | D5:1 G5:2 | E5:1 A5:1.5 G5:.5 | F5:2 E5:1
         | F5:1 D5:1 A5:1 | G5:1 F5:1 D5:1 | E5:1.5 D5:.5 C5:1 | C5:2 -:1"""
    B = """A4:1 C5:.5 B4:.5 A4:1 | G4:1 B4:2 | A4:1 C5:.5 D5:.5 C5:1 | G4:2 -:1
         | A4:1 D5:.5 E5:.5 F5:1 | E5:1 D5:.5 C5:.5 A4:1 | D5:.25 E5:.25 D5:.5 C5:.5 B4:.5 A4:1 | B4:1 G4:1 D5:1"""
    C = """A5:1.5 C6:.5 B5:1 | G5:1 B5:2 | G5:1.5 B5:.5 A5:1 | E5:1 A5:2
         | A4:1 C5:1 F5:1 | E5:1 G5:2 | F5:1 E5:1 D5:1 | D5:2 -:1"""
    A3 = """E5:1.5 G5:.5 F5:1 | D5:1 G5:2 | E5:1 A5:1.5 G5:.5 | F5:2 -:1
         | A5:1 G5:1 F5:1 | E5:1 G5:2 | F5:1 E5:1 D5:1 | G4:1 B4:1 D5:1"""
    kutu = dict(duzey=.42, pan=.12, yanki=.3, siddet=.56)
    p.ezgi(muzik_kutusu, A, 0, oktav=1, **kutu)
    p.ezgi(muzik_kutusu, A2, 8, oktav=1, **kutu)
    p.ezgi(flut, A2, 8, duzey=.2, pan=-.15, yanki=.25, siddet=.5, kisa=.9, kayit=False)
    p.ezgi(baglama, B, 16, duzey=.62, pan=-.1, yanki=.2, siddet=.6)
    p.ezgi(flut, C, 24, duzey=.3, pan=-.1, yanki=.28, siddet=.55, kisa=.92)
    p.ezgi(muzik_kutusu, A3, 32, oktav=1, **kutu)
    p.ezgi(baglama, A3, 32, duzey=.4, pan=-.2, yanki=.2, siddet=.55, kayit=False)
    # Karşı sesler: ezgi sustuğunda konuşur
    p.cal(gitar, '-:2 C5:.5 A4:.5 | -:9 | -:1 B4:.5 A4:.5 G4:.5 F4:.5', bas=9, duzey=.4, pan=-.35, siddet=.5)
    p.cal(muzik_kutusu, '-:3 | -:1 E6:.5 D6:.5 B5:1 | -:3 | -:1 E6:.5 G6:.5 E6:1 | -:6 | -:1 A6:.5 F#6:.5 D6:1 | -:3', bas=48, duzey=.2, pan=.35, yanki=.35, siddet=.42)
    p.cal(klarnet, 'C5:3 | B4:3 | B4:2 G4:1 | C5:3 | C5:2 A4:1 | G4:3 | A4:3 | B4:2 -:1', bas=72, duzey=.1, pan=.3, yanki=.25, siddet=.45)
    p.cal(flut, 'G4:3 | B4:2 D5:1 | C5:3 | C5:2 A4:1 | C5:3 | C5:2 E5:1 | D5:2 C5:1 | B4:2 -:1', bas=96, duzey=.17, pan=.3, yanki=.28, siddet=.45)
    # Gitar: önce tane tane, sonra vals
    g = dict(alt='E3', ust='D5', n=3, duzey=.34, pan=-.28, yanki=.12, kisa=1.6)
    p.doku(gitar, 0, 8, '0 1 2 1 2 1', siddet=.42, **g)
    p.doku(gitar, 8, 16, '0 2 1 2 1 2', siddet=.46, **g)
    p.doku(gitar, 16, 24, '. . 12 . 12 .', siddet=.42, **{**g, 'kisa': .8})
    p.doku(gitar, 24, 32, '0 1 2 1 2 1', siddet=.42, **g)
    p.doku(gitar, 32, 40, '0 2 1 2 1 2', siddet=.5, **g)
    p.zemin(yaylilar, 8, 16, alt='C4', ust='E5', n=2, duzey=.08, pan=.1, yanki=.3, siddet=.4)
    p.zemin(yaylilar, 24, 40, alt='C4', ust='E5', n=2, duzey=.11, pan=.1, yanki=.3, siddet=.42)
    b = dict(duzey=.36, yanki=.04, siddet=.5, pes='G2')
    p.bas(kontrbas, 0, 8, {3: 'R:3', 2: 'R:2', 1: 'R:1'}, **b)
    p.bas(kontrbas, 8, 16, {3: 'R:2 5:1', 2: 'R:2', 1: 'R:1'}, **b)
    p.bas(kontrbas, 16, 24, {3: 'R:1.5 -:.5 5:1'}, **b)
    p.bas(kontrbas, 24, 40, {3: 'R:2 A:1', 2: 'R:2', 1: 'R:1'}, **b)
    p.ritim({halka: "..'.'."}, bas=24, tekrar=8, duzey=.1, pan=.3)
    p.ritim({tef: "..'.'.", firca: "'....."}, bas=48, tekrar=8, duzey=.22, pan=.25)
    p.ritim({seyker: "..'.o."}, bas=72, tekrar=16, duzey=.3, pan=.25)
    p.ritim({yumusak_kick: "o....."}, bas=96, tekrar=8, duzey=.2)
    p.bitir()


# ------------------------------------------------------------------ 2. Lise

def lise():
    """4/4 hafif swing, Re majör, 120. Merak zıplar: marimba ile klarnet; ortada saat tıkırtısı ve sınav telaşı."""
    p = Bolum('lise', 120, """
        C | Am | Dm | G | C | A7 | Dm | G7        |  C | Am | Dm | G | C | A7 | Dm:2 G7:2 | C
      | Am | E7 | Am | D7 | F | C | D7 | G7       |  C | Am | Dm | G | C | A7 | Dm7 | G7""", ton=2, tohum=22, salinim=.2, oda=1.1)
    A = """E5:.5 G5:.5 F5:.5 D5:.5 G5:1 -:1 | E5:.5 D5:.5 C5:.5 D5:.5 E5:1 -:1 | F5:.5 A5:.5 G5:.5 E5:.5 F5:1 D5:1 | D5:1 B4:.5 C5:.5 D5:1 -:1
         | E5:.5 G5:.5 F5:.5 D5:.5 G5:1 C6:1 | A5:.5 G5:.5 E5:.5 C#5:.5 E5:1 -:1 | F5:.5 E5:.5 D5:.5 F5:.5 A5:1 F5:1 | G5:1 F5:.5 D5:.5 B4:1 -:1"""
    A2 = """E5:.5 G5:.5 F5:.5 D5:.5 G5:1 -:1 | E5:.5 G5:.5 E5:.5 D5:.5 C5:1 -:1 | F5:.5 A5:.5 G5:.5 E5:.5 F5:1 A5:1 | G5:1 D5:.5 E5:.5 D5:1 -:1
         | E5:.5 G5:.5 F5:.5 D5:.5 G5:1 C6:1 | A5:.5 G5:.5 E5:.5 C#5:.5 E5:1 -:1 | F5:1 A5:.5 F5:.5 D5:.5 E5:.5 D5:.5 B4:.5 | C5:1 -:1 G4:.5 C5:.5 -:1"""
    B = """A4:.5 C5:.5 E5:1 -:.5 D5:.5 C5:1 | B4:.5 D5:.5 E5:1 -:.5 G#4:.5 B4:1 | C5:.5 E5:.5 A5:1 -:.5 G5:.5 E5:1 | F#5:1 A5:.5 F#5:.5 D5:1 -:1
         | A5:.5 C6:.5 A5:1 -:.5 G5:.5 F5:1 | E5:.5 G5:.5 E5:1 -:.5 D5:.5 C5:1 | D5:.5 E5:.5 F#5:.5 A5:.5 C6:1 A5:1 | B5:.5 A5:.5 G5:.5 F5:.5 D5:1 -:1"""
    A3 = """E5:.5 G5:.5 F5:.5 D5:.5 G5:1 -:1 | E5:.5 G5:.5 E5:.5 D5:.5 C5:1 -:1 | F5:.5 A5:.5 G5:.5 E5:.5 F5:1 A5:1 | G5:1 D5:.5 E5:.5 D5:1 -:1
         | E5:.5 G5:.5 F5:.5 D5:.5 G5:1 C6:1 | A5:.5 G5:.5 E5:.5 C#5:.5 E5:1 -:1 | F5:.5 E5:.5 D5:.5 F5:.5 A5:1 C6:1 | B5:.5 A5:.5 G5:.5 F5:.5 D5:1 -:1"""
    p.ezgi(marimba, A, 0, duzey=.62, pan=-.1, yanki=.14, siddet=.62)
    p.ezgi(klarnet, A2, 8, duzey=.24, pan=.1, yanki=.14, siddet=.55, kisa=.75)
    p.ezgi(marimba, A2, 8, duzey=.35, pan=-.15, yanki=.14, siddet=.5, kayit=False)
    p.ezgi(pizzicato, B, 16, duzey=.62, pan=-.1, yanki=.16, siddet=.66)
    p.ezgi(ksilofon, B, 16, duzey=.16, pan=.1, yanki=.16, siddet=.5, kayit=False)
    p.ezgi(klarnet, A3, 24, duzey=.24, pan=.1, yanki=.14, siddet=.58, kisa=.75)
    p.ezgi(glokenspiel, A3, 24, duzey=.12, pan=-.2, yanki=.22, siddet=.45, oktav=1, kayit=False)
    p.ezgi(marimba, p.altses(A3, 24), 24, duzey=.4, pan=-.2, yanki=.14, siddet=.52, onde=False)
    # Boşluklara küçük cevaplar (sınıftan lafa karışan arkadaşlar)
    p.cal(klarnet, '-:3 E5:.5 G5:.5 | -:3 C5:.5 A4:.5 | -:4 | -:3 G4:.5 B4:.5 | -:4 | -:3 A4:.5 C#5:.5 | -:4 | -:3 D5:.5 F5:.5', bas=0, duzey=.15, pan=.3, siddet=.45, kisa=.6)
    p.cal(ksilofon, '-:3 C6:.5 G5:.5 | -:3 A5:.5 C6:.5 | -:4 | -:3 B5:.5 G5:.5 | -:4 | -:3 C#6:.5 A5:.5 | -:4 | -:3 E6:.5 C6:.5', bas=32, duzey=.17, pan=.4, siddet=.45)
    p.cal(klarnet, '-:2 E4:1 A4:1 | -:2 G#4:1 E4:1 | -:2 A4:1 C5:1 | -:3 D5:.5 C5:.5 | -:2 A4:1 C5:1 | -:2 G4:1 E4:1 | F#4:2 A4:2 | G4:2 B4:1 -:1', bas=64, duzey=.15, pan=.3, siddet=.48, kisa=.7)
    p.cal(yaylilar, 'G4:4 | A4:4 | A4:2 F4:2 | G4:4 | G4:2 E4:2 | G4:4 | A4:4 | B4:3 -:1', bas=96, duzey=.13, pan=.15, yanki=.2, siddet=.45)
    # Eşlik: zıplayan pizzicato, sonra gitar
    e = dict(alt='F3', ust='D5', duzey=.3, pan=.25, kisa=.6)
    p.doku(pizzicato, 0, 8, '. 012 . 012 . 012 . 12', siddet=.45, **e)
    p.doku(pizzicato, 8, 16, '. 012 . 012 . 012 0 12', siddet=.47, **e)
    p.doku(elpiyano, 16, 24, '012 . . 012 . . 012 .', siddet=.4, alt='F3', ust='D5', duzey=.24, pan=.2, kisa=.8)
    p.doku(gitar, 24, 32, '. 012 . 012 . 012 0 12', siddet=.5, **{**e, 'duzey': .32})
    p.doku(pizzicato, 24, 32, '0 . 1 . 2 . 1 .', siddet=.42, **{**e, 'pan': -.35, 'duzey': .24})
    b = dict(duzey=.4, yanki=.03, siddet=.55, pes='F2', kisa=.7)
    p.bas(kontrbas, 0, 16, {4: 'R:1 -:1 5:1 A:1', 2: 'R:1 5:1'}, **b)
    p.bas(kontrbas, 16, 24, {4: 'R:1 -:.5 R:.5 5:1 A:1'}, **b)
    p.bas(kontrbas, 24, 32, {4: 'R:1 5:.5 8:.5 5:1 A:1'}, **b)
    p.ritim({yumusak_kick: "o...o...", halka: "..'...o."}, bas=0, tekrar=8, duzey=.3)
    p.ritim({yumusak_kick: "o...o.'.", firca: "..o...o.", seyker: "'o'o'o'o"}, bas=32, tekrar=8, duzey=.36)
    p.ritim({tahta: "o.'.o.'."}, bas=64, tekrar=8, duzey=.2, pan=.35)  # saat
    p.ritim({yumusak_kick: "o..'o...", firca: "......'."}, bas=64, tekrar=8, duzey=.3)
    p.ritim({yumusak_kick: "x...o.'.", firca: "..o...o.", seyker: "'o'o'o'o", tef: "......'."}, bas=96, tekrar=8, duzey=.38)
    p.bitir()


# ------------------------------------------------------------------ 3. ODTÜ

def odtu():
    """4/4, La majör, 100. Yurtta gitar, çimde arkadaşlar; flüt ve keman; 70'ler-80'ler sıcaklığı."""
    p = Bolum('odtu', 100, """
        C | Em7 | F | G | Am7 | Em7 | Fmaj7 | G       |  C | Em7 | F | G | Am | F | G7 | C
      | Dm7 | G | C | Am | Dm7 | G7 | E7 | Am:2 G:2   |  C | Em7/B | F/A | G | Am7 | Em7/G | F | G7sus4:2 G7:2""", ton=-3, parlak=4, tohum=33, oda=1.6)
    A = """E5:1 G5:1.5 F5:.5 D5:1 | G5:3 -:1 | A5:1 G5:.5 F5:.5 C5:1 F5:1 | D5:2 -:.5 B4:.5 C5:.5 D5:.5
         | E5:1 G5:1.5 F5:.5 E5:1 | G5:1 B5:1.5 A5:.5 G5:1 | A5:1.5 G5:.5 F5:1 E5:1 | D5:3 -:1"""
    A2 = """E5:1 G5:1.5 F5:.5 D5:1 | G5:3 -:1 | A5:1 G5:.5 F5:.5 C5:1 F5:1 | D5:2 -:.5 B4:.5 C5:.5 D5:.5
         | C6:1 B5:.5 A5:.5 E5:1 G5:1 | A5:1.5 G5:.5 F5:1 C5:1 | D5:1 E5:.5 F5:.5 D5:1 B4:1 | C5:3 -:1"""
    B = """D5:.5 F5:.5 A5:1 C6:1 A5:1 | B5:1.5 A5:.5 G5:2 | G5:.5 E5:.5 C5:1 E5:1 G5:1 | A5:1.5 G5:.5 E5:2
         | F5:.5 E5:.5 D5:1 F5:1 A5:1 | G5:1.5 F5:.5 D5:2 | E5:.5 G#5:.5 B5:1 D6:1 B5:1 | C6:1 A5:1 G5:1 D5:1"""
    A3 = """E5:1 G5:1.5 F5:.5 D5:1 | G5:3 -:1 | A5:1 G5:.5 F5:.5 C5:1 F5:1 | D5:2 -:.5 B4:.5 C5:.5 D5:.5
         | E5:1 G5:1.5 A5:.5 C6:1 | B5:1 G5:1.5 A5:.5 B5:1 | C6:1.5 B5:.5 A5:1 F5:1 | G5:1 F5:1 D5:1 -:1"""
    p.ezgi(gitar, A, 0, duzey=.72, pan=-.05, yanki=.2, siddet=.7, kisa=1.1)
    p.ezgi(flut, A2, 8, duzey=.29, pan=.1, yanki=.24, siddet=.55, kisa=.92)
    p.ezgi(keman, B, 16, duzey=.235, pan=-.1, yanki=.28, siddet=.52, oktav=0)
    p.ezgi(flut, A3, 24, duzey=.3, pan=.1, yanki=.24, siddet=.58, kisa=.92)
    p.ezgi(keman, p.altses(A3, 24), 24, duzey=.11, pan=-.25, yanki=.28, siddet=.48, onde=False)
    p.ezgi(gitar, A3, 24, duzey=.3, pan=-.1, yanki=.2, siddet=.6, kayit=False)
    # Karşı sesler
    p.cal(flut, '-:4 | -:1 B4:1 D5:1 E5:1 | -:4 | -:4 | -:4 | -:4 | -:4 | -:1 G4:1 B4:.5 A4:.5 G4:1', bas=0, duzey=.15, pan=.3, yanki=.28, siddet=.42)
    p.cal(elpiyano, '-:4 | -:1 D5:.5 E5:.5 G5:1 D5:1 | -:4 | -:4 | -:4 | -:4 | -:4 | -:1 E5:.5 D5:.5 C5:.5 G4:.5 A4:1', bas=32, duzey=.24, pan=-.3, yanki=.2, siddet=.42)
    p.cal(yaylilar, 'F4:2 A4:2 | G4:2 B4:2 | G4:4 | C5:4 | A4:2 F4:2 | B4:2 G4:2 | G#4:4 | A4:2 B4:2', bas=64, duzey=.1, pan=.2, yanki=.25, siddet=.42)
    p.cal(akordeon, 'G4:4 | -:1 E4:1 G4:2 | F4:4 | G4:3 -:1 | C5:4 | B4:4 | A4:4 | C5:2 B4:2', bas=96, duzey=.07, pan=.35, yanki=.2, siddet=.42)
    # Parmak vuruşlu gitar bütün parçayı taşır
    g = dict(alt='D3', ust='C5', n=4, duzey=.33, pan=-.32, yanki=.12, kisa=1.7)
    p.doku(gitar, 0, 8, '0 2 1 3 0 2 1 2', siddet=.42, **{**g, 'duzey': .26})
    p.doku(gitar, 8, 16, '0 2 1 3 0 2 3 1', siddet=.46, **g)
    p.doku(gitar, 16, 24, '0 1 2 3 2 1 2 3', siddet=.5, **{**g, 'duzey': .38})
    p.doku(gitar, 24, 32, '0 2 1 3 0 23 1 2', siddet=.52, **g)
    p.zemin(elpiyano, 8, 32, alt='F3', ust='D5', n=3, duzey=.2, pan=.3, yanki=.18, siddet=.38, tarak=.02)
    b = dict(duzey=.36, yanki=.03, siddet=.5, pes='F2')
    p.bas(kontrbas, 4, 8, {4: 'R:3 -:1'}, **b)
    p.bas(kontrbas, 0, 4, {4: 'R:3 -:1'}, **{**b, 'duzey': .26})
    p.bas(kontrbas, 8, 16, {4: 'R:1.5 5:.5 R:1 A:1'}, **b)
    p.bas(kontrbas, 16, 24, {4: 'R:1.5 R:.5 5:1 A:1', 2: 'R:1 A:1'}, **b)
    p.bas(kontrbas, 24, 32, {4: 'R:1.5 5:.5 8:1 A:1', 2: 'R:1 R:1'}, **b)
    p.ritim({seyker: "'o'o'o'o"}, bas=16, tekrar=4, duzey=.26, pan=.3)
    p.ritim({yumusak_kick: "o..'o...", firca: "..'...o.", seyker: "'o'o'o'o"}, bas=32, tekrar=8, duzey=.34)
    p.ritim({yumusak_kick: "o..'o...", firca: "..o...o.", tef: "......'."}, bas=64, tekrar=8, duzey=.34)
    p.ritim({yumusak_kick: "o..oo...", firca: "..o...o.", seyker: "'o'o'o'o", tef: "..'...'."}, bas=96, tekrar=8, duzey=.38)
    p.bitir()


# ------------------------------------------------------------------ 4. Newcastle

def newcastle():
    """6/8, Sol minör, noktalı dörtlük 56. Camda yağmur, masada çay: piyano ve klarnet; ortada fırının majör ışığı."""
    p = Bolum('newcastle', 84, """
        Am | Em | Fmaj7 | C | Dm | Am | F | E7       |  Am | Em | F | C | Dm | Am/C | E7 | Am
      | C | G/B | Fmaj7/A | C/G | F | C/E | Dm7 | E7 |  Am | Em/G | F | C/E | Dm7 | Am/C | Dm | E7""",
        vurus=3, ton=-2, guclu=(0, 1.5), tohum=44, oda=2.3)
    A = """C5:1.5 E5:1 D5:.5 | B4:1.5 E5:1.5 | A4:1.5 C5:1 B4:.5 | G4:2.5 -:.5 | D5:1.5 F5:1 E5:.5 | E5:1 D5:.5 C5:1.5 | A4:1 B4:.5 C5:1 D5:.5 | B4:2.5 -:.5"""
    A2 = """C5:1.5 E5:1 D5:.5 | B4:1.5 E5:1 G5:.5 | A5:1.5 F5:1 G5:.5 | E5:2.5 -:.5 | F5:1.5 D5:1 E5:.5 | C5:1.5 E5:1.5 | D5:1 C5:.5 B4:1 G#4:.5 | A4:2.5 -:.5"""
    B = """E5:1 G5:.5 E5:1.5 | D5:1 E5:.5 D5:1.5 | C5:1 E5:.5 A5:1 G5:.5 | G5:2.5 -:.5 | A5:1 G5:.5 F5:1.5 | E5:1 F5:.5 G5:1.5 | F5:1 E5:.5 D5:1 C5:.5 | B4:2.5 -:.5"""
    A3 = """C5:1.5 E5:1 D5:.5 | B4:1.5 E5:1 G5:.5 | A5:1.5 F5:1 G5:.5 | E5:2.5 -:.5 | F5:1 E5:.5 D5:1 F5:.5 | E5:1 D5:.5 C5:1.5 | D5:1 E5:.5 F5:1 D5:.5 | B4:1.5 G#4:1 B4:.5"""
    p.ezgi(piyano, A, 0, duzey=.66, pan=.05, yanki=.28, siddet=.6, kisa=1.15)
    p.ezgi(klarnet, A2, 8, duzey=.23, pan=-.08, yanki=.3, siddet=.52)
    p.ezgi(akordeon, B, 16, duzey=.18, pan=-.05, yanki=.24, siddet=.52)
    p.ezgi(klarnet, A3, 24, duzey=.23, pan=-.08, yanki=.3, siddet=.56)
    p.ezgi(piyano, p.altses(A3, 24), 24, duzey=.34, pan=.2, yanki=.28, siddet=.48, onde=False)
    # Karşı sesler
    p.cal(klarnet, '-:3 | -:3 | -:3 | -:1.5 C4:.5 D4:.5 E4:.5 | F4:3 | E4:3 | F4:3 | E4:1.5 G#4:1 -:.5', bas=0, duzey=.13, pan=-.3, yanki=.3, siddet=.42)
    p.cal(piyano, '-:3 | -:3 | -:3 | -:1.5 G5:.5 E5:.5 C5:.5 | -:3 | -:3 | -:3 | -:1.5 E5:.5 C5:.5 B4:.5', bas=24, duzey=.34, pan=.3, yanki=.3, siddet=.42)
    p.cal(cam, 'E6:1.5 -:1.5 | -:1.5 D6:1.5 | -:3 | E6:.5 G6:.5 C6:1.5 -:.5 | -:3 | -:1.5 E6:1.5 | -:3 | E6:.5 B5:.5 G#5:2', bas=48, duzey=.14, pan=.4, yanki=.45, siddet=.4)
    p.cal(yaylilar, 'G4:3 | G4:3 | A4:3 | G4:3 | C5:3 | C5:1.5 G4:1.5 | A4:3 | G#4:3', bas=48, duzey=.1, pan=.15, yanki=.3, siddet=.42)
    p.cal(akordeon, 'E4:3 | E4:3 | F4:1.5 C4:1.5 | G4:3 | F4:3 | E4:3 | F4:1.5 A4:1.5 | G#4:3', bas=72, duzey=.06, pan=-.35, yanki=.24, siddet=.4)
    # Yağmur gibi inen piyano kırıkları
    e = dict(alt='E3', ust='E5', n=3, pan=.18, yanki=.26, kisa=1.8)
    p.doku(piyano, 0, 8, '0 1 2 . 1 2', siddet=.36, duzey=.3, **e)
    p.doku(piyano, 8, 16, '0 1 2 1 2 1', siddet=.38, duzey=.36, **e)
    p.doku(gitar, 16, 24, '0 1 2 0 2 1', siddet=.42, duzey=.34, **{**e, 'pan': .3})
    p.doku(piyano, 24, 32, '0 2 1 2 1 2', siddet=.4, duzey=.36, **e)
    p.zemin(ped, 0, 32, alt='G3', ust='G4', n=2, duzey=.07, yanki=.2, siddet=.35)
    p.zemin(yaylilar, 24, 32, alt='C4', ust='E5', n=2, duzey=.08, pan=.1, yanki=.3, siddet=.42)
    b = dict(duzey=.34, yanki=.05, siddet=.48, pes='G2')
    p.bas(kontrbas, 0, 8, {3: 'R:3'}, **b)
    p.bas(kontrbas, 8, 16, {3: 'R:1.5 5:1.5'}, **b)
    p.bas(kontrbas, 16, 24, {3: 'R:1.5 R:1 5:.5'}, **b)
    p.bas(kontrbas, 24, 32, {3: 'R:1.5 5:1 A:.5'}, **b)
    # Damlalar: iki ölçülük ve beş yarımlık iki kalıp üst üste, düzenli tekrar duyulmaz
    p.ritim({damla: "..'....'...."}, bas=0, tekrar=8, duzey=.16, pan=-.5, yanki=.4)
    p.ritim({damla: "...'......'.......'..."}, bas=1, tekrar=8, duzey=.13, pan=.55, yanki=.4)
    p.ritim({firca: "'..'.."}, bas=24, tekrar=24, duzey=.2, pan=.2)
    p.ritim({yumusak_kick: "o....."}, bas=48, tekrar=16, duzey=.2)
    p.bitir()


# ------------------------------------------------------------------ 5. Doçentlik

def docentlik():
    """4/4, Mi minör (doryen), 100. Gece mesaisi: marimba işler, elektrikli piyano düşünür; motif basamak basamak çıkar."""
    p = Bolum('docentlik', 100, """
        Am7 | D7/F# | F | C | Dm7 | Am7 | F | G          |  Am7 | D7/F# | F | C/E | Dm7 | Am7 | F:2 G:2 | Am
      | F | G | Em7 | Am | F | G | C | Em7:2 G:2      |  Am7 | D7/F# | F | C/E | Dm7 | Am7/C | Fmaj7 | G""", ton=-5, parlak=4.5, tohum=55, oda=1.4)
    A = """C5:.5 E5:.5 D5:.5 B4:.5 E5:1.5 -:.5 | D5:.5 F#5:.5 E5:.5 C5:.5 F#5:1.5 -:.5 | F5:.5 A5:.5 G5:.5 E5:.5 A5:1.5 G5:.5 | G5:1 E5:1 C5:1 -:1
         | D5:.5 F5:.5 E5:.5 C5:.5 F5:1 A5:1 | G5:.5 E5:.5 C5:.5 D5:.5 E5:1.5 -:.5 | C5:.5 D5:.5 C5:.5 A4:.5 C5:1 F5:1 | D5:2 -:1 B4:1"""
    A2 = """C5:.5 E5:.5 D5:.5 B4:.5 E5:1.5 -:.5 | D5:.5 F#5:.5 E5:.5 C5:.5 F#5:1.5 -:.5 | F5:.5 A5:.5 G5:.5 E5:.5 A5:1.5 G5:.5 | G5:1 E5:1 C5:1 -:1
         | F5:.5 A5:.5 G5:.5 E5:.5 A5:1 C6:1 | C6:.5 B5:.5 A5:.5 G5:.5 E5:1.5 -:.5 | F5:1 C5:.5 F5:.5 D5:.5 E5:.5 D5:.5 B4:.5 | A4:2.5 -:1.5"""
    B = """C5:1.5 A4:.5 C5:1 F5:1 | D5:2.5 -:.5 D5:1 | E5:1.5 B4:.5 G5:1 F5:1 | E5:1 C5:2 -:1
         | C5:1.5 F5:.5 A5:1 C6:1 | B5:1 A5:.5 G5:.5 D5:2 | G5:1.5 E5:.5 C5:1 E5:1 | G5:1 E5:1 D5:2"""
    A3 = """C5:.5 E5:.5 D5:.5 B4:.5 E5:1.5 -:.5 | D5:.5 F#5:.5 E5:.5 C5:.5 F#5:1.5 -:.5 | F5:.5 A5:.5 G5:.5 E5:.5 A5:1.5 G5:.5 | G5:1 C6:1 G5:1 -:1
         | F5:.5 A5:.5 G5:.5 E5:.5 A5:1 C6:1 | C6:.5 B5:.5 A5:.5 G5:.5 E5:1.5 -:.5 | C5:.5 D5:.5 C5:.5 A4:.5 C5:1 F5:1 | D5:1.5 -:.5 G4:.5 A4:.5 B4:1"""
    p.ezgi(elpiyano, A, 0, duzey=.5, pan=.05, yanki=.2, siddet=.62, kisa=1)
    p.ezgi(vibrafon, A2, 8, duzey=.4, pan=.1, yanki=.18, siddet=.55)
    p.ezgi(elpiyano, A2, 8, duzey=.26, pan=-.05, yanki=.18, siddet=.55, kayit=False)
    p.ezgi(keman, B, 16, duzey=.29, pan=-.08, yanki=.28, siddet=.52)
    p.ezgi(elpiyano, A3, 24, duzey=.4, pan=.05, yanki=.18, siddet=.64)
    p.ezgi(klarnet, A3, 24, duzey=.14, pan=.1, yanki=.2, siddet=.52, kayit=False)
    p.ezgi(vibrafon, p.altses(A3, 24), 24, duzey=.2, pan=.25, yanki=.2, siddet=.48, onde=False)
    # Karşı sesler
    p.cal(vibrafon, '-:3 G5:.5 A5:.5 | -:3 A5:.5 C6:.5 | -:4 | -:3 E5:.5 G5:.5 | -:4 | -:3 C6:.5 A5:.5 | -:4 | -:2 D6:.5 B5:.5 G5:1', bas=0, duzey=.16, pan=.35, yanki=.3, siddet=.4)
    p.cal(klarnet, 'E4:3 G4:1 | F#4:3 A4:1 | A4:3 C5:1 | G4:4 | A4:4 | G4:2 C5:2 | A4:2 B4:2 | C5:2 E4:1 -:1', bas=32, duzey=.11, pan=-.3, yanki=.22, siddet=.42)
    p.cal(elpiyano, '-:2 A4:.5 C5:.5 A4:1 | -:1 G4:.5 A4:.5 B4:1 G4:1 | -:2 B4:.5 D5:.5 B4:1 | -:2 E4:.5 G4:.5 A4:1 | -:2 F4:.5 A4:.5 C5:1 | -:2 B4:.5 G4:.5 B4:1 | -:2 G4:.5 A4:.5 G4:1 | -:2 B4:1 G4:1', bas=64, duzey=.32, pan=.3, yanki=.2, siddet=.42)
    p.cal(yaylilar, 'E4:4 | A4:4 | A4:2 C5:2 | C5:4 | A4:2 F4:2 | G4:4 | A4:4 | B4:3 -:1', bas=96, duzey=.13, pan=-.2, yanki=.25, siddet=.44)
    # Marimba: hiç durmayan el işi
    m = dict(alt='E3', ust='D5', n=3, duzey=.36, pan=-.3, yanki=.1)
    p.doku(marimba, 0, 8, '0 2 1 2 0 2 1 2', siddet=.42, **m)
    p.doku(marimba, 8, 16, '0 2 1 0 2 1 0 2', siddet=.46, **m)
    p.doku(marimba, 16, 24, '0 1 2 . 1 2 . 1', siddet=.46, **{**m, 'duzey': .44})
    p.doku(marimba, 24, 32, '0 2 1 0 2 1 0 2', siddet=.5, **m)
    p.zemin(ped, 0, 16, alt='F3', ust='F4', n=2, duzey=.07, yanki=.15, siddet=.35)
    p.zemin(yaylilar, 16, 24, alt='A3', ust='D5', n=3, duzey=.115, pan=.15, yanki=.28, siddet=.42)
    p.zemin(ped, 24, 32, alt='F3', ust='F4', n=2, duzey=.08, yanki=.15, siddet=.4)
    b = dict(duzey=.36, yanki=.03, siddet=.5, pes='A2')
    p.bas(kontrbas, 0, 8, {4: 'R:2.5 R:.5 5:1'}, **b)
    p.bas(kontrbas, 8, 16, {4: 'R:1.5 R:1 5:.5 A:1', 2: 'R:1.5 R:.5'}, **b)
    p.bas(kontrbas, 16, 24, {4: 'R:3 A:1', 2: 'R:2'}, **b)
    p.bas(kontrbas, 24, 32, {4: 'R:1.5 R:1 5:.5 A:1'}, **b)
    # Daktilo ve saat
    p.ritim({daktilo: "..'''.'...'''..."}, adim=.25, bas=0, tekrar=8, duzey=.3, pan=.45)
    p.ritim({halka: "o...'..."}, bas=0, tekrar=16, duzey=.12, pan=-.4)
    p.ritim({yumusak_kick: "o..'o...", firca: "..'...o."}, bas=32, tekrar=8, duzey=.34)
    p.ritim({yumusak_kick: "o.......", seyker: "'.o.'.o."}, bas=64, tekrar=8, duzey=.32)
    p.ritim({yumusak_kick: "o..oo...", firca: "..o...o.", seyker: "'o'o'o'o"}, bas=96, tekrar=8, duzey=.36)
    p.ritim({daktilo: "..'''.'...'''..."}, adim=.25, bas=96, tekrar=8, duzey=.24, pan=.45)
    p.bitir()


# ------------------------------------------------------------------ 6. Sabancı

def sabanci():
    """4/4, Mi bemol majör, 112. Tuzla, cam ve düzen: saat gibi pluck, yaylı ezgi; ortada kanunla Boğaz'dan bir esinti."""
    p = Bolum('sabanci', 112, """
        F6 | G | Em7 | Am7 | F6 | G | C | G7sus4    |  F6 | G | Em7 | Am7 | F6 | G | C | C7
      | Am7 | Em7 | F | C | Dm7 | Am | E7 | E7            |  F6 | G/F | Em7 | Am7 | Dm7 | G7 | C | C7""", ton=3, parlak=0, tohum=66, oda=1.5)
    A = """-:.5 E5:1 G5:.5 F5:1 D5:1 | G5:2.5 -:.5 D5:1 | -:.5 D5:1 G5:.5 E5:1 B4:1 | C5:2.5 -:.5 E5:1
         | -:.5 F5:1 G5:.5 A5:1 C6:1 | B5:1.5 A5:.5 G5:1 D5:1 | E5:1.5 D5:.5 C5:1 G4:1 | D5:3 -:1"""
    A2 = """-:.5 E5:1 G5:.5 F5:1 D5:1 | G5:2.5 -:.5 D5:1 | -:.5 D5:1 G5:.5 E5:1 B4:1 | C5:2.5 -:.5 E5:1
         | -:.5 A5:1 C6:.5 A5:1 F5:1 | G5:1.5 A5:.5 B5:1 D5:1 | E5:1 G5:1 E5:1 D5:1 | C5:3 -:1"""
    B = """A5:.5 B5:.5 C6:.5 B5:.5 A5:1 E5:1 | G5:.5 A5:.5 B5:.5 A5:.5 G5:1 E5:1 | F5:.5 G5:.5 A5:.5 G5:.5 F5:1 C5:1 | E5:2 -:1 G5:1
         | F5:.5 E5:.5 D5:.5 E5:.5 F5:1 A5:1 | E5:.5 D5:.5 C5:.5 D5:.5 E5:1 A5:1 | G#5:.5 A5:.5 B5:.5 A5:.5 G#5:1 F5:1 | E5:1.5 D5:.5 B4:1 -:1"""
    A3 = """-:.5 E5:1 G5:.5 F5:1 D5:1 | G5:2.5 -:.5 D5:1 | -:.5 D5:1 G5:.5 B5:1 A5:1 | A5:1 G5:.5 E5:.5 C5:1 -:1
         | -:.5 F5:1 G5:.5 A5:1 C6:1 | B5:1.5 A5:.5 G5:1 D5:1 | E5:1.5 F5:.5 G5:1 E5:1 | G5:1 E5:1 C5:1 -:1"""
    p.ezgi(elpiyano, A, 0, duzey=.42, pan=.05, yanki=.22, siddet=.6)
    p.ezgi(keman, A2, 8, duzey=.24, pan=-.05, yanki=.28, siddet=.52)
    p.ezgi(kanun, B, 16, duzey=.6, pan=.05, yanki=.22, siddet=.6)
    p.ezgi(keman, A3, 24, duzey=.24, pan=-.05, yanki=.28, siddet=.55)
    p.ezgi(elpiyano, A3, 24, duzey=.28, pan=.1, yanki=.22, siddet=.55, kayit=False)
    p.ezgi(yaylilar, p.altses(A3, 24), 24, duzey=.09, pan=.2, yanki=.28, siddet=.48, onde=False)
    # Karşı sesler
    p.cal(cinpluk, '-:4 | -:2.5 B5:.5 A5:.5 G5:.5 | -:4 | -:2.5 G5:.5 E5:.5 G5:.5 | -:4 | -:4 | -:4 | -:1 G5:.5 A5:.5 C6:1 -:1', bas=0, duzey=.15, pan=.35, yanki=.3, siddet=.4)
    p.cal(elpiyano, 'A4:4 | -:1 B4:1 D5:2 | G4:4 | -:1 G4:1 A4:2 | A4:4 | D5:2 G4:2 | G4:4 | -:1 G4:1 Bb4:2', bas=32, duzey=.24, pan=.3, yanki=.22, siddet=.44)
    p.cal(yaylilar, 'C5:4 | B4:4 | A4:4 | G4:2 C5:2 | A4:4 | C5:2 A4:2 | B4:4 | G#4:3 -:1', bas=64, duzey=.12, pan=-.2, yanki=.28, siddet=.44)
    p.cal(kanun, '-:4 | -:2.5 B5:.5 G5:.5 D5:.5 | -:4 | -:2 A5:.5 G5:.5 E5:1 | -:4 | -:4 | -:4 | -:2 Bb5:.5 G5:.5 E5:1', bas=96, duzey=.28, pan=.35, yanki=.3, siddet=.45)
    # Düzenli pluck örgüsü (3+3+2)
    c = dict(alt='C4', ust='A5', n=3, pan=-.3, yanki=.18)
    p.doku(cinpluk, 0, 8, '0 1 2 0 1 2 0 1', siddet=.4, duzey=.2, **c)
    p.doku(cinpluk, 8, 16, '0 1 2 0 1 2 1 2', siddet=.42, duzey=.26, **c)
    p.doku(cinpluk, 16, 24, '. 2 . 1 . 2 . 1', siddet=.38, duzey=.22, **c)
    p.doku(cinpluk, 24, 32, '0 1 2 0 1 2 1 2', siddet=.45, duzey=.26, **c)
    p.zemin(ped, 0, 32, alt='F3', ust='F4', n=2, duzey=.08, yanki=.18, siddet=.4)
    p.zemin(yaylilar, 8, 16, alt='A3', ust='E5', n=3, duzey=.06, pan=.15, yanki=.28, siddet=.42)
    p.zemin(yaylilar, 24, 32, alt='A3', ust='E5', n=3, duzey=.06, pan=.15, yanki=.28, siddet=.45)
    b = dict(duzey=.24, yanki=.0, siddet=.45, pes='F2')
    p.bas(sentbas, 0, 8, {4: 'R:1.5 -:1.5 5:1'}, **b)
    p.bas(sentbas, 8, 16, {4: 'R:1.5 R:1 -:.5 A:1'}, **b)
    p.bas(kontrbas, 16, 24, {4: 'R:1.5 R:.5 5:1 A:1'}, **{**b, 'duzey': .38})
    p.bas(sentbas, 24, 32, {4: 'R:1.5 R:1 8:.5 A:1'}, **b)
    p.ritim({yumusak_kick: "o...o...", parmak: "......'."}, bas=0, tekrar=8, duzey=.34)
    p.ritim({yumusak_kick: "o.o.o.o.", parmak: "..o...o.", zil: ".'.'.'.'"}, bas=32, tekrar=8, duzey=.32)
    p.ritim({yumusak_kick: "o..'o...", tef: "..'...o.", seyker: "'o'o'o'o"}, bas=64, tekrar=8, duzey=.32)
    p.ritim({yumusak_kick: "o.o.o.o.", parmak: "..o...o.", zil: ".'.'.'.'", seyker: "'o'o'o'o"}, bas=96, tekrar=8, duzey=.34)
    p.bitir()


# ------------------------------------------------------------------ 7. YÖK

def yok():
    """9/8 (2+2+2+3), La minör, 126. Resmî yürümek ister, ayağı aksar: pizzicato, klarnet, tahta ve mühür; ortada hicaz koridor."""
    p = Bolum('yok', 126, """
        Am:2 E7:2.5 | Am | Dm:2 G:2.5 | C/E | Dm | Am/C | F:2 E7:2.5 | E7   |  Am:2 E7:2.5 | Am | Dm:2 G:2.5 | C/E | Dm | Am/C | Dm:2 E7:2.5 | Am
      | E | F | E | Am | Dm | Am | F | E7                               |  Am:2 E7:2.5 | Am | Dm:2 G:2.5 | C/E | Dm | Am/C | Dm:2 E7:2.5 | E7""",
        vurus=4.5, ton=0, guclu=(0, 1, 2, 3), tohum=77, oda=1.2)
    A = """C5:1 E5:1 D5:1 B4:1.5 | E5:.5 F5:.5 E5:.5 D#5:.5 E5:1 -:1.5 | F5:1 A5:1 G5:1 D5:1.5 | G5:.5 A5:.5 G5:.5 F#5:.5 G5:1 -:1.5
         | A5:.5 G5:.5 F5:.5 E5:.5 D5:1 F5:1.5 | E5:.5 D5:.5 C5:.5 B4:.5 A4:1 C5:1.5 | A4:.5 C5:.5 F5:1 E5:1 D5:.5 B4:1 | E5:1 G#4:1 B4:1 -:1.5"""
    A2 = """C5:1 E5:1 D5:1 B4:1.5 | E5:.5 F5:.5 E5:.5 D#5:.5 E5:1 -:1.5 | F5:1 A5:1 G5:1 D5:1.5 | G5:.5 A5:.5 G5:.5 F#5:.5 G5:1 -:1.5
         | A5:.5 G5:.5 F5:.5 E5:.5 D5:1 F5:1.5 | E5:.5 D5:.5 C5:.5 B4:.5 A4:1 C5:1.5 | F5:.5 E5:.5 D5:1 B4:1 G#4:1.5 | A4:1 E4:.5 G#4:.5 A4:1 -:1.5"""
    B = """E5:.5 F5:.5 G#5:.5 A5:.5 B5:1 G#5:1.5 | A5:1 C6:.5 A5:.5 F5:1 -:1.5 | G#5:.5 A5:.5 G#5:.5 F5:.5 E5:1 B4:1.5 | C5:.5 D5:.5 E5:1 A4:1 -:1.5
         | F5:.5 E5:.5 D5:1 A5:1 F5:1.5 | E5:.5 D#5:.5 E5:1 C5:1 A4:1.5 | A4:.5 C5:.5 F5:1 A5:1 F5:1.5 | E5:1 D5:.5 B4:.5 G#4:1 -:1.5"""
    A3 = """C5:1 E5:1 D5:1 B4:1.5 | E5:.5 F5:.5 E5:.5 D#5:.5 E5:1 -:1.5 | F5:1 A5:1 G5:1 D5:1.5 | G5:.5 A5:.5 G5:.5 F#5:.5 G5:1 -:1.5
         | A5:.5 G5:.5 F5:.5 E5:.5 D5:1 F5:1.5 | E5:.5 D5:.5 C5:.5 B4:.5 A4:1 C5:1.5 | F5:.5 E5:.5 D5:1 E5:1 D5:.5 B4:1 | G#4:1 B4:.5 G#4:.5 E4:1 -:1.5"""
    p.ezgi(pizzicato, A, 0, duzey=.68, pan=-.08, yanki=.18, siddet=.66)
    p.ezgi(klarnet, A2, 8, duzey=.23, pan=.08, yanki=.16, siddet=.55, kisa=.72)
    p.ezgi(pizzicato, A2, 8, duzey=.36, pan=-.15, yanki=.16, siddet=.55, kayit=False)
    p.ezgi(klarnet, B, 16, duzey=.23, pan=.05, yanki=.24, siddet=.56, kisa=.9)
    p.ezgi(staccato, A3, 24, duzey=.4, pan=-.1, yanki=.18, siddet=.58)
    p.ezgi(klarnet, A3, 24, duzey=.16, pan=.1, yanki=.16, siddet=.55, kisa=.72, kayit=False)
    p.ezgi(pizzicato, p.altses(A3, 24), 24, duzey=.4, pan=-.25, yanki=.16, siddet=.55, onde=False)
    # Karşı sesler: her resmî cümleye koridordan bir yorum
    p.cal(klarnet, '-:4.5 | -:3 C5:.5 B4:.5 A4:.5 | -:4.5 | -:3 E5:.5 D5:.5 C5:.5 | -:4.5 | -:4.5 | -:4.5 | -:3 E4:.5 G#4:.5 B4:.5', bas=0, duzey=.15, pan=.3, siddet=.44, kisa=.6)
    p.cal(marimba, '-:4.5 | -:3 E5:.5 C5:.5 A4:.5 | -:4.5 | -:3 C5:.5 E5:.5 G5:.5 | -:4.5 | -:4.5 | -:4.5 | -:3 C5:.5 B4:.5 A4:.5', bas=36, duzey=.3, pan=.35, siddet=.48)
    p.cal(pizzicato, '-:3 E4:.5 F4:.5 G#4:.5 | -:3 C5:.5 A4:.5 F4:.5 | -:3 B4:.5 G#4:.5 E4:.5 | -:3 E4:.5 A4:.5 C5:.5 | -:3 D4:.5 F4:.5 A4:.5 | -:3 C5:.5 A4:.5 E4:.5 | -:3 F4:.5 A4:.5 C5:.5 | -:3 B4:.5 G#4:.5 D4:.5', bas=72, duzey=.4, pan=-.3, siddet=.5)
    p.cal(pirinc, 'A3:2 G#3:2.5 | A3:3 -:1.5 | A3:2 B3:2.5 | C4:3 -:1.5 | D4:4.5 | C4:4.5 | A3:2 B3:2.5 | B3:3 -:1.5', bas=108, duzey=.1, pan=.15, yanki=.2, siddet=.42)
    # Eşlik: aksak "um-pa"
    e = dict(alt='F3', ust='D5', n=3, duzey=.27, pan=.25, yanki=.1, kisa=.6)
    p.doku(pizzicato, 0, 8, '. 012 . 012 . 012 . 12 12', siddet=.42, **e)
    p.doku(pizzicato, 8, 16, '. 012 . 012 . 012 . 12 12', siddet=.45, **e)
    p.doku(gitar, 16, 24, '0 1 2 1 0 1 2 1 2', siddet=.42, **{**e, 'kisa': 1.4})
    p.doku(gitar, 24, 32, '. 012 . 012 . 012 . 12 12', siddet=.5, **e)
    p.zemin(yaylilar, 8, 16, alt='C4', ust='E5', n=2, duzey=.06, yanki=.2, siddet=.4)
    p.zemin(ped, 16, 24, alt='G3', ust='G4', n=2, duzey=.09, yanki=.2, siddet=.4)
    p.zemin(yaylilar, 24, 32, alt='C4', ust='E5', n=2, duzey=.08, yanki=.2, siddet=.42)
    b = dict(duzey=.4, yanki=.04, siddet=.54, pes='G2', kisa=.7)
    k1 = {4.5: 'R:1 5:1 R:1 5:1.5', 2: 'R:1 5:1', 2.5: 'R:1 5:1.5'}
    p.bas(kontrbas, 0, 8, k1, **b)
    p.bas(kontrbas, 8, 16, k1, **b)
    p.bas(kontrbas, 16, 24, {4.5: 'R:2 5:1 R:1.5'}, **b)
    p.bas(kontrbas, 24, 32, {4.5: 'R:1 5:1 8:1 5:.5 A:1', 2: 'R:1 5:1', 2.5: 'R:1 5:.5 A:1'}, **b)
    p.ritim({tahta: "o.'.'.o.'"}, bas=0, tekrar=16, duzey=.22, pan=.35)
    p.ritim({yumusak_kick: "o...o...."}, bas=0, tekrar=8, duzey=.24)
    p.ritim({yumusak_kick: "o...o.o..", firca: "..'...o.'"}, bas=36, tekrar=8, duzey=.32)
    p.ritim({halka: "'...'.'.."}, bas=72, tekrar=8, duzey=.2, pan=.35)
    p.ritim({tef: "..'...o.'", yumusak_kick: "o........"}, bas=72, tekrar=8, duzey=.26, pan=.15)
    p.ritim({yumusak_kick: "x.'.o.o..", trampet: "..'...'.'", tahta: "o.'.'.o.'"}, bas=108, tekrar=8, duzey=.3)
    # Mühür: cümle sonlarında, üçüncü vuruşun sonrasında
    for o in (1, 3, 7, 9, 11, 15, 25, 27):
        p.ritim({muhur: "......x.."}, bas=o * 4.5, duzey=.34, pan=-.2, yanki=.15)
    p.bitir()


# ------------------------------------------------------------------ 8. TÜBİTAK

def tubitak():
    """4/4, Si bemol majör, 126. Ülke ölçeğinde bilim: sinyal ve arpejle başlar, korno ve yaylıyla motif bütün boyuna kavuşur."""
    p = Bolum('tubitak', 126, """
        C | G7 | Em | F | C | Am | Dm | G               |  C | G7/B | Em | F | C/E | Am | F:2 G:2 | C
      | Am | F | C | G | Am | F | D7 | G                |  F | G | Em | Am | Dm | Em | F | Gsus4:2 G:2
      | C | G7/B | Em | F | C/E | Am | Dm7 | G7""", ton=-2, parlak=4, tohum=88, oda=1.9)
    A = """E5:1.5 G5:2.5 | F5:1.5 D5:2.5 | G5:3 -:1 | A5:1.5 G5:.5 F5:1 C5:1 | E5:1.5 G5:1.5 C6:1 | A5:3 G5:1 | F5:1.5 G5:.5 A5:1 F5:1 | G5:3 -:1"""
    A2 = """E5:1.5 G5:2.5 | F5:1.5 D5:2.5 | G5:3 -:1 | A5:1.5 G5:.5 F5:1 C5:1 | E5:1.5 G5:1.5 C6:1 | A5:2 E5:1 G5:1 | A5:1 F5:1 D5:1 B4:1 | C5:3 -:1"""
    B = """C5:.5 E5:.5 D5:.5 B4:.5 E5:1 A5:1 | A5:1 G5:.5 F5:.5 C5:1.5 -:.5 | E5:.5 G5:.5 F5:.5 D5:.5 G5:1 C6:1 | B5:1 A5:.5 G5:.5 D5:1.5 -:.5
         | C6:1 B5:.5 A5:.5 E5:1 A5:1 | A5:.5 G5:.5 F5:.5 G5:.5 A5:1 C6:1 | A5:1 F#5:1 D5:.5 E5:.5 F#5:.5 A5:.5 | G5:3 -:1"""
    C = """C5:1.5 F5:1.5 E5:1 | D5:1 G5:3 | E5:1.5 G5:1.5 B5:1 | A5:1 E5:3 | F5:1.5 A5:1.5 G5:1 | G5:1 B5:3 | A5:1.5 C6:1.5 B5:1 | C6:2 B5:1 D5:1"""
    A3 = """E5:1.5 G5:2.5 | F5:1.5 D5:2.5 | G5:3 -:1 | A5:1.5 G5:.5 F5:1 C5:1 | E5:1.5 G5:1.5 C6:1 | A5:2 E5:1 G5:1 | F5:1.5 E5:.5 D5:1 A5:1 | G5:1 F5:1 D5:1 -:1"""
    p.ezgi(sinyal, A, 0, duzey=.27, pan=.05, yanki=.32, siddet=.55)
    p.ezgi(pirinc, A2, 8, duzey=.22, pan=-.05, yanki=.26, siddet=.52)
    p.ezgi(staccato, B, 16, duzey=.42, pan=-.1, yanki=.2, siddet=.6)
    p.ezgi(flut, B, 16, duzey=.17, pan=.1, yanki=.24, siddet=.55, kayit=False)
    p.ezgi(sinyal, C, 24, duzey=.2, pan=.1, yanki=.32, siddet=.55)
    p.ezgi(keman, C, 24, duzey=.11, pan=-.1, yanki=.3, siddet=.55, kayit=False)
    p.ezgi(pirinc, A3, 32, duzey=.3, pan=-.05, yanki=.26, siddet=.6)
    p.ezgi(glokenspiel, A3, 32, duzey=.14, pan=.2, yanki=.32, siddet=.45, oktav=1, kayit=False)
    p.ezgi(pirinc, p.altses(A3, 32), 32, duzey=.11, pan=.2, yanki=.26, siddet=.5, onde=False)
    # Karşı sesler; son bölümde motifin çocukluk hâli (hızlı, müzik kutusu ve klarnet) uzun hâlinin üstünde yankılanır
    p.cal(elpiyano, '-:4 | -:4 | -:2 B4:.5 D5:.5 E5:1 | -:4 | -:4 | -:4 | -:4 | -:1 D5:.5 G5:.5 F5:.5 D5:.5 B4:1', bas=0, duzey=.22, pan=.35, yanki=.25, siddet=.42)
    p.cal(sinyal, '-:4 | -:2 G5:1 B5:1 | B5:2 E6:1 D6:1 | C6:4 | -:4 | -:2 C6:1 B5:1 | -:4 | -:1 E5:.5 G5:.5 F5:.5 D5:.5 G5:1', bas=32, duzey=.1, pan=.35, yanki=.35, siddet=.42)
    p.cal(yaylilar, 'E4:4 | F4:2 A4:2 | G4:4 | B4:2 G4:2 | A4:4 | C5:2 A4:2 | F#4:2 A4:2 | B4:3 -:1', bas=64, duzey=.12, pan=.2, yanki=.28, siddet=.45)
    p.cal(pirinc, 'A3:4 | B3:4 | B3:4 | C4:4 | D4:4 | E4:4 | F4:4 | G4:2 F4:1 -:1', bas=96, duzey=.13, pan=.15, yanki=.26, siddet=.46)
    kucuk = '-:4 | -:2 B4:.5 D5:.5 G5:1 | -:1 E5:.5 G5:.5 B5:.5 G5:.5 E5:1 | -:2 C5:.5 F5:.5 A5:1 | -:4 | -:1 C5:.5 E5:.5 D5:.5 C5:.5 E5:1 | -:4 | -:4'
    p.cal(muzik_kutusu, kucuk, bas=128, duzey=.2, pan=.4, yanki=.35, siddet=.45, oktav=1)
    p.cal(klarnet, kucuk, bas=128, duzey=.09, pan=-.35, yanki=.25, siddet=.45, kisa=.8)
    # Örgü: arpej -> kısa yaylılar -> hepsi
    a = dict(alt='C4', ust='A5', n=3, yanki=.18)
    p.doku(cinpluk, 0, 8, '0 1 2 1 0 1 2 1', siddet=.38, duzey=.22, pan=-.3, **a)
    p.doku(cinpluk, 8, 16, '0 1 2 0 1 2 0 1', siddet=.4, duzey=.24, pan=-.3, **a)
    p.doku(marimba, 16, 24, '0 1 2 0 1 2 0 1', siddet=.45, duzey=.36, pan=.3, **{**a, 'alt': 'F3', 'ust': 'E5'})
    p.doku(staccato, 24, 32, '0 0 1 0 0 1 0 1', siddet=.42, duzey=.24, pan=-.3, **{**a, 'alt': 'F3', 'ust': 'E5'})
    p.doku(staccato, 32, 40, '0 1 2 0 1 2 0 1', siddet=.42, duzey=.15, pan=-.3, **{**a, 'alt': 'F3', 'ust': 'E5'})
    p.doku(arp, 24, 40, '0 1 2 1 2 1 0 1', siddet=.42, duzey=.28, pan=.3, **a)
    p.zemin(ped, 0, 16, alt='F3', ust='F4', n=2, duzey=.08, yanki=.2, siddet=.4)
    p.zemin(yaylilar, 8, 16, alt='A3', ust='E5', n=3, duzey=.06, pan=.15, yanki=.28, siddet=.42)
    p.zemin(yaylilar, 24, 32, alt='A3', ust='E5', n=3, duzey=.06, pan=.15, yanki=.28, siddet=.46)
    p.zemin(yaylilar, 32, 40, alt='A3', ust='E5', n=3, duzey=.08, pan=.15, yanki=.28, siddet=.5)
    p.zemin(koro, 32, 40, alt='C4', ust='E5', n=2, duzey=.06, pan=-.15, yanki=.3, siddet=.42)
    b = dict(duzey=.34, yanki=.04, siddet=.5, pes='G2')
    p.bas(kontrbas, 0, 8, {4: 'R:3 5:1'}, **b)
    p.bas(kontrbas, 8, 16, {4: 'R:1.5 R:1.5 A:1', 2: 'R:1 A:1'}, **b)
    p.bas(kontrbas, 16, 24, {4: 'R:1 R:.5 5:.5 R:1 A:1'}, **b)
    p.bas(kontrbas, 24, 32, {4: 'R:1.5 R:1.5 A:1', 2: 'R:1 R:1'}, **b)
    p.bas(kontrbas, 32, 40, {4: 'R:1.5 5:.5 8:1 A:1'}, **b)
    p.ritim({zil: "..'...'."}, bas=0, tekrar=8, duzey=.3, pan=.3)
    p.ritim({yumusak_kick: "o...o...", zil: "..'...'.", firca: "......'."}, bas=32, tekrar=8, duzey=.32)
    p.ritim({yumusak_kick: "o..oo...", firca: "..o...o.", seyker: "'o'o'o'o"}, bas=64, tekrar=8, duzey=.36)
    p.ritim({yumusak_kick: "o...o...", seyker: "'o'o'o'o", tom: "......'."}, bas=96, tekrar=8, duzey=.32)
    p.ritim({trampet: "............'.''"}, adim=.25, bas=124, duzey=.26)
    p.ritim({yumusak_kick: "x..oo...", trampet: "..'...'.", seyker: "'o'o'o'o"}, bas=128, tekrar=8, duzey=.36)
    p.ritim({timpani: "o......."}, bas=128, duzey=.2)
    p.ritim({timpani: "o......."}, bas=144, duzey=.16)
    p.bitir()


if __name__ == '__main__':
    calistir({'eskisehir': eskisehir, 'lise': lise, 'odtu': odtu, 'newcastle': newcastle, 'docentlik': docentlik,
              'sabanci': sabanci, 'yok': yok, 'tubitak': tubitak})
