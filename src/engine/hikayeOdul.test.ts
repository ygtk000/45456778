import { describe, expect, it } from 'vitest';
import { BILGI_ODUL } from '../data/hikaye/bilgiOdul';
import type { BolumHikaye } from '../data/hikaye/tipler';
import { CHAPTERS } from '../data/prolog';
import { aktifSahne, bolumBitir, devam, hazirlikVar, hikayeBaslat, prologuGec, secimYap, sinavBitir } from './hikaye';
import { kapanisKademesi, kapanisOdulu, sahneOdulu, sinavOdulu } from './hikayeOdul';
import { cokluSecimHazirla, hafizaHazirla, sicaklikHazirla } from './sinavAni';
import { HAZIRLIK_EK, disiplinCarpani, kolaylikCarpani } from './sinav';
import { GameState, newGame } from './state';

describe('BILGI_ODUL tablosu (defter 7.3)', () => {
  it('sekiz bölümün hepsi var; yeterli yol 0,04×10 + 0,05×3 + 0,30 + 0,15 ≈ G', () => {
    for (const c of CHAPTERS) expect(BILGI_ODUL[c.id], c.id).toBeDefined();
    const G: Record<string, number> = {
      eskisehir: 120, lise: 3000, odtu: 80000, newcastle: 2e6, docentlik: 5e7, sabanci: 1.2e9, yok: 3e10, tubitak: 8e11,
    };
    for (const [b, g] of Object.entries(G)) {
      const o = BILGI_ODUL[b];
      const yeterli = 10 * o.sahne + 3 * o.iz + o.sinav.yeterli + o.kapanis.iyi;
      const parlak = 10 * o.sahne + 3 * o.iz + o.sinav.parlak + o.kapanis.iyi;
      const zayif = 10 * o.sahne + 3 * o.iz + o.sinav.zayif + o.kapanis.zayif;
      expect(yeterli / g, b).toBeCloseTo(1, 1);
      expect(parlak / g, b).toBeCloseTo(1.5, 1);
      expect(zayif / g, b).toBeCloseTo(0.6, 1);
      expect(o.karanlik / g, b).toBeCloseTo(0.2, 5);
      expect(o.sinav.zayif).toBe(0);
      expect(o.anaSinav.startsWith(`${b}.`)).toBe(true);
    }
  });
});

describe('ödül hesapları (saf)', () => {
  it('sahne taşı; tabloda olmayan bölüm 0', () => {
    expect(sahneOdulu('eskisehir')).toBe(5);
    expect(sahneOdulu('yok-boyle')).toBe(0);
  });

  it('ana sınav kademeye göre; başka sınav 0', () => {
    expect(sinavOdulu('eskisehir', 'eskisehir.radyo', 'parlak')).toBe(96);
    expect(sinavOdulu('eskisehir', 'eskisehir.radyo', 'yeterli')).toBe(36);
    expect(sinavOdulu('eskisehir', 'eskisehir.radyo', 'zayif')).toBe(0);
    expect(sinavOdulu('eskisehir', 'eskisehir.baska', 'parlak')).toBe(0);
  });

  it('lise.sinav2 en çok yeterli öder; newcastle.atesleme küçük sınavdır', () => {
    expect(sinavOdulu('lise', 'lise.sinav2', 'parlak')).toBe(900);
    expect(sinavOdulu('lise', 'lise.sinav2', 'yeterli')).toBe(450);
    expect(sinavOdulu('lise', 'lise.sinav2', 'zayif')).toBe(0);
    expect(sinavOdulu('newcastle', 'newcastle.atesleme', 'parlak')).toBe(1e5);
    expect(sinavOdulu('newcastle', 'newcastle.atesleme', 'yeterli')).toBe(4e4);
    expect(sinavOdulu('newcastle', 'newcastle.savunma', 'parlak')).toBe(1.6e6);
  });

  it('kapanış: ana sınavın kademesi; tekrar sınavı varsa o; kayıt yoksa yeterli', () => {
    expect(kapanisOdulu('eskisehir', { 'eskisehir.radyo': 'parlak' })).toBe(18);
    expect(kapanisOdulu('eskisehir', { 'eskisehir.radyo': 'yeterli' })).toBe(18);
    expect(kapanisOdulu('eskisehir', { 'eskisehir.radyo': 'zayif' })).toBe(6);
    expect(kapanisOdulu('eskisehir', {})).toBe(18);
    expect(kapanisKademesi('lise', { 'lise.sinav': 'zayif', 'lise.sinav2': 'yeterli' })).toBe('yeterli');
    expect(kapanisOdulu('lise', { 'lise.sinav': 'zayif', 'lise.sinav2': 'zayif' })).toBe(150);
    expect(kapanisOdulu('lise', { 'lise.sinav': 'parlak' })).toBe(450);
    // Newcastle kapanışı küçük sınavı değil savunmayı okur.
    expect(kapanisOdulu('newcastle', { 'newcastle.atesleme': 'zayif', 'newcastle.savunma': 'parlak' })).toBe(3e5);
  });
});

