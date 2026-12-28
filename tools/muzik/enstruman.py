"""
Müzik ve efekt üretiminin ortak kütüphanesi. Yalnızca numpy kullanır; örnek (sample) dosyası yoktur,
her enstrüman matematikle kurulur. Rastgelelik tohumludur: aynı kod her seferinde aynı sesi verir.

Enstrüman: f(frek, sure_sn, siddet 0-1, rng) -> mono dizi (kuyruğu dahil, süreden uzun olabilir).
"""
import numpy as np

SR = 44100
TAU = 2 * np.pi
_AD = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def midi(ad):
    """'C#4', 'Bb3' -> MIDI numarası (C4 = 60). '+' eki perdeyi çeyrek ses yükseltir, '-' düşürür ('E4-': segâh gibi)."""
    if isinstance(ad, (int, float)):
        return ad
    s, ek = ad, 0.0
    if s[-1] in '+-':
        ek, s = (0.5 if s[-1] == '+' else -0.5), s[:-1]
    n, i = _AD[s[0]], 1
    while s[i] in '#b':
        n += 1 if s[i] == '#' else -1
        i += 1
    return n + 12 * (int(s[i:]) + 1) + ek


def hz(ad):
    return 440.0 * 2 ** ((midi(ad) - 69) / 12)


def zaman(sn):
    return np.arange(int(sn * SR)) / SR


def zarf(n, atak, birak, tutma=None):
    """Yumuşak atak, sonda bırakma. n: örnek sayısı; süreler saniye."""
    e = np.ones(n)
    a = min(n, max(1, int(atak * SR)))
    e[:a] = 0.5 - 0.5 * np.cos(np.pi * np.arange(a) / a)
    r = min(n, max(1, int(birak * SR)))
    e[n - r:] *= 0.5 + 0.5 * np.cos(np.pi * np.arange(r) / r)
    return e


def suz(x, alt=None, ust=None, egim=2):
    """FFT süzgeci: alt altını, ust üstünü yumuşakça keser (Hz). egim: Butterworth derecesi."""
    n = len(x)
    N = 1 << int(np.ceil(np.log2(n + 2048)))
    X = np.fft.rfft(x, N)
    f = np.fft.rfftfreq(N, 1 / SR)
    if ust:
        X /= np.sqrt(1 + (f / ust) ** (2 * egim))
    if alt:
        X *= (f / alt) ** egim / np.sqrt(1 + (f / alt) ** (2 * egim))
    return np.fft.irfft(X, N)[:n]


def _telli(frek, sn, siddet, rng, *, sonum, parlak, nokta, uyumsuz=1e-4, kat=30, vurus=0.0, vurus_hz=3000, atak=0.002, ust=9000):
    """Çekilen/vurulan tel: her harmonik kendi hızında söner; tiz olanlar daha çabuk."""
    t = zaman(sn)
    y = np.zeros_like(t)
    kes = parlak * (0.45 + 0.75 * siddet)
    for k in range(1, kat + 1):
        fk = frek * k * np.sqrt(1 + uyumsuz * k * k)
        if fk > ust:
            break
        g = abs(np.sin(np.pi * k * nokta)) / k ** 1.15 * np.exp(-fk / kes)
        if g < 1e-4:
            continue
        T = sonum * (220 / frek) ** 0.35 / (1 + 0.22 * (k - 1) + (fk / 5000) ** 2)
        y += g * np.exp(-t / T) * np.sin(TAU * fk * t + rng.uniform(-0.25, 0.25))
    if vurus:
        m = int(0.025 * SR)
        b = suz(rng.standard_normal(m) * np.exp(-np.arange(m) / (0.005 * SR)), 300, vurus_hz)
        y[:m] += vurus * siddet * b[: len(y[:m])]
    return y * zarf(len(y), atak, 0.06)


def _norm(y, tepe):
    m = np.max(np.abs(y)) if len(y) else 0
    return y * (tepe / m) if m > 0 else y


def _sesli(f):
    """Çıktıyı şiddete göre eş düzeye getirir: enstrümanlar birbirine yakın yükseklikte olsun."""
    def g(frek, sn, siddet=0.7, rng=None):
        rng = rng or np.random.default_rng(1)
        return _norm(f(frek, sn, siddet, rng), 0.12 + 0.55 * siddet ** 1.4)
    g.__name__ = f.__name__
    g.__doc__ = f.__doc__
    return g


