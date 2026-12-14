/** Bölüm 2 çekirdek iyileştirmeleri: inceleme, vicdan, gölge şartı, yaz okulu, yeni minigame'ler, önizlemeler, kampüs. */
import { describe, expect, it } from 'vitest';
import Decimal from 'break_infinity.js';
import { CHAPTERS } from '../data/prolog';
import { FIRIN_NOBET, PARSEL_IHALE } from '../data/isletme';
import { INCELEME_SURE, vicdanKampanyaCarpani } from '../data/golge';
import { KAMPANYALAR } from '../data/vakif';
import { ONIZLEMELER } from '../data/onizleme';
import { ETKINLIKLER } from '../data/kampus';
import { AKIS_TETIK } from '../data/kampus';
import { GameState, newGame } from './state';
import { isletmeAc, tlEkle } from './isletme';
import { akla, baskin, incelemeBitis, riskliDegistir, tanis } from './golge';
import { kampanyaKazanci } from './vakif';
import { yolSartiSaglaniyor } from './yol';
import { donemCarpani } from './yurt';
import { minigameBitir } from './minigame';
import { nobetOrani, seramikAdim, tolerans, yakitGideri } from './seramik';
import { onizlemeBitir, onizlemeOdulu, onizlemeTetik, sicaklikSkoru } from './onizleme';
import { akisTetikAdim, etkinlikDef, haftaNo, haftaninEtkinligi, kampusAdim } from './kampus';
import { kampusCarpani } from './bonus';
import { koleksiyonAdim } from './koleksiyon';
import { deserialize, serialize } from './save';

const T0 = new Date(2026, 9, 1, 12, 0).getTime();
const SAAT = 3_600_000;

function rektor(): GameState {
  let s: GameState = { ...newGame(0), chapter: CHAPTERS.length, bilgi: new Decimal(1e20), stats: { sevilirlik: 70, sayginlik: 70 } };
  s = isletmeAc(s, 'kantin');
  return tlEkle(s, 1e9);
}

/** İşletmeyi bedel ve şart aramadan açar (test kısayolu). */
function ac(s: GameState, id: 'seramik' | 'arsa'): GameState {
  return { ...s, isletme: { ...s.isletme, acik: { ...s.isletme.acik, [id]: true } } };
}

describe('Müfettiş incelemesi', () => {
  it('baskın son aklanan işletmeyi 12 saat incelemeye alır: aklama ve riskli kapanır', () => {
    let s = tanis(rektor(), T0);
    s = { ...s, golge: { ...s.golge, kara: 1e6 } };
    s = akla(s, 'kantin-kasa', 1000, T0).state;
    expect(s.golge.sonAklama).toBe('kantin');
    const b = baskin(s, T0 + 1000);
    expect(b.golge.sonBaskin?.inceleme).toBe('kantin');
    expect(incelemeBitis(b, 'kantin', T0 + 2000)).toBe(T0 + 1000 + INCELEME_SURE * 1000);
    expect(akla(b, 'kantin-kasa', 100, T0 + 2000).net).toBe(0);
    expect(riskliDegistir(b, 'kantin', T0 + 2000).golge.riskli.kantin).toBeFalsy();
    // İnceleme bitince her şey geri açılır.
    const sonra = T0 + 1000 + INCELEME_SURE * 1000 + 1;
    expect(incelemeBitis(b, 'kantin', sonra)).toBe(0);
    expect(riskliDegistir(b, 'kantin', sonra).golge.riskli.kantin).toBe(true);
  });

  it('aklama yoksa riskli açık ilk işletme incelemeye girer', () => {
    const s = riskliDegistir(tanis(rektor(), T0), 'kantin', T0);
    expect(baskin(s, T0).golge.sonBaskin?.inceleme).toBe('kantin');
  });
});

describe('Vicdan ve vakıf kampanyası', () => {
  it('kirli ve kapkara vicdan kampanya getirisini düşürür', () => {
    expect(vicdanKampanyaCarpani(0)).toBe(1);
    expect(vicdanKampanyaCarpani(-8)).toBe(0.75);
    expect(vicdanKampanyaCarpani(-20)).toBe(0.5);
    const s = { ...rektor(), vakif: { ...rektor().vakif, sayi: 1 } };
    const temiz = kampanyaKazanci(s, KAMPANYALAR[0]);
    const kara = kampanyaKazanci({ ...s, hayat: { ...s.hayat, vicdan: -25 } }, KAMPANYALAR[0]);
    expect(kara).toBeCloseTo(temiz * 0.5, 5);
  });
});

