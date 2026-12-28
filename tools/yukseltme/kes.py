#!/usr/bin/env python3
"""Gemini sayfasını 9 karta böler: python3 tools/yukseltme/kes.py <sayfa no> <görsel>

Çizgiler magentadır; üçte bir çizgilerinin çevresinde aranır, bulunamazsa eşit bölünür.
Sonuç: src/assets/yukseltme/<anahtar>.webp (3:2'ye yakın, 760 px genişlik).
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

KOK = Path(__file__).resolve().parents[2]
CIKTI = KOK / 'src/assets/yukseltme'


def anahtarlar(no):
    s = [l.split(' | ')[0] for l in (KOK / 'tools/yukseltme/sayfalar.txt').read_text().splitlines() if l and l[0] != '#']
    return s[(no - 1) * 9:no * 9]


def sinirlar(maske, boy):
    """Bir eksendeki üç bandın (başlangıç, bitiş) sınırları."""
    oran = maske.mean(axis=1)
    pay = max(3, round(boy * 0.006))
    kes = []
    for i in (1, 2):
        orta, ara = boy * i // 3, boy // 20
        cizgi = np.where(oran[orta - ara:orta + ara] > 0.5)[0]
        kes.append((orta - ara + cizgi.min(), orta - ara + cizgi.max() + 1) if len(cizgi) else (orta, orta))
    uc = boy // 40
    bas = np.where(oran[:uc] > 0.5)[0]
    son = np.where(oran[-uc:] > 0.5)[0]
    b = [(bas.max() + 1 if len(bas) else 0), kes[0][1], kes[1][1]]
    e = [kes[0][0], kes[1][0], (boy - uc + son.min() if len(son) else boy)]
    return [(x + pay, y - pay) for x, y in zip(b, e)]


def main(no, yol):
    im = Image.open(yol).convert('RGB')
    a = np.asarray(im).astype(int)
    magenta = (a[..., 0] > 170) & (a[..., 2] > 170) & (a[..., 1] < 110)
    satir, sutun = sinirlar(magenta, im.height), sinirlar(magenta.T, im.width)
    CIKTI.mkdir(parents=True, exist_ok=True)
    for i, ad in enumerate(anahtarlar(no)):
        if ad == '-':
            continue
        (x0, x1), (y0, y1) = sutun[i % 3], satir[i // 3]
        k = im.crop((x0, y0, x1, y1))
        if k.width > 760:
            k = k.resize((760, round(k.height * 760 / k.width)), Image.LANCZOS)
        k.save(CIKTI / f'{ad}.webp', quality=80, method=6)
        print(ad, k.size)


if __name__ == '__main__':
    main(int(sys.argv[1]), sys.argv[2])
