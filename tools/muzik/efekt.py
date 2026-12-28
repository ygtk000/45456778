"""
Oyunun 16 ses efekti: python3 tools/muzik/efekt.py [ad ...]  ->  src/assets/ses/sfx-<ad>.wav (mono, 16 bit, 32 kHz).

Örnek dosyası ve yapay zekâ yok; her ses "vuruş anı + gövde + kuyruk" katmanlarından kurulur. Hepsi do majör /
la minör notalarındadır ki üst üste binince sürtüşmesin. Rastgelelik tohumludur: aynı kod aynı dosyayı verir.
Düzeyler `src/ses/sentez.ts` sentezinin ölçülmüş algısal (A ağırlıklı) düzeylerine oturtulur (HEDEF tablosu).
"""
import os
import sys
import wave
import zlib

import numpy as np

from enstruman import (SR, TAU, _dusen, cinpluk, crash, elpiyano, gitar, hz, koro, marimba, muzik_kutusu, ped, pirinc,
                       staccato, suz, timpani, tom, vibrafon, yaylilar, zaman, zarf)

CIKTI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src', 'assets', 'ses')
HIZ = 32000

# Eski sentezin A ağırlıklı en yüksek düzeyi (dB): (50 ms pencere, 200 ms pencere); OfflineAudioContext ile ölçüldü.
HEDEF = {
    'tik': (-19.3, -25.3), 'alim': (-25.3, -30.1), 'topluAlim': (-24.1, -26.5), 'bildirim': (-19.6, -22.5),
    'sayfa': (-30.2, -36.0), 'secim': (-26.1, -30.5), 'tiktak': (-24.0, -30.0), 'woosh': (-34.2, -38.6),
    'dogru': (-23.5, -25.0), 'yanlis': (-26.9, -30.4), 'fanfar': (-24.3, -26.7), 'rozet': (-22.7, -23.3),
    'rebirth': (-20.4, -22.3), 'tanidik': (-22.4, -26.4), 'denetim': (-31.3, -36.9), 'seviye': (-26.0, -27.0),
}
# Bilinçli sapmalar (dB): tik en sık çalan ses, eskisinden kısık; yanlis nazik kalsın; denetim telefon hoparlöründe duyulsun.
FARK = {'tik': -1.0, 'denetim': 3.0, 'yanlis': -1.0}


# ------------------------------------------------------------------ Yapı taşları

def tuval(sn):
    return np.zeros(int(sn * SR))


def koy(y, x, an=0.0, duzey=1.0):
    """x'i y'nin üstüne `an` saniyesinde ekler; taşan kısım atılır."""
    i = int(an * SR)
    m = min(len(x), len(y) - i)
    if m > 0:
        y[i:i + m] += duzey * x[:m]


def can(f, T, kismi=((1, 1), (2.0, .16), (2.76, .3), (5.4, .13), (8.93, .05)), atak=.001, vuru=.0006):
    """Uyumsuz kısmi sesli çan. Her kısmi hafif akortsuz bir çifttir (canlı titreşim); tiz olan çabuk söner."""
    t = zaman(T * 6)
    y = np.zeros_like(t)
    for o, g in kismi:
        if f * o > 14500:
            continue
        s = np.exp(-t / (T / o ** .85))
        y += g * s * (.65 * np.sin(TAU * f * o * t) + .35 * np.sin(TAU * f * o * (1 + vuru * (1 + o)) * t))
    return y * zarf(len(y), atak, .02)


def tini(sn, kismi, atak=.0008):
    """Sönümlü sinüsler: (frekans, genlik, sönüm süresi). Tahta ve metal gövde rezonansları için."""
    t = zaman(sn)
    return sum(g * np.exp(-t / T) * np.sin(TAU * f * t) for f, g, T in kismi) * zarf(len(t), atak, .01)