describe('Gölge İmparatorluğu şartı', () => {
  it('vitrin (saygınlık 60) olmadan arka oda yetmez', () => {
    const s = { ...rektor(), hayat: { ...rektor().hayat, vicdan: -10 } };
    expect(yolSartiSaglaniyor({ ...s, stats: { sevilirlik: 50, sayginlik: 40 } }, 'golge')).toBe(false);
    expect(yolSartiSaglaniyor({ ...s, stats: { sevilirlik: 50, sayginlik: 65 } }, 'golge')).toBe(true);
  });
});

describe('Yurt yaz okulu', () => {
  it('yaz aylarında talep tabanı %85 olur', () => {
    const temmuz = new Date(2026, 6, 15).getTime();
    const s = rektor();
    const yazOkulu = { ...s, isletme: { ...s.isletme, arge: { ...s.isletme.arge, 'yurt-yaz-okulu': true } } };
    expect(donemCarpani(temmuz, s)).toBeLessThan(0.85);
    expect(donemCarpani(temmuz, yazOkulu)).toBe(0.85);
  });
});

describe('Fırın nöbeti ve parsel ihalesi', () => {
  it('fırın nöbeti bir saat boyunca toleransı artırır, yakıtı azaltır, sonra biter', () => {
    const s = ac(rektor(), 'seramik');
    const t0 = tolerans(s);
    const y0 = yakitGideri(s);
    const r = minigameBitir(s, 'firin', FIRIN_NOBET.puanTavan, T0);
    expect(r.odul).toBeGreaterThan(0);
    expect(nobetOrani(r.state)).toBe(1);
    expect(tolerans(r.state)).toBeCloseTo(t0 * 1.5, 5);
    expect(yakitGideri(r.state)).toBeCloseTo(y0 * 0.5, 5);
    const sonra = seramikAdim(r.state, T0 + FIRIN_NOBET.sure * 1000 + 1, 0);
    expect(nobetOrani(sonra)).toBe(0);
  });

  it('parsel ihalesi TL ve 4 puan başına saygınlık verir (en çok +3)', () => {
    const s = ac(rektor(), 'arsa');
    const az = minigameBitir(s, 'parsel', 3, T0);
    expect(az.state.stats.sayginlik).toBe(70);
    const cok = minigameBitir(s, 'parsel', 20, T0);
    expect(cok.odul).toBeGreaterThan(0);
    expect(cok.state.stats.sayginlik).toBe(70 + PARSEL_IHALE.sayginlikTavan);
  });
});

describe('Prolog önizlemeleri', () => {
  it('bölüm hedefinin %30 una gelince bir kez kuyruğa girer, oynanınca Bilgi verir ve Anılara yazılır', () => {
    const odtu = CHAPTERS.findIndex((c) => c.id === 'odtu');
    let s: GameState = { ...newGame(0), chapter: odtu, chapterEarned: new Decimal(CHAPTERS[odtu].goal * 0.1) };
    expect(onizlemeTetik(s).koleksiyon.bekleyen).toEqual([]);
    s = { ...s, chapterEarned: new Decimal(CHAPTERS[odtu].goal * 0.31) };
    s = onizlemeTetik(s);
    expect(s.koleksiyon.bekleyen).toEqual(['onizleme:odtu-dm']);
    const once = s.bilgi.toNumber();
    s = onizlemeBitir(s, 'odtu-dm', 1);
    expect(s.koleksiyon.bekleyen).toEqual([]);
    expect(s.seenScenes['onizleme:odtu-dm']).toBe(true);
    expect(s.bilgi.toNumber() - once).toBe(onizlemeOdulu(ONIZLEMELER[0], 1));
    // Tekrar tetiklenmez, tekrar ödül vermez.
    expect(onizlemeTetik(s).koleksiyon.bekleyen).toEqual([]);
    expect(onizlemeBitir(s, 'odtu-dm', 1).bilgi.toNumber()).toBe(s.bilgi.toNumber());
  });

  it('fırın önizlemesi hedefe yakınlıkla puanlanır', () => {
    const o = ONIZLEMELER.find((x) => x.id === 'newcastle-firin')!;
    expect(sicaklikSkoru(o, 1450)).toBe(1);
    expect(sicaklikSkoru(o, 1450 + 60)).toBeCloseTo(0.75, 5);
    expect(sicaklikSkoru(o, 900)).toBe(0);
  });
});

