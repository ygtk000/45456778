import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../data/prolog';
import { ortalamaBirikim } from './hikaye';
import { deserialize, serialize } from './save';
import { newGame } from './state';

/** Prolog ortasında, sürüm 9 biçiminde bir kayıt. */
function v9Kayit(ek: Record<string, unknown> = {}): string {
  return JSON.stringify({
    version: 9,
    lastSeen: 1,
    bilgi: '5000',
    chapter: 2,
    chapterEarned: '0',
    tl: '0',
    owned: { 'soru-bankasi': 3, etut: 2, 'islak-imza': 0 },
    seenScenes: {},
    offlineCapSeconds: 7200,
    hayat: { bilgi: '5000', tl: '0', kartlar: { eskisehir: 'egitim', lise: 'karanlik' }, vicdan: -1, birikim: {}, meydan: null, meydanBozuk: false, yeniEsik: [] },
    ...ek,
  });
}

describe('kayıt', () => {
  it('yeni oyunun hikâye durumu boş başlar', () => {
    expect(newGame(0).hikaye).toEqual({
      sahne: null,
      iz: { merak: 0, disiplin: 0, cevre: 0, hirs: 0 },
      bayrak: [],
      tanidik: {},
      yol: { secim: {}, kademe: {} },
      bolumBilgi: 0,
      birikim: { bilgiSn: 0, tik: 0 },
      geciliyor: false,
    });
    expect(newGame(0).koleksiyon.hikaye).toEqual({ gorulen: {}, kapanis: {}, tanidik: {}, sonYol: null });
  });

  it('serialize/deserialize hikâye ve kalıcı hikâye alanlarını korur', () => {
    const s = newGame(3);
    s.hikaye = {
      sahne: 'lise-giris',
      iz: { merak: 2, disiplin: 1, cevre: 0, hirs: 3 },
      bayrak: ['ansiklopedi-iade-yok'],
      tanidik: { cocukluk: 2, ogretmen: -1 },
      yol: { secim: { 'eskisehir-1': 'a' }, kademe: { radyo: 'parlak' } },
      bolumBilgi: 42,
      birikim: { bilgiSn: 10, tik: 3 },
      geciliyor: true,
    };
    s.koleksiyon.hikaye = {
      gorulen: { 'eskisehir-giris': true },
      kapanis: { 'eskisehir-kapanis-merak': true },
      tanidik: { cocukluk: true },
      sonYol: { secim: { x: 'y' }, kademe: { radyo: 'zayif' } },
    };
    const back = deserialize(serialize(s))!;
    expect(back.hikaye).toEqual(s.hikaye);
    expect(back.koleksiyon.hikaye).toEqual(s.koleksiyon.hikaye);
  });

  it('prolog ortasındaki sürüm 9 kaydı: prolog yükseltmeleri silinir, Bilgi kalır, kartlar ize çevrilir', () => {
    const g = deserialize(v9Kayit())!;
    expect(g.chapter).toBe(2);
    expect(g.owned['soru-bankasi']).toBeUndefined();
    expect(g.owned.etut).toBeUndefined();
    expect(g.bilgi.eq(5000)).toBe(true);
    expect(g.hikaye.sahne).toBeNull();
    expect(g.hikaye.iz.merak).toBe(1);
    expect(g.hikaye.iz).toEqual({ merak: 1, disiplin: 0, cevre: 0, hirs: 0 });
    expect(g.hikaye.birikim).toEqual(ortalamaBirikim(2));
    expect(g.hayat.vicdan).toBe(-1);
  });

  it('rektörlükteki sürüm 9 kaydı olduğu gibi kalır', () => {
    const owned = { defter: 4, 'soru-bankasi': 3, 'islak-imza': 2 };
    const g = deserialize(v9Kayit({ chapter: CHAPTERS.length, owned }))!;
    expect(g.owned).toEqual(owned);
    expect(g.hikaye.birikim).toEqual({ bilgiSn: 0, tik: 0 });
  });

  it('ortalama birikim bölüm sayısıyla doğrusal ölçeklenir', () => {
    expect(ortalamaBirikim(0)).toEqual({ bilgiSn: 0, tik: 0 });
    expect(ortalamaBirikim(8).bilgiSn).toBeCloseTo(21455237688);
    expect(ortalamaBirikim(8).tik).toBeCloseTo(787633219);
    expect(ortalamaBirikim(4).bilgiSn).toBeCloseTo(21455237688 / 2);
  });
});
