/** Aşama 8 çevrimiçi motoru: sayaçlar, dönem puanı, sağlık paketi, sunucu ödülleri ve kayıt. */
import { describe, expect, it } from 'vitest';
import Decimal from 'break_infinity.js';
import { CHAPTERS } from '../data/prolog';
import { GameState, newGame } from './state';
import { isletmeAc, tlEkle } from './isletme';
import {
  SUNUCU_ETKI, bosKayit, donemPuani, donemSonucuUygula, donemTabani, donemeGirebilir, geciciAdim, golgeDefteriGorunur,
  kampusunSesiUygula, kayitOzeti, kilometreTasi, lig, saglikPaketi, sayacIzle, sesBonusuVar, siltAdi, sonrakiSilt,
  TEMIZ_EL_YENI_DONEM, sunucuRozetSarti, temaPuani,
} from './cevrimici';
import { temizGelir } from './gelir';
import { sayac, sayacEkle } from './sayac';
import { deserialize, serialize } from './save';
import { choose } from './rektor';
import { rozetSarti } from './koleksiyon';

const T0 = new Date(2026, 11, 10, 12, 0).getTime();
const DK = 60_000;

function rektor(): GameState {
  let s: GameState = { ...newGame(0), chapter: CHAPTERS.length, bilgi: new Decimal(1e20), stats: { sevilirlik: 50, sayginlik: 50 } };
  s = isletmeAc(s, 'kantin');
  return tlEkle(s, 1e9);
}

const sonuc = (donem: number, sira: number, kisi: number) => ({
  donem, tema: 'temiz-el', sira, kisi, yuzde: sira / kisi, silt: sira <= 3 || sira / kisi <= 0.1, sayginlik_bonusu: sira / kisi <= 0.25, birinci: sira === 1,
});

