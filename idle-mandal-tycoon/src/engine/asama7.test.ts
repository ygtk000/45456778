import { describe, expect, it } from 'vitest';
import Decimal from 'break_infinity.js';
import { CHAPTERS } from '../data/prolog';
import { PROJE_SAYISI, YOL_ESIK } from '../data/yol';
import { MEYDAN_HEDEF, ROZETLER, ROZET_ETKI } from '../data/koleksiyon';
import { GameState, newGame } from './state';
import { isletmeAc, tlEkle } from './isletme';
import { cevrimdisiLimit, katmanBilgiCarpani, katmanTlCarpani, yolPasifi } from './bonus';
import {
  bitenProje, donemHisse, nisanKazanci, projeBaslat, projeBedeli, projeEngeli, projeSuresi, sonsuzMu, yolAdim, yolDugumAl,
  yolDugumBedeli, yolEngeli, yolKur, yolSecilebilir, yolSartiSaglaniyor,
} from './yol';
import {
  anilar, hayatSonu, koleksiyonAdim, koleksiyonSahnesi, meydanHedefi, rozetSarti, sahneGosterildi, sonuKaydet,
} from './koleksiyon';
import { baslangicStatlari, mirasKazanci, yeniHayat } from './miras';
import { holdingKur } from './holding';
import { vakifKur } from './vakif';
import { katmanAcik, minigame, minigameBitir } from './minigame';
import { step } from './step';
import { rates } from './game';
import { deserialize, serialize } from './save';

const T0 = new Date(2026, 9, 1, 12, 0).getTime();
const SAAT = 3_600_000;

/** Rektör, kantin açık, bol TL ve Bilgi, iyi statlar. */
function rektor(): GameState {
  let s: GameState = {
    ...newGame(0), chapter: CHAPTERS.length, bilgi: new Decimal(1e20), stats: { sevilirlik: 70, sayginlik: 70 },
  };
  s = isletmeAc(s, 'kantin');
  return tlEkle(s, 1e9);
}

/** Holding kurulmuş ve bu dönem yol için yeterli Hisse birikmiş. */
function yolaHazir(): GameState {
  const s = rektor();
  return { ...s, holding: { ...s.holding, sayi: 2, hisse: 5, toplam: 80, donem: 70 } };
}

