import { describe, expect, it } from 'vitest';
import Decimal from 'break_infinity.js';
import { CHAPTERS } from '../data/prolog';
import { AKLAMA_KOMISYON, BASKIN, TEKLIF_KAPASITE, VICDAN_EN_AZ } from '../data/golge';
import { GameState, Hayalet, newGame } from './state';
import { isletmeAc, tlEkle } from './isletme';
import {
  akla, aklamaKalan, aklamaKapasitesi, bagisBedeli, bagisYap, baskin, golgeAdim, riskliAkis, riskliDegistir,
  tanis, tanisildi, teklifKabul, teklifReddet, temizGelir, tuccarGelebilir, vicdanEkle,
} from './golge';
import { dugumAcik, yeniHayat } from './miras';
import { gorevdeki, tlCarpani } from './bonus';
import { step } from './step';
import { deserialize, serialize } from './save';

const T0 = new Date(2026, 0, 1, 12, 0).getTime();

/** Rektör, kantin açık, bol TL. */
function rektor(): GameState {
  let s: GameState = { ...newGame(0), chapter: CHAPTERS.length, bilgi: new Decimal(1e20), stats: { sevilirlik: 70, sayginlik: 70 } };
  s = isletmeAc(s, 'kantin');
  return tlEkle(s, 1e7);
}

describe('Tüccar', () => {
  it('rektör ve işletme sahibi olmadan gelmez', () => {
    expect(tuccarGelebilir(newGame(0))).toBe(false);
    expect(tuccarGelebilir(rektor())).toBe(true);
  });
  it('tanışınca ilk teklif hemen gelir', () => {
    const s = tanis(rektor(), T0);
    expect(tanisildi(s)).toBe(true);
    expect(s.golge.teklifler).toHaveLength(1);
  });
  it('teklifler aralıkla gelir, kapasiteyi aşmaz, süresi geçenler düşer', () => {
    let s = tanis(rektor(), T0);
    s = golgeAdim(s, T0 + 2 * 3600_000, 0);
    expect(s.golge.teklifler.length).toBeGreaterThan(1);
    expect(s.golge.teklifler.length).toBeLessThanOrEqual(TEKLIF_KAPASITE);
    s = golgeAdim(s, T0 + 30 * 3600_000, 0);
    for (const t of s.golge.teklifler) expect(T0 + 30 * 3600_000 - t.gelis).toBeLessThan(3 * 3600_000);
  });
});

describe('teklifler', () => {
  it('kabul: TL düşer, iş başlar, denetim ve vicdan değişir, Gölge dalı açılır', () => {
    const s0 = tanis(rektor(), T0);
    const t = s0.golge.teklifler[0];
    expect(dugumAcik(s0, 'tuccar')).toBe(false);
    const s = teklifKabul(s0, t.uid, T0);
    expect(s.tl.toNumber()).toBeCloseTo(s0.tl.toNumber() - t.yatirim);
    expect(s.golge.isler).toHaveLength(1);
    expect(s.golge.teklifler).toHaveLength(0);
    expect(s.golge.denetim).toBeGreaterThan(0);
    expect(s.hayat.vicdan).toBeLessThan(0);
    expect(s.miras.golgeAcik).toBe(true);
  });
  it('parası yetmeyen kabul edemez; ret teklifi siler', () => {
    const s0 = tanis(rektor(), T0);
    const fakir = { ...s0, tl: new Decimal(0) };
    expect(teklifKabul(fakir, s0.golge.teklifler[0].uid, T0)).toBe(fakir);
    expect(teklifReddet(s0, s0.golge.teklifler[0].uid).golge.teklifler).toHaveLength(0);
  });
  it('biten iş kara kasaya yazar; batan iş denetim getirir', () => {
    const s0 = tanis(rektor(), T0);
    const s = teklifKabul(s0, s0.golge.teklifler[0].uid, T0);
    const is = s.golge.isler[0];
    const kar = { ...s, golge: { ...s.golge, isler: [{ ...is, batar: false }] } };
    const bitti = golgeAdim(kar, is.bitis + 1, 0);
    expect(bitti.golge.kara).toBeCloseTo(is.getiri);
    expect(bitti.golge.isler).toHaveLength(0);
    const bat = { ...s, golge: { ...s.golge, isler: [{ ...is, batar: true }] } };
    const batti = golgeAdim(bat, is.bitis + 1, 0);
    expect(batti.golge.kara).toBe(0);
    expect(batti.golge.denetim).toBeGreaterThan(s.golge.denetim - 1);
  });
});