describe('Kalıcı sayaçlar', () => {
  it('ilk çalışma yalnızca taban alır; sonraki artışlar sayılır, düşüşler sayılmaz', () => {
    let s = rektor();
    s = sayacIzle(s, T0, 1);
    expect(sayac(s, 'servis')).toBe(0);
    s = { ...s, isletme: { ...s.isletme, kantin: { ...s.isletme.kantin, servis: s.isletme.kantin.servis + 40 } } };
    s = sayacIzle(s, T0 + 1000, 1);
    expect(sayac(s, 'servis')).toBe(40);
    // Yeni hayatta ham değer sıfırlanır: sayaç geri gitmez, sonraki artış yine eklenir.
    s = { ...s, isletme: { ...s.isletme, kantin: { ...s.isletme.kantin, servis: 5 } } };
    s = sayacIzle(s, T0 + 2000, 1);
    expect(sayac(s, 'servis')).toBe(40);
    s = { ...s, isletme: { ...s.isletme, kantin: { ...s.isletme.kantin, servis: 15 } } };
    s = sayacIzle(s, T0 + 3000, 1);
    expect(sayac(s, 'servis')).toBe(50);
  });

  it('oynama dakikası dt ile birikir', () => {
    let s = sayacIzle(rektor(), T0, 0);
    s = sayacIzle(s, T0 + 90_000, 90);
    expect(s.koleksiyon.sayac.dakika).toBeCloseTo(1.5);
  });

  it('kararlar ve eylemler sayaç hook\'larıyla sayılır', () => {
    let s = sayacEkle(rektor(), 'minigame');
    s = sayacEkle(s, 'minigame', 2);
    expect(sayac(s, 'minigame')).toBe(3);
  });

  it('vicdan eksideyken kazanılan TL temiz sayılmaz', () => {
    let s = sayacIzle(rektor(), T0, 1);
    s = { ...s, hayat: { ...s.hayat, vicdan: -3, tl: s.hayat.tl.add(1e6) } };
    s = sayacIzle(s, T0 + 1000, 1);
    expect(sayac(s, 'temizTl')).toBe(0);
    s = { ...s, hayat: { ...s.hayat, vicdan: 2, tl: s.hayat.tl.add(1e6) } };
    s = sayacIzle(s, T0 + 2000, 1);
    expect(sayac(s, 'temizTl')).toBeCloseTo(1e6, 0);
  });

  it('temiz saniye: açık oyunda TL gelire bölünür, çevrimdışı ve vicdan eksisi sayılmaz, adım başına tavanlı', () => {
    let s = sayacIzle(rektor(), T0, 1);
    const g = Math.max(1, temizGelir(s, T0 + 1000));
    s = { ...s, hayat: { ...s.hayat, tl: s.hayat.tl.add(g * 30) } };
    s = sayacIzle(s, T0 + 1000, 1);
    expect(sayac(s, 'temizSaniye')).toBeCloseTo(30, 3);
    // Çevrimdışı ilerleme (uzun adım): TL temiz sayılır ama temiz saniyeye eklenmez.
    s = { ...s, hayat: { ...s.hayat, tl: s.hayat.tl.add(g * 3600) } };
    s = sayacIzle(s, T0 + 3_600_000, 3600);
    expect(sayac(s, 'temizSaniye')).toBeCloseTo(30, 3);
    // Toplu kazanç tek adımda en çok 600 sn.
    s = { ...s, hayat: { ...s.hayat, tl: s.hayat.tl.add(g * 1e5) } };
    s = sayacIzle(s, T0 + 3_601_000, 1);
    expect(sayac(s, 'temizSaniye')).toBeCloseTo(630, 3);
    s = { ...s, hayat: { ...s.hayat, vicdan: -1, tl: s.hayat.tl.add(g * 10) } };
    s = sayacIzle(s, T0 + 3_602_000, 1);
    expect(sayac(s, 'temizSaniye')).toBeCloseTo(630, 3);
  });

  it('Temiz El: yeni formül yalnızca geçiş döneminden itibaren', () => {
    const x = { mezun: 1, temizTl: 1e12, temizSaniye: 600 };
    expect(temaPuani('temiz-el', x, TEMIZ_EL_YENI_DONEM - 1)).toBe(200 + 1200);
    expect(temaPuani('temiz-el', x, TEMIZ_EL_YENI_DONEM)).toBe(1000 + 100);
  });

  it('gölge rekoru: tek hayatta baskın yemeden aklanan; baskın gelince o hayat rekor sayılmaz', () => {
    let s = sayacIzle(rektor(), T0, 1);
    s = { ...s, miras: { ...s.miras, karaToplam: s.miras.karaToplam + 5000 } };
    s = sayacIzle(s, T0 + 1000, 1);
    expect(s.koleksiyon.golgeRekor).toBe(5000);
    s = { ...s, golge: { ...s.golge, baskinSayisi: s.golge.baskinSayisi + 1 } };
    s = { ...s, miras: { ...s.miras, karaToplam: s.miras.karaToplam + 90000 } };
    s = sayacIzle(s, T0 + 2000, 1);
    expect(s.koleksiyon.golgeRekor).toBe(5000);
  });

  it('meydan okuma süresi hayatın başından tamamlanmaya kadar kaydedilir, daha iyisi gelince güncellenir', () => {
    let s = sayacIzle(rektor(), T0, 1);
    s = { ...s, koleksiyon: { ...s.koleksiyon, meydan: { ...s.koleksiyon.meydan, 'temiz-el': T0 } } };
    s = sayacIzle(s, T0 + 30 * DK, 1);
    expect(s.koleksiyon.hiz['temiz-el']).toBe(1800);
  });

  it('katman geçiş zamanları bir kez yazılır', () => {
    let s = sayacIzle(rektor(), T0, 1);
    expect(s.koleksiyon.gecis.rektor).toBe(T0);
    s = sayacIzle(s, T0 + 5000, 1);
    expect(s.koleksiyon.gecis.rektor).toBe(T0);
  });
});

