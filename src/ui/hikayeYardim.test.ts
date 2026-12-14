import { describe, expect, it } from 'vitest';
import type { BolumHikaye } from '../data/hikaye/tipler';
import { CHAPTERS } from '../data/prolog';
import { BOLUM_SAHNELERI } from '../data/hikaye';
import { newGame } from '../engine/state';
import {
  BOLUM_KAPISI, basHarfler, bolumOzeti, etkiEtiketleri, hayaletIsareti, izTarifi, kisiAdi, ruhMood, sahneIlerlemesi, sahneOzeti, sahneSirasi,
} from './hikayeYardim';

const B: BolumHikaye = {
  bolum: 'test',
  giris: 'a',
  kapanis: ['z1', 'z2'],
  sahneler: [
    { id: 'a', sayfalar: ['A'], secenekler: [
      { id: 'x', metin: 'Şartı sor', sonraki: 'b', etki: { iz: { merak: 1 }, tanidik: { ogretmen: 1 } } },
      { id: 'y', metin: 'Reddet', sonraki: 'c', etki: { tanidik: { cocukluk: -1 } } },
    ] },
    { id: 'b', sayfalar: ['B'], sinav: { id: 's', tur: 'hafiza', parametre: {}, sonraki: { parlak: 'z1', yeterli: 'z1', zayif: 'c' } } },
    { id: 'c', sayfalar: ['C'], sonraki: 'z1' },
    { id: 'z1', sayfalar: ['Z'], cikis: true },
    { id: 'z2', sayfalar: ['Z'], cikis: true },
  ],
};

describe('hikâye ekranı yardımcıları', () => {
  it('her prolog bölümünün kapı kartı var', () => {
    for (const c of CHAPTERS) expect(BOLUM_KAPISI[c.id]).toBeDefined();
  });

  it('konuşan adı ve baş harfler', () => {
    expect(kisiAdi('hasan')).toBe('Hasan');
    expect(kisiAdi('ogretmen')).toBe('Fizik öğretmeni');
    expect(kisiAdi('bakkal-ismail')).toBe('bakkal-ismail');
    expect(basHarfler('Fizik öğretmeni')).toBe('FÖ');
    expect(basHarfler('istanbul')).toBe('İ');
  });

  it('etki etiketleri', () => {
    expect(etkiEtiketleri({ iz: { merak: 1, hirs: -2 }, tanidik: { ogretmen: 1, rakip: -1 }, vicdan: -1, bilgi: 500 }).map((e) => e.metin)).toEqual([
      'Merak +', 'Hırs −−', 'Çevre: Fizik öğretmeni seni hatırlayacak', 'Rakip akademisyen bunu unutmayacak', 'Vicdan −', '+500 Bilgi',
    ]);
    expect(etkiEtiketleri(undefined)).toEqual([]);
  });

  it('sahne sırası girişten en kısa yol; çıkışta çubuk dolar', () => {
    expect(sahneSirasi(B, 'a')).toBe(1);
    expect(sahneSirasi(B, 'b')).toBe(2);
    expect(sahneSirasi(B, 'z2')).toBe(3);
    expect(sahneIlerlemesi(B, B.sahneler[1])).toEqual({ n: 2, m: 10 });
    const z = sahneIlerlemesi(B, B.sahneler[3]);
    expect(z.n).toBe(z.m);
    const yer = BOLUM_SAHNELERI[CHAPTERS[0].id];
    expect(sahneIlerlemesi(yer, yer.sahneler[0])).toEqual({ n: 1, m: 10 });
  });

  it('hayalet işareti en yeni yollu hayaletten', () => {
    const s = newGame(0);
    expect(hayaletIsareti(s, B.sahneler[0])).toBeNull();
    const g = {
      ...s,
      miras: {
        ...s.miras,
        hayaletler: [
          { id: 1, hayat: 1, tip: 'hoca' as const, seviye: 1, bilgiLog: 0, tlLog: 0, yol: { secim: { a: 'y' }, kademe: {} } },
          { id: 2, hayat: 2, tip: 'rehber' as const, seviye: 1, bilgiLog: 0, tlLog: 0, yol: { secim: { a: 'x' }, kademe: {} } },
          { id: 3, hayat: 3, tip: 'golge' as const, seviye: 1, bilgiLog: 0, tlLog: 0 },
        ],
      },
    };
    expect(hayaletIsareti(g, B.sahneler[0])).toEqual({ secenek: 'x', metin: 'Rehber hayaletin burada «Şartı sor» demişti' });
    expect(hayaletIsareti(g, B.sahneler[2])).toBeNull();
  });

  it('iz tarifi', () => {
    expect(izTarifi({ merak: 3, disiplin: 0, cevre: 2, hirs: 1 })).toBe('Meraklı, çevresi geniş');
    expect(izTarifi({ merak: 0, disiplin: 0, cevre: 0, hirs: 0 })).toBe('Henüz kendini arıyor');
  });

  it('bölüm özeti: kararlar, sınav kademesi, tanışılanlar, Bilgi', () => {
    const s = newGame(0);
    const g = { ...s, hikaye: { ...s.hikaye, bolumBilgi: 1200, iz: { ...s.hikaye.iz, merak: 2 }, yol: { secim: { a: 'x' }, kademe: { s: 'parlak' as const } } } };
    expect(bolumOzeti(g, B)).toEqual({
      kararlar: [{ sahne: 'a', metin: 'Şartı sor' }],
      sinavlar: [{ id: 's', kademe: 'parlak' }],
      tanidiklar: ['ogretmen'],
      bilgi: 1200,
      tarif: 'Meraklı',
    });
  });

  it('hayat defteri kararları verildikleri sırayla listeler', () => {
    const c: BolumHikaye = {
      bolum: 't', giris: 'b', kapanis: ['z'],
      sahneler: [
        { id: 'a', sayfalar: ['A'], secenekler: [{ id: 'x', metin: 'Sonra verilen', sonraki: 'z' }] },
        { id: 'b', sayfalar: ['B'], secenekler: [{ id: 'y', metin: 'Önce verilen', sonraki: 'a' }] },
        { id: 'z', sayfalar: ['Z'], cikis: true },
      ],
    };
    const s = newGame(0);
    const g = { ...s, hikaye: { ...s.hikaye, yol: { secim: { b: 'y', a: 'x', baska: 'q' }, kademe: {} } } };
    expect(bolumOzeti(g, c).kararlar.map((k) => k.metin)).toEqual(['Önce verilen', 'Sonra verilen']);
  });

  it('ruh hâli chibi ifadesine çevrilir', () => {
    expect(ruhMood('saskin')).toBe('sasirmis');
    expect(ruhMood('yorgun')).toBe('yorgun');
    expect(ruhMood(undefined)).toBe('mutlu');
  });

  it('"Hatırlıyorsun" özeti: ilk cümle, metin yoksa anı anahtarı', () => {
    expect(sahneOzeti({ sayfalar: ['Fizik öğretmeni kapıda belirdi. "Bunlar senin," dedi.', 'İkinci sayfa.'] })).toBe('Fizik öğretmeni kapıda belirdi.');
    expect(sahneOzeti({ sayfalar: ['Noktasız tek cümle'] })).toBe('Noktasız tek cümle');
    expect(sahneOzeti({ sayfalar: [], ani: 'eskisehir:radyo' })).toBe('eskisehir:radyo');
  });
});