# ------------------------------------------------------------------ Telli ve vurmalı ezgi

@_sesli
def gitar(f, d, v, r):
    """Naylon telli klasik gitar."""
    return _telli(f, min(d + 0.5, 3.5), v, r, sonum=1.1, parlak=2100, nokta=0.21, vurus=0.10, vurus_hz=2200)


@_sesli
def baglama(f, d, v, r):
    """Çift telli, parlak, çabuk sönen; mızrap sesi belirgin."""
    n = min(d + 0.35, 2.2)
    a = _telli(f, n, v, r, sonum=0.55, parlak=4200, nokta=0.11, vurus=0.22, vurus_hz=5000)
    b = _telli(f * 1.0022, n, v, r, sonum=0.5, parlak=3900, nokta=0.12)
    c = _telli(f * 2.002, n, v, r, sonum=0.3, parlak=4000, nokta=0.13)
    return a + 0.8 * b + 0.22 * c


@_sesli
def kanun(f, d, v, r):
    """Üç telli, ışıltılı, uzun çınlayan."""
    n = min(d + 0.9, 3.0)
    return sum(_telli(f * x, n, v, r, sonum=0.95, parlak=4600, nokta=0.08, vurus=0.1 if x == 1 else 0, vurus_hz=6000) for x in (1, 1.0015, 0.9987))


@_sesli
def pizzicato(f, d, v, r):
    """Yaylı grubun parmakla çekilmesi: kısa, tok."""
    return sum(_telli(f * x, 0.7, v, r, sonum=0.2, parlak=1700, nokta=0.27, vurus=0.05, vurus_hz=1500) for x in (1, 1.003, 0.997))


@_sesli
def piyano(f, d, v, r):
    """Yumuşak dik piyano; nota bırakılınca susar."""
    n = min(d + 0.35, 6)
    y = sum(_telli(f * x, n, v, r, sonum=2.2, parlak=2300, nokta=0.12, uyumsuz=2.5e-4, vurus=0.05, vurus_hz=900, atak=0.004) for x in (1, 1.0006, 0.9995))
    return y * zarf(len(y), 0.001, 0.3)


@_sesli
def arp(f, d, v, r):
    return _telli(f, min(d + 1.2, 3.5), v, r, sonum=1.3, parlak=1700, nokta=0.4, atak=0.004)


@_sesli
def kontrbas(f, d, v, r):
    """Parmakla çalınan akustik bas (E1–G3 arası)."""
    y = _telli(f, min(d + 0.15, 2.2), v, r, sonum=0.75, parlak=900, nokta=0.3, vurus=0.07, vurus_hz=800, atak=0.006)
    return y * zarf(len(y), 0.001, 0.12)


def _cubuk(f, v, r, oran, kuyruk, tik, tik_hz):
    t = zaman(kuyruk[0] * 4.5)
    y = np.zeros_like(t)
    for (o, g), T in zip(oran, kuyruk):
        if f * o < 14000:
            y += g * (0.5 + 0.5 * v if o > 1 else 1) * np.exp(-t / T) * np.sin(TAU * f * o * t)
    m = min(len(t), int(0.012 * SR))
    y[:m] += tik * v * suz(r.standard_normal(m) * np.exp(-np.arange(m) / (0.003 * SR)), 400, tik_hz)
    return y * zarf(len(y), 0.0015, 0.05)


@_sesli
def marimba(f, d, v, r):
    return _cubuk(f, v, r, [(1, 1), (3.93, 0.22), (9.2, 0.06)], [0.32 * (300 / f) ** 0.4, 0.07, 0.025], 0.15, 2500)


@_sesli
def ksilofon(f, d, v, r):
    return _cubuk(f, v, r, [(1, 1), (3, 0.4), (6.1, 0.14)], [0.15 * (600 / f) ** 0.3, 0.05, 0.02], 0.25, 6000)