describe('Üç yol: kuruluş', () => {
  it('holding olmadan ya da Hisse yetmezken kurulamaz', () => {
    expect(yolEngeli(rektor())).toBe('holding');
    const az = { ...yolaHazir(), holding: { ...yolaHazir().holding, donem: YOL_ESIK - 20 } };
    expect(yolEngeli(az)).toBe('puan');
    expect(yolEngeli(yolaHazir())).toBe(null);
  });

  it('Nişan dönem Hissesinin karekökü', () => {
    const s = yolaHazir();
    expect(nisanKazanci(s)).toBe(Math.floor(Math.sqrt(donemHisse(s))));
  });

  it('yol şartları: uluslararası statlar, bilim Ar-Ge, gölge vicdan', () => {
    const s = yolaHazir();
    expect(yolSartiSaglaniyor(s, 'uluslararasi')).toBe(true);
    expect(yolSartiSaglaniyor(s, 'bilim')).toBe(false);
    expect(yolSartiSaglaniyor(s, 'golge')).toBe(false);
    const arge: Record<string, boolean> = {};
    for (let i = 0; i < 6; i++) arge[`x${i}`] = true;
    expect(yolSartiSaglaniyor({ ...s, isletme: { ...s.isletme, arge } }, 'bilim')).toBe(true);
    const kara = { ...s, hayat: { ...s.hayat, vicdan: -6 } };
    expect(yolSartiSaglaniyor(kara, 'golge')).toBe(true);
    expect(yolSartiSaglaniyor(kara, 'uluslararasi')).toBe(false);
  });

  it('şartı sağlanmayan yol seçilemez', () => {
    const s = yolaHazir();
    expect(yolKur(s, 'golge', T0)).toBe(s);
  });

  it('kuruluş holding ve altını sıfırlar; yol, koleksiyon ve toplamlar kalır', () => {
    let s = yolaHazir();
    s = { ...s, vakif: { ...s.vakif, emekli: 7, toplam: 40 }, koleksiyon: { ...s.koleksiyon, rozet: { koltuk: 1 } } };
    const nisan = nisanKazanci(s);
    const y = yolKur(s, 'uluslararasi', T0);
    expect(y.yol.sayi).toBe(1);
    expect(y.yol.nisan).toBe(nisan);
    expect(y.yol.secili).toBe('uluslararasi');
    expect(y.yol.acik.uluslararasi).toBe(true);
    expect(y.holding.sayi).toBe(0);
    expect(y.holding.hisse).toBe(0);
    expect(y.holding.donem).toBe(0);
    expect(y.holding.toplam).toBeGreaterThanOrEqual(80);
    expect(y.vakif.emekli).toBeGreaterThanOrEqual(7);
    expect(y.vakif.toplam).toBeGreaterThanOrEqual(40);
    expect(y.koleksiyon.rozet.koltuk).toBe(1);
    expect(y.chapter).toBe(0);
    expect(y.tl.eq(0)).toBe(true);
    // Hayatın sonu kaydedildi ve sahnesi kuyrukta.
    expect(Object.values(y.koleksiyon.son).reduce((a, b) => a! + b!, 0)).toBe(1);
    expect(y.koleksiyon.bekleyen.some((k) => k.startsWith('son:'))).toBe(true);
  });

  it('ikinci yolda holding şartı aranmaz; açılmış yol kalıcıdır', () => {
    const y = yolKur(yolaHazir(), 'uluslararasi', T0);
    const sonra = { ...y, chapter: CHAPTERS.length, stats: { sevilirlik: 10, sayginlik: 10 }, holding: { ...y.holding, donem: 70 } };
    expect(yolEngeli(sonra)).toBe(null);
    expect(yolSecilebilir(sonra, 'uluslararasi')).toBe(true);
  });
});

describe('Üç yol: ağaç ve pasif', () => {
  it('Nişan ağacı bedeli büyür, etkisi çarpanlara yansır', () => {
    let s = { ...rektor(), yol: { ...rektor().yol, nisan: 10 } };
    const once = katmanBilgiCarpani(s);
    const b1 = yolDugumBedeli(s, 'erasmus');
    s = yolDugumAl(s, 'erasmus');
    expect(s.yol.nisan).toBe(10 - b1);
    expect(yolDugumBedeli(s, 'erasmus')).toBeGreaterThan(b1);
    expect(katmanBilgiCarpani(s) / once).toBeCloseTo(1.25, 5);
  });

  it('Kalkan çevrimdışı limiti uzatır', () => {
    const s = { ...rektor(), yol: { ...rektor().yol, agac: { kalkan: 2 } } };
    expect(cevrimdisiLimit(s) - cevrimdisiLimit(rektor())).toBe(4 * 3600);
  });

  it('pasif yalnızca seçili yolda, seviyeyle büyür', () => {
    const s = rektor();
    const g = { ...s, yol: { ...s.yol, secili: 'golge' as const, proje: { golge: 2, bilim: 5 } } };
    expect(yolPasifi(g)).toEqual({ bilgi: 1, tl: 1 + 0.6 * 2 });
    expect(katmanTlCarpani(g, 'kantin') / katmanTlCarpani(s, 'kantin')).toBeCloseTo(2.2, 5);
  });
});

