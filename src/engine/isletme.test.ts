import { describe, expect, it } from 'vitest';
import Decimal from 'break_infinity.js';
import { CHAPTERS } from '../data/prolog';
import { ISTASYONLAR, MEVSIM_SANIYE, MINIGAMES } from '../data/isletme';
import { GameState, newGame } from './state';
import { argeAl, isletmeAc, tlHarca } from './isletme';
import { istasyonYukselt, kantinAdim, kantinHizi, kuyrukKapasitesi, servisEt } from './kantin';
import { arsaAdim, binaYap, kasaKapasitesi, kiraTopla, parselAl, parselKarli, parselSat } from './arsa';
import { MAHALLELER } from '../data/isletme';
import { piyasa } from './zaman';
import { ciftlikAdim, ek, hasat, hasatVerimi, ekin, siloDolu, siloKapasitesi, tarlaYukselt } from './ciftlik';
import { subeCarpani } from './kantin';
import { SUBE_CARPAN, TARLA_SEVIYE_EN_FAZLA, TARLA_VERIM_BUYUME } from '../data/isletme';
import { mevsim } from './zaman';
import { PENCERE_CARPANI } from '../data/isletme';
import { minigameBaslat, minigameBitir, minigameDurumu, seriPuani } from './minigame';
import { isletmeAdim } from './step';
import { deserialize, serialize } from './save';

/** Yerel saatle belli bir günün belli saati. */
function saat(h: number, m = 0, gun = 1): number {
  return new Date(2026, 0, gun, h, m).getTime();
}

/** Rektör, bol Bilgi ve TL, statlar yüksek. */
function rektor(): GameState {
  const s = newGame(0);
  return {
    ...s,
    chapter: CHAPTERS.length,
    bilgi: new Decimal(1e20),
    tl: new Decimal(1e12),
    stats: { sevilirlik: 80, sayginlik: 80 },
  };
}

function hepsiAcik(): GameState {
  let s = rektor();
  for (const id of ['kantin', 'arsa', 'ciftlik'] as const) s = isletmeAc(s, id);
  return s;
}

describe('işletme açma ve TL', () => {
  it('rektör değilken işletme açılmaz', () => {
    const s = { ...rektor(), chapter: 0 };
    expect(isletmeAc(s, 'kantin')).toBe(s);
  });
  it('stat şartı tutmazsa açılmaz', () => {
    const s = { ...rektor(), stats: { sevilirlik: 10, sayginlik: 10 } };
    expect(isletmeAc(s, 'arsa').isletme.acik.arsa).toBeFalsy();
    expect(isletmeAc(s, 'kantin').isletme.acik.kantin).toBe(true);
  });
  it('açılınca Bilgi harcanır ve mekâna geçilir', () => {
    const s = isletmeAc(rektor(), 'kantin');
    expect(s.mekan).toBe('kantin');
    expect(s.bilgi.lt(1e20)).toBe(true);
  });
  it('TL yetmezse harcanmaz', () => {
    expect(tlHarca({ ...rektor(), tl: new Decimal(5) }, 10)).toBeNull();
  });
});

describe('kantin', () => {
  it('hız en yavaş istasyona eşittir (darboğaz)', () => {
    const s = hepsiAcik();
    const { hiz, darbogaz } = kantinHizi(s.isletme.kantin);
    const enAz = Math.min(...ISTASYONLAR.map((d) => d.kapasite));
    expect(hiz).toBeCloseTo(enAz);
    expect(darbogaz).toBe('pisirme');
    const y = istasyonYukselt(s, 'pisirme');
    expect(kantinHizi(y.isletme.kantin).hiz).toBeGreaterThan(hiz);
  });
  it('öğle yoğunluğunda kuyruk dolar ve taşan müşteri kaçar', () => {
    let s = hepsiAcik();
    for (let i = 0; i < 600; i++) s = kantinAdim(s, saat(12, 0) + i * 1000, 1);
    const k = s.isletme.kantin;
    expect(k.kuyruk).toBeLessThanOrEqual(kuyrukKapasitesi(k) + 1e-9);
    expect(k.servis).toBeGreaterThan(0);
    expect(s.tl.gt(1e12)).toBe(true);
  });
  it('gece müşteri azdır', () => {
    const gece = kantinAdim(hepsiAcik(), saat(3), 60).isletme.kantin.servis;
    const ogle = kantinAdim(hepsiAcik(), saat(12), 60).isletme.kantin.servis;
    expect(gece).toBeLessThan(ogle);
  });
  it('servis dokunuşu kuyruğu azaltıp TL kazandırır', () => {
    let s = hepsiAcik();
    s = { ...s, isletme: { ...s.isletme, kantin: { ...s.isletme.kantin, kuyruk: 10 } } };
    const r = servisEt(s);
    expect(r.kazanc).toBeGreaterThan(0);
    expect(r.state.isletme.kantin.kuyruk).toBeLessThan(10);
  });
});