@_sesli
def vibrafon(f, d, v, r):
    y = _cubuk(f, v, r, [(1, 1), (4, 0.16), (10, 0.03)], [0.9, 0.3, 0.05], 0.05, 3000)
    return y * (1 + 0.18 * np.sin(TAU * 5 * np.arange(len(y)) / SR))


@_sesli
def glokenspiel(f, d, v, r):
    return _cubuk(f, v, r, [(1, 1), (2.76, 0.35), (5.4, 0.15)], [0.55, 0.2, 0.08], 0.08, 8000)


@_sesli
def muzik_kutusu(f, d, v, r):
    return _cubuk(f, v, r, [(1, 1), (2.0, 0.12), (5.8, 0.2), (3.01, 0.08)], [0.5, 0.3, 0.06, 0.2], 0.1, 7000)


@_sesli
def cam(f, d, v, r):
    """Cam/seramik tınlaması: uyumsuz kısmi sesler."""
    return _cubuk(f, v, r, [(1, 1), (2.32, 0.4), (4.25, 0.22), (6.63, 0.1)], [0.6, 0.35, 0.18, 0.08], 0.06, 9000)


# ------------------------------------------------------------------ Uzun sesler

def _faz(f, t, vib_hz, vib, gec, r):
    """Vibrato sonradan açılan faz (sent cinsinden derinlik)."""
    ac = np.clip((t - gec) / 0.4, 0, 1)
    sent = vib * ac * np.sin(TAU * vib_hz * t + r.uniform(0, TAU))
    return TAU * np.cumsum(f * 2 ** (sent / 1200)) / SR + r.uniform(0, TAU)


def _harmonik(faz, f, genlik):
    y = np.zeros_like(faz)
    for k, g in genlik:
        if f * k < 13000:
            y += g * np.sin(k * faz)
    return y


def _testere(faz, f, kes, kat=40):
    return _harmonik(faz, f, [(k, 1 / k / np.sqrt(1 + (f * k / kes) ** 4)) for k in range(1, kat + 1)])


@_sesli
def yaylilar(f, d, v, r):
    """Yaylı topluluğu; yumuşak girer. Uzun akorlar için."""
    t = zaman(d + 0.45)
    y = sum(_testere(_faz(f * 2 ** (s / 1200), t, 5.2 + r.uniform(-.5, .5), 9, 0.2, r), f, 1500 + 1800 * v, 24) for s in (-9, -4, 2, 6, 11))
    return y * zarf(len(y), min(0.22, 0.4 * d + 0.03), 0.42)


@_sesli
def keman(f, d, v, r):
    """Tek keman, ezgi için."""
    t = zaman(d + 0.14)
    y = _testere(_faz(f, t, 5.6, 16, 0.18, r), f, 2600 + 1500 * v, 24) + 0.02 * suz(r.standard_normal(len(t)), 1500, 6000)
    return y * zarf(len(y), 0.06, 0.14)


@_sesli
def staccato(f, d, v, r):
    """Kısa yay."""
    t = zaman(min(d, 0.2) + 0.1)
    y = sum(_testere(_faz(f * x, t, 5, 0, 1, r), f, 2200 + 1500 * v, 24) for x in (0.996, 1, 1.004))
    return y * zarf(len(y), 0.015, 0.12) * np.exp(-t / 0.18)


@_sesli
def klarnet(f, d, v, r):
    t = zaman(d + 0.08)
    g = [(1, 1), (2, .04), (3, .42), (4, .05), (5, .2 * v + .05), (6, .03), (7, .1 * v), (9, .05 * v)]
    y = _harmonik(_faz(f, t, 5, 8, 0.3, r), f, g) + 0.012 * suz(r.standard_normal(len(t)), 800, 4000)
    return y * zarf(len(y), 0.035, 0.08)


@_sesli
def flut(f, d, v, r):
    t = zaman(d + 0.1)
    y = _harmonik(_faz(f, t, 5.3, 11, 0.25, r), f, [(1, 1), (2, .28 * v + .08), (3, .1), (4, .03)])
    return (y + 0.05 * suz(r.standard_normal(len(t)), f, 5000)) * zarf(len(y), 0.05, 0.1)