describe('Üç yol: projeler, final ve sonsuz mod', () => {
  function yolda(): GameState {
    // Uluslararası yolu kurulur, sonra yeniden rektör ve bol TL.
    const u = yolKur(yolaHazir(), 'uluslararasi', T0);
    return tlEkle({ ...u, chapter: CHAPTERS.length, stats: { sevilirlik: 70, sayginlik: 70 } }, 1e30);
  }

  it('proje bedeli ve süresi sırayla artar', () => {
    const s = yolda();
    expect(projeBedeli(s, 'uluslararasi')).toBe(1e8);
    expect(projeSuresi(s, 'uluslararasi')).toBe(3600);
    const iki = { ...s, yol: { ...s.yol, proje: { uluslararasi: 2 } } };
    expect(projeBedeli(iki, 'uluslararasi')).toBe(1e10);
    expect(projeSuresi(iki, 'uluslararasi')).toBe(Math.round(3600 * 1.5 ** 2));
  });

  it('proje TL alır, süre dolunca biter, anı ve eşya verir', () => {
    let s: GameState = { ...yolda(), tl: new Decimal(5e8) };
    const tl = s.tl;
    s = projeBaslat(s, T0);
    expect(s.yol.suren).not.toBe(null);
    expect(s.tl.lt(tl)).toBe(true);
    expect(projeEngeli(s)).toBe('suruyor');
    expect(yolAdim(s, T0 + 10_000)).toBe(s);
    s = yolAdim(s, T0 + SAAT + 1);
    expect(bitenProje(s, 'uluslararasi')).toBe(1);
    expect(s.yol.suren).toBe(null);
    expect(s.koleksiyon.bekleyen).toContain('proje:uluslararasi:0');
  });

  it('süren proje katman sıfırlamasında kalır', () => {
    let s = projeBaslat(yolda(), T0);
    s = { ...s, holding: { ...s.holding, donem: 70 } };
    const k = yolKur(s, 'uluslararasi', T0 + 1000);
    expect(k.yol.suren).toEqual(s.yol.suren);
  });

  it('sekizinci proje final verir (vicdana göre), sonra sonsuz mod', () => {
    let s = yolda();
    s = { ...s, yol: { ...s.yol, proje: { uluslararasi: PROJE_SAYISI - 1 } } };
    s = yolAdim(projeBaslat(s, T0), T0 + 100 * SAAT);
    expect(s.yol.final.uluslararasi).toBe('iyi');
    expect(s.koleksiyon.bekleyen).toContain('final:uluslararasi:iyi');
    expect(sonsuzMu(s, 'uluslararasi')).toBe(true);
    s = yolAdim(projeBaslat(s, T0 + 100 * SAAT), T0 + 200 * SAAT);
    expect(s.yol.sonsuz.uluslararasi).toBe(1);
  });

  it('karanlık vicdanla karanlık final', () => {
    let s = yolda();
    s = { ...s, hayat: { ...s.hayat, vicdan: -3 }, yol: { ...s.yol, proje: { uluslararasi: PROJE_SAYISI - 1 } } };
    s = yolAdim(projeBaslat(s, T0), T0 + 100 * SAAT);
    expect(s.yol.final.uluslararasi).toBe('karanlik');
  });
});

describe('Yol minigame\'leri', () => {
  it('yalnızca seçili yolun oyunu açık', () => {
    const s = { ...rektor(), yol: { ...rektor().yol, secili: 'bilim' as const } };
    expect(katmanAcik(s, minigame('hakem'))).toBe(true);
    expect(katmanAcik(s, minigame('zirve'))).toBe(false);
    expect(katmanAcik(s, minigame('gece'))).toBe(false);
  });
  it('gece vardiyası kara kasaya yazar', () => {
    const s = { ...rektor(), yol: { ...rektor().yol, secili: 'golge' as const } };
    const r = minigameBitir(s, 'gece', 3, T0);
    expect(r.odul).toBeGreaterThan(0);
    expect(r.state.golge.kara).toBeCloseTo(s.golge.kara + r.odul, 3);
    expect(r.state.tl.eq(s.tl)).toBe(true);
  });
  it('hakem masası Bilgi verir', () => {
    const s = { ...rektor(), yol: { ...rektor().yol, secili: 'bilim' as const } };
    const r = minigameBitir(s, 'hakem', 2, T0);
    expect(r.odul).toBeCloseTo(rates(s).perSecond.toNumber() * minigame('hakem').odulSaniye * 2, 3);
    expect(r.state.bilgi.gte(s.bilgi)).toBe(true);
  });
});

