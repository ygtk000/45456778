import { describe, expect, it } from 'vitest';
import { NEWCASTLE } from './newcastle';
import { BOLUM_SAHNELERI, BOLUM_TOHUMLARI } from '.';
import type { Kademe } from './tipler';
import { acikSecenekler, aktifSahne, devam, hikayeBaslat, secimYap, sinavBitir } from '../../engine/hikaye';
import { bolumHatalari, butunYollar, kureselKume, Tohum, tohumdanDurum } from '../../engine/hikayeDogrula';
import { GameState, newGame } from '../../engine/state';

/** Defter 7.3: newcastle G = 2e6; parlak ≈ 1,5 G, zayıf ≈ 0,6 G. */
const HEDEF: Record<Kademe, number> = { yeterli: 2e6, parlak: 3e6, zayif: 1.2e6 };
/** Bütün dürüst yolların (tanıdık seçenekleri, sanayi adımı ve iki sınavın karışık kademeleri dahil) yayılımı için pay. */
const PAY = 0.25;
const B = NEWCASTLE;
const ANA = 'newcastle.savunma';

/**
 * Önceki bölümlerin (lise, odtu) kurduğu, bu bölümün okuduğu bayraklar. O bölümler yazılınca küresel
 * kümede kendiliğinden bulunur; o zamana kadar ölü koşul sayılmasınlar diye burada eklenir.
 */
const ONCEKI_BAYRAKLAR = [
  'odtu.ingilizce_kursu', 'odtu.baskan_mektubu', 'odtu.nevzat_referans', 'odtu.catlak_merak', 'odtu.ilk_yayin',
  'odtu.odev_ortakligi', 'odtu.firin_paylasim', 'lise.mektup_sozu',
];

interface Son {
  kademe: Kademe;
  bilgi: number;
  karanlik: boolean;
  kapanis: string;
  sahne: number;
  bayrak: string[];
}

/** Yürünen yollarda bir sahnede aynı anda açık seçeneklerin en çoğu. */
let gorunenEnCok = 0;
// Yol sayısı büyük: yayma (Math.min(...l)) yığını taşırır.
const enKucuk = (l: number[]) => l.reduce((a, b) => Math.min(a, b), Infinity);
const enBuyuk = (l: number[]) => l.reduce((a, b) => Math.max(a, b), -Infinity);

/** Bütün yolları yürür (her açık seçenek, her sınavda her kademe). */
function yollar(s0: GameState): Son[] {
  const l: Son[] = [];
  const yuru = (s: GameState, n: number) => {
    const sahne = aktifSahne(s, B)!;
    if (sahne.secenekler) gorunenEnCok = Math.max(gorunenEnCok, acikSecenekler(s, sahne).length);
    if (sahne.cikis) {
      l.push({
        kademe: s.hikaye.yol.kademe[ANA],
        bilgi: s.hikaye.bolumBilgi,
        karanlik: s.hikaye.bayrak.includes('newcastle.veri_temizligi'),
        kapanis: sahne.id,
        sahne: n,
        bayrak: s.hikaye.bayrak,
      });
      return;
    }
    if (sahne.secenekler) for (const x of acikSecenekler(s, sahne)) yuru(secimYap(s, x.id, B), n + 1);
    else if (sahne.sinav) for (const k of ['parlak', 'yeterli', 'zayif'] as const) yuru(sinavBitir(s, k, B), n + 1);
    else yuru(devam(s, B), n + 1);
  };
  yuru(hikayeBaslat(s0, B), 1);
  return l;
}

/** Senaryolu yürüyüş: her seçimli sahnede verilen seçenek (yoksa ilk açık), her sınavda verilen kademe. */
function yuru(secim: Record<string, string>, kademe: Kademe, s0: GameState = newGame(0)): GameState {
  let s = hikayeBaslat(s0, B);
  for (let i = 0; i < 50; i++) {
    const sahne = aktifSahne(s, B)!;
    if (sahne.cikis) return s;
    if (sahne.secenekler) {
      const acik = acikSecenekler(s, sahne);
      s = secimYap(s, (acik.find((x) => x.id === secim[sahne.id]) ?? acik[0]).id, B);
    } else if (sahne.sinav) s = sinavBitir(s, kademe, B);
    else s = devam(s, B);
  }
  throw new Error('çıkışa varılmadı');
}

const icinde = (x: number, hedef: number) => {
  expect(x).toBeGreaterThanOrEqual(hedef * (1 - PAY));
  expect(x).toBeLessThanOrEqual(hedef * (1 + PAY));
};

