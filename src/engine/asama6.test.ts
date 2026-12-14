import { describe, expect, it } from 'vitest';
import Decimal from 'break_infinity.js';
import { CHAPTERS } from '../data/prolog';
import { HOLDING_ESIK, KURUL_ARALIK } from '../data/holding';
import { OLCEK, SIPARIS_AKTIF, YURT_ADIL_FIYAT, YURT_ODA_KAT } from '../data/isletme2';
import { ISLETMELER } from '../data/isletme';
import { KONTENJAN, VAKIF_ESIK } from '../data/vakif';
import { GameState, newGame } from './state';
import { acilabilir, argeVar, isletmeAc, satinAlmaBedeli, tlEkle, tumArge } from './isletme';
import { emekliCarpani, katmanTlCarpani, tlCarpani } from './bonus';
import { isletmeGeliri, temizGelir } from './gelir';
import { adilFiyat, blokEkle, doluluk, fiyatAyarla, hizmetAl, katEkle, odaSayisi, odaTuru, yurtAdim, yurtGelirSaniye } from './yurt';
import { firiniYukle, kalite, seramikAdim, sicaklikAyarla, siparisKabul, uretimHizi, urunSec } from './seramik';
import { asamaYatir, girisimKur, mentorluk, muhendisAl, muhendisAta, teknokentAdim } from './teknokent';
import { basariOlasiligi, firlat, firlatmaEngeli, montaj, pencere, pencereHavasi, uzayAdim } from './uzay';
import {
  bursiyerYerlestir, donemMp, kampanyaBaslat, kontenjan, mezuniyetSuresi, mutevelliAl, vakifAdim, vakifBagis, vakifEngeli,
  vakifKazanci, vakifKur,
} from './vakif';
import {
  birlesmeBedeli, birlesmeYap, birlesme, holdingAdim, holdingEngeli, holdingKur, hisseKazanci, kurulKartSec, yonetimAl,
} from './holding';
import { minigameBitir, minigameDurumu, minigame } from './minigame';
import { yeniHayat } from './miras';
import { step } from './step';
import { deserialize, serialize } from './save';

const T0 = new Date(2026, 9, 1, 12, 0).getTime();
const SAAT = 3_600_000;

/** Rektör, kantin açık, bol TL ve Bilgi. */
function rektor(): GameState {
  let s: GameState = { ...newGame(0), chapter: CHAPTERS.length, bilgi: new Decimal(1e20), stats: { sevilirlik: 70, sayginlik: 70 } };
  s = isletmeAc(s, 'kantin');
  return tlEkle(s, 1e13);
}

/** Holding kurulmuş, dört şirket açık. */
function holdingli(): GameState {
  let s = rektor();
  s = { ...s, holding: { ...s.holding, sayi: 1 } };
  for (const id of ['yurt', 'seramik', 'teknokent', 'uzay'] as const) s = isletmeAc(s, id);
  return s;
}

describe('Holding şirketleri satın alma', () => {
  it('holding kurulmadan satın alınamaz; sonra TL ile alınır', () => {
    const s = rektor();
    expect(acilabilir(s, 'yurt')).toBe(false);
    const h = { ...s, holding: { ...s.holding, sayi: 1 } };
    expect(acilabilir(h, 'yurt')).toBe(true);
    const a = isletmeAc(h, 'yurt');
    expect(a.isletme.acik.yurt).toBe(true);
    expect(a.bilgi.eq(h.bilgi)).toBe(true);
    expect(a.tl.lt(h.tl)).toBe(true);
  });
  it('Satın alma ekibi bedeli düşürür', () => {
    const s = { ...rektor(), holding: { ...rektor().holding, sayi: 1, agac: { 'satin-alma': 2 } } };
    expect(satinAlmaBedeli(s, 'uzay')).toBeLessThan(ISLETMELER.find((i) => i.id === 'uzay')!.bedel);
  });
  it('Ar-Ge listesi yeni işletmeleri içerir', () => {
    expect(tumArge().some((a) => a.id === 'tunel-firin')).toBe(true);
  });
});