def tis(r, T, alt, ust, sn=None, atak=.0003):
    """Süzgeçli kısa gürültü: çarpma anının tıkı."""
    n = int((sn or T * 7) * SR)
    x = suz(r.standard_normal(n + 400), alt, ust)[400:]  # süzgecin açılış geçişi atılır
    return x / x.std() * np.exp(-np.arange(n) / (T * SR)) * zarf(n, atak, .001)


def supur(r, f, q):
    """Merkezi örnek örnek değişen bant geçiren süzgeçten geçmiş gürültü (durum değişkenli süzgeç)."""
    x = r.standard_normal(len(f))
    g = np.tan(np.pi * f / SR)
    k = 1 / q
    a = 1 / (1 + g * (g + k))
    y = np.empty(len(f))
    s1 = s2 = 0.0
    for i in range(len(f)):
        v3 = x[i] - s2
        v1 = a[i] * (s1 + g[i] * v3)
        v2 = s2 + g[i] * v1
        s1, s2 = 2 * v1 - s1, 2 * v2 - s2
        y[i] = v1 * k
    return y


def egri(t, *nokta):
    """Noktalar arasında yumuşak (kosinüs) geçişli eğri: (sn, değer), ..."""
    y = np.full(len(t), float(nokta[0][1]))
    for (a, u), (b, v) in zip(nokta, nokta[1:]):
        k = np.clip((t - a) / (b - a), 0, 1)
        y += (v - u) * (.5 - .5 * np.cos(np.pi * k))
    return y


def oda(y, r, islak=.2, T=.08, ust=5000):
    """Küçük sıcak oda: birkaç erken yansıma ve kısa, tizleri kısılmış dağınık kuyruk."""
    n = int(T * 5 * SR)
    ir = np.zeros(n)
    for ms, g in ((6.1, .7), (9.7, -.55), (14.3, .5), (19.9, .36), (27.1, -.3)):
        if ms * SR / 1000 < n:
            ir[int(ms * SR / 1000)] += g
    t = np.arange(n) / SR
    d = r.standard_normal(n) * np.exp(-t / T) * np.clip((t - .008) / .02, 0, 1)
    ir += d / np.sqrt(np.sum(d ** 2))
    ir = suz(ir, 250, ust, 1)
    N = len(y) + n
    return y + islak * np.fft.irfft(np.fft.rfft(y, N) * np.fft.rfft(ir, N), N)[:len(y)]


def parilti(y, r, an, notalar, ara=.04, duzey=.05, T=.09):
    """Peri tozu: tiz, kısa, düzensiz aralıklı minik çanlar."""
    for i, n in enumerate(notalar):
        koy(y, can(hz(n), T, ((1, 1), (2.76, .12))), an + i * ara + r.uniform(0, .3 * ara), duzey * r.uniform(.7, 1))


# ------------------------------------------------------------------ Efektler: f(r) -> 44,1 kHz dizi

def tik(r):
    """Yuvarlak, tok pop. Saniyede birkaç kez çalar: tizi az, kuyruğu yok."""
    y = tuval(.105)
    koy(y, _dusen(930, hz('C5'), .011, .02, .1))                     # gövde: do'ya oturan damla
    koy(y, _dusen(1750, 1350, .006, .007, .05), 0, .16)              # tahta üst tını
    koy(y, tini(.08, [(hz('C4'), 1, .018)], .002), 0, .28)            # sıcak alt
    koy(y, tis(r, .0018, 900, 3200), 0, .045)                        # parmak teması
    return oda(y, r, .07, .014, 2500)


