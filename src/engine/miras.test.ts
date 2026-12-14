import { GOREV_SURESI_SAAT, MP_YENI_ESIK, MP_YENI_SON } from '../data/miras';
import { koleksiyonAdim } from './koleksiyon';
import { describe, expect, it } from 'vitest';
import Decimal from 'break_infinity.js';
import { CHAPTERS } from '../data/prolog';
import { MINIGAMES } from '../data/isletme';
import { BASE_OFFLINE_CAP_SECONDS, GameState, Hayalet, newGame } from './state';
import { bolumHedefi, click, isChapterComplete, isRector, rates } from './game';
import { isletmeAc, tlEkle, ihaleBedeli, sermaye } from './isletme';
import { kantinAdim, porsiyonKari, kuyrukSiniri } from './kantin';
import {
  agacAl, agacAlinabilir, agacBedeli, dugumAcik, gorevVer, hayaletSeviyesi, hayaletTipi, kararGerekli, kartSec,
  gorevKalan, mirasKazanci, sansTl, yeniHayat, yeniHayatEngeli,
} from './miras';
import { vakifEngeli } from './vakif';
import { world } from './rektor';
import { beklemeCarpani, gorevKapasitesi, hayaletHizi, prologCarpani, tlCarpani } from './bonus';
import { hayaletAdim } from './hayalet';
import { minigameDurumu } from './minigame';
import { step } from './step';
import { deserialize, serialize } from './save';

function saat(h: number, m = 0): number {
  return new Date(2026, 0, 1, h, m).getTime();
}

/** Rektör, kantin açık, hayatta 1e18 Bilgi ve 1e8 TL kazanılmış. */
function bitmisHayat(): GameState {
  let s: GameState = {
    ...newGame(0),
    chapter: CHAPTERS.length,
    bilgi: new Decimal(1e20),
    stats: { sevilirlik: 80, sayginlik: 80 },
  };
  s = isletmeAc(s, 'kantin');
  return { ...s, hayat: { ...s.hayat, bilgi: new Decimal(1e18), tl: new Decimal(1e8) } };
}

function hayaletli(h: Partial<Hayalet>, yer: 'rektorluk' | 'kantin' | 'arsa' | 'ciftlik'): (s: GameState) => GameState {
  return (s) => {
    const hayalet: Hayalet = { id: 1, hayat: 1, tip: 'oncu', seviye: 1, bilgiLog: 15, tlLog: 8, ...h };
    return { ...s, miras: { ...s.miras, hayaletler: [hayalet], gorev: { [yer]: 1 } } };
  };
}