describe('Özel yurt', () => {
  it('merdiven öncesi kayıtta yurt ücreti yeni birime taşınır', () => {
    const s = holdingli();
    const eski = { ...s, isletme: { ...s.isletme, yurt: { ...s.isletme.yurt, fiyat: 1200 } } };
    expect(deserialize(serialize(eski))!.isletme.yurt.fiyat).toBe(1200 * OLCEK.yurt);
    expect(deserialize(serialize(s))!.isletme.yurt.fiyat).toBe(s.isletme.yurt.fiyat);
  });
  it('kat ve blok oda ekler; fiyat doluluğu düşürür', () => {
    let s = holdingli();
    const oda = odaSayisi(s);
    s = katEkle(s, 0);
    expect(odaSayisi(s)).toBe(oda + YURT_ODA_KAT);
    s = blokEkle(s);
    expect(s.isletme.yurt.bloklar).toHaveLength(2);
    const ucuz = doluluk(fiyatAyarla(s, 500 * OLCEK.yurt), T0);
    const pahali = doluluk(fiyatAyarla(s, 3000 * OLCEK.yurt), T0);
    expect(ucuz).toBeGreaterThan(pahali);
  });
  it('hizmetler adil fiyatı artırır; gelir akar; yaz tatilinde talep düşer', () => {
    let s = holdingli();
    expect(adilFiyat(s)).toBe(YURT_ADIL_FIYAT);
    s = hizmetAl(s, 'wifi');
    expect(adilFiyat(s)).toBeGreaterThan(YURT_ADIL_FIYAT);
    expect(yurtGelirSaniye(s, T0)).toBeGreaterThan(0);
    const temmuz = new Date(2026, 6, 15, 12).getTime();
    expect(doluluk(s, temmuz)).toBeLessThan(doluluk(s, T0));
    const tl = s.tl;
    s = yurtAdim(s, T0, 60);
    expect(s.tl.gt(tl)).toBe(true);
  });
  it('pahalı yurt memnuniyeti düşürür, şikâyet akışa düşer ve sevilirlik aşınır', () => {
    let s = fiyatAyarla(holdingli(), 5000 * OLCEK.yurt);
    s = { ...s, isletme: { ...s.isletme, yurt: { ...s.isletme.yurt, memnuniyet: 30 } } };
    const sev = s.stats.sevilirlik;
    s = yurtAdim(s, T0, 60);
    expect(s.feed.some((p) => p.category === 'yurt')).toBe(true);
    expect(s.stats.sevilirlik).toBeLessThan(sev);
  });
  it('oda turu kira ve memnuniyet verir', () => {
    const s = holdingli();
    const r = odaTuru(s, T0);
    expect(r.kazanc).toBeGreaterThan(0);
    expect(r.state.isletme.yurt.memnuniyet).toBeGreaterThan(s.isletme.yurt.memnuniyet);
  });
});

