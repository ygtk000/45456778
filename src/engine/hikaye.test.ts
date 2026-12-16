import { describe, expect, it } from 'vitest';
import { BILGI_ODUL } from '../data/hikaye/bilgiOdul';
import { CHAPTERS } from '../data/prolog';
import { BOLUM_SAHNELERI } from '../data/hikaye';
import { BolumHikaye, Kademe, PROLOG_TABAN_HEDEF } from '../data/hikaye/tipler';
import { bilgiCarpani } from './bonus';
import { isRector, rates, statMultiplier } from './game';
import {
  acikSecenekler, aktifSahne, bolumBitir, devam, gecilebilir, gorulduMu, hayatDefteri, hikayeOrani, hikayeBaslat, kariyerBirikimi, kosulTutar,
  ortalamaBirikim, prologBitir, prologuGec, secimYap, sinavBitir,
} from './hikaye';
import { mirasKazanci } from './miras';
import { clampStat, world } from './rektor';
import { deserialize, serialize } from './save';
import { GameState, newGame } from './state';
import Decimal from 'break_infinity.js';
import * as mirasMod from './miras';
import * as mirasVeri from '../data/miras';
import * as onizlemeMod from './onizleme';
import { hayaletTipi, yeniHayalet } from './miras';
import { choose, eventDef, olayHavuzu, rektorGirisi } from './rektor';
import { ASISTAN, EVENTS, NURTEN_BAS, NURTEN_VARSAYILAN, RECTOR_CHAPTER } from '../data/rektor';
import { TANIDIKLAR, TANIDIK_KARTLARI } from '../data/hikaye/tanidiklar';
import { secenekUyarisi } from './uyari';
import { aniGoruldu, anilar, koleksiyonAdim } from './koleksiyon';
import { step } from './step';
import { koleksiyonYuzdesi } from './cevrimici';
import { MEYDANLAR } from '../data/koleksiyon';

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

  it('bozuk hikâye verisi temizlenir', () => {
    const s = newGame(0);
    const ham = JSON.parse(serialize(s));
    ham.hikaye = {
      sahne: 5, iz: { merak: 'x', disiplin: 2, cevre: null, hirs: Infinity, uydurma: 3 }, bayrak: 'mac', tanidik: [1, 2],
      yol: { secim: 'a', kademe: null }, bolumBilgi: '9', birikim: { bilgiSn: 'cok', tik: 7 }, geciliyor: 1,
    };
    ham.koleksiyon.hikaye = { gorulen: ['a'], kapanis: 'x', tanidik: 3, sonYol: { secim: [], kademe: 4 } };
    const g = deserialize(JSON.stringify(ham))!;
    expect(g.hikaye.sahne).toBeNull();
    expect(g.hikaye.iz).toEqual({ merak: 0, disiplin: 2, cevre: 0, hirs: 0 });
    expect(g.hikaye.bayrak).toEqual([]);
    expect(g.hikaye.tanidik).toEqual({});
    expect(g.hikaye.yol).toEqual({ secim: {}, kademe: {} });
    expect(g.hikaye.bolumBilgi).toBe(0);
    expect(g.hikaye.birikim).toEqual({ bilgiSn: 0, tik: 7 });
    expect(g.koleksiyon.hikaye).toEqual({ gorulen: {}, kapanis: {}, tanidik: {}, sonYol: null });
    ham.koleksiyon.hikaye.sonYol = { secim: { a: 'b', c: 3 }, kademe: { s: 'parlak', t: 'muhtesem' } };
    expect(deserialize(JSON.stringify(ham))!.koleksiyon.hikaye.sonYol).toEqual({ secim: { a: 'b' }, kademe: { s: 'parlak' } });
  });

  it('ortalama birikim bölüm sayısıyla doğrusal ölçeklenir', () => {
    expect(ortalamaBirikim(0)).toEqual({ bilgiSn: 0, tik: 0 });
    expect(ortalamaBirikim(8).bilgiSn).toBeCloseTo(21455237688);
    expect(ortalamaBirikim(8).tik).toBeCloseTo(787633219);
    expect(ortalamaBirikim(4).bilgiSn).toBeCloseTo(21455237688 / 2);
  });
});

/* ---------------------------------------------------------------- Hikâye motoru */

/** Test fikstürü: giriş → seçim (A merak, B disiplin + "mac", C kilitli) → sınav → kademe sahneleri → kapanış varyantları. */
function fikstur(b: string): BolumHikaye {
  const k = (x: string) => `${b}.${x}`;
  return {
    bolum: b,
    giris: k('giris'),
    kapanis: [k('kapanis-merak'), k('kapanis-mac'), k('kapanis')],
    sahneler: [
      { id: k('giris'), sayfalar: ['Giriş.'], sonraki: k('secim') },
      {
        id: k('secim'),
        sayfalar: ['Seçim.'],
        secenekler: [
          { id: 'a', metin: 'Oku', etki: { iz: { merak: 1 }, bilgi: 100 }, sonraki: k('sinav') },
          {
            id: 'b', metin: 'Maça git',
            etki: { iz: { disiplin: 1 }, bayrak: ['mac'], tanidik: { cocukluk: 1 }, vicdan: -1, sevilirlik: 60, sayginlik: -3, tl: 50 },
            sonraki: k('sinav'),
          },
          { id: 'c', metin: 'Kilitli', kosul: { iz: { merak: 5 } }, etki: { iz: { hirs: 3 } }, sonraki: k('sinav') },
        ],
      },
      { id: k('sinav'), sayfalar: ['Sınav.'], sinav: { id: k('sinav'), tur: 'hafiza', parametre: {}, sonraki: { parlak: k('parlak'), yeterli: k('yeterli'), zayif: k('zayif') } } },
      { id: k('parlak'), sayfalar: ['Parlak.'], sonraki: k('kapanis') },
      { id: k('yeterli'), sayfalar: ['Yeterli.'], sonraki: k('kapanis') },
      { id: k('zayif'), sayfalar: ['Zayıf.'], sonraki: k('kapanis') },
      { id: k('kapanis-merak'), sayfalar: ['Meraklı son.'], kosul: { iz: { merak: 1 } }, cikis: true },
      { id: k('kapanis-mac'), sayfalar: ['Maçlı son.'], kosul: { bayrak: ['mac'] }, cikis: true },
      { id: k('kapanis'), sayfalar: ['Son.'], cikis: true },
    ],
  };
}