def alim(r):
    """Bozuk para: sol → do, metal şıngırtı, altında yumuşak tahta."""
    y = tuval(.4)
    para = ((1, 1), (2.76, .36), (4.1, .1), (5.4, .2), (7.3, .07))
    koy(y, can(hz('G5'), .05, para), 0, .75)
    koy(y, can(hz('C6'), .1, para, vuru=.0011), .06, 1)
    koy(y, can(hz('G6'), .04, para), 0, .4)                          # üst oktav: parlak metal
    koy(y, can(hz('C7'), .085, para, vuru=.0013), .06, .5)
    koy(y, marimba(hz('C5'), .1, .6, r), .06, .22)
    koy(y, tis(r, .0025, 3000, 9000), 0, .05)
    koy(y, tis(r, .003, 3500, 10000), .06, .05)
    return oda(y, r, .16, .04)


def toplu_alim(r):
    """Para şelalesi: hızlanan şıngırtılar, sonunda sıcak akor ve parıltı."""
    y = tuval(.88)
    para = ((1, 1), (2.76, .32), (5.4, .18), (7.3, .06))
    an = 0.0
    for i, n in enumerate(('G5', 'A5', 'C6', 'E6', 'G6', 'A6', 'C7', 'E7')):
        koy(y, can(hz(n), .075, para, vuru=.001), an, .62 - .035 * i)
        koy(y, can(hz(n) * 2, .04, para), an, .2 - .015 * i)
        koy(y, tis(r, .003, 3000, 9000), an, .045)
        an += .042 - .0025 * i
    for n, g in (('C5', .3), ('E5', .25), ('G5', .3), ('C6', .45), ('E6', .25)):
        koy(y, vibrafon(hz(n), .3, .6, r), an, g * 1.5)
    koy(y, can(hz('C6'), .16), an, .5)
    for _ in range(7):                                               # yere saçılan küçük paralar
        koy(y, can(hz(r.choice(['E6', 'G6', 'C7'])) * r.uniform(1.99, 2.01), .035, para), an + r.uniform(.03, .3), .07)
    return oda(y, r, .2, .07)


def bildirim(r):
    """İki notalı yumuşak ping: sol → mi (altılı aralık), cam gibi ama tizi az."""
    y = tuval(.78)
    ping = ((1, 1), (2.0, .14), (3.0, .05), (4.16, .07))
    koy(y, can(hz('G5'), .15, ping, .002, .0009), 0, .9)
    koy(y, can(hz('E6'), .2, ping, .002, .0007), .115, .85)
    koy(y, can(hz('E5'), .16, ((1, 1), (2, .2)), .003), .115, .28)
    koy(y, tis(r, .003, 1200, 4000), 0, .02)
    koy(y, tis(r, .003, 1200, 4000), .115, .02)
    return oda(y, r, .2, .09, 4000)


def sayfa(r):
    """Kâğıt sayfa: çıtırtılı sürtünme, sonunda yaprağın yerine düşmesi."""
    y = tuval(.25)
    t = zaman(.2)
    g = supur(r, egri(t, (0, 1000), (.12, 2700), (.2, 1700)), 1)
    # Çıtırtı: rastgele yoğunlukta minik darbeler sürtünmenin genliğini tırtıklar.
    d = np.zeros(len(t))
    d[r.integers(0, len(t), 70)] = r.uniform(.3, 1, 70)
    k = np.exp(-np.arange(200) / 45.0)
    d = np.convolve(d, k)[:len(t)]
    g = g / g.std() * (.45 + .8 * d) * egri(t, (0, .25), (.055, 1), (.11, .7), (.2, 0)) * zarf(len(t), .001, .02)
    koy(y, g, 0, 1)
    koy(y, suz(g, 4000, 8000), 0, .25)                                # kuru, ince üst katman
    koy(y, tis(r, .007, 700, 3500), .128, 1.3)                       # yaprağın düşüşü
    koy(y, tini(.06, [(310, 1, .012), (520, .5, .008)]), .128, .25)
    return suz(oda(y, r, .12, .03, 5000), None, 6500, 1)