describe('Seramik fabrikası', () => {
  it('ideal sıcaklıkta kalite tam, uzaklaştıkça düşer', () => {
    const s = holdingli();
    expect(kalite(sicaklikAyarla(s, 1000))).toBeCloseTo(1);
    expect(kalite(sicaklikAyarla(s, 1100))).toBeLessThan(1);
    expect(kalite(sicaklikAyarla(s, 1400))).toBe(0);
  });
  it('Ar-Ge olmadan porselen seçilemez', () => {
    const s = holdingli();
    expect(urunSec(s, 'porselen').isletme.seramik.urun).toBe('cini');
  });
  it('üretim satılır, yakıt düşer; fırını yükle anında üretir', () => {
    let s = holdingli();
    const tl = s.tl;
    s = seramikAdim(s, T0, 60);
    expect(s.tl.gt(tl)).toBe(true);
    expect(firiniYukle(s, T0).uretim).toBeCloseTo(uretimHizi(s) * 5);
  });
  it('sipariş gelir, kabul edilir, dolunca ödenir; süresi geçen saygınlık götürür', () => {
    let s = seramikAdim(holdingli(), T0, 0);
    expect(s.isletme.seramik.teklifler.length).toBeGreaterThan(0);
    const t = { ...s.isletme.seramik.teklifler[0], urun: 'cini' as const, adet: 10, kalite: 0.5 };
    s = { ...s, isletme: { ...s.isletme, seramik: { ...s.isletme.seramik, teklifler: [t] } } };
    s = siparisKabul(s, t.uid, T0);
    expect(s.isletme.seramik.aktif).toHaveLength(1);
    s = seramikAdim(s, T0 + 60_000, 60);
    expect(s.isletme.seramik.aktif).toHaveLength(0);
    // Süresi geçen sözleşme.
    let g = seramikAdim(holdingli(), T0, 0);
    const t2 = { ...g.isletme.seramik.teklifler[0], urun: 'alumina' as const, adet: 1e6 };
    g = { ...g, isletme: { ...g.isletme, seramik: { ...g.isletme.seramik, teklifler: [], aktif: [{ ...t2, bitis: T0 + 1000 }] } } };
    const say = g.stats.sayginlik;
    g = seramikAdim(g, T0 + 2000, 1);
    expect(g.stats.sayginlik).toBe(say - 1);
    expect(SIPARIS_AKTIF).toBe(2);
  });
});

describe('Teknokent', () => {
  it('yatırım teknokentin kendi gelir tahminini saymaz (kendini beslemez)', () => {
    let s = holdingli();
    // Yörüngedeki uydular gelir verir; yatırım tabanı bu gelirle ölçülür.
    s = { ...s, isletme: { ...s.isletme, uzay: { ...s.isletme.uzay, uydular: Array.from({ length: 10 }, () => T0 + 10 * SAAT) } } };
    s = girisimKur(s, 'malzeme', T0);
    expect(isletmeGeliri(s, 'teknokent', T0)).toBeGreaterThan(0);
    const ilk = s.isletme.teknokent.girisimler[0].yatirim;
    // Gelir tahminini büyüten girişimler eklendikçe sonraki tohum yatırımı aynı kalır.
    for (let i = 0; i < 3; i++) s = girisimKur(s, 'malzeme', T0);
    expect(s.isletme.teknokent.girisimler.at(-1)!.yatirim).toBe(ilk);
  });
  it('girişim kurulur, aşamaları geçer ya da batar; mentorluk süreyi kısaltır', () => {
    let s = girisimKur(holdingli(), 'oyun', T0);
    const g = s.isletme.teknokent.girisimler[0];
    expect(g).toBeDefined();
    const m = mentorluk(s, T0);
    expect(m.isletme.teknokent.girisimler[0].bitis).toBeLessThan(g.bitis);
    s = teknokentAdim(s, g.bitis + 1, 0);
    const t = s.isletme.teknokent;
    expect(t.girisimler.length + t.batan).toBe(1);
  });
  it('mühendis başarıyı ve hızı artırır; çıkışta yatırım katlanır', () => {
    let s = muhendisAl(holdingli());
    s = girisimKur(s, 'oyun', T0);
    const uid = s.isletme.teknokent.girisimler[0].uid;
    const once = s.isletme.teknokent.girisimler[0].bitis;
    s = muhendisAta(s, uid, 1, T0);
    expect(s.isletme.teknokent.girisimler[0].bitis).toBeLessThan(once);
    // Üç aşama başarıyla geçilene kadar dene (tohum farklı sonuç verebilir).
    let cikis = false;
    for (let seed = 1; seed < 40 && !cikis; seed++) {
      let x: GameState = { ...s, seed };
      let now = T0;
      for (let i = 0; i < 3; i++) {
        const gg = x.isletme.teknokent.girisimler[0];
        if (!gg) break;
        if (gg.bitis === 0) x = asamaYatir(x, gg.uid, now);
        now = x.isletme.teknokent.girisimler[0].bitis + 1;
        x = teknokentAdim(x, now, 0);
      }
      cikis = x.isletme.teknokent.cikis === 1;
    }
    expect(cikis).toBe(true);
  });
});

