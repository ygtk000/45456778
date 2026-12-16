import { describe, expect, it } from 'vitest';
import { ODTU } from './odtu';
import { BOLUM_TOHUMLARI } from '.';
import type { Kademe } from './tipler';
import { acikSecenekler, aktifSahne, devam, hikayeBaslat, secimYap, sinavBitir } from '../../engine/hikaye';
import { baslangicProfilleri, butunYollar, tohumdanDurum, type Tohum } from '../../engine/hikayeDogrula';
import { GameState, newGame } from '../../engine/state';

/** Defter 7.3: odtu G = 80.000; parlak ≈ 1,5 G, zayıf ≈ 0,6 G. */
const HEDEF: Record<Kademe, number> = { yeterli: 80000, parlak: 120000, zayif: 48000 };
/** Bütün dürüst yolların (tanıdık seçenekleri dahil) yayılımı için pay. */
const PAY = 0.25;
const B = ODTU;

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
        kademe: s.hikaye.yol.kademe['odtu.isil_islem'],
        bilgi: s.hikaye.bolumBilgi,
        karanlik: s.hikaye.bayrak.includes('odtu.odev_ortakligi'),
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

const icinde = (x: number, hedef: number) => {
  expect(x).toBeGreaterThanOrEqual(hedef * (1 - PAY));
  expect(x).toBeLessThanOrEqual(hedef * (1 + PAY));
};

/** Kemal yolu: K1'de tezgâhı paylaş (çevre), K2'de Kemal'i öner (tanıdık), K3'te eğrileri çalış (disiplin); dürüst proje. */
const KEMAL_YOLU = {
  'odtu.ilk_lab': 'paylas',
  'odtu.mektup_nevzat': 'yaz',
  'odtu.bolum_baskani': 'kemal',
  'odtu.gece_mesaji': 'ac',
  'odtu.donem_projesi': 'ortak',
  'odtu.hazirlik': 'egri',
  'odtu.isil_parlak': 'ortak',
};