describe('riskli seçenekler', () => {
  it('tanışmadan açılmaz; açılınca kara para ve denetim üretir', () => {
    expect(riskliDegistir(rektor(), 'kantin').golge.riskli.kantin).toBeFalsy();
    let s = riskliDegistir(tanis(rektor(), T0), 'kantin');
    expect(s.golge.riskli.kantin).toBe(true);
    expect(s.hayat.vicdan).toBe(-1);
    expect(s.miras.golgeAcik).toBe(true);
    const akis = riskliAkis(s, 'kantin', T0);
    expect(akis.kara).toBeGreaterThan(0);
    const sonra = golgeAdim(s, T0 + 60_000, 60);
    expect(sonra.golge.kara).toBeCloseTo(akis.kara * 60, 0);
    expect(sonra.golge.denetim).toBeGreaterThan(0);
    expect(sonra.stats.sevilirlik).toBeLessThan(s.stats.sevilirlik);
    s = riskliDegistir(sonra, 'kantin');
    expect(s.golge.riskli.kantin).toBe(false);
  });
  it('görevdeki Gölge hayaleti denetim artışını azaltır', () => {
    const s = riskliDegistir(tanis(rektor(), T0), 'kantin');
    const h: Hayalet = { id: 1, hayat: 1, tip: 'golge', seviye: 1, bilgiLog: 15, tlLog: 8 };
    const g = { ...s, miras: { ...s.miras, hayaletler: [h], gorev: { kantin: 1 } } };
    expect(riskliAkis(g, 'kantin', T0).denetim).toBeCloseTo(riskliAkis(s, 'kantin', T0).denetim * 0.7);
  });
});

describe('aklama', () => {
  it('komisyon düşer, TL artar, kapasite pencereyle sınırlı', () => {
    const s0 = rektor();
    const s = { ...s0, golge: { ...s0.golge, kara: 1e9 } };
    const kap = aklamaKapasitesi(s, T0);
    const { state: a, net } = akla(s, 'kantin-kasa', 1e9, T0);
    expect(net).toBeCloseTo(kap * (1 - AKLAMA_KOMISYON));
    expect(a.golge.kara).toBeCloseTo(1e9 - kap);
    expect(a.tl.toNumber()).toBeCloseTo(s.tl.toNumber() + net);
    expect(a.miras.karaToplam).toBeCloseTo(kap);
    expect(a.golge.denetim).toBeGreaterThan(0);
    expect(aklamaKalan(a, T0 + 1000)).toBe(0);
    expect(akla(a, 'kantin-kasa', 100, T0 + 1000).net).toBe(0);
    expect(aklamaKalan(a, T0 + 3600_000)).toBeCloseTo(kap);
  });
  it('kapalı işletmenin yolu kullanılamaz', () => {
    const s0 = rektor();
    expect(akla({ ...s0, golge: { ...s0.golge, kara: 100 } }, 'kira-makbuz', 100, T0).net).toBe(0);
  });
});

