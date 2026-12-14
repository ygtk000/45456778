import { describe, expect, it } from 'vitest';
import {
  butceOran,
  cokluSecimOran,
  disiplinCarpani,
  eslestirOran,
  hafizaOran,
  kademe,
  karistir,
  karistirSoru,
  mevzuatOran,
  savunmaOran,
  sicaklikOran,
  siralaOran,
} from './sinav';
import {
  ESKISEHIR_PARCALARI,
  HAKEM_ESLESMELERI,
  LISE_SORULARI,
  MEVZUAT_TASLAKLARI,
  NEWCASTLE_JURI,
  ODTU_HEDEFLERI,
  SABANCI_GUNDEMLERI,
  SecmeliSoru,
  TUBITAK_SETLERI,
} from '../data/hikaye/sinav';

describe('disiplinCarpani', () => {
  it('disiplin 0 → 1, disiplin 10 → 1,6, üstü kırpılır', () => {
    expect(disiplinCarpani(0)).toBe(1);
    expect(disiplinCarpani(10)).toBeCloseTo(1.6);
    expect(disiplinCarpani(25)).toBeCloseTo(1.6);
    expect(disiplinCarpani(5)).toBeCloseTo(1.3);
    expect(disiplinCarpani(-3)).toBe(1);
    expect(disiplinCarpani(NaN)).toBe(1);
    expect(disiplinCarpani(Infinity)).toBe(1);
  });
});

describe('kademe', () => {
  it('eşikler: ≥0,8 parlak, ≥0,45 yeterli', () => {
    expect(kademe(1)).toBe('parlak');
    expect(kademe(0.8)).toBe('parlak');
    expect(kademe(0.79)).toBe('yeterli');
    expect(kademe(0.45)).toBe('yeterli');
    expect(kademe(0.44)).toBe('zayif');
    expect(kademe(0)).toBe('zayif');
  });
});

describe('hafizaOran', () => {
  it('doğru uzunluk / hedef, [0,1] aralığında', () => {
    expect(hafizaOran(8, 8)).toBe(1);
    expect(hafizaOran(4, 8)).toBe(0.5);
    expect(hafizaOran(0, 8)).toBe(0);
    expect(hafizaOran(12, 8)).toBe(1);
    expect(hafizaOran(3, 0)).toBe(0);
  });
});

describe('cokluSecimOran', () => {
  it('net = doğru − yanlış/4', () => {
    expect(cokluSecimOran(20, 0, 20)).toBe(1);
    expect(cokluSecimOran(10, 8, 20)).toBeCloseTo(0.4);
    expect(cokluSecimOran(0, 0, 20)).toBe(0);
    expect(cokluSecimOran(1, 19, 20)).toBe(0);
    expect(cokluSecimOran(5, 0, 0)).toBe(0);
  });
});

describe('sicaklikOran', () => {
  it('tolerans içi tam puan, 2× toleransta sıfır, ara değer doğrusal', () => {
    expect(sicaklikOran(845, 10, [845, 850, 838])).toBe(1);
    expect(sicaklikOran(845, 10, [865])).toBe(0);
    expect(sicaklikOran(845, 10, [900])).toBe(0);
    expect(sicaklikOran(845, 10, [860])).toBeCloseTo(0.5);
    expect(sicaklikOran(845, 10, [845, 865])).toBeCloseTo(0.5);
    expect(sicaklikOran(845, 10, [])).toBe(0);
  });
});

describe('savunmaOran', () => {
  it('süresinde doğru 1, geç doğru 0,5, yanlış 0', () => {
    expect(savunmaOran([{ dogru: true, sure: 5 }, { dogru: true, sure: 9 }], 10)).toBe(1);
    expect(savunmaOran([{ dogru: false, sure: 1 }], 10)).toBe(0);
    expect(savunmaOran([{ dogru: true, sure: 12 }, { dogru: false, sure: 3 }], 10)).toBeCloseTo(0.25);
    expect(savunmaOran([], 10)).toBe(0);
    // sonlu olmayan süre yanlış sayılır, geç değil
    expect(savunmaOran([{ dogru: true, sure: NaN }], 10)).toBe(0);
    expect(savunmaOran([{ dogru: true, sure: Infinity }], 10)).toBe(0);
  });
});

