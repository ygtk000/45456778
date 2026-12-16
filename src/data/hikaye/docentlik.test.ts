import { describe, expect, it } from 'vitest';
import { DOCENTLIK } from './docentlik';
import { BOLUM_TOHUMLARI } from '.';
import type { Kademe } from './tipler';
import { acikSecenekler, aktifSahne, devam, hazirlikVar, hikayeBaslat, secimYap, sinavBitir } from '../../engine/hikaye';
import { baslangicProfilleri, butunYollar, tohumdanDurum, type Tohum } from '../../engine/hikayeDogrula';
import { HAKEM_HAM_VERI, docentlikHakemKademe, docentlikHakemUyarla, eslestirHazirla } from '../../engine/sinavAni';
import { GameState, newGame } from '../../engine/state';

/** Defter 7.3: docentlik G = 5e7; parlak ≈ 1,5 G, zayıf ≈ 0,6 G. */
const HEDEF: Record<Kademe, number> = { yeterli: 5e7, parlak: 7.5e7, zayif: 3e7 };
/** Bütün dürüst yolların (tanıdık seçenekleri dahil) yayılımı için pay. */
const PAY = 0.25;
const B = DOCENTLIK;
const TOHUMLAR = BOLUM_TOHUMLARI.docentlik as Tohum[];

interface Son {
  kademe: Kademe;
  bilgi: number;
  karanlik: boolean;
  kapanis: string;
  sahne: number;
  bayrak: string[];
}

