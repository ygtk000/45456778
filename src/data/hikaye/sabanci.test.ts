import { describe, expect, it } from 'vitest';
import { SABANCI } from './sabanci';
import { BOLUM_TOHUMLARI } from '.';
import { SABANCI_GUNDEMLERI } from './sinav';
import type { Kademe } from './tipler';
import { acikSecenekler, aktifSahne, devam, hikayeBaslat, secimYap, sinavBitir } from '../../engine/hikaye';
import { baslangicProfilleri, butunYollar, tohumdanDurum, type Tohum } from '../../engine/hikayeDogrula';
import { GameState, newGame } from '../../engine/state';

/** Defter 7.3: sabanci G = 1,2e9; parlak ≈ 1,5 G, zayıf ≈ 0,6 G. */
const HEDEF: Record<Kademe, number> = { yeterli: 1.2e9, parlak: 1.8e9, zayif: 7.2e8 };
const PAY = 0.25;
const B = SABANCI;
const TOHUM = BOLUM_TOHUMLARI.sabanci as Tohum[];

function baslat(s: GameState = newGame(0)): GameState {
  return hikayeBaslat(s, B);
}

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
        kademe: s.hikaye.yol.kademe['sabanci.kriz'],
        bilgi: s.hikaye.bolumBilgi,
        karanlik: s.hikaye.bayrak.includes('sabanci.kadro_ilani_daraltma'),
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
  yuru(baslat(s0), 1);
  return l;
}