def secim(r):
    """Onay: tahta düğme sesi ve hemen ardından do-sol minik çan."""
    y = tuval(.36)
    koy(y, _dusen(1150, hz('C6') * .75, .006, .013, .07), 0, .9)
    koy(y, tini(.06, [(hz('C5'), 1, .014)]), 0, .4)
    koy(y, tis(r, .0018, 1500, 5000), 0, .06)
    koy(y, can(hz('C6'), .075), .032, .33)
    koy(y, can(hz('G6'), .085), .07, .3)
    return oda(y, r, .15, .04)


def tiktak(r):
    """TEK saat tıkı: maşanın iki kısa vuruşu (8 ms arayla, tek ses gibi duyulur) ve tahta kutu."""
    y = tuval(.1)
    govde = [(880, .7, .011), (1420, 1, .008), (2350, .5, .005), (3900, .22, .003)]
    koy(y, tini(.08, govde, .0005), 0, 1)
    koy(y, tini(.08, [(f * 1.04, g, T) for f, g, T in govde], .0005), .008, .5)
    koy(y, tis(r, .0011, 2000, 7000), 0, .17)
    koy(y, tis(r, .0014, 2000, 8000), .008, .1)
    koy(y, tini(.08, [(440, 1, .016)]), 0, .3)
    return oda(y, r, .14, .014, 4500)


def woosh(r):
    """Yumuşak hava: yükselip inen süpürme, üstünde ince esinti."""
    y = tuval(.42)
    t = zaman(.42)
    z = egri(t, (0, .12), (.12, 1), (.42, 0)) ** 1.3 * zarf(len(t), .002, .02)
    koy(y, supur(r, egri(t, (0, 400), (.18, 1400), (.42, 650)), 1.2) * z, 0, 1)
    koy(y, supur(r, egri(t, (0, 900), (.18, 3000), (.42, 1700)), 1.5) * z ** 1.6, 0, .22)
    koy(y, supur(r, egri(t, (0, 260), (.18, 620), (.42, 330)), 1.5) * z, 0, .5)
    return suz(oda(y, r, .15, .05), None, 4500, 1)


def dogru(r):
    """Doğru cevap: do-mi-sol, tahta gövdeli çan; son nota açılır."""
    y = tuval(.62)
    for i, (n, T, g) in enumerate((('C6', .07, .8), ('E6', .08, .8), ('G6', .13, .85))):
        koy(y, can(hz(n), T), i * .06, g * .7)
        koy(y, marimba(hz(n) / 2, .2, .7, r), i * .06, g * .9)
        koy(y, tis(r, .002, 1500, 6000), i * .06, .03)
    koy(y, can(hz('C6'), .13, ((1, 1), (2, .2))), .12, .25)
    parilti(y, r, .17, ('C7', 'E7', 'G7'), .035, .06, .06)
    return oda(y, r, .18, .06)


def yanlis(r):
    """Nazik yanlış: mi → do, keçe tokmaklı, hafifçe aşağı sarkan."""
    y = tuval(.52)
    for an, n, T, g in ((0, 'E4', .075, 1), (.14, 'C4', .11, .95)):
        t = zaman(.4)
        faz = TAU * np.cumsum(hz(n) * (1 - .035 * np.clip(t / .3, 0, 1))) / SR
        for k, a, s in ((1, 1, 1), (2, .42, .7), (3, .2, .45), (4, .08, .3)):  # üst harmonikler telefonda duyulmayı sağlar
            koy(y, np.sin(k * faz) * np.exp(-t / (T * s)) * zarf(len(t), .002, .05), an, g * a)
        koy(y, tis(r, .004, 300, 1400), an, .08)
    return oda(y, r, .14, .05, 2500)