describe('baskın', () => {
  it('denetim 100 olunca baskın: el koyma, ceza, kapanan riskler', () => {
    const s0 = riskliDegistir(tanis(rektor(), T0), 'kantin');
    const h: Hayalet = { id: 7, hayat: 1, tip: 'oncu', seviye: 1, bilgiLog: 15, tlLog: 8 };
    const s = { ...s0, miras: { ...s0.miras, hayaletler: [h], gorev: { rektorluk: 7 } }, golge: { ...s0.golge, kara: 1000, denetim: 99.99 } };
    const b = golgeAdim(s, T0 + 60_000, 60);
    expect(b.golge.baskinSayisi).toBe(1);
    expect(b.golge.kara).toBeCloseTo((1000 + riskliAkis(s, 'kantin', T0).kara * 60) * (1 - BASKIN.elKoyma), 0);
    expect(b.golge.denetim).toBe(BASKIN.sonraDenetim);
    expect(b.golge.riskli.kantin).toBeFalsy();
    expect(b.golge.sonBaskin?.hayalet).toBe(7);
    expect(gorevdeki(b, 'rektorluk')).toBeUndefined();
    expect(tlCarpani(b, 'kantin')).toBeCloseTo(tlCarpani(s, 'kantin') * BASKIN.itibar);
    expect(b.feed.filter((p) => p.category === 'skandal')).toHaveLength(3);
    // Cezalar süre dolunca kalkar.
    const sonra = golgeAdim(b, T0 + 7 * 3600_000, 0);
    expect(sonra.golge.itibarBitis).toBe(0);
    expect(sonra.golge.hayaletKilit).toEqual({});
  });
  it('baskın hayalet yokken de çalışır', () => {
    const b = baskin({ ...rektor(), golge: { ...rektor().golge, kara: 10 } }, T0);
    expect(b.golge.sonBaskin?.hayalet).toBeUndefined();
    expect(b.golge.kara).toBeCloseTo(4);
  });
});

describe('vicdan', () => {
  it('sınırlar içinde kalır; bağış vicdanı ve sevilirliği artırır, giderek pahalanır', () => {
    expect(vicdanEkle(newGame(0), -999).hayat.vicdan).toBe(VICDAN_EN_AZ);
    const s0 = vicdanEkle(rektor(), -5);
    const b1 = bagisBedeli(s0, T0);
    const s = bagisYap(s0, T0);
    expect(s.hayat.vicdan).toBe(-4);
    expect(s.stats.sevilirlik).toBe(72);
    expect(bagisBedeli(s, T0)).toBeGreaterThan(b1);
  });
});

describe('kalıcılık', () => {
  it('yeni hayat gölgeyi sıfırlar, Gölge dalını ve aklanan toplamı tutar', () => {
    const t = tanis(rektor(), T0);
    let s = teklifKabul(t, t.golge.teklifler[0].uid, T0);
    s = { ...s, miras: { ...s.miras, karaToplam: 500 }, hayat: { ...s.hayat, bilgi: new Decimal(1e15), tl: new Decimal(1e8) } };
    const n = yeniHayat(s, T0);
    expect(n.golge.isler).toHaveLength(0);
    expect(n.golge.kara).toBe(0);
    expect(n.miras.golgeAcik).toBe(true);
    expect(n.miras.karaToplam).toBe(500);
    expect(n.hayat.vicdan).toBe(0);
  });
  it('kayıt gölgeyi taşır; eski kayıt boş gölgeyle açılır', () => {
    const s = riskliDegistir(tanis(rektor(), T0), 'kantin');
    const d = deserialize(serialize(s))!;
    expect(d.golge.riskli.kantin).toBe(true);
    expect(d.golge.teklifler).toHaveLength(1);
    const eski = JSON.parse(serialize(s));
    delete eski.golge;
    eski.version = 5;
    delete eski.miras.golgeAcik;
    const e = deserialize(JSON.stringify(eski))!;
    expect(e.golge.kara).toBe(0);
    expect(e.miras.golgeAcik).toBe(false);
  });
  it('step gölgeyi ilerletir', () => {
    const s = riskliDegistir(tanis(rektor(), T0), 'kantin');
    expect(step(s, T0 + 10_000, 10).golge.kara).toBeGreaterThan(0);
    expect(temizGelir(s, T0)).toBeGreaterThan(0);
  });
});
