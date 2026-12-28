#!/usr/bin/env python3
"""Gemini sayfasını kartlara böler: python3 tools/yukseltme/kes.py <sayfa no> <görsel>
Ek sayfalar (oyun, son, kurul, eşya, rozet): python3 tools/yukseltme/kes.py ek <sayfa no> <görsel>

Çizgiler magentadır; eşit bölme çizgilerinin çevresinde aranır, bulunamazsa eşit bölünür.
Sonuç: src/assets/yukseltme/<anahtar>.webp (en çok 760 px genişlik; eşya 420, rozet 220).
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


def ek_sayfa(no):
    """Ek sayfanın anahtarları ve (sütun, satır) sayısı."""
    bolum = next(b for b in (KOK / 'tools/yukseltme/ek-sayfalar.txt').read_text().split('# sayfa ')[1:] if b.startswith(f'{no} |'))
    bas, *satirlar = bolum.strip().splitlines()
    return [l.split(' | ')[0] for l in satirlar], tuple(map(int, bas.split(' | ')[1].split('x')))


def sinirlar(maske, boy, n):
    """Bir eksendeki n bandın (başlangıç, bitiş) sınırları."""
    oran = maske.mean(axis=1)
    pay = max(3, round(boy * 0.018 / n))
    kes = []
    for i in range(1, n):
        orta, ara = boy * i // n, boy // 20
        cizgi = np.where(oran[orta - ara:orta + ara] > 0.5)[0]
        kes.append((orta - ara + cizgi.min(), orta - ara + cizgi.max() + 1) if len(cizgi) else (orta, orta))
    uc = boy // 40
    bas = np.where(oran[:uc] > 0.5)[0]
    son = np.where(oran[-uc:] > 0.5)[0]
    b = [bas.max() + 1 if len(bas) else 0, *(k[1] for k in kes)]
    e = [*(k[0] for k in kes), boy - uc + son.min() if len(son) else boy]
    return [(x + pay, y - pay) for x, y in zip(b, e)]


def main(adlar, sutunlar, satirlar, yol):
    im = Image.open(yol).convert('RGB')
    a = np.asarray(im).astype(int)
    magenta = (a[..., 0] > 170) & (a[..., 2] > 170) & (a[..., 1] < 110)
    satir, sutun = sinirlar(magenta, im.height, satirlar), sinirlar(magenta.T, im.width, sutunlar)
    CIKTI.mkdir(parents=True, exist_ok=True)
    for i, ad in enumerate(adlar):
        if ad == '-':
            continue
        (x0, x1), (y0, y1) = sutun[i % sutunlar], satir[i // sutunlar]
        k = im.crop((x0, y0, x1, y1))
        en = {'esya': 420, 'rozet': 220}.get(ad.split('-')[0], 760)
        if k.width > en:
            k = k.resize((en, round(k.height * en / k.width)), Image.LANCZOS)
        k.save(CIKTI / f'{ad}.webp', quality=80, method=6)
        print(ad, k.size)


if __name__ == '__main__':
    if sys.argv[1] == 'ek':
        adlar, (c, r) = ek_sayfa(int(sys.argv[2]))
        main(adlar, c, r, sys.argv[3])
    else:
        main(anahtarlar(int(sys.argv[1])), 3, 3, sys.argv[2])