def fanfar(r):
    """Bölüm sonu: pirinç + yaylı çağrı (sol do mi SOL), timpani, açılan do majör akor, çan ve parıltı."""
    y = tuval(2.2)
    # Nota başına tıngırtı: pirincin yumuşak girişi ilk anda boşluk bırakmasın.
    for an, n, s, v in ((0, 'G4', .1, .8), (.15, 'C5', .1, .8), (.3, 'E5', .1, .85), (.45, 'G5', .85, 1)):
        koy(y, pirinc(hz(n), s, v, r), an, .8)
        koy(y, pirinc(hz(n) / 2, s, v * .7, r), an, .35)
        koy(y, staccato(hz(n), .12, .6, r), an, .5)
        koy(y, can(hz(n) * 2, .1), an, .09)
        koy(y, tis(r, .002, 900, 4000), an, .02)
    koy(y, timpani(.5, r), 0, .2)
    koy(y, timpani(.8, r), .45, .3)
    for n, g in (('C3', .22), ('C4', .32), ('E4', .32), ('G4', .34), ('C5', .4), ('E5', .36)):
        koy(y, pirinc(hz(n), .85, .6, r), .45, g)
        koy(y, yaylilar(hz(n) * (2 if n != 'C3' else 1), .9, .6, r), .45, g * .55)
    koy(y, crash(.4, r), .45, .22)
    for n, g in (('C6', .2), ('G6', .12)):
        koy(y, can(hz(n), .28), .45, g)
    parilti(y, r, .55, ('C7', 'G6', 'E7', 'C7', 'G7', 'E7', 'C8'), .06, .035)
    return oda(y, r, .28, .16, 4500) * egri(zaman(2.2), (0, 1), (1.3, 1), (2.2, 0))


def rozet(r):
    """Rozet: müzik kutusuyla tırmanış, tepede uzun çınlayan çan."""
    y = tuval(1.32)
    for i, n in enumerate(('G5', 'C6', 'E6', 'G6', 'C7')):
        koy(y, muzik_kutusu(hz(n), .3, .7, r), i * .055, .75)
        koy(y, marimba(hz(n) / 2, .2, .6, r), i * .055, .35)
    koy(y, can(hz('C6'), .34, ((.5, .4), (1, 1), (2.0, .3), (2.76, .3), (5.4, .13), (8.93, .04)), vuru=.0009), .275, .6)
    koy(y, can(hz('G5'), .26, ((1, 1), (2, .2))), .275, .22)
    koy(y, can(hz('E6'), .24, ((1, 1), (2, .1))), .275, .18)
    koy(y, tis(r, .004, 3000, 9000), .275, .03)
    parilti(y, r, .36, ('E7', 'G7', 'C8', 'G7', 'E7', 'C8'), .065, .06)
    return oda(y, r, .24, .13)


def rebirth(r):
    """Yeni hayat: 1,05 sn yükselen kabarma; sonra koro, çan ve parıltıyla açılan do majör."""
    y = tuval(2.7)
    A = 1.05
    t = zaman(A + .1)
    kab = egri(t, (0, .06), (A, 1), (A + .1, 0)) ** 1.5 * zarf(len(t), .02, .09)
    hav = supur(r, 250 * (5200 / 250) ** np.clip(t / A, 0, 1), 1.2)
    koy(y, hav / hav.std() * kab, 0, .085)
    # Oktav tırmanan, giderek parlayan testere kümesi (do2 → do3, beşlisiyle)
    p = np.clip(t / A, 0, 1)
    for n, g in (('C3', 1), ('G3', .6), ('C4', .5)):
        for s in (-7, 6):
            faz = TAU * np.cumsum(hz(n) * 2 ** (p ** 2 + s / 1200)) / SR + r.uniform(0, TAU)
            for k in range(1, 13):
                koy(y, np.sin(k * faz) / k / (1 + (hz(n) * k / (500 + 2600 * p ** 2)) ** 2) * kab, 0, .1 * g)
    # Hızlanan minik çanlar kabarmayı büyülü kılar
    for i, n in enumerate(('C5', 'E5', 'G5', 'A5', 'C6', 'E6', 'G6', 'A6', 'C7', 'E7')):
        koy(y, can(hz(n), .1), A * (i / 10) ** .7, .02 + .012 * i)
    # Açılış
    koy(y, timpani(.7, r), A, .4)
    koy(y, crash(.4, r), A, .22)
    for n, g in (('C3', .5), ('G3', .4), ('C4', .5), ('E4', .4), ('G4', .45), ('C5', .45)):
        x = ped(hz(n), .7, .7, r)[int(.12 * SR):]                    # yavaş girişin başı atılır, yerine 30 ms atak
        koy(y, x * zarf(len(x), .03, .02), A - .03, g * .45)
    for n, g in (('C5', .5), ('E5', .45), ('G5', .45), ('C6', .3)):
        koy(y, koro(hz(n), .8, .6, r), A - .1, g * .5)
        koy(y, muzik_kutusu(hz(n), .5, .7, r), A, g * .6)
    koy(y, can(hz('C6'), .4, ((.5, .5), (1, 1), (2, .3), (2.76, .25), (5.4, .1)), vuru=.0009), A, .3)
    parilti(y, r, A + .08, ('G7', 'E7', 'C7', 'G6', 'C7', 'E7', 'G7', 'C8', 'G7', 'E7'), .075, .05, .1)
    return oda(y, r, .3, .2, 4500) * egri(zaman(2.7), (0, 1), (1.6, 1), (2.7, 0))