describe('eslestirOran', () => {
  it('doğru / toplam', () => {
    expect(eslestirOran(10, 10)).toBe(1);
    expect(eslestirOran(7, 10)).toBeCloseTo(0.7);
    expect(eslestirOran(0, 10)).toBe(0);
    expect(eslestirOran(3, 0)).toBe(0);
  });
});

describe('siralaOran', () => {
  it('Kendall tau 0–1 ölçeğinde', () => {
    expect(siralaOran(['a', 'b', 'c'], ['a', 'b', 'c'])).toBe(1);
    expect(siralaOran(['a', 'b', 'c'], ['c', 'b', 'a'])).toBe(0);
    // tek bitişik takas, 6 çiftten 1'i ters: tau = (5−1)/6 → (tau+1)/2 = 5/6
    expect(siralaOran(['a', 'b', 'c', 'd'], ['b', 'a', 'c', 'd'])).toBeCloseTo(5 / 6);
    expect(siralaOran(['a'], ['a'])).toBe(1);
  });

  it('verilen, doğru sıranın permütasyonu değilse 0', () => {
    expect(siralaOran(['a', 'b', 'c'], ['a'])).toBe(0);
    expect(siralaOran(['a', 'b', 'c'], ['a', 'a', 'a'])).toBe(0);
    expect(siralaOran(['a', 'b', 'c'], ['a', 'b', 'c', 'd'])).toBe(0);
    expect(siralaOran(['a', 'b', 'c'], ['a', 'b', 'x'])).toBe(0);
    expect(siralaOran([], [])).toBe(0);
  });
});

describe('mevzuatOran', () => {
  it('yanlış işaret yarım doğru götürür', () => {
    expect(mevzuatOran(4, 0, 4)).toBe(1);
    expect(mevzuatOran(3, 2, 4)).toBeCloseTo(0.5);
    expect(mevzuatOran(0, 6, 4)).toBe(0);
    expect(mevzuatOran(2, 0, 0)).toBe(0);
  });
});

describe('butceOran', () => {
  // kalite [0.2, 0.9, 0.5]; %40 tavanla en iyi: 0.4×0.9 + 0.4×0.5 + 0.2×0.2 = 0.6
  it('tavanlı en iyi dağıtımda 1', () => {
    expect(butceOran([0.2, 0.9, 0.5], [20, 40, 40])).toBeCloseTo(1);
    expect(butceOran([0.2, 0.9, 0.5], [0.2, 0.4, 0.4])).toBeCloseTo(1);
  });

  it('hepsi tek projeye: tavan aşan kısım sayılmaz, oran < 1', () => {
    expect(butceOran([0.2, 0.9, 0.5], [0, 100, 0])).toBeCloseTo(0.36 / 0.6);
    expect(butceOran([0.2, 0.9, 0.5], [0, 100, 0])).toBeLessThan(1);
  });

  it('eşit dağıtım ara değer, iki projede en iyi 0.4+0.4 ile sınırlı', () => {
    // her biri 1/3 (< 0.4): (0.2+0.9+0.5)/3 / 0.6
    expect(butceOran([0.2, 0.9, 0.5], [1, 1, 1])).toBeCloseTo(1.6 / 3 / 0.6);
    // iki proje: en iyi = 0.4×0.8 + 0.4×0.2 = 0.4; [50,50] → 0.4×0.2+0.4×0.8 = 0.4
    expect(butceOran([0.2, 0.8], [50, 50])).toBeCloseTo(1);
  });

  it('boş ya da sıfır girdiler 0', () => {
    expect(butceOran([0.2, 0.8], [0, 0])).toBe(0);
    expect(butceOran([0, 0], [1, 1])).toBe(0);
  });
});