const FIKSTUR: Record<string, BolumHikaye> = Object.fromEntries(CHAPTERS.map((c) => [c.id, fikstur(c.id)]));
const ilk = FIKSTUR[CHAPTERS[0].id];

/** Bölümü elle oynar: seçenek ve kademe verilir. */
function oyna(s: GameState, secenek: string, kademe: Kademe): GameState {
  const b = FIKSTUR[CHAPTERS[s.chapter].id];
  s = hikayeBaslat(s, b);
  s = devam(s, b);
  s = secimYap(s, secenek, b);
  s = sinavBitir(s, kademe, b);
  s = devam(s, b);
  return bolumBitir(s, b, FIKSTUR);
}

describe('hikâye motoru: sahneler ve seçimler', () => {
  it('hikayeBaslat girişten başlar', () => {
    const s = hikayeBaslat(newGame(0), ilk);
    expect(aktifSahne(s, ilk)?.id).toBe('eskisehir.giris');
    expect(aktifSahne(newGame(0), ilk)).toBeNull();
  });

  it('varsayılan bölüm verisi aktif bölümün kayıtlı sahneleridir', () => {
    const s = hikayeBaslat(newGame(0));
    expect(s.hikaye.sahne).toBe(BOLUM_SAHNELERI.eskisehir.giris);
    expect(aktifSahne(s)?.id).toBe('eskisehir.giris');
    for (const c of CHAPTERS) expect(BOLUM_SAHNELERI[c.id].kapanis.length).toBeGreaterThan(0);
  });

  it('kosulTutar izleri, bayrakları, tanıdıkları, kademeyi, vicdanı ve hayatı denetler', () => {
    const s = newGame(0);
    const t: GameState = {
      ...s,
      hikaye: { ...s.hikaye, iz: { ...s.hikaye.iz, merak: 2 }, bayrak: ['x'], tanidik: { ogretmen: 2 }, yol: { secim: {}, kademe: { sv: 'parlak' } } },
      hayat: { ...s.hayat, vicdan: -2 },
    };
    expect(kosulTutar(t)).toBe(true);
    expect(kosulTutar(t, { iz: { merak: 2 }, izEnCok: { merak: 2 } })).toBe(true);
    expect(kosulTutar(t, { iz: { merak: 3 } })).toBe(false);
    expect(kosulTutar(t, { izEnCok: { merak: 1 } })).toBe(false);
    expect(kosulTutar(t, { bayrak: ['x'], bayrakYok: ['y'] })).toBe(true);
    expect(kosulTutar(t, { bayrakYok: ['x'] })).toBe(false);
    expect(kosulTutar(t, { tanidik: { ogretmen: 2 } })).toBe(true);
    expect(kosulTutar(t, { tanidik: { cocukluk: 1 } })).toBe(false);
    expect(kosulTutar(t, { kademe: { sinav: 'sv', kademe: ['parlak', 'yeterli'] } })).toBe(true);
    expect(kosulTutar(t, { kademe: { sinav: 'yok', kademe: ['parlak'] } })).toBe(false);
    expect(kosulTutar(t, { vicdanEnCok: -2, vicdanEnAz: -3 })).toBe(true);
    expect(kosulTutar(t, { vicdanEnAz: 0 })).toBe(false);
    expect(kosulTutar(t, { hayatEnAz: 2 })).toBe(false);
  });

  it('kilitli seçenek açık seçeneklerde yok; kilitli ya da bilinmeyen seçim state\'i aynen döndürür', () => {
    const s = devam(hikayeBaslat(newGame(0), ilk), ilk);
    const sahne = aktifSahne(s, ilk)!;
    expect(acikSecenekler(s, sahne).map((x) => x.id)).toEqual(['a', 'b']);
    expect(secimYap(s, 'c', ilk)).toBe(s);
    expect(secimYap(s, 'yok', ilk)).toBe(s);
    // Seçenekli sahnede devam etmez.
    expect(devam(s, ilk)).toBe(s);
  });

  it('secimYap etkileri uygular, yolu kaydeder, karar sayacına dokunmaz', () => {
    const s = devam(hikayeBaslat(newGame(0), ilk), ilk);
    const a = secimYap(s, 'a', ilk);
    expect(a.hikaye.iz.merak).toBe(1);
    // Seçimin 100 Bilgisi + sınav sahnesine girişin kilometre taşı (motor öder).
    const tas = BILGI_ODUL.eskisehir.sahne;
    expect(a.bilgi.toNumber() - s.bilgi.toNumber()).toBe(100 + tas);
    expect(a.hayat.bilgi.toNumber() - s.hayat.bilgi.toNumber()).toBe(100 + tas);
    expect(a.hikaye.bolumBilgi - s.hikaye.bolumBilgi).toBe(100 + tas);
    expect(a.hikaye.yol.secim['eskisehir.secim']).toBe('a');
    expect(aktifSahne(a, ilk)?.id).toBe('eskisehir.sinav');

    const b = secimYap(s, 'b', ilk);
    expect(b.hikaye.iz.disiplin).toBe(1);
    expect(b.hikaye.bayrak).toEqual(['mac']);
    expect(b.hikaye.tanidik.cocukluk).toBe(1);
    expect(b.hayat.vicdan).toBe(-1);
    expect(b.stats.sevilirlik).toBe(100);
    expect(b.stats.sayginlik).toBe(47);
    expect(b.tl.toNumber()).toBe(50);
    expect(b.koleksiyon.sayac).toEqual(s.koleksiyon.sayac);
  });

  it('sınav kademesi dalı seçer ve kaydedilir', () => {
    let s = secimYap(devam(hikayeBaslat(newGame(0), ilk), ilk), 'a', ilk);
    expect(devam(s, ilk)).toBe(s);
    s = sinavBitir(s, 'zayif', ilk);
    expect(aktifSahne(s, ilk)?.id).toBe('eskisehir.zayif');
    expect(s.hikaye.yol.kademe['eskisehir.sinav']).toBe('zayif');
    // Sınav olmayan sahnede bir şey yapmaz.
    expect(sinavBitir(s, 'parlak', ilk)).toBe(s);
  });

  it('sınav kimliği verilirse yalnızca o sınav bitirilir (ikinci sonuç yok sayılır)', () => {
    const s = secimYap(devam(hikayeBaslat(newGame(0), ilk), ilk), 'a', ilk);
    expect(sinavBitir(s, 'parlak', ilk, 'baska.sinav')).toBe(s);
    const bitti = sinavBitir(s, 'parlak', ilk, 'eskisehir.sinav');
    expect(bitti.hikaye.yol.kademe['eskisehir.sinav']).toBe('parlak');
    // Aynı sonuç bir daha gelirse (çift çağrı) yeni sahnede bir şey değişmez.
    expect(sinavBitir(bitti, 'zayif', ilk, 'eskisehir.sinav')).toBe(bitti);
  });

  it('kapanış: koşulu tutan ilk varyant seçilir', () => {
    const yolla = (secenek: string) => devam(sinavBitir(secimYap(devam(hikayeBaslat(newGame(0), ilk), ilk), secenek, ilk), 'yeterli', ilk), ilk);
    expect(aktifSahne(yolla('a'), ilk)?.id).toBe('eskisehir.kapanis-merak');
    expect(aktifSahne(yolla('b'), ilk)?.id).toBe('eskisehir.kapanis-mac');
    const s = devam(hikayeBaslat(newGame(0), ilk), ilk);
    const hirsli: GameState = { ...s, hikaye: { ...s.hikaye, iz: { ...s.hikaye.iz, merak: 5 } } };
    // c seçeneği merakı 5 olanda açık; merak≥1 olduğu için yine merak kapanışı.
    expect(aktifSahne(devam(sinavBitir(secimYap(hirsli, 'c', ilk), 'yeterli', ilk), ilk), ilk)?.id).toBe('eskisehir.kapanis-merak');
    const sade: GameState = { ...s, hikaye: { ...s.hikaye, sahne: 'eskisehir.yeterli' } };
    expect(aktifSahne(devam(sade, ilk), ilk)?.id).toBe('eskisehir.kapanis');
  });

  it('bolumBitir: sonraki bölüm, görülen ve kapanış kaydı; çıkış olmayan sahnede aynen', () => {
    const s0 = hikayeBaslat(newGame(0), ilk);
    expect(bolumBitir(s0, ilk)).toBe(s0);
    expect(gorulduMu(s0, 'eskisehir.giris')).toBe(false);
    const s = oyna(newGame(0), 'a', 'parlak');
    expect(s.chapter).toBe(1);
    expect(s.hikaye.sahne).toBeNull();
    for (const id of ['giris', 'secim', 'sinav', 'parlak', 'kapanis-merak']) expect(gorulduMu(s, `eskisehir.${id}`)).toBe(true);
    expect(gorulduMu(s, 'eskisehir.zayif')).toBe(false);
    expect(s.koleksiyon.hikaye.kapanis).toEqual({ 'eskisehir.kapanis-merak': true });
    expect(s.koleksiyon.hikaye.tanidik).toEqual({});
    expect(oyna(newGame(0), 'b', 'yeterli').koleksiyon.hikaye.tanidik).toEqual({ cocukluk: true });
  });

  it('hayatDefteri bölüm başına görülen ve kapanış sayılarını verir', () => {
    const s = oyna(newGame(0), 'a', 'parlak');
    const d = hayatDefteri(s, FIKSTUR);
    expect(d).toHaveLength(CHAPTERS.length);
    expect(d[0]).toEqual({ bolum: 'eskisehir', gorulen: 5, toplam: 9, kapanis: 1, kapanisToplam: 3 });
    expect(d[1]).toEqual({ bolum: 'lise', gorulen: 0, toplam: 9, kapanis: 0, kapanisToplam: 3 });
  });

  it('hikayeOrani: görülen sahne, kapanış ve tanınan kişi oranı (0 → 1)', () => {
    expect(hikayeOrani(newGame(0), FIKSTUR)).toBe(0);
    const s = oyna(newGame(0), 'a', 'parlak');
    const d = hayatDefteri(s, FIKSTUR);
    const pay = d.reduce((a, x) => a + x.gorulen + x.kapanis, 0);
    const payda = d.reduce((a, x) => a + x.toplam + x.kapanisToplam, 0) + Object.keys(TANIDIKLAR).length;
    expect(hikayeOrani(s, FIKSTUR)).toBeCloseTo(pay / payda);
    const tum: GameState = {
      ...s,
      koleksiyon: {
        ...s.koleksiyon,
        hikaye: {
          ...s.koleksiyon.hikaye,
          gorulen: Object.fromEntries(Object.values(FIKSTUR).flatMap((b) => b.sahneler.map((x) => [x.id, true]))),
          kapanis: Object.fromEntries(Object.values(FIKSTUR).flatMap((b) => b.kapanis.map((x) => [x, true]))),
          tanidik: Object.fromEntries(Object.keys(TANIDIKLAR).map((x) => [x, true])),
        },
      },
    };
    expect(hikayeOrani(tum, FIKSTUR)).toBe(1);
  });

  it('koleksiyonYuzdesi: hikâye hiç görülmemişse bugünkü değer değişmez, tüm hikâye görüldüyse artar', () => {
    const s = newGame(0);
    const rozetli: GameState = { ...s, koleksiyon: { ...s.koleksiyon, rozet: { a: true, b: true, c: true } as never } };
    const bugun = (x: GameState) => {
      const k = x.koleksiyon;
      const donum = Object.keys(x.seenScenes).filter((y) => y.startsWith('donum:')).length;
      const v = Object.keys(k.rozet).length + Object.keys(k.son).length + Object.keys(k.meydan).length + donum;
      return Math.round((v / (40 + 5 + MEYDANLAR.length + 6)) * 100);
    };
    expect(koleksiyonYuzdesi(s, 40, 5, 6)).toBe(0);
    expect(koleksiyonYuzdesi(rozetli, 40, 5, 6)).toBe(bugun(rozetli));
    const hikayeli: GameState = {
      ...rozetli,
      koleksiyon: {
        ...rozetli.koleksiyon,
        hikaye: {
          ...rozetli.koleksiyon.hikaye,
          gorulen: Object.fromEntries(Object.values(BOLUM_SAHNELERI).flatMap((b) => b.sahneler.map((x) => [x.id, true]))),
          kapanis: Object.fromEntries(Object.values(BOLUM_SAHNELERI).flatMap((b) => b.kapanis.map((x) => [x, true]))),
          tanidik: Object.fromEntries(Object.keys(TANIDIKLAR).map((x) => [x, true])),
        },
      },
    };
    expect(koleksiyonYuzdesi(hikayeli, 40, 5, 6)).toBeGreaterThan(bugun(rozetli));
    // Yüzde 100'ü geçmez.
    expect(koleksiyonYuzdesi(hikayeli, 0, 0, 0)).toBeLessThanOrEqual(100);
  });

  it('sınav sahnesinde kaydedilip açılınca aynı sahne, kademe kaydı yok', () => {
    const s = secimYap(devam(hikayeBaslat(newGame(0), ilk), ilk), 'a', ilk);
    const back = deserialize(serialize(s))!;
    expect(aktifSahne(back, ilk)?.id).toBe('eskisehir.sinav');
    expect(back.hikaye.yol.kademe['eskisehir.sinav']).toBeUndefined();
  });
});