/** Bütün yolları yürür (her açık seçenek, her kademe). */
function yollar(s0: GameState): Son[] {
  const l: Son[] = [];
  const yuru = (s: GameState, n: number) => {
    const sahne = aktifSahne(s, B)!;
    if (sahne.cikis) {
      l.push({
        kademe: s.hikaye.yol.kademe['docentlik.hakem'],
        bilgi: s.hikaye.bolumBilgi,
        karanlik: s.hikaye.bayrak.includes('docentlik.isim_eklemece'),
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

/** Senaryolu yürüyüş: her seçimli sahnede verilen seçenek (yoksa ilk açık), sınavda verilen kademe. */
function yuru(secim0: Record<string, string>, kademe: Kademe, s0: GameState = newGame(0)): GameState {
  // Belirtilmedikçe isim eklemece reddedilir (ilk açık seçenek karanlık olandır).
  const secim: Record<string, string> = { 'docentlik.isim': 'red', ...secim0 };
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

const sahneAdi = (s: GameState) => aktifSahne(s, B)!.id;
const icinde = (x: number, hedef: number) => {
  expect(x).toBeGreaterThanOrEqual(hedef * (1 - PAY));
  expect(x).toBeLessThanOrEqual(hedef * (1 + PAY));
};

/** İz seçen yol: K1 tahtada türet (merak), K2 ortak ölçüm (çevre), K3 cevap taslağı (disiplin); dürüst isim. */
const IZ_YOLU = {
  'docentlik.ilk_ders': 'turet',
  'docentlik.ferit': 'ortak',
  'docentlik.isim': 'red',
  'docentlik.hazirlik': 'taslak',
};

describe('docentlik', () => {
  const hepsi = yollar(newGame(0));

  it('iz seçen yol: Bilgi yeterli/parlak ±%5, zayıf ±%10 (12 sahnelik yol 11 taş öder; karar R19)', () => {
    // 11 × 2e6 + 3 × 2,5e6 + sınav + kapanış: 52e6 / 77e6 / 32e6.
    const pay: Record<Kademe, number> = { yeterli: 0.05, parlak: 0.05, zayif: 0.1 };
    for (const k of ['yeterli', 'parlak', 'zayif'] as const) {
      const s = yuru(IZ_YOLU, k);
      expect(s.hikaye.yol.secim['docentlik.hazirlik']).toBe('taslak');
      expect(s.hikaye.iz).toMatchObject({ merak: 1, cevre: 1, disiplin: 1 });
      expect(Math.abs(s.hikaye.bolumBilgi / HEDEF[k] - 1), `${k}: ${s.hikaye.bolumBilgi}`).toBeLessThanOrEqual(pay[k]);
      expect(s.bilgi.toNumber()).toBe(s.hikaye.bolumBilgi);
    }
  });

  it('karanlık olmayan bütün yollarda Bilgi, kademenin hedefinin ±%25 içinde', () => {
    for (const k of ['yeterli', 'parlak', 'zayif'] as const) {
      const b = hepsi.filter((y) => y.kademe === k && !y.karanlik).map((y) => y.bilgi);
      expect(b.length).toBeGreaterThan(0);
      icinde(Math.min(...b), HEDEF[k]);
      icinde(Math.max(...b), HEDEF[k]);
    }
  });

  it('isim eklemece ayrıca 0,2 G (1e7) getirir, vicdan −1 ve hırs +1; gölge kapanışı', () => {
    const durust = yuru({ 'docentlik.isim': 'red' }, 'yeterli');
    const karanlik = yuru({ 'docentlik.isim': 'ekle' }, 'yeterli');
    expect(karanlik.hikaye.bolumBilgi - durust.hikaye.bolumBilgi).toBe(1e7);
    expect(karanlik.hayat.vicdan - durust.hayat.vicdan).toBe(-1);
    expect(karanlik.hikaye.iz.hirs - durust.hikaye.iz.hirs).toBe(1);
    expect(sahneAdi(karanlik)).toBe('docentlik.kapanis_golge');
  });

  it('her yol 12 sahne görür; altı kapanışın hepsi seçilir; tohumlu profillerde takılma yok', () => {
    const n = hepsi.map((y) => y.sahne);
    expect(Math.min(...n)).toBeGreaterThanOrEqual(8);
    expect(Math.max(...n)).toBeLessThanOrEqual(12);
    // Hırs kapanışı (hırs ≥5) önceki bölümlerden gelen hırsla açılır: doğrulayıcının hırs 5 profili.
    const hirs = yollar(baslangicProfilleri()[2]);
    const tohumlu = TOHUMLAR.flatMap((t) => yollar(tohumdanDurum(t)));
    expect(new Set([...hepsi, ...hirs, ...tohumlu].map((y) => y.kapanis))).toEqual(new Set(B.kapanis));
    expect(butunYollar(B, newGame(0)).takilan).toEqual([]);
  });

  it("defter 3.5'teki bütün docentlik bayrakları bir yolda kurulur", () => {
    const tohumlu = [...TOHUMLAR, { iz: { merak: 4 } }].flatMap((t) => yollar(tohumdanDurum(t)));
    const kurulan = new Set([...hepsi, ...tohumlu].flatMap((y) => y.bayrak));
    for (const f of [
      'ogrenci_adlari', 'ferit_cekisme', 'ferit_ortak', 'ferit_not', 'kemal_makale', 'gec_itiraf', 'kemal_kus',
      'isim_eklemece', 'isim_red', 'katki_verdi', 'patent_geliri', 'emre_dogdu', 'cilt_iade', 'nevzat_toren',
      'kadro_yaris', 'ferit_ilan', 'hazirlik',
    ]) expect(kurulan.has(`docentlik.${f}`), f).toBe(true);
  });

  it('tanışma: Ferit sahnesinin her seçeneği rakip ilişkisine dokunur; hazırlık sınavdan önce disiplin ve kolaylık verir', () => {
    const ferit = B.sahneler.find((s) => s.id === 'docentlik.ferit')!;
    for (const x of ferit.secenekler!) expect(x.etki?.tanidik?.rakip, x.id).toBeDefined();
    let s = hikayeBaslat(newGame(0), B);
    while (sahneAdi(s) !== 'docentlik.hakem') {
      const sahne = aktifSahne(s, B)!;
      const acik = acikSecenekler(s, sahne);
      s = secimYap(s, (acik.find((x) => x.id === 'taslak' || x.id === 'plan') ?? acik[0]).id, B);
    }
    expect(s.hikaye.iz.disiplin).toBe(2);
    expect(hazirlikVar(s, 'docentlik', 'docentlik.hakem')).toBe(true);
  });

  it('Ferit ilişkisi: ortak ölçüm, teşekkür ve ilan rakip 3 eder (ferit_dost); yarış resmî tebrikle biter', () => {
    const dost = yuru({ 'docentlik.ferit': 'ortak', 'docentlik.hakem_yeterli': 'tesekkur', 'docentlik.profesorluk': 'kendi' }, 'yeterli');
    expect(dost.hikaye.tanidik.rakip).toBe(3);
    expect(sahneAdi(dost)).toBe('docentlik.kapanis_ferit_dost');
    const yaris = yuru({ 'docentlik.ferit': 'sorgula', 'docentlik.profesorluk': 'yaris_cekisme' }, 'parlak');
    expect(yaris.hikaye.tanidik.rakip).toBe(-2);
    expect(yaris.hikaye.bayrak).toContain('docentlik.kadro_yaris');
    expect(sahneAdi(yaris)).toBe('docentlik.kapanis_ferit');
    // Soğuk Ferit'e (rakip <1) ortaya çıkışta yalnız koşulsuz taban açıktır.
    let s = hikayeBaslat(newGame(0), B);
    while (sahneAdi(s) !== 'docentlik.hakem') s = secimYap(s, acikSecenekler(s, aktifSahne(s, B)!).find((x) => x.id.startsWith('sorgula'))?.id ?? acikSecenekler(s, aktifSahne(s, B)!)[0].id, B);
    s = sinavBitir(s, 'zayif', B);
    expect(acikSecenekler(s, aktifSahne(s, B)!).map((x) => x.id)).toEqual(['kaldir']);
  });

  it('Kemal: ödev sorusu (ikinci kez), itiraf vicdan +1; ortak makale; tek isim atfı', () => {
    const odev = tohumdanDurum({ bayrak: ['odtu.odev_ortakligi', 'newcastle.gecistirdi'] });
    let s = yuru({ 'docentlik.kemal': 'itiraf_iki' }, 'yeterli', odev);
    expect(s.hayat.vicdan - odev.hayat.vicdan).toBe(1);
    expect(s.hikaye.bayrak).toContain('docentlik.gec_itiraf');
    s = yuru({ 'docentlik.kemal': 'inkar_iki' }, 'yeterli', odev);
    expect(s.hikaye.tanidik.labArkadasi).toBe(-2);
    expect(s.hikaye.bayrak).toContain('docentlik.kemal_kus');
    // Newcastle'da itiraf edilmişse ödev sorusu gelmez; ilişki sıcak ve ortak bildiri varsa makale önerilir.
    const itiraf = tohumdanDurum({ bayrak: ['odtu.odev_ortakligi', 'odtu.ortak_bildiri', 'newcastle.itiraf'], tanidik: { labArkadasi: 2 } });
    s = hikayeBaslat(itiraf, B);
    while (sahneAdi(s) !== 'docentlik.kemal') s = secimYap(s, acikSecenekler(s, aktifSahne(s, B)!)[0].id, B);
    expect(acikSecenekler(s, aktifSahne(s, B)!).map((x) => x.id)).toEqual(['kabul_bildiri_itiraf', 'zaman_bildiri_itiraf', 'kapat']);
    s = yuru({ 'docentlik.kemal': 'kabul_firin' }, 'yeterli', tohumdanDurum({ bayrak: ['odtu.ortak_proje', 'odtu.firin_paylasim'], tanidik: { labArkadasi: 2 } }));
    expect(s.hikaye.bayrak).toContain('docentlik.kemal_makale');
  });

  it('bayram: ansiklopedi önce gelir; sıcak Cevdet Emre\'yi tanıtır; lisede iade edilmiş cilt sorulmaz', () => {
    const ansik = tohumdanDurum({ bayrak: ['eskisehir.ansiklopedi_iade_yok'], tanidik: { cocukluk: 2 } });
    const bayram = (s0: GameState) => {
      let s = hikayeBaslat(s0, B);
      while (sahneAdi(s) !== 'docentlik.bayram') {
        const sahne = aktifSahne(s, B)!;
        s = sahne.sinav ? sinavBitir(s, 'yeterli', B) : sahne.secenekler ? secimYap(s, acikSecenekler(s, sahne)[0].id, B) : devam(s, B);
      }
      return acikSecenekler(s, aktifSahne(s, B)!).map((x) => x.id);
    };
    expect(bayram(ansik)).toEqual(['cilt', 'bulamadim', 'numara']);
    const metin = (id: string) => DOCENTLIK.sahneler.find((x) => x.id === 'docentlik.bayram')!.secenekler!.find((x) => x.id === id)!.metin;
    expect(metin('defter_0')).toContain('Cevdet');
    expect(metin('tebrik_0')).toContain('oğlu');
    expect(bayram(tohumdanDurum({ bayrak: ['eskisehir.ansiklopedi_iade_yok', 'lise.cilt_iade', 'lise.mac_gitti'], tanidik: { cocukluk: 2 } })))
      .toEqual(['defter_1_mac', 'tebrik_1_mac', 'numara']);
    expect(bayram(newGame(0))).toEqual(['cay_0', 'numara']);
    expect(bayram(tohumdanDurum({ tanidik: { cocukluk: -1 } }))).toEqual(['numara']);
    const s = yuru({ 'docentlik.bayram': 'defter_0' }, 'yeterli', tohumdanDurum({ tanidik: { cocukluk: 2 } }));
    expect(s.hikaye.bayrak).toContain('docentlik.emre_dogdu');
    expect(s.hikaye.tanidik.cocukluk).toBe(3);
  });

  it('Nevzat Bey: emeklilik daveti yalnız ogretmen ≥2 iken girişte açılır', () => {
    const giris = (s0: GameState) => acikSecenekler(hikayeBaslat(s0, B), aktifSahne(hikayeBaslat(s0, B), B)!).map((x) => x.id);
    expect(giris(newGame(0))).toEqual(['kapi']);
    expect(giris(tohumdanDurum({ hayat: 2, bayrak: ['newcastle.major_duzeltme'] }))).toEqual(['kapi', 'gec', 'tekrar']);
    expect(giris(tohumdanDurum({ hayat: 2, tanidik: { ogretmen: 2 } }))).toEqual(['kapi', 'toren', 'cicek']);
    const s = yuru({ 'docentlik.giris': 'toren' }, 'yeterli', tohumdanDurum({ tanidik: { ogretmen: 2 } }));
    expect(s.hikaye.bayrak).toContain('docentlik.nevzat_toren');
  });

  it('hakem raporu: veri temizliği yedinci eleştiriyi ("Ham veri eksik") ekler', () => {
    const h = eslestirHazirla({ adet: 6, sure: 60 }, 42, 0);
    expect(h.ciftler).toHaveLength(6);
    expect(docentlikHakemUyarla(h, ['newcastle.aykiri_bolum'], 42)).toBe(h);
    const u = docentlikHakemUyarla(h, ['newcastle.veri_temizligi'], 42);
    expect(u.ciftler).toHaveLength(7);
    expect(u.ciftler.at(-1)).toBe(HAKEM_HAM_VERI);
    expect(u.duzeltmeler).toHaveLength(7);
    expect(u.duzeltmeler).toContain(HAKEM_HAM_VERI);
    expect(u.sure).toBe(h.sure);
    expect(docentlikHakemUyarla(u, ['newcastle.veri_temizligi'], 42)).toBe(u);
  });

  it('hakem kademesi bölüme özel (R23): hepsi parlak, en az dördü yeterli, üç ve altı zayıf', () => {
    expect(docentlikHakemKademe(6, 6)).toBe('parlak');
    expect(docentlikHakemKademe(5, 6)).toBe('yeterli');
    expect(docentlikHakemKademe(4, 6)).toBe('yeterli');
    expect(docentlikHakemKademe(3, 6)).toBe('zayif');
    expect(docentlikHakemKademe(0, 6)).toBe('zayif');
  });

  it('hakem kademesi yedi eleştiride: 7/7 parlak, 6/7 ve 4/7 yeterli, 3/7 zayıf', () => {
    const u = docentlikHakemUyarla(eslestirHazirla({ adet: 6, sure: 60 }, 42, 0), ['newcastle.veri_temizligi'], 42);
    const n = u.ciftler.length;
    expect(n).toBe(7);
    expect(docentlikHakemKademe(7, n)).toBe('parlak');
    // Altı doğru, ham veri eşleşmemiş.
    expect(docentlikHakemKademe(6, n)).toBe('yeterli');
    expect(docentlikHakemKademe(4, n)).toBe('yeterli');
    expect(docentlikHakemKademe(3, n)).toBe('zayif');
  });

  it('bir sahnede en çok üç seçenek görünür (tohumlu profiller dahil)', () => {
    const profiller = [newGame(0), ...baslangicProfilleri(), ...TOHUMLAR.map(tohumdanDurum)];
    for (const p of profiller) {
      const gez = (s: GameState) => {
        const sahne = aktifSahne(s, B)!;
        if (sahne.cikis) return;
        if (sahne.secenekler) {
          const acik = acikSecenekler(s, sahne);
          expect(acik.length, sahne.id).toBeGreaterThanOrEqual(1);
          expect(acik.length, sahne.id).toBeLessThanOrEqual(3);
          for (const x of acik.slice(0, 2)) gez(secimYap(s, x.id, B));
        } else if (sahne.sinav) for (const k of ['parlak', 'zayif'] as const) gez(sinavBitir(s, k, B));
        else gez(devam(s, B));
      };
      gez(hikayeBaslat(p, B));
    }
  });

  it('seçenek ve sonuç metinleri yazım kurallarına uyar; kurum adı geçmez', () => {
    for (const s of B.sahneler) {
      for (const p of s.sayfalar) {
        expect(p, s.id).not.toMatch(/kurgu/i);
        expect(p, s.id).not.toMatch(/Üniversitesi/);
        expect(p.length, s.id).toBeLessThanOrEqual(320);
      }
      for (const x of s.secenekler ?? []) {
        expect(x.metin, `${s.id}/${x.id}`).not.toMatch(/Hasan/);
        expect(x.metin.length, `${s.id}/${x.id}`).toBeLessThanOrEqual(60);
        expect(x.sonuc, `${s.id}/${x.id}`).toBeTruthy();
        expect(x.sonuc!.length, `${s.id}/${x.id}`).toBeLessThanOrEqual(140);
        if (x.etki?.bilgi) expect([2.5e6, 1e7], `${s.id}/${x.id}`).toContain(x.etki.bilgi);
      }
    }
    expect(B.sahneler.length).toBeGreaterThanOrEqual(18);
    expect(B.sahneler.length).toBeLessThanOrEqual(30);
  });
});