describe('karistir', () => {
  it('tohumlu, saf ve permütasyon', () => {
    const dizi = ['a', 'b', 'c', 'd', 'e'];
    const k1 = karistir(dizi, 7);
    expect(k1).toEqual(karistir(dizi, 7));
    expect([...k1].sort()).toEqual(dizi);
    expect(dizi).toEqual(['a', 'b', 'c', 'd', 'e']);
    const farkli = new Set([1, 2, 3, 4, 5, 6, 7, 8].map((t) => karistir(dizi, t).join('')));
    expect(farkli.size).toBeGreaterThan(1);
  });

  it('karistirSoru doğru cevabı korur', () => {
    for (const s of [...LISE_SORULARI, ...NEWCASTLE_JURI]) {
      for (const tohum of [1, 2, 3]) {
        const k = karistirSoru(s, tohum);
        expect(k.siklar.length).toBe(s.siklar.length);
        expect(k.siklar[k.dogruIndeks].dogru).toBe(true);
        expect(k.siklar[k.dogruIndeks].metin).toBe(s.siklar.find((x) => x.dogru)!.metin);
        expect(k.siklar.map((x) => x.metin).sort()).toEqual(s.siklar.map((x) => x.metin).sort());
      }
    }
  });
});

const tekDogru = (s: SecmeliSoru) => s.siklar.filter((k) => k.dogru).length === 1;