describe('odtu', () => {
  const hepsi = yollar(newGame(0));

  it('iz seçen yol: Bilgi yeterli/parlak ±%5, zayıf ±%10 (12 sahnelik yol 11 taş öder; karar R19)', () => {
    // Üç iz kapısında iz seçeneği (paylaş, proje, eğriler), dürüst proje: 83.200 / 123.200 / 51.200.
    const iz = { 'odtu.ilk_lab': 'paylas', 'odtu.bolum_baskani': 'proje', 'odtu.donem_projesi': 'kendin', 'odtu.hazirlik': 'egri' };
    const pay: Record<Kademe, number> = { yeterli: 0.05, parlak: 0.05, zayif: 0.1 };
    for (const k of ['yeterli', 'parlak', 'zayif'] as const) {
      const s = yuru(iz, k);
      expect(s.hikaye.yol.secim['odtu.hazirlik']).toBe('egri');
      expect(Math.abs(s.hikaye.bolumBilgi / HEDEF[k] - 1), `${k}: ${s.hikaye.bolumBilgi}`).toBeLessThanOrEqual(pay[k]);
      expect(s.bilgi.toNumber()).toBe(s.hikaye.bolumBilgi);
    }
  });

  it('Kemal yolu (iki iz kapısı, bir tanıdık seçeneği): Bilgi defter 7.3 hedefinin ±%5 içinde', () => {
    for (const k of ['yeterli', 'parlak', 'zayif'] as const) {
      const s = yuru(KEMAL_YOLU, k);
      expect(Math.abs(s.hikaye.bolumBilgi / HEDEF[k] - 1), `${k}: ${s.hikaye.bolumBilgi}`).toBeLessThanOrEqual(0.05);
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

  it('karanlık seçim ayrıca 0,2 G (16.000) getirir, vicdan −1 ve hırs +1', () => {
    const durust = yuru({ 'odtu.donem_projesi': 'kendin' }, 'yeterli');
    const karanlik = yuru({ 'odtu.donem_projesi': 'esinlen' }, 'yeterli');
    expect(karanlik.hikaye.bolumBilgi - durust.hikaye.bolumBilgi).toBe(16000);
    expect(karanlik.hayat.vicdan - durust.hayat.vicdan).toBe(-1);
    expect(karanlik.hikaye.iz.hirs - durust.hikaye.iz.hirs).toBe(1);
    // Ortak tezgâh kopyası da aynı karanlık seçenektir.
    const tezgah = yuru({ 'odtu.ilk_lab': 'paylas', 'odtu.donem_projesi': 'esinlen_tezgah' }, 'yeterli');
    expect(tezgah.hikaye.bayrak).toContain('odtu.odev_ortakligi');
    expect(aktifSahne(tezgah, B)!.id).toBe('odtu.kapanis_golge');
  });

  it('her yol 8–12 sahne görür; altı kapanışın hepsi seçilir; tohumlu profillerde takılma yok', () => {
    const n = hepsi.map((y) => y.sahne);
    expect(Math.min(...n)).toBeGreaterThanOrEqual(8);
    expect(Math.max(...n)).toBeLessThanOrEqual(12);
    // Merak kapanışı (merak ≥3) önceki bölümlerden gelen merakla açılır: doğrulayıcının merak 5 profili.
    const merak = yollar(baslangicProfilleri()[1]);
    const tohumlu = (BOLUM_TOHUMLARI.odtu as Tohum[]).flatMap((t) => yollar(tohumdanDurum(t)));
    expect(new Set([...hepsi, ...merak, ...tohumlu].map((y) => y.kapanis))).toEqual(new Set(B.kapanis));
    expect(butunYollar(B, newGame(0)).takilan).toEqual([]);
  });

  it("defter 3.3'teki bütün odtu bayrakları bir yolda kurulur", () => {
    const tohumlu = (BOLUM_TOHUMLARI.odtu as Tohum[]).flatMap((t) => yollar(tohumdanDurum(t)));
    const kurulan = new Set([...hepsi, ...tohumlu].flatMap((y) => y.bayrak));
    for (const f of [
      'tezgah_ortak', 'bolum_projesi', 'kemal_onerildi', 'vakif_bursu', 'kantin_isi', 'ozel_ders', 'firin_paylasim',
      'hocaya_sor', 'odev_ortakligi', 'ortak_proje', 'ilk_yayin', 'tek_isim', 'ortak_bildiri', 'catlak_merak',
      'tekrar_deney', 'ingilizce_kursu', 'baskan_mektubu', 'nevzat_referans', 'hazirlik',
    ]) expect(kurulan.has(`odtu.${f}`), f).toBe(true);
  });

  it('tanışma: ilk laboratuvarın her seçeneği Kemal ilişkisine dokunur; hazırlık sınavdan önce disiplin verir', () => {
    const lab = B.sahneler.find((s) => s.id === 'odtu.ilk_lab')!;
    for (const x of lab.secenekler!) expect(x.etki?.tanidik?.labArkadasi, x.id).toBeDefined();
    const s = yuru({ 'odtu.ilk_lab': 'teknisyen', 'odtu.hazirlik': 'egri' }, 'yeterli');
    expect(s.hikaye.iz.disiplin).toBe(1);
    expect(s.hikaye.bayrak).toContain('odtu.hazirlik');
  });

  it('lise kademesi burs ya da kantin işini açar; ikinci hayatta gece mesajı tanıdık gelir', () => {
    const burs = tohumdanDurum({ kademe: { 'lise.sinav': 'parlak' } });
    const sahne = (s: GameState) => aktifSahne(s, B)!;
    let s = yuru({ 'odtu.para': 'vakif_mektup' }, 'yeterli', burs);
    expect(s.hikaye.bayrak).toContain('odtu.vakif_bursu');
    const kantin = tohumdanDurum({ kademe: { 'lise.sinav': 'zayif', 'lise.sinav2': 'yeterli' } });
    s = yuru({ 'odtu.para': 'kantin_b' }, 'yeterli', kantin);
    expect(s.hikaye.bayrak).toContain('odtu.kantin_isi');
    // Burs yoksa ve kademe kaydı yoksa yalnız özel ders açıktır.
    s = yuru({}, 'yeterli');
    expect(s.hikaye.bayrak).toContain('odtu.ozel_ders');
    // İkinci hayat: girişte tanıdık yüzü arayan, paradaki koşullu seçenekten sonra mesajı bekler.
    let t = baslat(tohumdanDurum({ hayat: 2, kademe: { 'lise.sinav': 'yeterli' } }));
    t = secimYap(t, 'tekrar', B);
    while (sahne(t).id !== 'odtu.para') t = sahne(t).secenekler ? secimYap(t, acikSecenekler(t, sahne(t))[0].id, B) : devam(t, B);
    expect(acikSecenekler(t, sahne(t)).map((x) => x.id)).toEqual(['ozel_ders', 'kantin_tekrar']);
    t = secimYap(t, 'kantin_tekrar', B);
    expect(sahne(t).id).toBe('odtu.gece_mesaji.tekrar');
    expect(sahne(t).ani).toBe('odtu-dm');
  });

  it('bir sahnede en çok üç seçenek görünür (tohumlu profiller dahil)', () => {
    const profiller = [newGame(0), ...(BOLUM_TOHUMLARI.odtu as Tohum[]).map(tohumdanDurum)];
    for (const p of profiller) {
      const gez = (s: GameState) => {
        const sahne = aktifSahne(s, B)!;
        if (sahne.cikis) return;
        if (sahne.secenekler) {
          const acik = acikSecenekler(s, sahne);
          expect(acik.length, sahne.id).toBeGreaterThanOrEqual(1);
          expect(acik.length, sahne.id).toBeLessThanOrEqual(3);
          // Yalnız ilk iki seçenek gezilir: görünen sayı yola değil, taşınan duruma bağlıdır.
          for (const x of acik.slice(0, 2)) gez(secimYap(s, x.id, B));
        } else if (sahne.sinav) for (const k of ['parlak', 'zayif'] as const) gez(sinavBitir(s, k, B));
        else gez(devam(s, B));
      };
      gez(baslat(p));
    }
  });

  it('seçenek ve sonuç metinleri yazım kurallarına uyar; önizleme seçenekleri korunur', () => {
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
    const gece = B.sahneler.filter((s) => s.ani === 'odtu-dm').map((s) => s.id);
    expect(gece).toEqual(['odtu.gece_mesaji', 'odtu.gece_mesaji.tekrar']);
    expect(B.sahneler.find((s) => s.id === 'odtu.gece_mesaji')!.secenekler!.map((x) => x.metin)).toEqual([
      'Sabah yedide ben açarım, numuneyi getir.', 'Fırın defterine bak, boş saat yaz.', 'Bilmiyorum, hocaya sor.',
    ]);
  });
});