describe('Havacılık ve uzay', () => {
  it('pencere ve hava zamanın saf fonksiyonu', () => {
    const p = pencere(T0);
    expect(p.son - p.bas).toBe(45 * 60_000);
    expect(pencereHavasi(p.sira)).toBe(pencereHavasi(p.sira));
  });
  it('parça yoksa fırlatılamaz; hatlar ve montaj parça üretir', () => {
    let s = holdingli();
    expect(firlatmaEngeli(s, T0)).toBe('parca');
    s = uzayAdim(s, T0, 3600);
    s = montaj(s);
    expect(s.isletme.uzay.parca.govde).toBeGreaterThan(1);
  });
  it('açık pencerede fırlatma; başarıda uydu geliri', () => {
    let s = holdingli();
    s = { ...s, isletme: { ...s.isletme, uzay: { ...s.isletme.uzay, parca: { govde: 5, motor: 5, aviyonik: 5, uydu: 5 } } } };
    // Fırtınasız açık bir pencere bul.
    let now = T0;
    for (let i = 0; i < 50; i++) {
      const p = pencere(now);
      if (p.hava !== 'firtina') {
        now = p.bas + 1000;
        break;
      }
      now = p.son + 1000;
    }
    expect(firlatmaEngeli(s, now)).toBeNull();
    expect(basariOlasiligi(s, now)).toBeGreaterThan(0.5);
    let basarili: GameState | null = null;
    for (let seed = 1; seed < 20 && !basarili; seed++) {
      const r = firlat({ ...s, seed }, now);
      if (r.basari) basarili = r.state;
    }
    expect(basarili).not.toBeNull();
    expect(isletmeGeliri(basarili!, 'uzay', now)).toBeGreaterThan(0);
    // Uydunun ömrü bitince gelir durur.
    const sonra = uzayAdim(basarili!, now + 25 * SAAT, 1);
    expect(sonra.isletme.uzay.uydular).toHaveLength(0);
  });
});