/** Senaryolu yürüyüş: her seçimli sahnede verilen seçenek (yoksa ilk açık), sınavda verilen kademe. */
function yuru(secim: Record<string, string>, kademe: Kademe, s0: GameState = newGame(0)): GameState {
  let s = baslat(s0);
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

/** Bir yolda görülen sahneler. */
function gorulen(secim: Record<string, string>, kademe: Kademe, s0: GameState = newGame(0)): string[] {
  const l: string[] = [];
  let s = baslat(s0);
  for (let i = 0; i < 50; i++) {
    const sahne = aktifSahne(s, B)!;
    l.push(sahne.id);
    if (sahne.cikis) return l;
    if (sahne.secenekler) {
      const acik = acikSecenekler(s, sahne);
      s = secimYap(s, (acik.find((x) => x.id === secim[sahne.id]) ?? acik[0]).id, B);
    } else if (sahne.sinav) s = sinavBitir(s, kademe, B);
    else s = devam(s, B);
  }
  throw new Error('çıkışa varılmadı');
}

const acikIdler = (s0: GameState, sahneId: string, secim: Record<string, string> = {}): string[] => {
  let s = baslat(s0);
  for (let i = 0; i < 50; i++) {
    const sahne = aktifSahne(s, B)!;
    if (sahne.id === sahneId) return acikSecenekler(s, sahne).map((x) => x.id);
    if (sahne.secenekler) {
      const acik = acikSecenekler(s, sahne);
      s = secimYap(s, (acik.find((x) => x.id === secim[sahne.id]) ?? acik[0]).id, B);
    } else if (sahne.sinav) s = sinavBitir(s, 'yeterli', B);
    else s = devam(s, B);
  }
  throw new Error(`${sahneId} görülmedi`);
};

const icinde = (x: number, hedef: number) => {
  expect(x).toBeGreaterThanOrEqual(hedef * (1 - PAY));
  expect(x).toBeLessThanOrEqual(hedef * (1 + PAY));
};

/** Üç iz kapısında iz seçeneği (adıyla söz, bağış, senaryolar), dürüst ilan. */
const IZ_YOLU = {
  'sabanci.ilk_toplanti': 'ad',
  'sabanci.bagisci_yemegi': 'bagis',
  'sabanci.kadro': 'acik',
  'sabanci.hazirlik': 'senaryo',
};

describe('sabanci', () => {
  const hepsi = yollar(newGame(0));

  it('iz seçen yol: Bilgi yeterli/parlak ±%5, zayıf ±%10 (karar R19)', () => {
    // 12 sahnelik yol 11 taş öder: 1,248e9 / 1,848e9 / 7,68e8.
    const pay: Record<Kademe, number> = { yeterli: 0.05, parlak: 0.05, zayif: 0.1 };
    for (const k of ['yeterli', 'parlak', 'zayif'] as const) {
      const s = yuru(IZ_YOLU, k);
      expect(s.hikaye.yol.secim['sabanci.hazirlik']).toBe('senaryo');
      expect(s.hikaye.yol.secim['sabanci.bagisci_yemegi']).toBe('bagis');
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

  it('karanlık seçim ayrıca 0,2 G (2,4e8) getirir, vicdan −1 ve hırs +1; gölge kapanışına gider', () => {
    const durust = yuru({ 'sabanci.kadro': 'acik' }, 'parlak');
    const karanlik = yuru({ 'sabanci.kadro': 'daralt' }, 'parlak');
    expect(karanlik.hikaye.bolumBilgi - durust.hikaye.bolumBilgi).toBe(2.4e8);
    expect(karanlik.hayat.vicdan - durust.hayat.vicdan).toBe(-1);
    expect(karanlik.hikaye.iz.hirs - durust.hikaye.iz.hirs).toBe(1);
    expect(aktifSahne(karanlik, B)!.id).toBe('sabanci.kapanis_golge');
    expect(aktifSahne(durust, B)!.id).toBe('sabanci.kapanis_kriz');
  });

  it('her yol tam 12 sahne görür; altı kapanışın hepsi seçilir; tohumlu profillerde takılma yok', () => {
    const n = hepsi.map((y) => y.sahne);
    expect(Math.min(...n)).toBe(12);
    expect(Math.max(...n)).toBe(12);
    const ulasilan = new Set<string>();
    for (const p of [...baslangicProfilleri(), ...TOHUM.map(tohumdanDurum)]) {
      const y = butunYollar(B, p);
      expect(y.takilan).toEqual([]);
      expect(y.kesildi).toBe(false);
      expect(y.uzunluk).toEqual({ en: 12, cok: 12 });
      y.ulasilan.forEach((x) => ulasilan.add(x));
    }
    for (const k of B.kapanis) expect(ulasilan.has(k), k).toBe(true);
    for (const s of B.sahneler) expect(ulasilan.has(s.id), s.id).toBe(true);
  });

  it("defter 3.6'daki bütün sabanci bayrakları bir yolda kurulur", () => {
    const tohumlu = [
      { tanidik: { labArkadasi: 2 } },
      { tanidik: { cocukluk: 2 } },
      { tanidik: { danisman: 2 }, iz: { disiplin: 4 } },
    ].flatMap((t) => yollar(tohumdanDurum(t)));
    const kurulan = new Set([...hepsi, ...tohumlu].flatMap((y) => y.bayrak));
    for (const f of [
      'ilk_soz', 'bagis_laboratuvar', 'bagis_burs', 'kemal_proje', 'kadro_ilani_daraltma', 'acik_ilan', 'juri_ilan',
      'cevdet_atolye', 'yegen_telefon', 'yegen_yol', 'susmayi_ogrendi', 'yonetim_kursu', 'kantin_oturumu',
      'newcastle_ortaklik', 'ekibe_verdi', 'basin', 'hemen_evet', 'bir_gece', 'rektore_danisti', 'hazirlik',
    ]) expect(kurulan.has(`sabanci.${f}`), f).toBe(true);
  });

  it('tanışma: iki yemek sahnesinin her seçeneği Tarık Bey ilişkisine dokunur; Demirsoy kapanışı +2 ister', () => {
    for (const id of ['sabanci.bagisci_yemegi', 'sabanci.bagisci_yemegi.newcastle']) {
      const s = B.sahneler.find((x) => x.id === id)!;
      for (const x of s.secenekler!) expect(x.etki?.tanidik?.mutevelli, `${id}/${x.id}`).toBeDefined();
    }
    const sicak = tohumdanDurum({ tanidik: { labArkadasi: 2 } });
    const s = yuru({ 'sabanci.bagisci_yemegi': 'bagis_sicak', 'sabanci.kemal.sicak': 'proje', 'sabanci.kadro': 'acik' }, 'yeterli', sicak);
    expect(s.hikaye.tanidik.mutevelli).toBe(2);
    expect(s.hikaye.tanidik.labArkadasi).toBe(3);
    expect(aktifSahne(s, B)!.id).toBe('sabanci.kapanis_demirsoy');
  });

  it('hazırlık sınavdan önce disiplin ve bayrak verir; kriz defterin altı maddesiyle gelir', () => {
    const s = yuru({ 'sabanci.hazirlik': 'senaryo' }, 'yeterli');
    expect(s.hikaye.iz.disiplin).toBe(1);
    expect(s.hikaye.bayrak).toContain('sabanci.hazirlik');
    const kriz = B.sahneler.find((x) => x.id === 'sabanci.kriz')!;
    expect(kriz.sinav).toMatchObject({ id: 'sabanci.kriz', tur: 'sirala', parametre: { set: 'g4' } });
    const g4 = SABANCI_GUNDEMLERI.find((g) => g.id === 'g4')!;
    expect(g4.maddeler.map((m) => m.id)).toEqual(['alarm', 'su', 'haber', 'senato', 'cadir', 'tost']);
  });

  it('Kemal: kuş hâli sıcaktan önce gelir; taban bütün hâllerde açıktır', () => {
    const kus = tohumdanDurum({ bayrak: ['docentlik.kemal_kus'], tanidik: { labArkadasi: 2 } });
    expect(gorulen({ 'sabanci.bagisci_yemegi': 'bagis_kus' }, 'yeterli', kus)).toContain('sabanci.kemal.kus');
    expect(acikIdler(kus, 'sabanci.bagisci_yemegi')).toEqual(['bagis_kus', 'sohbet', 'burs_kus']);
    const sicak = tohumdanDurum({ tanidik: { labArkadasi: 2 } });
    expect(acikIdler(sicak, 'sabanci.bagisci_yemegi')).toEqual(['bagis_sicak', 'sohbet', 'burs_sicak']);
    expect(acikIdler(newGame(0), 'sabanci.bagisci_yemegi')).toEqual(['bagis', 'sohbet', 'burs']);
    // Newcastle sanayi ortağı: yemek Tyneside'ı anan varyanttır.
    const nc = tohumdanDurum({ bayrak: ['newcastle.sanayi_ortagi'] });
    expect(gorulen({ 'sabanci.ilk_toplanti': 'ilk_nc' }, 'yeterli', nc)).toContain('sabanci.bagisci_yemegi.newcastle');
  });

  it('kadro: isim eklemece yolunda karşılık kopyaları, öbür yollarda düz kopyalar açılır', () => {
    const eklemece = tohumdanDurum({ bayrak: ['docentlik.isim_eklemece'], iz: { disiplin: 4 } });
    expect(acikIdler(eklemece, 'sabanci.kadro')).toEqual(['daralt_karsilik', 'acik', 'juri_karsilik']);
    const katki = tohumdanDurum({ bayrak: ['docentlik.katki_verdi'], iz: { disiplin: 4 } });
    expect(acikIdler(katki, 'sabanci.kadro')).toEqual(['daralt', 'acik', 'juri_katki']);
    expect(acikIdler(newGame(0), 'sabanci.kadro')).toEqual(['daralt', 'acik']);
    // Karşılık yolunda oyuncu, karanlık seçimi yapmadan Tunalı'yı görür.
    const kadro = B.sahneler.find((x) => x.id === 'sabanci.kadro')!;
    for (const id of ['daralt_karsilik', 'juri_karsilik']) {
      expect(kadro.secenekler!.find((x) => x.id === id)!.metin, id).toMatch(/Tunalı/);
    }
  });

  it('Cevdet ve Whitfield dönüşleri ilişki değerine göre değişir', () => {
    const c = (t: Tohum) => acikIdler(tohumdanDurum(t), 'sabanci.cevdet');
    expect(c({ tanidik: { cocukluk: 2 }, bayrak: ['eskisehir.torna_ustasi'] })).toEqual(['atolye', 'usta', 'kes']);
    expect(c({ tanidik: { cocukluk: 2 }, bayrak: ['lise.tezgah_hafta_sonu'] })).toEqual(['atolye_tezgah', 'kes']);
    expect(c({ tanidik: { cocukluk: 1 } })).toEqual(['yol', 'telefon', 'kes']);
    expect(c({ tanidik: { cocukluk: -1 } })).toEqual(['numara', 'kes']);
    expect(c({ tanidik: { cocukluk: -1 }, bayrak: ['lise.tezgah_hafta_sonu'] })).toEqual(['numara_tezgah', 'kes']);
    const w = (t: Tohum) => acikIdler(tohumdanDurum(t), 'sabanci.whitfield');
    expect(w({ tanidik: { danisman: 2 }, bayrak: ['newcastle.konferans_ag'] })).toEqual(['imza', 'senato', 'cay']);
    expect(w({ tanidik: { danisman: -1 }, bayrak: ['newcastle.konferans_ag'] })).toEqual(['ag', 'cay']);
    expect(w({ tanidik: { danisman: 1 } })).toEqual(['cevap', 'cay']);
    expect(w({ tanidik: { danisman: -1 } })).toEqual(['yaz', 'cay']);
  });

  it('bir sahnede en çok üç seçenek görünür (tohumlu profiller dahil)', () => {
    for (const p of [newGame(0), ...TOHUM.map(tohumdanDurum)]) {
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
      gez(baslat(p));
    }
  });

  it('seçenek ve sonuç metinleri yazım kurallarına uyar', () => {
    for (const s of B.sahneler) {
      for (const p of s.sayfalar) {
        expect(p, s.id).not.toMatch(/kurgu/i);
        expect(p.length, s.id).toBeLessThanOrEqual(320);
      }
      for (const x of s.secenekler ?? []) {
        expect(x.metin, `${s.id}/${x.id}`).not.toMatch(/Hasan/);
        expect(x.metin.length, `${s.id}/${x.id}`).toBeLessThanOrEqual(60);
        expect(x.sonuc, `${s.id}/${x.id}`).toBeTruthy();
        expect(x.sonuc!.length, `${s.id}/${x.id}`).toBeLessThanOrEqual(140);
      }
    }
  });
});