describe('hikâye motoru: prolog sonu ve kariyer birikimi', () => {
  function kademeli(k: Kademe, iz = 0): GameState {
    const s = newGame(0);
    const kademe = Object.fromEntries(CHAPTERS.map((c) => [`${c.id}.sinav`, k])) as Record<string, Kademe>;
    return { ...s, hikaye: { ...s.hikaye, iz: { merak: iz, disiplin: iz, cevre: 0, hirs: 0 }, yol: { secim: {}, kademe } } };
  }

  it('ortalama yol tabana eşit (±%10); en iyi ≤ 2×, en zayıf ≥ 0,5×', () => {
    const ort = kariyerBirikimi(kademeli('yeterli'), FIKSTUR);
    expect(ort.bilgiSn / PROLOG_TABAN_HEDEF.bilgiSn).toBeCloseTo(1, 1);
    expect(ort.tik / PROLOG_TABAN_HEDEF.tik).toBeCloseTo(1, 1);
    expect(ort.bilgi / PROLOG_TABAN_HEDEF.bilgi).toBeCloseTo(1, 1);
    // Kaydı olmayan bölümler "yeterli" sayılır.
    expect(kariyerBirikimi(newGame(0), FIKSTUR)).toEqual(ort);
    const iyi = kariyerBirikimi(kademeli('parlak', 50), FIKSTUR);
    expect(iyi.bilgiSn).toBeGreaterThan(ort.bilgiSn * 1.5);
    expect(iyi.bilgiSn).toBeLessThanOrEqual(PROLOG_TABAN_HEDEF.bilgiSn * 2);
    expect(iyi.tik).toBeLessThanOrEqual(PROLOG_TABAN_HEDEF.tik * 2);
    const kotu = kariyerBirikimi(kademeli('zayif'), FIKSTUR);
    expect(kotu.bilgiSn).toBeLessThan(ort.bilgiSn);
    expect(kotu.bilgiSn).toBeGreaterThanOrEqual(PROLOG_TABAN_HEDEF.bilgiSn * 0.5);
    expect(kotu.tik).toBeGreaterThanOrEqual(PROLOG_TABAN_HEDEF.tik * 0.5);
  });

  it('merak Bilgi/sn tabanını, disiplin tık tabanını artırır (en çok 10 puan)', () => {
    const s = newGame(0);
    const iz = (merak: number, disiplin: number): GameState => ({ ...s, hikaye: { ...s.hikaye, iz: { merak, disiplin, cevre: 0, hirs: 0 } } });
    const ort = kariyerBirikimi(s, FIKSTUR);
    expect(kariyerBirikimi(iz(5, 0), FIKSTUR).bilgiSn).toBeCloseTo(ort.bilgiSn * 1.1);
    expect(kariyerBirikimi(iz(5, 0), FIKSTUR).tik).toBeCloseTo(ort.tik);
    expect(kariyerBirikimi(iz(0, 5), FIKSTUR).tik).toBeCloseTo(ort.tik * 1.1);
    expect(kariyerBirikimi(iz(30, 30), FIKSTUR).bilgiSn).toBeCloseTo(ort.bilgiSn * 1.2);
  });

  it('Kestirme yol kariyer birikimini seviye başına %8 artırır', () => {
    const s = newGame(0);
    const kes = { ...s, miras: { ...s.miras, agac: { kestirme: 2 } } };
    expect(kariyerBirikimi(kes, FIKSTUR).bilgiSn).toBeCloseTo(kariyerBirikimi(s, FIKSTUR).bilgiSn * 1.16);
    expect(kariyerBirikimi(kes, FIKSTUR).tik).toBeCloseTo(kariyerBirikimi(s, FIKSTUR).tik * 1.16);
  });

  it('rates kariyer birikimini ekler; tık tabanı rates içindeki 1\'i iki kez saymaz', () => {
    const s = newGame(0);
    const b: GameState = { ...s, hikaye: { ...s.hikaye, birikim: { bilgiSn: 1000, tik: 500 } } };
    expect(rates(b).perSecond.toNumber()).toBe(1000);
    expect(rates(b).perClick.toNumber()).toBe(500);
    expect(rates(s).perClick.toNumber()).toBe(1);
  });

  it('prologBitir: rektörlük başlar, birikim, statlar, Bilgi ve sonYol', () => {
    const s0 = oyna(newGame(0), 'b', 'parlak');
    const s: GameState = { ...s0, chapter: CHAPTERS.length - 1, hikaye: { ...s0.hikaye, iz: { merak: 0, disiplin: 0, cevre: 4, hirs: 30 } } };
    const r = prologBitir(s, FIKSTUR);
    const b = kariyerBirikimi(s, FIKSTUR);
    expect(isRector(r)).toBe(true);
    expect(r.hikaye.birikim).toEqual({ bilgiSn: b.bilgiSn, tik: b.tik });
    expect(rates(r).perSecond.toNumber()).toBeCloseTo(b.bilgiSn * statMultiplier(r) * bilgiCarpani(r));
    expect(r.stats).toEqual({ sevilirlik: clampStat(s.stats.sevilirlik + 4), sayginlik: clampStat(s.stats.sayginlik + 10) });
    expect(r.bilgi.toNumber()).toBeCloseTo(s.bilgi.toNumber() + b.bilgi);
    expect(r.hayat.bilgi.toNumber()).toBeCloseTo(s.hayat.bilgi.toNumber() + b.bilgi);
    expect(r.koleksiyon.hikaye.sonYol).toEqual(s.hikaye.yol);
    // Rektörlük başlangıcı bugünkü kuralla: dünya ilk kez işlediğinde.
    expect(r.hayat.rektorBas).toBeUndefined();
    expect(world(r, 1234).hayat.rektorBas).toBe(1234);
    expect(prologBitir(r, FIKSTUR)).toBe(r);
  });

  it('yalnızca prolog Miras Puanı getirmez', () => {
    const s = newGame(0);
    const iyi: GameState = { ...s, chapter: CHAPTERS.length - 1, miras: { ...s.miras, agac: { kestirme: 8 } }, hikaye: { ...s.hikaye, iz: { merak: 10, disiplin: 10, cevre: 10, hirs: 10 } } };
    expect(mirasKazanci(prologBitir(iyi))).toBe(0);
    expect(mirasKazanci(prologBitir({ ...s, chapter: CHAPTERS.length - 1 }))).toBe(0);
  });

  it('son bölümün bolumBitir\'i prologu bitirir', () => {
    let s: GameState = newGame(0);
    for (let i = 0; i < CHAPTERS.length; i++) s = oyna(s, 'a', 'yeterli');
    expect(isRector(s)).toBe(true);
    expect(s.hikaye.birikim.bilgiSn).toBeGreaterThan(0);
    expect(s.koleksiyon.hikaye.sonYol?.secim['tubitak.secim']).toBe('a');
    expect(Object.keys(s.koleksiyon.hikaye.sonYol!.kademe)).toHaveLength(CHAPTERS.length);
  });
});