describe('Hikâye sonları', () => {
  const ile = (sev: number, say: number, vicdan = 0) => ({ ...rektor(), stats: { sevilirlik: sev, sayginlik: say }, hayat: { ...rektor().hayat, vicdan } });
  it('statlara ve vicdana göre son', () => {
    expect(hayatSonu(ile(90, 90, -12))).toBe('golgede');
    expect(hayatSonu(ile(85, 85))).toBe('efsane');
    expect(hayatSonu(ile(50, 50, 12))).toBe('temiz');
    expect(hayatSonu(ile(85, 30))).toBe('halkin');
    expect(hayatSonu(ile(30, 85))).toBe('fildisi');
    expect(hayatSonu(ile(20, 65))).toBe('korkulan');
    expect(hayatSonu(ile(20, 20))).toBe('unutulan');
    expect(hayatSonu(ile(55, 55))).toBe('dengeli');
  });
  it('yeni hayat, vakıf ve holding sonu kaydeder', () => {
    let s = tlEkle(rektor(), 1e20);
    s = { ...s, hayat: { ...s.hayat, bilgi: new Decimal(1e20), tl: new Decimal(1e20) } };
    expect(mirasKazanci(s)).toBeGreaterThan(0);
    const h = yeniHayat(s, T0);
    expect(h.koleksiyon.son.dengeli).toBe(1);
    expect(h.koleksiyon.bekleyen).toContain('son:dengeli');
    const v = vakifKur({ ...s, miras: { ...s.miras, donem: 1e6 } }, T0);
    expect(v.koleksiyon.son.dengeli).toBe(1);
    const hk = holdingKur({ ...s, miras: { ...s.miras, donem: 1e6 }, vakif: { ...s.vakif, donem: 1e3 } }, T0);
    expect(hk.koleksiyon.son.dengeli).toBe(1);
  });
  it('prologda son yazılmaz', () => {
    const s = newGame(0);
    expect(sonuKaydet(s)).toBe(s);
  });
  it('sahneler kuyruktan düşer ve metinleri var', () => {
    const s = sonuKaydet(rektor());
    const key = s.koleksiyon.bekleyen[0];
    expect(koleksiyonSahnesi(key)?.pages.length).toBeGreaterThan(0);
    expect(sahneGosterildi(s, key).koleksiyon.bekleyen).toEqual([]);
    for (const a of anilar().filter((x) => !x.key.endsWith(':intro'))) expect(koleksiyonSahnesi(a.key)).not.toBe(null);
  });
});

describe('Meydan okumalar', () => {
  function meydanli(id: 'temiz-el' | 'sadece-isletme' | 'populist' | 'evil'): GameState {
    const s = rektor();
    return { ...s, hayat: { ...s.hayat, meydan: id }, miras: { ...s.miras, toplam: 5 } };
  }

  it('yeni hayat seçilen meydanla başlar (ilk MP sonrası)', () => {
    let s = tlEkle(rektor(), 1e20);
    s = { ...s, hayat: { ...s.hayat, bilgi: new Decimal(1e20), tl: new Decimal(1e20) } };
    const ilk = yeniHayat(s, T0, 'populist');
    expect(ilk.hayat.meydan).toBe(null);
    const ikinci = yeniHayat({ ...s, miras: { ...s.miras, toplam: 3 } }, T0, 'populist');
    expect(ikinci.hayat.meydan).toBe('populist');
  });

  it('kural rektörlük Bilgisini düşürür', () => {
    const s = meydanli('sadece-isletme');
    expect(katmanBilgiCarpani(s) / katmanBilgiCarpani(rektor())).toBeCloseTo(0.25, 5);
  });

  it('temiz el vicdan eksiye inince bozulur', () => {
    const s = meydanli('temiz-el');
    const k = koleksiyonAdim({ ...s, hayat: { ...s.hayat, vicdan: -1 } }, T0);
    expect(k.hayat.meydanBozuk).toBe(true);
    expect(koleksiyonAdim(k, T0).koleksiyon.meydan['temiz-el']).toBeUndefined();
  });

  it('hedef tutunca tamamlanır, ödül kalıcı', () => {
    let s = meydanli('populist');
    s = { ...s, stats: { sevilirlik: MEYDAN_HEDEF.populistSev, sayginlik: 20 } };
    expect(meydanHedefi(s, 'populist')).toBe(true);
    const k = koleksiyonAdim(s, T0);
    expect(k.koleksiyon.meydan.populist).toBe(T0);
    expect(k.koleksiyon.bekleyen).toContain('meydan:populist');
    expect(baslangicStatlari(k).sevilirlik - baslangicStatlari(s).sevilirlik).toBe(10);
  });

  it('evil mandal üç şart ister', () => {
    let s = meydanli('evil');
    s = { ...s, stats: { sevilirlik: 15, sayginlik: 15 }, hayat: { ...s.hayat, vicdan: -5 } };
    expect(meydanHedefi(s, 'evil')).toBe(false);
    expect(meydanHedefi({ ...s, hayat: { ...s.hayat, vicdan: -11 } }, 'evil')).toBe(true);
  });
});