def tanidik(r):
    """Yeni tanıdık: mi-la-do; gitar + elektrikli piyano, altında sıcak la."""
    y = tuval(1.08)
    for an, n, s, v in ((0, 'E5', .12, .6), (.13, 'A5', .12, .65), (.26, 'C6', .45, .7)):
        koy(y, elpiyano(hz(n), s, v * .7, r), an, .9)
        koy(y, gitar(hz(n), s, v, r), an, .55)
        koy(y, vibrafon(hz(n), s, .5, r), an, .3)
    for n, g in (('A3', .4), ('E4', .35), ('A4', .5), ('C5', .3)):
        koy(y, elpiyano(hz(n), .45, .4, r), .26, g)
    koy(y, gitar(hz('A3'), .4, .6, r), .26, .3)
    return oda(y, r, .2, .1, 4000) * egri(zaman(1.08), (0, 1), (.5, 1), (1.08, 0))


def denetim(r):
    """Müfettiş: üç alçak gergin nabız. mi-fa yarım sesi gerer; üst oktav ve doyum telefon hoparlöründe duyurur."""
    y = tuval(.98)
    for i, (an, s, v) in enumerate(((0, .17, .85), (.28, .17, .92), (.56, .3, 1))):
        t = zaman(s + .12)
        x = np.zeros_like(t)
        for n, g in (('E3', .6), ('F3', .45), ('E4', 1), ('F4', .7)):
            for k in range(1, 15):
                f = hz(n) * k
                x += g * np.sin(TAU * f * t) / k / (1 + (f / 1300) ** 2) * np.exp(-t * k * .8)
        x = np.tanh(1.3 * x) * zarf(len(t), .003, .14)
        koy(y, x, an, .5 * v)
        koy(y, tom(.8, r), an, .28 * v)
        koy(y, tini(.12, [(hz('E5'), 1, .02), (hz('B5'), .5, .012)]), an, .35 * v)  # kapı tıklaması
        koy(y, tis(r, .003, 700, 3500), an, .09 * v)
    return oda(y, r, .2, .08, 3000)


def seviye(r):
    """Parlak sonuç: do-mi-sol-do-mi arpeji, tepede açılan akor."""
    y = tuval(.86)
    for i, n in enumerate(('C5', 'E5', 'G5', 'C6', 'E6')):
        koy(y, cinpluk(hz(n), .1, .6, r), i * .05, .55)
        koy(y, can(hz(n), .09 if i < 4 else .16), i * .05, .4)
        koy(y, marimba(hz(n), .1, .6, r), i * .05, .45)
    for n, g in (('C5', .3), ('G5', .3), ('C6', .4), ('G6', .22)):
        koy(y, vibrafon(hz(n), .3, .5, r), .2, g)
    parilti(y, r, .25, ('G6', 'C7', 'E7', 'G7', 'C8'), .045, .08)
    return oda(y, r, .2, .09)