describe('Dönem puanı', () => {
  it('temaların formülleri', () => {
    expect(temaPuani('mesai-haftasi', { karar: 10, minigame: 4 })).toBe(22);
    expect(temaPuani('miras-maratonu', { mp: 123.7 })).toBe(123);
    expect(temaPuani('arge-inovasyon', { argeAlim: 2, sozlesme: 1, firlatma: 1, patent: 0 })).toBe(400);
    expect(temaPuani('golge-operasyonu', { tuccar: 1, aklanan: 999 })).toBe(100 + 300);
    expect(temaPuani('temiz-el', { mezun: 1, temizTl: 0 })).toBe(200);
    expect(temaPuani('kampus-ekonomisi', { hasat: 2, arsaSatis: 1 })).toBe(90);
  });

  it('puan dönem tabanından itibaren sayılır; yenile ile taban sıfırlanır', () => {
    let s = sayacEkle(rektor(), 'karar', 50);
    s = donemTabani(s, 100, 'mesai-haftasi');
    expect(donemPuani(s)).toBe(0);
    s = sayacEkle(s, 'karar', 7);
    expect(donemPuani(s)).toBe(7);
    expect(donemTabani(s, 100, 'mesai-haftasi')).toBe(s);
    s = donemTabani(s, 100, 'mesai-haftasi', true);
    expect(donemPuani(s)).toBe(0);
  });

  it('rektör kararı dönem puanına yazılır', () => {
    let s = rektor();
    const once = sayac(s, 'karar');
    const kart = s.events[0];
    if (kart) {
      s = choose(s, kart.uid, 0, T0);
      expect(sayac(s, 'karar')).toBe(once + 1);
    }
  });

  it('sağlık paketi dönem tabanına göre dakika ve oyun sayısını bildirir', () => {
    let s = sayacIzle(rektor(), T0, 0);
    s = donemTabani(s, 1, 'mesai-haftasi');
    s = sayacIzle(s, T0 + 10 * DK, 600);
    s = sayacEkle(s, 'minigame', 3);
    const p = saglikPaketi(s);
    expect(p.gecen_dakika).toBe(10);
    expect(p.minigame).toBe(3);
  });

  it('lig en yüksek katmana göre', () => {
    const s = rektor();
    expect(lig(s)).toBe('rektorluk');
    expect(lig({ ...s, holding: { ...s.holding, sayi: 1 } })).toBe('holding');
    expect(lig({ ...s, yol: { ...s.yol, sayi: 1 } })).toBe('ucyol');
  });

  it('dönem yarışına yalnızca rektörlüğe ulaşan girer', () => {
    expect(donemeGirebilir(newGame(0))).toBe(false);
    expect(donemeGirebilir(rektor())).toBe(true);
  });
});

describe('Sunucu ödülleri', () => {
  it('şilt basamakları', () => {
    expect(siltAdi(0)).toBeNull();
    expect(siltAdi(1)).toBe('Ahşap');
    expect(siltAdi(5)).toBe('Bronz');
    expect(siltAdi(15)).toBe('Rektörlük Mührü');
    expect(sonrakiSilt(6)?.ad).toBe('Altın');
    expect(sonrakiSilt(15)).toBeNull();
  });

  it('ilk %10 şilt ve geçici saygınlık verir; aynı dönem iki kez işlenmez; süre bitince saygınlık geri alınır', () => {
    let s = rektor();
    s = donemSonucuUygula(s, sonuc(10, 2, 40), T0);
    expect(s.koleksiyon.sunucu.derece).toBe(1);
    expect(s.stats.sayginlik).toBe(50 + SUNUCU_ETKI.sayginlik);
    expect(s.notices[0].text).toContain('Dönem Şilti');
    expect(donemSonucuUygula(s, sonuc(10, 1, 40), T0)).toBe(s);
    s = geciciAdim(s, T0 + SUNUCU_ETKI.sure - 1);
    expect(s.stats.sayginlik).toBe(52);
    s = geciciAdim(s, T0 + SUNUCU_ETKI.sure);
    expect(s.stats.sayginlik).toBe(50);
    expect(s.koleksiyon.sunucu.gecici).toEqual([]);
  });

  it('birincilik, üst üste ilk %20 ve üç farklı temada ilk %25 rozetleri', () => {
    let s = rektor();
    s = donemSonucuUygula(s, { ...sonuc(1, 1, 40), tema: 'temiz-el' }, T0);
    s = donemSonucuUygula(s, { ...sonuc(2, 5, 40), tema: 'mesai-haftasi' }, T0);
    s = donemSonucuUygula(s, { ...sonuc(3, 8, 40), tema: 'arge-inovasyon' }, T0);
    const o = s.koleksiyon.sunucu;
    expect(o.birinci).toBe(true);
    expect(o.ustUste).toBe(3);
    expect(o.temalar.length).toBe(3);
    expect(sunucuRozetSarti(o, 'donem-birincisi')).toBe(true);
    expect(sunucuRozetSarti(o, 'istikrarli')).toBe(true);
    expect(sunucuRozetSarti(o, 'cok-yonlu')).toBe(true);
    expect(rozetSarti(s, 'istikrarli' as never)).toBe(true);
    // Arada kaçırılan dönem seriyi bozar.
    const t = donemSonucuUygula(s, sonuc(5, 1, 40), T0);
    expect(t.koleksiyon.sunucu.ustUste).toBe(1);
    // İlk %20 dışı seriyi sıfırlar.
    expect(donemSonucuUygula(s, sonuc(4, 30, 40), T0).koleksiyon.sunucu.ustUste).toBe(0);
  });

  it('Kampüsün Sesi: sevilirlik +3 ve Bilgi bonusu bir gün', () => {
    let s = { ...rektor(), lastSeen: T0 };
    s = kampusunSesiUygula(s, T0);
    expect(s.stats.sevilirlik).toBe(53);
    expect(sesBonusuVar(s)).toBe(true);
    expect(sesBonusuVar({ ...s, lastSeen: T0 + SUNUCU_ETKI.sure + 1 })).toBe(false);
    expect(sunucuRozetSarti(s.koleksiyon.sunucu, 'kampusun-sesi')).toBe(true);
  });

  it('statlar tavandayken geçici bonus fazladan geri almaz', () => {
    let s = { ...rektor(), stats: { sevilirlik: 99, sayginlik: 50 } };
    s = kampusunSesiUygula(s, T0);
    expect(s.stats.sevilirlik).toBe(100);
    s = geciciAdim(s, T0 + SUNUCU_ETKI.sure);
    expect(s.stats.sevilirlik).toBe(99);
  });
});