describe('hikâye motoru: prologu geçme', () => {
  function elle(secimler: string[], kademeler: Kademe[]): GameState {
    let s: GameState = newGame(0);
    for (let i = 0; i < CHAPTERS.length; i++) s = oyna(s, secimler[i], kademeler[i]);
    return s;
  }
  const SECIM = ['a', 'b', 'a', 'a', 'b', 'b', 'a', 'b'];
  const KADEME: Kademe[] = ['parlak', 'zayif', 'yeterli', 'parlak', 'yeterli', 'zayif', 'parlak', 'yeterli'];

  it('kayıtlı yol yoksa geçilemez; vakıftan sonra (hayat 1) da yol varsa geçilir', () => {
    const s = newGame(0);
    expect(gecilebilir(s)).toBe(false);
    expect(prologuGec(s, FIKSTUR)).toBe(s);
    const yol = { secim: { x: 'y' }, kademe: {} };
    const vakif: GameState = { ...s, miras: { ...s.miras, hayat: 1 }, koleksiyon: { ...s.koleksiyon, hikaye: { ...s.koleksiyon.hikaye, sonYol: yol } } };
    expect(gecilebilir(vakif)).toBe(true);
    expect(gecilebilir({ ...vakif, chapter: CHAPTERS.length })).toBe(false);
  });

  it('baştan geçilen prolog kayıtlı yolu aynen üretir; görülenler değişmez', () => {
    const once = elle(SECIM, KADEME);
    const s = newGame(0);
    const yeni: GameState = { ...s, koleksiyon: { ...s.koleksiyon, hikaye: { ...s.koleksiyon.hikaye, sonYol: once.koleksiyon.hikaye.sonYol } } };
    const g = prologuGec(yeni, FIKSTUR);
    expect(isRector(g)).toBe(true);
    expect(g.hikaye.iz).toEqual(once.hikaye.iz);
    expect(g.hikaye.bayrak).toEqual(once.hikaye.bayrak);
    expect(g.hikaye.tanidik).toEqual(once.hikaye.tanidik);
    expect(g.hikaye.yol).toEqual(once.hikaye.yol);
    expect(g.hikaye.birikim).toEqual(once.hikaye.birikim);
    expect(g.hayat.vicdan).toBe(once.hayat.vicdan);
    expect(g.bilgi.toNumber()).toBeCloseTo(once.bilgi.toNumber());
    expect(g.hikaye.geciliyor).toBe(false);
    expect(g.koleksiyon.hikaye.gorulen).toEqual({});
    expect(g.koleksiyon.hikaye.kapanis).toEqual({});
    expect(g.koleksiyon.hikaye.tanidik).toEqual({});
    expect(g.koleksiyon.hikaye.sonYol).toEqual(once.koleksiyon.hikaye.sonYol);
  });

  it('kilitli kayıtlı seçimde ilk açık seçenek; kademe kaydı yoksa yeterli', () => {
    const s = newGame(0);
    const yol = { secim: { 'eskisehir.secim': 'c' }, kademe: {} };
    const g = prologuGec({ ...s, koleksiyon: { ...s.koleksiyon, hikaye: { ...s.koleksiyon.hikaye, sonYol: yol } } }, FIKSTUR);
    expect(g.hikaye.yol.secim['eskisehir.secim']).toBe('a');
    expect(g.hikaye.yol.kademe['eskisehir.sinav']).toBe('yeterli');
    expect(isRector(g)).toBe(true);
  });

  it('yarıdan geçme o bölümden itibaren kayıtlı yolu uygular', () => {
    const once = elle(SECIM, KADEME);
    let s: GameState = newGame(0);
    s = oyna(s, 'b', 'zayif');
    s = { ...s, koleksiyon: { ...s.koleksiyon, hikaye: { ...s.koleksiyon.hikaye, sonYol: once.koleksiyon.hikaye.sonYol } } };
    const g = prologuGec(s, FIKSTUR);
    expect(g.hikaye.yol.secim['eskisehir.secim']).toBe('b');
    expect(g.hikaye.yol.kademe['eskisehir.sinav']).toBe('zayif');
    expect(g.hikaye.yol.secim['lise.secim']).toBe('b');
    expect(g.hikaye.yol.kademe['odtu.sinav']).toBe('yeterli');
    expect(g.koleksiyon.hikaye.gorulen['lise.giris']).toBeUndefined();
    expect(g.koleksiyon.hikaye.gorulen['eskisehir.giris']).toBe(true);
  });
});