describe('arsa', () => {
  it('parsel al, bina yap, inşaat bitince kira kasada birikir ve kapasitede durur', () => {
    const t0 = saat(10);
    let s = parselAl(hepsiAcik(), 'ayazaga', 0, t0);
    expect(s.isletme.arsa.parseller).toHaveLength(1);
    s = binaYap(s, 'ayazaga', 0, 'konut', t0);
    expect(s.isletme.arsa.parseller[0].insaatBitis).toBeGreaterThan(t0);
    const bitis = s.isletme.arsa.parseller[0].insaatBitis!;
    s = arsaAdim(s, bitis, 1);
    expect(s.isletme.arsa.parseller[0].insaatBitis).toBeUndefined();
    s = arsaAdim(s, bitis + 1000, 1e6);
    const cap = kasaKapasitesi(s, bitis + 1000);
    expect(s.isletme.arsa.kasa).toBeCloseTo(cap);
    const tl = s.tl.toNumber();
    const r = kiraTopla(s);
    expect(r.state.isletme.arsa.kasa).toBe(0);
    expect(r.state.tl.toNumber()).toBeCloseTo(tl + cap, -1);
  });
  it('e-tahsilatla kira doğrudan TL olur', () => {
    let s = argeAl(hepsiAcik(), 'e-tahsilat');
    s = parselAl(s, 'ayazaga', 0, 0);
    s = binaYap(s, 'ayazaga', 0, 'konut', 0);
    s = arsaAdim(s, s.isletme.arsa.parseller[0].insaatBitis!, 0);
    const once = s.tl.toNumber();
    s = arsaAdim(s, 1e10, 100);
    expect(s.tl.toNumber()).toBeGreaterThan(once);
    expect(s.isletme.arsa.kasa).toBe(0);
  });
  it('dönem puanı yalnızca kârlı satışta: ucuzdan alınan binalı parsel pahalıyken satılır', () => {
    const m = MAHALLELER[0];
    // İlk 12 saatte piyasanın en düşük ve ondan sonraki en yüksek anı.
    let dip = 0;
    for (let t = 0; t < 12 * 3600_000; t += 60_000) if (piyasa(m, t) < piyasa(m, dip)) dip = t;
    let tepe = dip;
    for (let t = dip; t < dip + 12 * 3600_000; t += 60_000) if (piyasa(m, t) > piyasa(m, tepe)) tepe = t;
    let s = parselAl(hepsiAcik(), 'ayazaga', 0, dip);
    s = binaYap(s, 'ayazaga', 0, 'konut', dip);
    const odenen = s.isletme.arsa.parseller[0].alis!;
    expect(odenen).toBeGreaterThan(0);
    // İnşaat sürerken ve hemen bitince kârsız: sayılmaz.
    s = arsaAdim(s, s.isletme.arsa.parseller[0].insaatBitis!, 0);
    expect(s.isletme.arsa.parseller[0].alis).toBe(odenen);
    const hemen = s.isletme.arsa.parseller[0].insaatBitis ?? dip + 3600_000;
    expect(parselKarli(s, s.isletme.arsa.parseller[0], hemen)).toBe(false);
    expect(parselSat(s, 'ayazaga', 0, hemen).koleksiyon.sayac.arsaSatis ?? 0).toBe(0);
    // Tepe noktasında satış kârlı: sayılır; kayıt gidip gelince ödenen korunur.
    const geri = deserialize(serialize(s))!;
    expect(geri.isletme.arsa.parseller[0].alis).toBe(odenen);
    expect(parselKarli(geri, geri.isletme.arsa.parseller[0], tepe)).toBe(true);
    expect(parselSat(geri, 'ayazaga', 0, tepe).koleksiyon.sayac.arsaSatis).toBe(1);
  });
  it('ödenen bilinmeyen eski parselin binalı satışı sayılır', () => {
    let s = hepsiAcik();
    s = { ...s, isletme: { ...s.isletme, arsa: { ...s.isletme.arsa, parseller: [{ mahalle: 'ayazaga', slot: 1, bina: 'konut' }] } } };
    expect(parselSat(s, 'ayazaga', 1, 0).koleksiyon.sayac.arsaSatis).toBe(1);
  });
  it('aynı parsel iki kez alınmaz', () => {
    const s = parselAl(hepsiAcik(), 'ayazaga', 0, 0);
    expect(parselAl(s, 'ayazaga', 0, 0)).toBe(s);
  });
});