@_sesli
def ney(f, d, v, r):
    """Üflemeli, nefesli, alttan süzülerek girer."""
    t = zaman(d + 0.16)
    kay = f * 2 ** (-0.6 * np.exp(-t / 0.05) / 12)
    faz = TAU * np.cumsum(kay * 2 ** (14 * np.clip((t - .3) / .5, 0, 1) * np.sin(TAU * 4.8 * t) / 1200)) / SR
    y = _harmonik(faz, f, [(1, .8), (2, .5), (3, .3), (4, .1), (5, .06)])
    return (y + 0.13 * suz(r.standard_normal(len(t)), f * .9, f * 4)) * zarf(len(y), 0.08, 0.16)


@_sesli
def akordeon(f, d, v, r):
    t = zaman(d + 0.08)
    g = [(k, k ** -0.9 / np.sqrt(1 + (f * k / 3000) ** 4)) for k in range(1, 16)]
    y = sum(_harmonik(_faz(f * x, t, 5, 0, 1, r), f, g) for x in (1, 1.0055))
    return y * zarf(len(y), 0.04, 0.08)


@_sesli
def pirinc(f, d, v, r):
    """Korno/trombon karışımı; açılan tını."""
    t = zaman(d + 0.12)
    faz = _faz(f, t, 5, 6, 0.35, r)
    ac = (1 - np.exp(-t / 0.05)) * (0.75 + 0.25 * np.exp(-t / 0.3))
    y = _testere(faz, f, 700, 20) * 0.8 + _testere(faz, f, 1200 + 2200 * v, 24) * ac * 0.6
    return y * zarf(len(y), 0.04, 0.12)


@_sesli
def surdinli(f, d, v, r):
    """Sürdinli trompet."""
    t = zaman(d + 0.08)
    y = suz(_testere(_faz(f, t, 5.5, 12, .2, r), f, 5000, 24), 900, 3500, 1)
    return y * zarf(len(y), 0.025, 0.08)


@_sesli
def koro(f, d, v, r):
    """'Aa' diyen yumuşak koro."""
    t = zaman(d + 0.6)
    y = sum(_testere(_faz(f * 2 ** (s / 1200), t, 4.8 + r.uniform(-.5, .5), 14, .1, r), f, 6000, 24) for s in (-10, -3, 4, 12))
    y = suz(y, f * .7, 1100, 2) + 0.25 * suz(suz(y, 900, 1300, 2), 900, 1300, 2)
    return y * zarf(len(y), min(.35, .45 * d + .03), 0.55)


# ------------------------------------------------------------------ Sentezleyici

@_sesli
def ped(f, d, v, r):
    """Sıcak analog zemin."""
    t = zaman(d + 0.9)
    y = sum(_testere(_faz(f * 2 ** (s / 1200), t, .3, 5, 0, r), f, 500 + 1200 * v, 18) for s in (-8, 0, 7))
    return y * zarf(len(y), min(.5, .5 * d + .03), 0.85)


@_sesli
def cinpluk(f, d, v, r):
    """Kısa, parlak sentez tıngırtısı (süzgeci kapanan testere)."""
    t = zaman(0.6)
    faz = _faz(f, t, 1, 0, 1, r)
    y = np.zeros_like(t)
    for k in range(1, 25):
        if f * k > 11000:
            break
        y += np.sin(k * faz) / k * np.exp(-t / (0.22 / (1 + 0.35 * (k - 1))))
    return y * zarf(len(y), 0.003, 0.1)


@_sesli
def elpiyano(f, d, v, r):
    """FM elektrikli piyano."""
    t = zaman(min(d + 0.35, 4))
    y = np.sin(TAU * f * t + (0.4 + 1.3 * v) * np.exp(-t / 0.5) * np.sin(TAU * f * t)) * np.exp(-t / 1.4)
    y += 0.12 * v * np.sin(TAU * f * 14 * t) * np.exp(-t / 0.04) if f * 14 < 14000 else 0
    return y * zarf(len(y), 0.003, 0.25)


@_sesli
def sinyal(f, d, v, r):
    """Temiz sinüs ezgi; uzay ve bilim için."""
    t = zaman(d + 0.25)
    return _harmonik(_faz(f, t, 5, 9, .2, r), f, [(1, 1), (2, .12), (3, .05)]) * zarf(len(t), 0.02, 0.24)