describe('Miras Puanı', () => {
  it('formül: (18−14)² + (8−4)² = 32, ilk kez görülen son +3', () => {
    expect(mirasKazanci(bitmisHayat())).toBe(32 + MP_YENI_SON);
    const goruldu = { ...bitmisHayat(), koleksiyon: { ...bitmisHayat().koleksiyon, son: { efsane: 1 } } };
    expect(mirasKazanci(goruldu)).toBe(32);
  });
  it('çeşitlilik: üç işletme ×1,9; yeni eşik +2', () => {
    const s = bitmisHayat();
    const uc = { ...s, isletme: { ...s.isletme, acik: { kantin: true, arsa: true, ciftlik: true } }, koleksiyon: { ...s.koleksiyon, son: { efsane: 1 } } };
    expect(mirasKazanci(uc)).toBe(Math.floor(32 * 1.9));
    const esik = { ...uc, hayat: { ...uc.hayat, yeniEsik: ['sev-80'] } };
    expect(mirasKazanci(esik)).toBe(Math.floor(32 * 1.9) + MP_YENI_ESIK);
  });
  it('eşik ilk kez aşılınca kalıcı kaydedilir, ikinci hayatta bonus vermez', () => {
    const s = koleksiyonAdim(bitmisHayat(), 5);
    expect(s.hayat.yeniEsik).toEqual(['sev-80', 'say-80']);
    expect(s.koleksiyon.esik['sev-80']).toBe(5);
    const ikinci = koleksiyonAdim({ ...s, hayat: { ...s.hayat, yeniEsik: [] } }, 6);
    expect(ikinci.hayat.yeniEsik).toEqual([]);
  });
  it('eşiğin altı katkı vermez', () => {
    const s = bitmisHayat();
    expect(mirasKazanci({ ...s, hayat: { ...s.hayat, bilgi: new Decimal(1e10), tl: new Decimal(0) } })).toBe(0);
  });
  it('earn ve tlEkle bu hayatın sayaçlarına yazar', () => {
    let s = newGame(0);
    s = click(s);
    s = tlEkle(s, 50);
    expect(s.hayat.bilgi.toNumber()).toBe(1);
    expect(s.hayat.tl.toNumber()).toBe(50);
  });
  it('rektör değilken, işletme yokken ya da puan yoksa yeni hayat olmaz', () => {
    expect(yeniHayatEngeli(newGame(0))).toBe('rektor');
    const r = { ...bitmisHayat(), isletme: newGame(0).isletme };
    expect(yeniHayatEngeli(r)).toBe('isletme');
    const p = bitmisHayat();
    expect(yeniHayatEngeli({ ...p, hayat: { ...p.hayat, bilgi: new Decimal(1), tl: new Decimal(1) } })).toBe('puan');
    expect(yeniHayatEngeli(bitmisHayat())).toBeNull();
  });
});

describe('yeni hayat', () => {
  it('rektörlük görev süresi dolmadan hayat bitmez, vakıf kurulmaz', () => {
    const bas = 1_000_000;
    const s = { ...bitmisHayat(), lastSeen: bas + 10 * 3600_000, hayat: { ...bitmisHayat().hayat, rektorBas: bas } };
    expect(gorevKalan(s)).toBe((GOREV_SURESI_SAAT - 10) * 3600_000);
    expect(yeniHayatEngeli(s)).toBe('gorev');
    expect(yeniHayat(s, s.lastSeen)).toBe(s);
    expect(vakifEngeli(s)).toBe('gorev');
    const doldu = { ...s, lastSeen: bas + GOREV_SURESI_SAAT * 3600_000 };
    expect(yeniHayatEngeli(doldu)).toBeNull();
    // Eski kayıtlarda başlangıç bilinmez: süre dolmuş sayılır.
    expect(gorevKalan(bitmisHayat())).toBe(0);
  });
  it('rektörlüğe geçişte görev süresi başlar ve kayıtta korunur', () => {
    const s = world(bitmisHayat(), 5000);
    expect(s.hayat.rektorBas).toBe(5000);
    expect(deserialize(serialize(s))?.hayat.rektorBas).toBe(5000);
  });
  it('sıfırlar, MP ve hayalet ekler, kalıcıları tutar', () => {
    const once = { ...bitmisHayat(), seenScenes: { 'eskisehir:intro': true } };
    const s = yeniHayat(once, 1000);
    expect(s.chapter).toBe(0);
    expect(s.bilgi.toNumber()).toBe(0);
    expect(s.tl.toNumber()).toBe(0);
    expect(s.isletme.acik.kantin).toBeFalsy();
    expect(s.owned).toEqual({});
    expect(s.hayat.bilgi.toNumber()).toBe(0);
    expect(s.miras.puan).toBe(32 + MP_YENI_SON);
    expect(s.miras.toplam).toBe(32 + MP_YENI_SON);
    expect(s.miras.hayat).toBe(2);
    expect(s.miras.hayaletler).toHaveLength(1);
    expect(s.miras.gorev.rektorluk).toBe(s.miras.hayaletler[0].id);
    expect(s.seenScenes['eskisehir:intro']).toBe(true);
    expect(s.lastSeen).toBe(1000);
  });
  it('hayalet tipi en çok seçilen karttan, seviye Bilgi ve TL\'den', () => {
    const s = bitmisHayat();
    expect(hayaletTipi(s)).toBe('oncu');
    const k = { ...s, hayat: { ...s.hayat, kartlar: { a: 'sans', b: 'egitim', c: 'sans' } as GameState['hayat']['kartlar'] } };
    expect(hayaletTipi(k)).toBe('talihli');
    // ⌊18⌋ − 10 + ⌊8 / 3⌋ = 10
    expect(hayaletSeviyesi(s)).toBe(10);
  });
  it('ağaç bonusları yeni hayatın başlangıcına uygulanır', () => {
    const s0 = bitmisHayat();
    const s = { ...s0, miras: { ...s0.miras, agac: { halkla: 2, kursu: 1, 'uzun-nobet': 3 } } };
    const y = yeniHayat(s, 0);
    expect(y.stats).toEqual({ sevilirlik: 60, sayginlik: 55 });
    expect(y.offlineCapSeconds).toBe(BASE_OFFLINE_CAP_SECONDS + 3 * 3600);
  });
});