describe('işletme merdiveni', () => {
  it('her şube kantini katlar', () => {
    const k = hepsiAcik().isletme.kantin;
    expect(subeCarpani({ ...k, sube: 0 })).toBe(1);
    expect(subeCarpani({ ...k, sube: 3 })).toBe(SUBE_CARPAN ** 3);
  });
  it('tarla seviyesi verimi katlar, tavanda durur; silo hasatla büyür', () => {
    let s = hepsiAcik();
    const e = ekin('bugday')!;
    const v1 = hasatVerimi(s, e, s.isletme.ciftlik.tarlalar[0]);
    const silo1 = siloKapasitesi(s);
    for (let i = 0; i < 40; i++) s = tarlaYukselt(s, 0);
    const t = s.isletme.ciftlik.tarlalar[0];
    expect(t.seviye).toBe(TARLA_SEVIYE_EN_FAZLA);
    expect(hasatVerimi(s, e, t) / v1).toBeCloseTo(TARLA_VERIM_BUYUME ** (TARLA_SEVIYE_EN_FAZLA - 1), -2);
    expect(siloKapasitesi(s)).toBeGreaterThanOrEqual(3 * hasatVerimi(s, e, t));
    expect(siloKapasitesi(s)).toBeGreaterThan(silo1);
  });
});

describe('çiftlik', () => {
  /** Verilen mevsimin başından bir an. */
  function mevsimAni(ad: string): number {
    for (let i = 0; i < 8; i++) {
      const t = i * MEVSIM_SANIYE * 1000 + 1000;
      if (mevsim(t) === ad) return t;
    }
    throw new Error(ad);
  }
  it('mevsim dışı ekin ekilmez, mevsiminde ekilir', () => {
    const s = hepsiAcik();
    const kis = mevsimAni('kis');
    expect(ek(s, 0, 'cay', kis)).toBe(s);
    const yaz = mevsimAni('yaz');
    expect(ek(s, 0, 'cay', yaz).isletme.ciftlik.tarlalar[0].ekin).toBe('cay');
  });
  it('olgunlaşınca hasat siloya girer; olgun yoksa dokunuş süreyi kısaltır', () => {
    const t = mevsimAni('ilkbahar');
    let s = ek(hepsiAcik(), 0, 'bugday', t);
    const hazir = s.isletme.ciftlik.tarlalar[0].hazir!;
    const erken = hasat(s, t);
    expect(erken.toplam).toBe(0);
    expect(erken.state.isletme.ciftlik.tarlalar[0].hazir).toBe(hazir - 1000);
    const r = hasat(s, hazir);
    expect(r.toplam).toBeGreaterThan(0);
    s = r.state;
    expect(siloDolu(s)).toBe(r.toplam);
  });
  it('hasat makinesiyle çevrimdışıyken birden çok tur döner', () => {
    const t = mevsimAni('ilkbahar');
    let s = argeAl(hepsiAcik(), 'hasat-makinesi');
    s = ek(s, 0, 'bugday', t);
    s = ciftlikAdim(s, t + 61 * 60_000, 60);
    expect(siloDolu(s)).toBeGreaterThanOrEqual(80);
  });
});