describe('Bulut kaydı', () => {
  it('özet ve dönüm noktası anahtarı', () => {
    const s = rektor();
    const o = kayitOzeti(s);
    expect(o.rektor).toBe(true);
    expect(o.katman).toBe('Rektörlük');
    const a = kilometreTasi(s);
    expect(kilometreTasi({ ...s, miras: { ...s.miras, hayat: s.miras.hayat + 1 } })).not.toBe(a);
    expect(kilometreTasi({ ...s, tl: s.tl.add(5) })).toBe(a);
  });

  it('boş kayıt yalnızca hiç ilerlemesi olmayan oyun', () => {
    expect(bosKayit(newGame(0))).toBe(true);
    expect(bosKayit(rektor())).toBe(false);
  });

  it('gölge defteri yalnızca vicdan eksideyken görünür', () => {
    const s = rektor();
    expect(golgeDefteriGorunur(s)).toBe(false);
    expect(golgeDefteriGorunur({ ...s, hayat: { ...s.hayat, vicdan: -1 } })).toBe(true);
  });

  it('sayaçlar ve sunucu ödülleri kayıttan geçer', () => {
    let s = sayacEkle(rektor(), 'tuccar', 4);
    s = donemSonucuUygula(s, sonuc(7, 1, 10), T0);
    s = { ...s, koleksiyon: { ...s.koleksiyon, hiz: { 'temiz-el': 500 }, golgeRekor: 77 } };
    const t = deserialize(serialize(s))!;
    expect(sayac(t, 'tuccar')).toBe(4);
    expect(t.koleksiyon.sunucu.derece).toBe(1);
    expect(t.koleksiyon.sunucu.sonDonem).toBe(7);
    expect(t.koleksiyon.hiz['temiz-el']).toBe(500);
    expect(t.koleksiyon.golgeRekor).toBe(77);
  });

  it('eski kayıt (sunucu alanları yok) varsayılanlarla açılır', () => {
    const raw = JSON.parse(serialize(rektor()));
    delete raw.koleksiyon.sunucu;
    delete raw.koleksiyon.sayac;
    const t = deserialize(JSON.stringify(raw))!;
    expect(t.koleksiyon.sunucu.derece).toBe(0);
    expect(t.koleksiyon.sayac).toEqual({});
  });
});
