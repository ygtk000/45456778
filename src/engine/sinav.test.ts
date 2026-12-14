import { describe, expect, it } from 'vitest';
import {
  butceOran,
  cokluSecimOran,
  disiplinCarpani,
  eslestirOran,
  hafizaOran,
  kademe,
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
  it('en iyi dağıtımda 1, oransal ara değer', () => {
    expect(butceOran([0.2, 0.9, 0.5], [0, 100, 0])).toBe(1);
    expect(butceOran([0.2, 0.9, 0.5], [0, 1, 0])).toBe(1);
    expect(butceOran([0.2, 0.8], [50, 50])).toBeCloseTo(0.625);
    expect(butceOran([0.2, 0.8], [0, 0])).toBe(0);
    expect(butceOran([0, 0], [1, 1])).toBe(0);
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

  it('Newcastle jürisi: en az 12 soru, üçer şık, tek doğru', () => {
    expect(NEWCASTLE_JURI.length).toBeGreaterThanOrEqual(12);
    for (const s of NEWCASTLE_JURI) {
      expect(s.siklar.length, s.id).toBe(3);
      expect(tekDogru(s), s.id).toBe(true);
    }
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