describe('soru havuzları', () => {
  it('lise: en az 40 soru, üç ders, beşer şık, tek doğru', () => {
    expect(LISE_SORULARI.length).toBeGreaterThanOrEqual(40);
    for (const ders of ['matematik', 'fizik', 'turkce'] as const) {
      expect(LISE_SORULARI.some((s) => s.ders === ders)).toBe(true);
    }
    for (const s of LISE_SORULARI) {
      expect(s.siklar.length, s.id).toBe(5);
      expect(tekDogru(s), s.id).toBe(true);
      expect(new Set(s.siklar.map((k) => k.metin)).size, s.id).toBe(5);
    }
    expect(new Set(LISE_SORULARI.map((s) => s.id)).size).toBe(LISE_SORULARI.length);
  });

  it('lise: cevap anahtarı şıklara dengeli dağılır (ortalamanın ±3 içinde)', () => {
    const sayac = [0, 0, 0, 0, 0];
    for (const s of LISE_SORULARI) sayac[s.siklar.findIndex((k) => k.dogru)]++;
    const ort = LISE_SORULARI.length / 5;
    for (const n of sayac) expect(Math.abs(n - ort)).toBeLessThanOrEqual(3);
  });

  it('Newcastle jürisi: en az 12 soru, üçer şık, tek doğru', () => {
    expect(NEWCASTLE_JURI.length).toBeGreaterThanOrEqual(12);
    for (const s of NEWCASTLE_JURI) {
      expect(s.siklar.length, s.id).toBe(3);
      expect(tekDogru(s), s.id).toBe(true);
    }
  });

  it('Newcastle: "en uzun şık" stratejisi kazanmaz, doğru şık yeri dengeli', () => {
    const enUzunDogru = NEWCASTLE_JURI.filter((s) => {
      const d = s.siklar.find((k) => k.dogru)!.metin.length;
      return s.siklar.every((k) => k.dogru || k.metin.length < d);
    }).length;
    expect(enUzunDogru / NEWCASTLE_JURI.length).toBeLessThan(0.5);
    const sayac = [0, 0, 0];
    for (const s of NEWCASTLE_JURI) sayac[s.siklar.findIndex((k) => k.dogru)]++;
    for (const n of sayac) expect(n / NEWCASTLE_JURI.length).toBeLessThan(0.5);
    // dönen 0,1,2 düzeni olmasın
    const dizi = NEWCASTLE_JURI.map((s) => s.siklar.findIndex((k) => k.dogru));
    expect(dizi.every((d, i) => d === i % 3)).toBe(false);
  });

  it('doçentlik: en az 10 hakem eşleşmesi, benzersiz', () => {
    expect(HAKEM_ESLESMELERI.length).toBeGreaterThanOrEqual(10);
    expect(new Set(HAKEM_ESLESMELERI.map((e) => e.elestiri)).size).toBe(HAKEM_ESLESMELERI.length);
    expect(new Set(HAKEM_ESLESMELERI.map((e) => e.duzeltme)).size).toBe(HAKEM_ESLESMELERI.length);
  });

  it('Sabancı: en az 3 set × 6 madde', () => {
    expect(SABANCI_GUNDEMLERI.length).toBeGreaterThanOrEqual(3);
    for (const g of SABANCI_GUNDEMLERI) {
      expect(g.maddeler.length, g.id).toBe(6);
      expect(new Set(g.maddeler.map((m) => m.id)).size).toBe(6);
    }
  });

  it('YÖK: en az 2 taslak, her birinde tam 4 çelişki', () => {
    expect(MEVZUAT_TASLAKLARI.length).toBeGreaterThanOrEqual(2);
    for (const t of MEVZUAT_TASLAKLARI) {
      expect(t.celiskiler.length, t.id).toBe(4);
      const nolar = new Set(t.maddeler.map((m) => m.no));
      const kullanilan = t.celiskiler.flat();
      expect(new Set(kullanilan).size, t.id).toBe(8);
      for (const no of kullanilan) expect(nolar.has(no), `${t.id} m${no}`).toBe(true);
      for (const [a, b] of t.celiskiler) expect(a).toBeLessThan(b);
      // çelişkisiz en az iki madde dikkatli okuru sınasın
      expect(t.maddeler.length - 8).toBeGreaterThanOrEqual(2);
    }
  });

  it('TÜBİTAK: en az 3 set × 6 proje, kalite [0,1], ipucu dolu', () => {
    expect(TUBITAK_SETLERI.length).toBeGreaterThanOrEqual(3);
    for (const set of TUBITAK_SETLERI) {
      expect(set.projeler.length, set.id).toBe(6);
      for (const p of set.projeler) {
        expect(p.kalite).toBeGreaterThanOrEqual(0);
        expect(p.kalite).toBeLessThanOrEqual(1);
        expect(p.ipucu.length).toBeGreaterThan(10);
      }
      // en iyi projeyi tek başına bulmak mümkün olsun
      const sirali = [...set.projeler].sort((a, b) => b.kalite - a.kalite);
      expect(sirali[0].kalite).toBeGreaterThan(sirali[1].kalite);
    }
  });

  it('Eskişehir parçaları ve ODTÜ hedefleri', () => {
    expect(ESKISEHIR_PARCALARI.length).toBeGreaterThanOrEqual(10);
    expect(new Set(ESKISEHIR_PARCALARI).size).toBe(ESKISEHIR_PARCALARI.length);
    expect(ODTU_HEDEFLERI.length).toBeGreaterThanOrEqual(4);
    for (const h of ODTU_HEDEFLERI) {
      expect(h.hedef).toBeGreaterThan(100);
      expect(h.hedef).toBeLessThan(1100);
      expect(h.tolerans).toBeGreaterThan(0);
      expect(h.tolerans).toBeLessThanOrEqual(15);
    }
  });

  it('hiçbir metinde emoji ya da "kurgu" ibaresi yok', () => {
    const hepsi = JSON.stringify([
      LISE_SORULARI, NEWCASTLE_JURI, HAKEM_ESLESMELERI, SABANCI_GUNDEMLERI,
      MEVZUAT_TASLAKLARI, TUBITAK_SETLERI, ESKISEHIR_PARCALARI, ODTU_HEDEFLERI,
    ]);
    expect(/kurgu/i.test(hepsi)).toBe(false);
    expect(/\p{Extended_Pictographic}/u.test(hepsi)).toBe(false);
  });
});