describe('prolog kısalması', () => {
  it('her hayatta %20 kısalır, Kestirme yol ekler, tabanın altına inmez', () => {
    const s = newGame(0);
    expect(prologCarpani(s)).toBe(1);
    const iki = { ...s, miras: { ...s.miras, hayat: 2 } };
    expect(prologCarpani(iki)).toBeCloseTo(0.8);
    expect(bolumHedefi(iki).toNumber()).toBe(Math.ceil(CHAPTERS[0].goal * 0.8));
    const kes = { ...iki, miras: { ...iki.miras, agac: { kestirme: 2 } } };
    expect(prologCarpani(kes)).toBeCloseTo(0.8 * 0.84);
    expect(prologCarpani({ ...s, miras: { ...s.miras, hayat: 40 } })).toBe(0.15);
  });
});

describe('hayat kararları', () => {
  function ikinciHayatBolumSonu(): GameState {
    const s = newGame(0);
    return { ...s, miras: { ...s.miras, hayat: 2 }, chapterEarned: new Decimal(1e6) };
  }
  it('ilk hayatta kart sorulmaz', () => {
    const s = { ...newGame(0), chapterEarned: new Decimal(1e6) };
    expect(isChapterComplete(s)).toBe(true);
    expect(kararGerekli(s)).toBe(false);
  });
  it('kart seçilince bölüm biter ve kart kaydedilir', () => {
    const s = ikinciHayatBolumSonu();
    expect(kararGerekli(s)).toBe(true);
    const k = kartSec(s, 'egitim');
    expect(k.chapter).toBe(1);
    expect(k.hayat.kartlar.eskisehir).toBe('egitim');
  });
  // Task 3: hikâye motoruyla yeniden yazılacak
  it.skip('eğitim Bilgi, mentor tık ve saygınlık verir', () => {
    const s = { ...ikinciHayatBolumSonu(), owned: { [CHAPTERS[0].upgrades.find((u) => u.kind === 'auto')!.id]: 1 } };
    const once = rates(s);
    const e = kartSec(s, 'egitim');
    expect(rates(e).perSecond.toNumber()).toBeCloseTo(once.perSecond.toNumber() * 1.25);
    const m = kartSec(s, 'mentor');
    expect(rates(m).perClick.toNumber()).toBeCloseTo(once.perClick.toNumber() * 1.5);
    expect(m.stats.sayginlik).toBe(53);
  });
  it('şans TL verir, karanlık vicdanı düşürür', () => {
    const s = ikinciHayatBolumSonu();
    const sn = kartSec(s, 'sans');
    expect(sn.tl.toNumber()).toBe(sansTl(0));
    expect(sn.stats.sevilirlik).toBe(53);
    const k = kartSec(s, 'karanlik');
    expect(k.hayat.vicdan).toBe(-1);
    expect(k.stats.sevilirlik).toBe(47);
  });
});