EFEKT = {'tik': tik, 'alim': alim, 'topluAlim': toplu_alim, 'bildirim': bildirim, 'sayfa': sayfa, 'secim': secim,
         'tiktak': tiktak, 'woosh': woosh, 'dogru': dogru, 'yanlis': yanlis, 'fanfar': fanfar, 'rozet': rozet,
         'rebirth': rebirth, 'tanidik': tanidik, 'denetim': denetim, 'seviye': seviye}


# ------------------------------------------------------------------ Bitirme

def ornekle(y):
    """44,1 -> 32 kHz, FFT ile. 13,5 kHz'ten 15,8'e yumuşak iniş: ne örtüşme ne de belirgin ön çınlama olur."""
    N = 441 * int(np.ceil((len(y) + 8000) / 441))
    M = N * 320 // 441
    F = np.fft.rfft(y, N)[:M // 2 + 1]
    f = np.arange(len(F)) * SR / N
    F *= .5 + .5 * np.cos(np.pi * np.clip((f - 13500) / 2300, 0, 1))
    return np.fft.irfft(F, M)[:int(len(y) * HIZ / SR)] * M / N


def a_duzey(x, ms):
    """A ağırlıklı, `ms` pencereli en yüksek RMS (dB)."""
    n = int(HIZ * ms / 1000)
    N = len(x) + HIZ
    f = np.fft.rfftfreq(N, 1 / HIZ) + 1e-9
    A = 1.2589 * 12194 ** 2 * f ** 4 / ((f ** 2 + 20.6 ** 2) * np.sqrt((f ** 2 + 107.7 ** 2) * (f ** 2 + 737.9 ** 2)) * (f ** 2 + 12194 ** 2))
    a = np.r_[np.zeros(n), np.fft.irfft(np.fft.rfft(x, N) * A, N)]
    c = np.cumsum(np.r_[0, a ** 2])
    return 10 * np.log10(np.max(c[n:] - c[:-n]) / n + 1e-12)


def bitir(ad):
    y = EFEKT[ad](np.random.default_rng(zlib.crc32(ad.encode())))
    x = ornekle(suz(y, 60 if ad != 'tik' else 90, None))
    n = len(x)
    bas = max(8, int(.0004 * HIZ))
    son = int(min(.2, .3 * n / HIZ) * HIZ)
    pencere = np.ones(n)
    pencere[:bas] = .5 - .5 * np.cos(np.pi * np.arange(bas) / bas)
    pencere[n - son:] = .5 + .5 * np.cos(np.pi * np.arange(1, son + 1) / son)
    x = x * pencere
    x -= pencere * x.sum() / pencere.sum()  # DC sıfır, uçlar yine sıfır
    h50, h200 = HEDEF[ad]
    kazanc = ((h50 - a_duzey(x, 50)) + (h200 - a_duzey(x, 200))) / 2 + FARK.get(ad, 0)
    x *= 10 ** (kazanc / 20)
    tepe = np.abs(x).max()
    if tepe > .9:
        raise SystemExit(f'{ad}: tepe {tepe:.2f} > 0,9')
    os.makedirs(CIKTI, exist_ok=True)
    yol = os.path.join(CIKTI, f'sfx-{ad}.wav')
    with wave.open(yol, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(HIZ)
        w.writeframes(np.round(x * 32767).astype('<i2').tobytes())
    print(f'{ad:10} {n / HIZ * 1000:5.0f} ms  tepe {tepe:.2f}  {os.path.getsize(yol) / 1024:4.0f} KB')


if __name__ == '__main__':
    for ad in sys.argv[1:] or EFEKT:
        bitir(ad)