describe('işletme adımı', () => {
  it('uzun süre parçalara bölünür, kantin saat dalgasını izler', () => {
    const s = hepsiAcik();
    const uzun = isletmeAdim(s, saat(14), 3 * 3600);
    expect(uzun.isletme.kantin.servis).toBeGreaterThan(0);
    expect(uzun.tl.gt(s.tl)).toBe(true);
  });
});

describe('minigame', () => {
  const evrak = MINIGAMES.find((m) => m.id === 'evrak')!;
  it('mesai dışında da açık; pencere ödülü katlar', () => {
    const s = hepsiAcik();
    const d = minigameDurumu(s, evrak, saat(20));
    expect(d.acik).toBe(true);
    if (d.acik) expect(d.pencere).toBeUndefined();
    const m = minigameDurumu(s, evrak, saat(10));
    expect(m.acik && m.pencere?.ad).toBe('Mesai saatleri');
    const disarda = minigameBitir(minigameBaslat(s, 'evrak', saat(20))!, 'evrak', 5, saat(20)).odul;
    const icerde = minigameBitir(minigameBaslat(s, 'evrak', saat(10))!, 'evrak', 5, saat(10)).odul;
    expect(icerde).toBeCloseTo(disarda * PENCERE_CARPANI);
  });
  it('oynandıktan sonra bekleme süresi işler', () => {
    const s = minigameBaslat(hepsiAcik(), 'evrak', saat(10))!;
    const d = minigameDurumu(s, evrak, saat(10, 5));
    expect(d.acik).toBe(false);
    if (!d.acik) expect(d.neden).toBe('bekleme');
    expect(minigameDurumu(s, evrak, saat(10, 31)).acik).toBe(true);
  });
  it('kantin servisi kantin açık değilse kapalı', () => {
    const servis = MINIGAMES.find((m) => m.id === 'servis')!;
    const d = minigameDurumu(rektor(), servis, saat(12));
    expect(d.acik).toBe(false);
    if (!d.acik) expect(d.neden).toBe('kapali');
  });
  it('seri puanı artar ama tavanı geçmez', () => {
    expect(seriPuani(1)).toBe(1);
    expect(seriPuani(3)).toBeCloseTo(1.2);
    expect(seriPuani(100)).toBe(2);
  });
  it('servis ödülü TL olarak gelir', () => {
    const s = hepsiAcik();
    const r = minigameBitir(s, 'servis', 10, saat(12));
    expect(r.odul).toBeGreaterThan(0);
    expect(r.state.tl.gt(s.tl)).toBe(true);
  });
});

describe('kayıt sürüm 4', () => {
  it('işletme durumu gidip gelir', () => {
    let s = parselAl(hepsiAcik(), 'maslak', 2, 0);
    s = { ...s, minigame: { evrak: 123 } };
    const g = deserialize(serialize(s))!;
    expect(g.tl.toString()).toBe(s.tl.toString());
    expect(g.isletme.arsa.parseller).toEqual(s.isletme.arsa.parseller);
    expect(g.isletme.acik).toEqual(s.isletme.acik);
    expect(g.minigame.evrak).toBe(123);
    expect(g.mekan).toBe(s.mekan);
  });
  it('eski kayıt (sürüm 3) varsayılan işletmeyle açılır', () => {
    const eski = JSON.parse(serialize(newGame(0)));
    delete eski.tl; delete eski.isletme; delete eski.minigame; delete eski.mekan;
    eski.version = 3;
    const g = deserialize(JSON.stringify(eski))!;
    expect(g.tl.toNumber()).toBe(0);
    expect(g.isletme.kantin.menu).toEqual(['cay', 'simit']);
    expect(g.mekan).toBe('rektorluk');
  });
});