describe('kalıcı ağaç', () => {
  function puanli(p: number): GameState {
    const s = newGame(0);
    return { ...s, miras: { ...s.miras, puan: p } };
  }
  it('dalın ilk düğümü açık, sonraki öncekini ister, gölge kilitli', () => {
    const s = puanli(100);
    expect(dugumAcik(s, 'hizli-okuma')).toBe(true);
    expect(dugumAcik(s, 'kestirme')).toBe(false);
    expect(dugumAcik(agacAl(s, 'hizli-okuma'), 'kestirme')).toBe(true);
    expect(dugumAcik(s, 'kayit-disi')).toBe(false);
  });
  it('bedel seviyeyle artar, puan düşer', () => {
    let s = puanli(10);
    const b0 = agacBedeli(s, 'hizli-okuma');
    s = agacAl(s, 'hizli-okuma');
    expect(s.miras.puan).toBe(10 - b0);
    expect(agacBedeli(s, 'hizli-okuma')).toBeGreaterThan(b0);
    expect(agacAlinabilir(puanli(0), 'hizli-okuma')).toBe(false);
  });
  it('Uzun nöbet çevrimdışı limiti hemen uzatır', () => {
    let s = agacAl(puanli(100), 'hizli-okuma');
    s = agacAl(s, 'kestirme');
    s = agacAl(s, 'uzun-nobet');
    expect(s.offlineCapSeconds).toBe(BASE_OFFLINE_CAP_SECONDS + 3600);
  });
  it('İş dalı: ihale ucuzlar, sermaye ve kâr artar, kuyruk büyür', () => {
    const r = bitmisHayat();
    const s = { ...r, miras: { ...r.miras, agac: { sermaye: 1, ticaret: 1, komisyon: 1, pazarlik: 1, salon: 1 } } };
    expect(ihaleBedeli(s, 'arsa')).toBe(Math.floor(ihaleBedeli(r, 'arsa') * 0.85));
    expect(sermaye(s, 'arsa')).toBe(sermaye(r, 'arsa') * 2);
    expect(porsiyonKari(s)).toBeCloseTo(porsiyonKari(r) * 1.1 * 1.2);
    expect(kuyrukSiniri(s)).toBeCloseTo(kuyrukSiniri(r) * 1.25);
  });
});