describe('Haftalık kampüs etkinliği', () => {
  it('haftalar dönüşümlü: kayıt ve TEKNOFEST', () => {
    const h = haftaNo(T0);
    expect(haftaNo(T0 + 24 * SAAT)).toBeLessThanOrEqual(h + 1);
    expect(haftaninEtkinligi(h)).not.toBe(haftaninEtkinligi(h + 1));
  });

  it('kayıt haftası kantin servisini sayar, tamamlanınca eşya ve pasif verir', () => {
    // Kayıt haftası olan bir zaman bul.
    let t = T0;
    while (haftaninEtkinligi(haftaNo(t)) !== 'kayit') t += 24 * SAAT;
    let s = kampusAdim(rektor(), t, 0);
    const h = s.koleksiyon.haftalik!;
    expect(h.id).toBe('kayit');
    expect(h.hedef['kantin-servis']).toBeGreaterThanOrEqual(400);
    expect(h.hedef['yurt-ogrenci']).toBeUndefined();
    const hedef = h.hedef['kantin-servis']!;
    s = { ...s, isletme: { ...s.isletme, kantin: { ...s.isletme.kantin, servis: s.isletme.kantin.servis + hedef } } };
    s = kampusAdim(s, t + 1000, 1);
    expect(s.koleksiyon.haftalik!.tamam).toBe(true);
    expect(s.koleksiyon.etkinlik.kayit).toBe(1);
    expect(kampusCarpani(s, 'kantin')).toBeCloseTo(1 + ETKINLIKLER[0].pasif.oran, 5);
    expect(kampusCarpani(s, 'seramik')).toBe(1);
    // Aynı hafta ikinci kez sayılmaz.
    s = kampusAdim(s, t + 2000, 1);
    expect(s.koleksiyon.etkinlik.kayit).toBe(1);
    expect(etkinlikDef('kayit').esya.ad).toBeTruthy();
  });

  it('kayıt sürüm 10 olarak dönüp dolaşır', () => {
    const s = kampusAdim(rektor(), T0, 0);
    const geri = deserialize(serialize(s))!;
    expect(geri.version).toBe(10);
    expect(geri.koleksiyon.haftalik?.hafta).toBe(s.koleksiyon.haftalik?.hafta);
    expect(geri.koleksiyon.tetik).toEqual({});
  });
});

describe('Özel akış tetikleri ve kampüs dönümleri', () => {
  it('02:30 da rektörlüğün ışığı gönderisi günde bir kez düşer', () => {
    const gece = new Date(2026, 9, 2, 2, 40).getTime();
    const s = akisTetikAdim(rektor(), gece);
    expect(s.feed[0].text).toBe(AKIS_TETIK.geceIsigi.text);
    expect(akisTetikAdim(s, gece + 60_000).feed.length).toBe(s.feed.length);
    expect(akisTetikAdim(rektor(), T0).feed.length).toBe(rektor().feed.length);
  });

  it('dört hayalet görevdeyse altılı fincan dönümü gelir', () => {
    const s = rektor();
    const dort = { ...s, miras: { ...s.miras, gorev: { kantin: 1, arsa: 2, ciftlik: 3, yurt: 4 } } };
    expect(koleksiyonAdim(dort, T0).koleksiyon.bekleyen).toContain('donum:iki-kahve');
    expect(koleksiyonAdim(s, T0).koleksiyon.bekleyen).not.toContain('donum:iki-kahve');
  });

  it('gece çaycısı: gece, sevilen, tertemiz, kantinde çay', () => {
    const s = { ...rektor(), stats: { sevilirlik: 90, sayginlik: 70 }, hayat: { ...rektor().hayat, vicdan: 6 } };
    const gece = new Date(2026, 9, 2, 1, 0).getTime();
    expect(koleksiyonAdim(s, gece).koleksiyon.bekleyen).toContain('donum:gece-caycisi');
    expect(koleksiyonAdim(s, T0).koleksiyon.bekleyen).not.toContain('donum:gece-caycisi');
  });
});