/* ---------------------------------------------------------------- Bağlantılar */

describe('bağlantılar', () => {
  const rektorS = (): GameState => ({ ...newGame(1_000_000, 42), chapter: CHAPTERS.length });
  const izli = (s: GameState, iz: Partial<GameState['hikaye']['iz']>, ek: Partial<GameState['hikaye']> = {}): GameState => ({
    ...s, hikaye: { ...s.hikaye, ...ek, iz: { ...s.hikaye.iz, ...iz } },
  });

  it('hayalet tipi izlerden ve vicdandan', () => {
    const s = newGame(0);
    expect(hayaletTipi({ ...s, hayat: { ...s.hayat, vicdan: -4 } })).toBe('golge');
    expect(hayaletTipi({ ...izli(s, { merak: 5 }), hayat: { ...s.hayat, vicdan: -4 } })).toBe('golge');
    expect(hayaletTipi({ ...izli(s, { merak: 5 }), hayat: { ...s.hayat, vicdan: -3 } })).toBe('hoca');
    expect(hayaletTipi(izli(s, { merak: 3, cevre: 2 }))).toBe('hoca');
    expect(hayaletTipi(izli(s, { cevre: 3 }))).toBe('rehber');
    expect(hayaletTipi(izli(s, { hirs: 3 }))).toBe('talihli');
    expect(hayaletTipi(izli(s, { disiplin: 3 }))).toBe('oncu');
    expect(hayaletTipi(s)).toBe('oncu');
    expect(hayaletTipi(izli(s, { merak: 2, cevre: 2 }))).toBe('hoca');
    expect(hayaletTipi(izli(s, { cevre: 2, hirs: 2, disiplin: 2 }))).toBe('rehber');
    // Eski hayat kartları artık tipi belirlemez.
    expect(hayaletTipi({ ...s, hayat: { ...s.hayat, kartlar: { a: 'sans', b: 'sans' } } })).toBe('oncu');
  });

  it('yeni hayalet bu hayatın yolunu taşır', () => {
    const yol = { secim: { 'eskisehir.secim': 'a' }, kademe: { 'eskisehir.sinav': 'parlak' as Kademe } };
    const s = izli(rektorS(), {}, { yol });
    expect(yeniHayalet(s).yol).toEqual(yol);
  });

  it('hayat kararı kartları ve önizleme tetiği kalktı', () => {
    expect('kararGerekli' in mirasMod).toBe(false);
    expect('kartSec' in mirasMod).toBe(false);
    expect('HAYAT_KARARLARI' in mirasVeri).toBe(false);
    expect('onizlemeTetik' in onizlemeMod).toBe(false);
  });

  it('prologda adım bekleyen kuyruğuna önizleme eklemez', () => {
    const odtu = CHAPTERS.findIndex((c) => c.id === 'odtu');
    const s: GameState = { ...newGame(0), chapter: odtu, chapterEarned: new Decimal(CHAPTERS[odtu].goal) };
    const sonra = step(s, 60_000, 60);
    expect(sonra.koleksiyon.bekleyen.filter((k) => k.startsWith('onizleme:'))).toEqual([]);
  });

  it('eski kayıtta kuyrukta kalmış önizlemeler düşer, Anılar kaydı kalır', () => {
    const s = newGame(0);
    const ham = JSON.parse(serialize({
      ...s, seenScenes: { 'onizleme:odtu-dm': true },
      koleksiyon: { ...s.koleksiyon, bekleyen: ['onizleme:newcastle-firin', 'donum:ilk'] },
    }));
    ham.version = 10;
    const g = deserialize(JSON.stringify(ham))!;
    expect(g.koleksiyon.bekleyen).toEqual(['donum:ilk']);
    expect(aniGoruldu(g, 'onizleme:odtu-dm')).toBe(true);
    expect(anilar().some((a) => a.key === 'onizleme:odtu-dm')).toBe(true);
  });

  it('tanıdıkların kimliği ve rektörlük kartları', () => {
    const ids = Object.keys(TANIDIKLAR).sort();
    expect(ids).toEqual(['burokrat', 'cocukluk', 'danisman', 'gencArastirmaci', 'labArkadasi', 'mutevelli', 'ogretmen', 'rakip']);
    expect(TANIDIKLAR.ogretmen.ad).toBe('Nevzat Durusoy');
    expect(TANIDIKLAR.cocukluk.ad).toBe('Cevdet Tokgöz');
    expect(TANIDIKLAR.gencArastirmaci.bolum).toBe('tubitak');
    const tum = Object.values(TANIDIKLAR).flatMap((t) => t.kartlar);
    expect(new Set(tum.map((k) => k.id)).size).toBe(tum.length);
    for (const [id, t] of Object.entries(TANIDIKLAR)) {
      expect(t.kartlar.length, id).toBeGreaterThanOrEqual(2);
      expect(CHAPTERS.some((c) => c.id === t.bolum), id).toBe(true);
    }
    for (const k of tum) {
      expect(k.id.startsWith('tanidik-'), k.id).toBe(true);
      expect(k.text.length, k.id).toBeLessThanOrEqual(220);
      expect(k.choices.length, k.id).toBeGreaterThanOrEqual(2);
      expect(k.kosul, k.id).toBeDefined();
      expect(EVENTS.some((e) => e.id === k.id), k.id).toBe(false);
      expect(`${k.text} ${k.from} ${k.choices.map((c) => c.label).join(' ')}`, k.id).not.toMatch(/kurgu|\p{Extended_Pictographic}/iu);
    }
    // Bir tanıdık kartı yeni oyunun boş durumunda hiçbir zaman açılmaz.
    expect(tum.filter((k) => kosulTutar(rektorS(), k.kosul)).map((k) => k.id)).toEqual([]);
  });

  it('ilişki 2 iken öğretmen kartları gelen kutusu havuzuna girer, tanımsızken girmez', () => {
    const ogretmenKart = (id: string) => TANIDIKLAR.ogretmen.kartlar.some((k) => k.id === id);
    const bos = rektorS();
    expect(olayHavuzu(bos, 'inbox').some((e) => ogretmenKart(e.id))).toBe(false);
    const dost = izli(bos, {}, { tanidik: { ogretmen: 2 } });
    expect(olayHavuzu(dost, 'inbox').some((e) => ogretmenKart(e.id))).toBe(true);
    // world() gerçekten bu havuzdan çeker.
    let gorulen = false;
    for (let seed = 1; seed < 200 && !gorulen; seed++) {
      let w = world({ ...dost, seed }, 1_000_000);
      w = world(w, 1_000_000 + 30 * 60_000);
      gorulen = w.events.some((e) => ogretmenKart(e.defId));
      expect(world({ ...bos, seed }, 1_000_000).events.some((e) => ogretmenKart(e.defId))).toBe(false);
    }
    expect(gorulen).toBe(true);
  });

  it('düşmanca kart yalnız ilişki −1 ve altındayken gelir', () => {
    const sirala = (s: GameState) => olayHavuzu(s, 'inbox').some((e) => e.id === 'tanidik-ferit-siralama');
    const s = rektorS();
    expect(sirala(s)).toBe(false);
    expect(sirala(izli(s, {}, { tanidik: { rakip: 0 } }))).toBe(false);
    expect(sirala(izli(s, {}, { tanidik: { rakip: -1 } }))).toBe(true);
  });

  it('bayraklı kart; seçilen tanıdık kartı bu hayatta bir daha gelmez', () => {
    const s0 = izli(rektorS(), {}, { bayrak: ['yok.torpil_listesi'] });
    expect(olayHavuzu(s0, 'inbox').some((e) => e.id === 'tanidik-selahattin-liste')).toBe(true);
    const inst = { uid: 900, defId: 'tanidik-selahattin-liste', channel: 'inbox' as const, createdAt: 0 };
    expect(eventDef('tanidik-selahattin-liste')?.from).toBe('İmzasız');
    const once = { ...s0, events: [inst] };
    const sonra = choose(once, 900, 0, 1_000_000);
    expect(sonra.events).toEqual([]);
    expect(sonra.stats.sayginlik).toBe(once.stats.sayginlik + 3);
    expect(olayHavuzu(sonra, 'inbox').some((e) => e.id === 'tanidik-selahattin-liste')).toBe(false);
  });

  it('tanıdık ilişkisi ve bayraklar prolog bitince kalır, yeni hayatta sıfırlanır', () => {
    let s = izli(newGame(0), { cevre: 2 }, { tanidik: { ogretmen: 2 }, bayrak: ['lise.mektup_sozu'] });
    s = { ...s, chapter: CHAPTERS.length - 1, hikaye: { ...s.hikaye, sahne: `${CHAPTERS[CHAPTERS.length - 1].id}.kapanis` } };
    const r = bolumBitir(s, FIKSTUR[CHAPTERS[CHAPTERS.length - 1].id], FIKSTUR);
    expect(isRector(r)).toBe(true);
    expect(r.hikaye.tanidik).toEqual({ ogretmen: 2 });
    expect(r.hikaye.bayrak).toEqual(['lise.mektup_sozu']);
    expect(olayHavuzu(r, 'inbox').some((e) => e.id === 'tanidik-nevzat-okul')).toBe(true);
    const yeni = newGame(5);
    expect(yeni.hikaye.tanidik).toEqual({});
    expect(yeni.hikaye.bayrak).toEqual([]);
  });

  it('bir kanalda aynı anda en çok bir tanıdık kartı bekler', () => {
    const kartMi = (id: string) => TANIDIK_KARTLARI.some((k) => k.id === id);
    const dost = izli(rektorS(), {}, {
      tanidik: { ogretmen: 2, burokrat: 2, labArkadasi: 2, mutevelli: 2, rakip: 2 },
      bayrak: ['lise.mektup_sozu', 'lise.zarf_ihbar', 'yok.torpil_listesi', 'newcastle.veri_temizligi', 'sabanci.kemal_proje'],
    });
    expect(olayHavuzu(dost, 'inbox').filter((e) => kartMi(e.id)).length).toBeGreaterThan(5);
    let enCok = 0;
    for (let seed = 1; seed < 60; seed++) {
      let w = world({ ...dost, seed }, 1_000_000);
      w = world(w, 1_000_000 + 3 * 3600_000);
      for (const ch of ['inbox', 'dm', 'takvim'] as const) {
        enCok = Math.max(enCok, w.events.filter((e) => e.channel === ch && kartMi(e.defId)).length);
      }
    }
    expect(enCok).toBe(1);
  });

  it('süresi dolan tanıdık toplantısı da bu hayatta bir daha gelmez', () => {
    const s0 = world(izli(rektorS(), {}, { tanidik: { danisman: 2 } }), 1_000_000);
    expect(olayHavuzu(s0, 'takvim').some((e) => e.id === 'tanidik-whitfield-ders')).toBe(true);
    const s = {
      ...s0, nextAt: { ...s0.nextAt, takvim: 1_000_000 + 999 * 3600_000 },
      events: [{ uid: 900, defId: 'tanidik-whitfield-ders', channel: 'takvim' as const, createdAt: 1_000_000, expiresAt: 1_000_000 + 60_000 }],
    };
    const sonra = world(s, 1_000_000 + 120_000);
    expect(sonra.events.some((e) => e.uid === 900)).toBe(false);
    expect(sonra.hikaye.bayrak).toContain('rektor.tanidik-whitfield-ders');
    expect(olayHavuzu(sonra, 'takvim').some((e) => e.id === 'tanidik-whitfield-ders')).toBe(false);
  });

  it('Defne laboratuvar kartının fotoğraflı varyantı', () => {
    const lab = (b: string[]) => olayHavuzu(izli(rektorS(), {}, { tanidik: { gencArastirmaci: 2 }, bayrak: b }), 'dm')
      .filter((e) => e.id.startsWith('tanidik-defne-lab')).map((e) => e.id);
    expect(lab(['tubitak.defne_kaldi'])).toEqual(['tanidik-defne-lab']);
    expect(lab(['tubitak.defne_kaldi', 'tubitak.defne_on'])).toEqual(['tanidik-defne-lab-fotograf']);
  });

  it('Temiz el sürerken vicdanı eksiye düşürecek seçenek uyarı taşır, seçilince meydan bozulur', () => {
    const b = FIKSTUR[CHAPTERS[0].id];
    let s = hikayeBaslat(newGame(0), b);
    s = devam(s, b);
    const maca = b.sahneler[1].secenekler!.find((x) => x.id === 'b')!;
    const oku = b.sahneler[1].secenekler!.find((x) => x.id === 'a')!;
    expect(secenekUyarisi(s, maca)).toBeNull();
    s = { ...s, hayat: { ...s.hayat, meydan: 'temiz-el' } };
    expect(secenekUyarisi(s, maca)).toBe('Temiz el bozulur');
    expect(secenekUyarisi(s, oku)).toBeNull();
    // Vicdan payı yetiyorsa uyarı yok; birden çok düşüş payı aşarsa var.
    expect(secenekUyarisi({ ...s, hayat: { ...s.hayat, vicdan: 1 } }, maca)).toBeNull();
    expect(secenekUyarisi({ ...s, hayat: { ...s.hayat, vicdan: 1 } }, { ...maca, etki: { vicdan: -2 } })).toBe('Temiz el bozulur');
    expect(secenekUyarisi({ ...s, hayat: { ...s.hayat, meydanBozuk: true } }, maca)).toBeNull();
    expect(secenekUyarisi({ ...s, hayat: { ...s.hayat, meydan: 'populist' } }, maca)).toBeNull();
    s = secimYap(s, 'b', b);
    expect(s.hayat.vicdan).toBe(-1);
    s = koleksiyonAdim(s, 1000);
    expect(s.hayat.meydanBozuk).toBe(true);
  });

  it('Nurten Hanım\'ın giriş cümlesi yaşanan yola göre değişir', () => {
    const s = rektorS();
    const son = (x: GameState) => {
      const p = rektorGirisi(x);
      expect(p).toHaveLength(2);
      expect(p[0]).toBe(RECTOR_CHAPTER.intro[0]);
      expect(p[1].startsWith(`${ASISTAN} kapıyı çalar: "Hoş geldiniz efendim. Gelen kutunuz, telefonunuz ve takviminiz hazır. `)).toBe(true);
      return p[1];
    };
    expect(rektorGirisi(s)).toEqual(RECTOR_CHAPTER.intro);
    expect(RECTOR_CHAPTER.intro[1]).toBe(`${NURTEN_BAS} ${NURTEN_VARSAYILAN}"`);
    const varyant = new Set([
      son(izli(s, { merak: 3 })),
      son(izli(s, { cevre: 3 })),
      son(izli(s, { hirs: 3 })),
      son({ ...izli(s, { merak: 3 }), hayat: { ...s.hayat, vicdan: -4 } }),
      son(s),
    ]);
    expect(varyant.size).toBe(5);
    expect(son(izli(s, { merak: 3 }))).toContain('okuma salonu');
    expect(son(izli(s, { cevre: 3 }))).toContain('tebrike gelen bir kuyruk');
    expect(son(izli(s, { hirs: 3 }))).toContain('Basın bülteniniz hazır');
    expect(son({ ...s, hayat: { ...s.hayat, vicdan: -4 } })).toContain('imzasız bir zarf');
    // Bayrak varyantı iz varyantından önce gelir; ek cümle bayrakla eklenir.
    const ans = izli(s, { merak: 3 }, { bayrak: ['eskisehir.ansiklopedi_iade_yok', 'lise.tercih_cilt'] });
    expect(son(ans)).toContain('MA–ME cildi hariç');
    expect(son(ans)).toContain('Hangi cildin eksik olduğunu');
    expect(son(izli(s, { merak: 3 }, { bayrak: ['eskisehir.ansiklopedi_iade_yok', 'lise.cilt_iade'] }))).toContain('okuma salonu');
    // "ya da" koşulu: hırs yoksa basın bayrağı da aynı cümleyi verir.
    expect(son(izli(s, {}, { bayrak: ['tubitak.basin'] }))).toContain('Basın bülteniniz hazır');
    // N13: bütün dosyalar + merak.
    expect(son(izli(s, { merak: 3 }, { bayrak: ['tubitak.butun_dosyalar'] }))).toContain('Masa da duydu');
    expect(son(izli(s, { cevre: 3 }, { bayrak: ['tubitak.butun_dosyalar'] }))).toContain('tebrike gelen');
  });
});