describe('Rozetler ve dönüm noktaları', () => {
  it('rozet kazanılınca bütün kazanca %2 ekler', () => {
    const s = rektor();
    expect(rozetSarti(s, 'koltuk')).toBe(true);
    const k = koleksiyonAdim(s, T0);
    expect(k.koleksiyon.rozet.koltuk).toBe(T0);
    const n = Object.keys(k.koleksiyon.rozet).length;
    expect(katmanBilgiCarpani(k) / katmanBilgiCarpani(s)).toBeCloseTo(1 + ROZET_ETKI * n, 5);
  });
  it('rozet listesi benzersiz', () => {
    expect(new Set(ROZETLER.map((r) => r.id)).size).toBe(ROZETLER.length);
  });
  it('dönüm noktası bir kez kuyruğa girer', () => {
    const s = { ...rektor(), stats: { sevilirlik: 95, sayginlik: 50 } };
    const k = koleksiyonAdim(s, T0);
    expect(k.koleksiyon.bekleyen).toContain('donum:sevilen');
    const tekrar = koleksiyonAdim(k, T0 + 1);
    expect(tekrar.koleksiyon.bekleyen.filter((x) => x === 'donum:sevilen').length).toBe(1);
    const goruldu = { ...sahneGosterildi(k, 'donum:sevilen'), seenScenes: { ...k.seenScenes, 'donum:sevilen': true } };
    expect(koleksiyonAdim(goruldu, T0 + 2).koleksiyon.bekleyen).not.toContain('donum:sevilen');
  });
  it('prologda dönüm noktası yok', () => {
    const s = { ...newGame(0), stats: { sevilirlik: 99, sayginlik: 99 } };
    expect(koleksiyonAdim(s, T0).koleksiyon.bekleyen).toEqual([]);
  });
  it('canlı adım koleksiyonu da ilerletir', () => {
    const s = step(rektor(), T0, 1);
    expect(s.koleksiyon.rozet.koltuk).toBe(T0);
  });
});

describe('Kayıt sürüm 8', () => {
  it('yol ve koleksiyon gidip gelir', () => {
    let s = yolKur(yolaHazir(), 'uluslararasi', T0);
    s = { ...s, hayat: { ...s.hayat, meydan: 'evil', meydanBozuk: true } };
    const d = deserialize(serialize(s))!;
    expect(d.yol).toEqual(s.yol);
    expect(d.koleksiyon).toEqual(s.koleksiyon);
    expect(d.hayat.meydan).toBe('evil');
    expect(d.hayat.meydanBozuk).toBe(true);
  });
  it('sürüm 7 kaydı: holding dönemi toplamdan başlar, yol ve koleksiyon boş', () => {
    const s = yolaHazir();
    const raw = JSON.parse(serialize(s));
    raw.version = 7;
    delete raw.yol;
    delete raw.koleksiyon;
    delete raw.holding.donem;
    delete raw.hayat.meydan;
    const d = deserialize(JSON.stringify(raw))!;
    expect(d.holding.donem).toBe(80);
    expect(d.yol.sayi).toBe(0);
    expect(d.koleksiyon.bekleyen).toEqual([]);
    expect(d.hayat.meydan).toBe(null);
  });
});