describe('Vakıf', () => {
  it('dönem MP eşiğinin altında kurulamaz', () => {
    const s = rektor();
    expect(vakifEngeli(s)).toBe('puan');
    const v = { ...s, miras: { ...s.miras, donem: VAKIF_ESIK } };
    expect(vakifEngeli(v)).toBeNull();
    expect(donemMp(v)).toBeGreaterThanOrEqual(VAKIF_ESIK);
  });
  it('kurulunca MP ve ağaç sıfırlanır, hayaletler emekli olur, VP gelir', () => {
    let s = rektor();
    s = {
      ...s,
      miras: {
        ...s.miras, donem: 400, puan: 50, toplam: 400, agac: { kalem: 3 },
        hayaletler: [{ id: 1, hayat: 1, tip: 'oncu', seviye: 4, bilgiLog: 0, tlLog: 0 }], gorev: { rektorluk: 1 },
      },
    };
    const vp = vakifKazanci(s);
    const v = vakifKur(s, T0);
    expect(v.vakif.sayi).toBe(1);
    expect(v.vakif.puan).toBe(vp);
    expect(v.vakif.toplam).toBe(vp);
    expect(v.miras.puan).toBe(0);
    expect(v.miras.agac).toEqual({});
    expect(v.miras.hayaletler).toHaveLength(0);
    expect(v.miras.toplam).toBeGreaterThanOrEqual(400);
    expect(v.vakif.emekli).toBeGreaterThanOrEqual(4);
    expect(emekliCarpani(v)).toBeGreaterThan(1);
    expect(v.chapter).toBe(0);
  });
  it('yeni hayat vakfı korur ve MP\'yi döneme yazar', () => {
    let s = { ...rektor(), vakif: { ...rektor().vakif, sayi: 1, fon: 5 } };
    s = { ...s, hayat: { ...s.hayat, bilgi: new Decimal(1e20), tl: new Decimal(1e12) } };
    const y = yeniHayat(s, T0);
    expect(y.vakif.fon).toBe(5);
    expect(y.miras.donem).toBeGreaterThan(0);
  });
  it('bursiyerler fon harcayarak okur, mezun olur ve yerine yenisi gelir', () => {
    let s = { ...rektor(), vakif: { ...rektor().vakif, sayi: 1, fon: 100 } };
    for (let i = 0; i < 5; i++) s = bursiyerYerlestir(s, 'isletme');
    expect(s.vakif.bursiyerler).toHaveLength(KONTENJAN);
    expect(kontenjan(mutevelliAl({ ...s, vakif: { ...s.vakif, puan: 10 } }, 'kontenjan'))).toBe(KONTENJAN + 1);
    const sure = mezuniyetSuresi(s, 'isletme');
    const once = katmanTlCarpani(s, 'kantin');
    s = vakifAdim(s, T0, sure + 1);
    expect(s.vakif.mezun.isletme).toBe(KONTENJAN);
    expect(s.vakif.bursiyerler).toHaveLength(KONTENJAN);
    expect(s.vakif.fon).toBeLessThan(100);
    expect(katmanTlCarpani(s, 'kantin')).toBeGreaterThan(once);
    // Fon yoksa okul durur.
    const bos = vakifAdim({ ...s, vakif: { ...s.vakif, fon: 0 } }, T0, 3600);
    expect(bos.vakif.bursiyerler[0].okunan).toBe(0);
    expect(bos.notices[0].text).toContain('fon');
  });
  it('bağış ve kampanya fon getirir', () => {
    let s = { ...rektor(), vakif: { ...rektor().vakif, sayi: 1 } };
    s = vakifBagis(s, T0);
    expect(s.vakif.fon).toBe(1);
    s = kampanyaBaslat(s, 'sosyal-medya', T0);
    expect(s.vakif.kampanya).not.toBeNull();
    s = vakifAdim(s, T0 + 2 * SAAT, 0);
    expect(s.vakif.kampanya).toBeNull();
    expect(s.vakif.fon).toBeGreaterThan(2);
  });
});