@_sesli
def sentbas(f, d, v, r):
    t = zaman(d + 0.06)
    faz = _faz(f, t, 1, 0, 1, r)
    y = _testere(faz, f, 260 + 500 * v, 20) + 0.7 * np.sin(faz)
    return y * zarf(len(y), 0.006, 0.05) * (0.55 + 0.45 * np.exp(-t / 0.15))


# ------------------------------------------------------------------ Davullar: f(siddet, rng)

def _g(r, sn, T, alt, ust):
    n = int(sn * SR)
    return suz(r.standard_normal(n) * np.exp(-np.arange(n) / (T * SR)), alt, ust)


def _dusen(bas, son, hiz, T, sn):
    t = zaman(sn)
    return np.sin(TAU * np.cumsum(son + (bas - son) * np.exp(-t / hiz)) / SR) * np.exp(-t / T)


def _vur(tepe):
    def s(f):
        def g(v=0.7, r=None):
            y = f(v, r or np.random.default_rng(2))
            return _norm(y * zarf(len(y), 0.0008, 0.02), tepe * (0.15 + 0.85 * v ** 1.3))
        g.__name__ = f.__name__
        return g
    return s


def _ust(a, b, k):
    n = max(len(a), len(b))
    y = np.zeros(n)
    y[:len(a)] += a
    y[:len(b)] += k * b
    return y


kick = _vur(.8)(lambda v, r: _ust(_dusen(130, 48, .03, .16, .5), _g(r, .02, .003, 800, 4000), .15))
yumusak_kick = _vur(.7)(lambda v, r: _dusen(95, 50, .03, .12, .4))
trampet = _vur(.55)(lambda v, r: _ust(_g(r, .3, .07, 900, 8000), _dusen(240, 180, .02, .06, .3), 1.2))
firca = _vur(.3)(lambda v, r: _g(r, .25, .06, 1800, 9000) * (1 - np.exp(-zaman(.25) / .012)))
zil = _vur(.22)(lambda v, r: _g(r, .08, .018, 7500, 16000))
acik_zil = _vur(.22)(lambda v, r: _g(r, .4, .11, 7000, 15000))
seyker = _vur(.2)(lambda v, r: _g(r, .12, .03, 5000, 13000) * (1 - np.exp(-zaman(.12) / .012)))
tef = _vur(.3)(lambda v, r: _ust(_g(r, .25, .06, 6000, 15000), sum(np.sin(TAU * q * zaman(.25)) for q in (6900, 8230, 9410)) * np.exp(-zaman(.25) / .05), .1))
el_cirpma = _vur(.4)(lambda v, r: sum(np.pad(_g(r, .2, .02 if i < 2 else .06, 900, 4500), (int(i * .011 * SR), int((2 - i) * .011 * SR))) for i in range(3)))
tahta = _vur(.4)(lambda v, r: _ust(_dusen(900, 820, .01, .03, .12), _dusen(2150, 2050, .01, .012, .12), .4))
halka = _vur(.35)(lambda v, r: _ust(_dusen(1700, 1650, .01, .02, .1), _g(r, .05, .006, 1500, 6000), .6))
dum = _vur(.65)(lambda v, r: _ust(_dusen(150, 88, .025, .17, .5), _g(r, .03, .005, 300, 2000), .25))
tek = _vur(.45)(lambda v, r: _ust(_dusen(620, 540, .01, .035, .2), _g(r, .1, .014, 1800, 7000), .8))
ka = _vur(.3)(lambda v, r: _ust(_dusen(480, 440, .01, .025, .15), _g(r, .08, .01, 1300, 5000), .8))
timpani = _vur(.7)(lambda v, r: _ust(_dusen(100, 82, .05, .55, 1.6), _g(r, .05, .01, 100, 700), .3))
tom = _vur(.6)(lambda v, r: _dusen(170, 105, .04, .16, .5))
ors = _vur(.35)(lambda v, r: sum(g * np.exp(-zaman(.7) / T) * np.sin(TAU * q * zaman(.7)) for q, g, T in ((1240, 1, .2), (2870, .6, .13), (4710, .35, .07), (6930, .2, .04))))
crash = _vur(.35)(lambda v, r: _g(r, 1.8, .5, 3500, 14000))