/** Üç iz kapısında iz seçeneği (merak, merak, disiplin), veri sahnesinde dürüst seçenek. */
const IZ_YOLU = {
  'newcastle.whitfield': 'kendi', 'newcastle.kol': 'literatur', 'newcastle.veri': 'tekrar', 'newcastle.hazirlik': 'prova',
};

describe('newcastle', () => {
  const hepsi = yollar(newGame(0));
  const tohumlar: Tohum[] = [{}, { iz: { merak: 5 } }, ...(BOLUM_TOHUMLARI.newcastle ?? [])];
  const tohumYollari = tohumlar.flatMap((t) => yollar(tohumdanDurum(t)));

  it('iz seçen yol: Bilgi defter 7.3 hedefinin ±%5 içinde (yeterli 2e6, parlak 3e6, zayıf 1,2e6)', () => {
    for (const k of ['yeterli', 'parlak', 'zayif'] as const) {
      const s = yuru(IZ_YOLU, k);
      expect(Math.abs(s.hikaye.bolumBilgi / HEDEF[k] - 1), `${k}: ${s.hikaye.bolumBilgi}`).toBeLessThanOrEqual(0.05);
      expect(s.bilgi.toNumber()).toBe(s.hikaye.bolumBilgi);
    }
  });

  it('karanlık olmayan bütün yollarda Bilgi, savunma kademesinin hedefinin ±%25 içinde', () => {
    for (const k of ['yeterli', 'parlak', 'zayif'] as const) {
      const b = hepsi.filter((y) => y.kademe === k && !y.karanlik).map((y) => y.bilgi);
      expect(b.length).toBeGreaterThan(0);
      icinde(enKucuk(b), HEDEF[k]);
      icinde(enBuyuk(b), HEDEF[k]);
    }
  });

  it('karanlık seçim ayrıca 0,2 G (4e5) getirir ve vicdanı bir düşürür', () => {
    const durust = yuru({ ...IZ_YOLU, 'newcastle.veri': 'tekrar' }, 'yeterli');
    const karanlik = yuru({ ...IZ_YOLU, 'newcastle.veri': 'cikar' }, 'yeterli');
    expect(karanlik.hikaye.bolumBilgi - durust.hikaye.bolumBilgi).toBe(4e5);
    expect(karanlik.hayat.vicdan - durust.hayat.vicdan).toBe(-1);
  });

  it('ilk ateşleme küçük sınavdır: parlak 1e5, yeterli 4e4; ana sınav savunmadır', () => {
    const a = yuru(IZ_YOLU, 'parlak');
    let b = hikayeBaslat(newGame(0), B);
    // Aynı yol; yalnız ateşleme yeterli.
    for (let i = 0; i < 50; i++) {
      const sahne = aktifSahne(b, B)!;
      if (sahne.cikis) break;
      if (sahne.secenekler) {
        const acik = acikSecenekler(b, sahne);
        b = secimYap(b, (acik.find((x) => x.id === (IZ_YOLU as Record<string, string>)[sahne.id]) ?? acik[0]).id, B);
      } else if (sahne.sinav) b = sinavBitir(b, sahne.sinav.id === 'newcastle.atesleme' ? 'yeterli' : 'parlak', B);
      else b = devam(b, B);
    }
    expect(a.hikaye.bolumBilgi - b.hikaye.bolumBilgi).toBe(1e5 - 4e4);
  });

  it('her yol 8–12 sahne görür; altı kapanışın hepsi bir yolda seçilir', () => {
    const n = tohumYollari.map((y) => y.sahne);
    expect(enKucuk(n)).toBeGreaterThanOrEqual(8);
    expect(enBuyuk(n)).toBeLessThanOrEqual(12);
    expect(new Set(tohumYollari.map((y) => y.kapanis))).toEqual(new Set(B.kapanis));
    expect(butunYollar(B, newGame(0)).takilan).toEqual([]);
  });

  it('doğrulayıcı: önceki bölümlerin bayrakları küresel kümedeyken hata yok', () => {
    const k = kureselKume(Object.values(BOLUM_SAHNELERI));
    for (const f of ONCEKI_BAYRAKLAR) k.bayraklar.add(f);
    expect(bolumHatalari(B, true, { ekProfiller: BOLUM_TOHUMLARI.newcastle, kuresel: k })).toEqual([]);
  });

  it('defter 3.4\'teki bütün newcastle bayrakları bir yolda kurulur', () => {
    const kurulan = new Set(tohumYollari.flatMap((y) => y.bayrak));
    for (const f of [
      'kendi_konusu', 'verilen_konu', 'konferans_sunumu', 'konferans_ag', 'pike_dostlugu', 'tek_basina', 'sanayi_ortagi',
      'bagimsiz', 'sepiyolit', 'itiraf', 'gecistirdi', 'veri_temizligi', 'olcum_tekrar', 'aykiri_bolum', 'pub_quiz',
      'ortak_makale', 'major_duzeltme', 'whitfield_soz', 'hazirlik',
    ]) expect(kurulan.has(`newcastle.${f}`), f).toBe(true);
  });

  it('tanışma: Whitfield sahnelerinin her seçeneği ilişkiye dokunur; hazırlık sınavdan önce disiplin verir', () => {
    for (const id of ['newcastle.whitfield', 'newcastle.whitfield.baskan', 'newcastle.whitfield.nevzat']) {
      for (const x of B.sahneler.find((s) => s.id === id)!.secenekler!) expect(x.etki?.tanidik?.danisman, `${id}/${x.id}`).toBeDefined();
    }
    const s = yuru(IZ_YOLU, 'yeterli');
    expect(s.hikaye.iz.disiplin).toBe(1);
    expect(s.hikaye.bayrak).toContain('newcastle.hazirlik');
  });

  it('itiraf vicdanı geri verir; Kemal ve Nevzat Bey ilişkiye göre farklı sahnede döner', () => {
    const odev = tohumdanDurum({ bayrak: ['odtu.odev_ortakligi'] });
    const itiraf = yuru({ ...IZ_YOLU, 'newcastle.lovely': 'kemal_odev', 'newcastle.atesleme_catlak': 'kemal_odev' }, 'parlak', odev);
    expect(itiraf.hikaye.bayrak).toContain('newcastle.itiraf');
    expect(itiraf.hayat.vicdan - odev.hayat.vicdan).toBe(1);
    const sahneler = (t: Tohum) => new Set(tohumYollariGorulen(t));
    expect(sahneler({ tanidik: { labArkadasi: 2 } }).has('newcastle.mektup_kemal.sicak')).toBe(true);
    expect(sahneler({}).has('newcastle.mektup_kemal.sicak')).toBe(false);
    expect(sahneler({ tanidik: { ogretmen: 2 }, bayrak: ['lise.mektup_sozu'] }).has('newcastle.mektup_nevzat.sicak')).toBe(true);
    expect(sahneler({ tanidik: { ogretmen: -1 } }).has('newcastle.mektup_nevzat')).toBe(true);
    expect(sahneler({ tanidik: { ogretmen: -1 } }).has('newcastle.mektup_nevzat.notr')).toBe(false);
  });

  it('zayıf savunmada her seçenek major_duzeltme kurar (doçentlik girişi okur); veri varsa hepsi danisman −1', () => {
    const z = NEWCASTLE.sahneler.find((x) => x.id === 'newcastle.savunma_zayif')!;
    expect(z.secenekler!.length).toBeGreaterThan(0);
    for (const x of z.secenekler!) {
      expect(x.etki?.bayrak, x.id).toContain('newcastle.major_duzeltme');
      const veriyeAcik = !x.kosul?.bayrakYok?.includes('newcastle.veri_temizligi');
      if (veriyeAcik) expect(x.etki?.tanidik?.danisman, x.id).toBe(-1);
    }
  });

  it('seçenek ve sonuç metinleri yazım kurallarına uyar; görünen seçenek en çok üç', () => {
    for (const s of B.sahneler) {
      for (const p of s.sayfalar) expect(p, s.id).not.toMatch(/kurgu/i);
      for (const x of s.secenekler ?? []) {
        expect(x.metin, `${s.id}/${x.id}`).not.toMatch(/Hasan/);
        expect(x.sonuc, `${s.id}/${x.id}`).toBeTruthy();
        expect(x.sonuc!.length, `${s.id}/${x.id}`).toBeLessThanOrEqual(140);
      }
    }
    expect(gorunenEnCok).toBeGreaterThanOrEqual(2);
    expect(gorunenEnCok).toBeLessThanOrEqual(3);
    expect(B.sahneler.filter((s) => s.ani).map((s) => [s.id, s.ani])).toEqual([['newcastle.atesleme', 'newcastle-firin']]);
  });
});

/** Bir tohumdan başlayan bütün yollarda görülen sahneler (butunYollar ile, bellekli). */
function tohumYollariGorulen(t: Tohum): string[] {
  return [...butunYollar(B, tohumdanDurum(t)).ulasilan];
}