describe('Holding', () => {
  it('dönem VP eşiğiyle kurulur; vakıf sıfırlanır, emekli gücü ve toplamlar kalır', () => {
    let s = rektor();
    s = { ...s, miras: { ...s.miras, donem: 400 }, vakif: { ...s.vakif, sayi: 2, donem: HOLDING_ESIK, toplam: 25, emekli: 7, fon: 10, puan: 4 } };
    expect(holdingEngeli(s)).toBeNull();
    const hisse = hisseKazanci(s);
    const h = holdingKur(s, T0);
    expect(h.holding.sayi).toBe(1);
    expect(h.holding.hisse).toBe(hisse);
    expect(h.vakif.sayi).toBe(0);
    expect(h.vakif.fon).toBe(0);
    expect(h.vakif.emekli).toBeGreaterThanOrEqual(7);
    expect(h.vakif.toplam).toBeGreaterThan(25);
    // İlk kurul hemen toplanır.
    const k = holdingAdim(h, T0);
    expect(k.holding.kartlar.length).toBe(3);
  });
  it('kurul kartı etkisi süreli; yenisi aralıkla gelir', () => {
    let s = holdingAdim({ ...holdingli(), holding: { ...holdingli().holding, sonrakiKurul: T0 } }, T0);
    s = { ...s, holding: { ...s.holding, kartlar: ['buyume', 'temettu', 'kriz'] } };
    const once = tlCarpani(s, 'kantin');
    s = kurulKartSec(s, 'buyume', T0);
    expect(tlCarpani(s, 'kantin')).toBeGreaterThan(once);
    expect(s.holding.kartlar).toHaveLength(0);
    s = holdingAdim(s, T0 + KURUL_ARALIK * 1000 + 1);
    expect(s.holding.etkiler).toHaveLength(0);
    expect(s.holding.kartlar.length).toBeGreaterThan(0);
  });
  it('birleşme iki ortağın gelirini artırır', () => {
    let s = holdingli();
    const b = birlesme('kampus-kenti')!;
    expect(birlesmeBedeli(s, b)).toBeGreaterThan(0);
    s = isletmeAc(s, 'arsa');
    const once = tlCarpani(s, 'yurt');
    s = birlesmeYap(s, 'kampus-kenti', T0);
    expect(s.isletme.birlesme['kampus-kenti']).toBe(true);
    expect(tlCarpani(s, 'yurt')).toBeGreaterThan(once);
  });
  it('yönetim ağacı Hisse harcar', () => {
    const s = { ...holdingli(), holding: { ...holdingli().holding, hisse: 5 } };
    const a = yonetimAl(s, 'sermaye');
    expect(a.holding.agac.sermaye).toBe(1);
    expect(a.holding.hisse).toBe(4);
  });
});

describe('Yeni minigame\'ler', () => {
  it('bağış oyunu vakıfsız kapalı, oynanınca Fon verir', () => {
    const noon = new Date(2026, 9, 1, 12, 30).getTime();
    const s = rektor();
    expect(minigameDurumu(s, minigame('bagis'), noon).acik).toBe(false);
    const v = { ...s, vakif: { ...s.vakif, sayi: 1 } };
    expect(minigameDurumu(v, minigame('bagis'), noon).acik).toBe(true);
    expect(minigameBitir(v, 'bagis', 4, noon).state.vakif.fon).toBe(1);
  });
  it('pazarlık TL verir', () => {
    const s = holdingli();
    const r = minigameBitir(s, 'pazarlik', 2, T0);
    expect(r.odul).toBeGreaterThan(0);
    expect(temizGelir(s, T0)).toBeGreaterThan(0);
  });
});

describe('Adım ve kayıt', () => {
  it('step bütün işletmeleri ve katmanları ilerletir', () => {
    let s = holdingli();
    s = { ...s, vakif: { ...s.vakif, sayi: 1, fon: 10 } };
    s = bursiyerYerlestir(s, 'hukuk');
    const r = step(s, T0 + 600_000, 600);
    expect(r.tl.gt(s.tl)).toBe(true);
    expect(r.vakif.bursiyerler[0].okunan).toBeGreaterThan(0);
  });
  it('v7 kaydı gidip gelir; eski kayıt boş katmanlarla açılır', () => {
    let s = holdingli();
    s = { ...s, vakif: { ...s.vakif, sayi: 1, fon: 3 }, isletme: { ...s.isletme, birlesme: { savunma: true } } };
    const back = deserialize(serialize(s))!;
    expect(back.vakif.fon).toBe(3);
    expect(back.isletme.birlesme.savunma).toBe(true);
    expect(back.isletme.uzay.hat.govde).toBe(1);
    const eski = JSON.parse(serialize(rektor()));
    delete eski.vakif;
    delete eski.holding;
    delete eski.isletme.yurt;
    eski.version = 6;
    const e = deserialize(JSON.stringify(eski))!;
    expect(e.vakif.sayi).toBe(0);
    expect(e.holding.sayi).toBe(0);
    expect(e.isletme.yurt.bloklar).toHaveLength(1);
    expect(argeVar(e, 'porselen')).toBe(false);
  });
});