describe('hayaletler', () => {
  it('görev kapasitesi 1 + Hayalet ofisi', () => {
    let s = newGame(0);
    const h = (id: number): Hayalet => ({ id, hayat: id, tip: 'oncu', seviye: 1, bilgiLog: 0, tlLog: 0 });
    s = { ...s, miras: { ...s.miras, hayaletler: [h(1), h(2)] } };
    expect(gorevKapasitesi(s)).toBe(1);
    s = gorevVer(s, 'kantin', 1);
    expect(s.miras.gorev).toEqual({ kantin: 1 });
    expect(gorevVer(s, 'arsa', 2)).toBe(s);
    // Aynı hayalet taşınabilir.
    expect(gorevVer(s, 'arsa', 1).miras.gorev).toEqual({ arsa: 1 });
    const ofis = { ...s, miras: { ...s.miras, agac: { ofis: 1 } } };
    expect(gorevVer(ofis, 'arsa', 2).miras.gorev).toEqual({ kantin: 1, arsa: 2 });
  });
  it('rektörlük hayaleti prologda da Bilgi kazandırır', () => {
    const s = hayaletli({ seviye: 2 }, 'rektorluk')(newGame(0));
    expect(hayaletHizi(s, 'rektorluk')).toBe(1);
    const n = hayaletAdim(s, 0, 10);
    expect(n.bilgi.toNumber()).toBeCloseTo(10);
  });
  it('Hoca iki kat hızlı, Rehber geliri iki kat artırır', () => {
    const s = bitmisHayat();
    expect(hayaletHizi(hayaletli({ tip: 'hoca', seviye: 2 }, 'kantin')(s), 'kantin')).toBe(2);
    expect(tlCarpani(hayaletli({ tip: 'oncu', seviye: 3 }, 'kantin')(s), 'kantin')).toBeCloseTo(1.3);
    expect(tlCarpani(hayaletli({ tip: 'rehber', seviye: 3 }, 'kantin')(s), 'kantin')).toBeCloseTo(1.6);
  });
  it('kantin hayaleti kuyruğu servis eder', () => {
    let s = hayaletli({ seviye: 4 }, 'kantin')(bitmisHayat());
    s = { ...s, isletme: { ...s.isletme, kantin: { ...s.isletme.kantin, kuyruk: 10 } } };
    const n = hayaletAdim(s, saat(12), 1);
    expect(n.isletme.kantin.kuyruk).toBeLessThan(10);
    expect(n.tl.gt(s.tl)).toBe(true);
  });
  it('step hayaleti çalıştırır (görev yoksa etkisiz)', () => {
    const s = hayaletli({ seviye: 2 }, 'rektorluk')(newGame(0));
    const n = step(s, 10_000, 10);
    expect(n.bilgi.toNumber()).toBeCloseTo(10);
    expect(step(newGame(0), 10_000, 10).bilgi.toNumber()).toBe(0);
  });
  it('minigame beklemesi kısalır, Talihli pencereyi uzatır', () => {
    const evrak = MINIGAMES.find((m) => m.mekan === 'rektorluk')!;
    const r = bitmisHayat();
    const s = hayaletli({ tip: 'oncu', seviye: 5 }, 'rektorluk')(r);
    expect(beklemeCarpani(s, 'rektorluk')).toBeCloseTo(0.7);
    const p = evrak.pencereler[0];
    const t = hayaletli({ tip: 'talihli', seviye: 3 }, 'rektorluk')(r);
    const sonra = saat(Math.floor((p.bit + 20) / 60), (p.bit + 20) % 60);
    const dr = minigameDurumu(r, evrak, sonra);
    const dt = minigameDurumu(t, evrak, sonra);
    expect(dr.acik && dr.pencere).toBeFalsy();
    expect(dt.acik && dt.pencere).toBeTruthy();
  });
});

describe('kayıt v5', () => {
  it('miras ve hayat gidip gelir', () => {
    const s = yeniHayat(bitmisHayat(), 0);
    const k = kartSec({ ...s, chapterEarned: new Decimal(1e6) }, 'mentor');
    const d = deserialize(serialize(k))!;
    expect(d.miras).toEqual(k.miras);
    expect(d.hayat.kartlar).toEqual({ eskisehir: 'mentor' });
    expect(d.hayat.bilgi.eq(k.hayat.bilgi)).toBe(true);
  });
  it('v4 kaydı birinci hayat olur, sayaçlar mevcut Bilgi ve TL\'den başlar', () => {
    const raw = JSON.parse(serialize(bitmisHayat()));
    delete raw.miras;
    delete raw.hayat;
    raw.version = 4;
    raw.bilgi = '5e14';
    const d = deserialize(JSON.stringify(raw))!;
    expect(d.miras.hayat).toBe(1);
    expect(d.hayat.bilgi.toNumber()).toBe(5e14);
    expect(isRector(d)).toBe(true);
  });
});

describe('kantin adımı çarpanlarla', () => {
  it('Ticaret odası kantinin TL akışını artırır', () => {
    const r = bitmisHayat();
    const s = { ...r, miras: { ...r.miras, agac: { ticaret: 5 } } };
    const a = kantinAdim(r, saat(12), 60).tl.sub(r.tl).toNumber();
    const b = kantinAdim(s, saat(12), 60).tl.sub(s.tl).toNumber();
    expect(b).toBeCloseTo(a * 2);
  });
});