/** giriş -> seçim (a: $S, b: hazırlık) -> ana sınav -> parlak/yeterli/zayıf -> kapanış (2 varyant). */
function bolum(b = 'eskisehir'): BolumHikaye {
  const k = (x: string) => `${b}.${x}`;
  return {
    bolum: b,
    giris: k('giris'),
    kapanis: [k('son_zayif'), k('son')],
    sahneler: [
      { id: k('giris'), sayfalar: ['G'], sonraki: k('secim') },
      { id: k('secim'), sayfalar: ['S'], secenekler: [
        { id: 'a', metin: 'A', etki: { iz: { merak: 1 }, bilgi: BILGI_ODUL[b].iz }, sonraki: k('sinav') },
        { id: 'b', metin: 'B', etki: { iz: { disiplin: 1 }, bayrak: [k('hazirlik')] }, sonraki: k('sinav') },
      ] },
      { id: k('sinav'), sayfalar: ['X'], sinav: { id: BILGI_ODUL[b].anaSinav, tur: 'hafiza', parametre: {}, sonraki: { parlak: k('p'), yeterli: k('y'), zayif: k('z') } } },
      { id: k('p'), sayfalar: ['P'], sonraki: k('son') },
      { id: k('y'), sayfalar: ['Y'], sonraki: k('son') },
      { id: k('z'), sayfalar: ['Z'], sonraki: k('son') },
      { id: k('son_zayif'), sayfalar: ['KZ'], kosul: { kademe: { sinav: BILGI_ODUL[b].anaSinav, kademe: ['zayif'] } }, cikis: true },
      { id: k('son'), sayfalar: ['K'], cikis: true },
    ],
  };
}

function oyna(s: GameState, b: BolumHikaye, secenek: string, kademe: 'parlak' | 'yeterli' | 'zayif'): GameState {
  s = hikayeBaslat(s, b);
  s = devam(s, b);
  s = secimYap(s, secenek, b);
  s = sinavBitir(s, kademe, b);
  return devam(s, b);
}

describe('motor ödülleri öder', () => {
  const b = bolum();
  const o = BILGI_ODUL.eskisehir;

  it('giriş, her sahne, sınav ve kapanış; Bilgi ile bölüm sayacı aynı', () => {
    const s0 = newGame(0);
    const g = hikayeBaslat(s0, b);
    expect(g.hikaye.bolumBilgi).toBe(o.sahne);
    for (const k of ['parlak', 'yeterli', 'zayif'] as const) {
      const s = oyna(s0, b, 'a', k);
      expect(aktifSahne(s, b)?.cikis).toBe(true);
      // giriş, seçim, sınav, kademe sahnesi = 4 taş; kapanış taş almaz.
      const beklenen = 4 * o.sahne + o.iz + o.sinav[k] + (k === 'zayif' ? o.kapanis.zayif : o.kapanis.iyi);
      expect(s.hikaye.bolumBilgi, k).toBe(beklenen);
      expect(s.bilgi.toNumber() - s0.bilgi.toNumber(), k).toBe(beklenen);
      expect(s.hayat.bilgi.toNumber() - s0.hayat.bilgi.toNumber(), k).toBe(beklenen);
    }
  });

  it('süren bölümde hikayeBaslat ikinci kez ödemez', () => {
    const g = hikayeBaslat(newGame(0), b);
    expect(hikayeBaslat(g, b)).toBe(g);
  });

  it('prologu geçmek, aynı yolu elle oynamakla aynı Bilgiyi verir', () => {
    const bolumler = Object.fromEntries(CHAPTERS.map((c) => [c.id, bolum(c.id)]));
    // İlk hayat: her bölüm elle, "a" ve yeterli; sonYol kaydedilir.
    let elle: GameState = newGame(0);
    for (const c of CHAPTERS) {
      const bb = bolumler[c.id];
      elle = bolumBitir(oyna(elle, bb, 'a', 'yeterli'), bb, bolumler);
    }
    const yol = elle.koleksiyon.hikaye.sonYol!;
    expect(yol).not.toBeNull();
    const t0 = newGame(0);
    const taze: GameState = { ...t0, koleksiyon: { ...t0.koleksiyon, hikaye: { ...t0.koleksiyon.hikaye, sonYol: yol } } };
    const gecilen = prologuGec(taze, bolumler);
    expect(gecilen.bilgi.toNumber()).toBeCloseTo(elle.bilgi.toNumber(), -2);
    expect(gecilen.hayat.bilgi.toNumber()).toBeCloseTo(elle.hayat.bilgi.toNumber(), -2);
  });
});

describe('hazırlık bayrağı', () => {
  it('yalnız bölümün ana sınavında ve bayrak varsa işler', () => {
    const b = bolum();
    const s = secimYap(devam(hikayeBaslat(newGame(0), b), b), 'b', b);
    expect(hazirlikVar(s, 'eskisehir', 'eskisehir.radyo')).toBe(true);
    expect(hazirlikVar(s, 'eskisehir', 'eskisehir.baska')).toBe(false);
    const a = secimYap(devam(hikayeBaslat(newGame(0), b), b), 'a', b);
    expect(hazirlikVar(a, 'eskisehir', 'eskisehir.radyo')).toBe(false);
  });

  it('ana kolaylığa disiplinin üstüne +%10 ekler (süre, gösterim, tolerans)', () => {
    expect(HAZIRLIK_EK).toBe(0.1);
    expect(kolaylikCarpani(3, true)).toBeCloseTo(disiplinCarpani(3) + 0.1, 10);
    expect(kolaylikCarpani(3)).toBe(disiplinCarpani(3));
    const h0 = hafizaHazirla({ hedef: 9, gosterim: 0.8 }, 7, 1);
    const h1 = hafizaHazirla({ hedef: 9, gosterim: 0.8 }, 7, 1, true);
    expect(h1.gosterimMs).toBe(Math.round(800 * (disiplinCarpani(1) + 0.1)));
    expect(h1.gosterimMs).toBeGreaterThan(h0.gosterimMs);
    expect(h1.dizi).toEqual(h0.dizi);
    expect(cokluSecimHazirla({ havuz: 'lise', adet: 10, sure: 100 }, 3, 0, true).sure).toBe(110);
    const t = sicaklikHazirla({ adet: 1 }, 5, 0, true).turlar[0];
    expect(t.etkinTolerans).toBeCloseTo(Math.round(t.tolerans * 1.1 * 10) / 10, 5);
  });
});
