import { describe, expect, it } from 'vitest';
import { YOK } from './yok';
import { BOLUM_TOHUMLARI } from '.';
import { MEVZUAT_TASLAKLARI } from './sinav';
import type { Kademe } from './tipler';
import { acikSecenekler, aktifSahne, devam, hikayeBaslat, secimYap, sinavBitir } from '../../engine/hikaye';
import { baslangicProfilleri, butunYollar, tohumdanDurum, type Tohum } from '../../engine/hikayeDogrula';
import { yokKendiMaddesiVar, yokMevzuatKademe, yokMevzuatUyarla } from '../../engine/sinavAni';
import { GameState, newGame } from '../../engine/state';

/** Defter 7.3: yok G = 3e10; parlak ≈ 1,5 G, zayıf ≈ 0,6 G. */
const HEDEF: Record<Kademe, number> = { yeterli: 3e10, parlak: 4.5e10, zayif: 1.8e10 };
/** Bütün dürüst yolların (tanıdık seçenekleri dahil) yayılımı için pay. */
const PAY = 0.25;
const B = YOK;
const KARANLIK = ['yok.torpil_listesi', 'yok.dosya_rafa'];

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
        kademe: s.hikaye.yol.kademe['yok.mevzuat'],
        bilgi: s.hikaye.bolumBilgi,
        karanlik: KARANLIK.some((f) => s.hikaye.bayrak.includes(f)),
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

/** Senaryolu yürüyüş: her seçimli sahnede id'si verilen önekle başlayan ilk açık seçenek (yoksa ilk açık). */
function yuru(secim: Record<string, string>, kademe: Kademe, s0: GameState = newGame(0)): GameState {
  let s = baslat(s0);
  for (let i = 0; i < 50; i++) {
    const sahne = aktifSahne(s, B)!;
    if (sahne.cikis) return s;
    if (sahne.secenekler) {
      const acik = acikSecenekler(s, sahne);
      const istek = secim[sahne.id];
      s = secimYap(s, (acik.find((x) => istek !== undefined && (x.id === istek || x.id.startsWith(`${istek}_`))) ?? acik[0]).id, B);
    } else if (sahne.sinav) s = sinavBitir(s, kademe, B);
    else s = devam(s, B);
  }
  throw new Error('çıkışa varılmadı');
}

const icinde = (x: number, hedef: number) => {
  expect(x).toBeGreaterThanOrEqual(hedef * (1 - PAY));
  expect(x).toBeLessThanOrEqual(hedef * (1 + PAY));
};

/** Her iz kapısında iz seçeneği: K1 koridor (çevre), K2 arşiv (merak), K3 satır satır (disiplin); dürüst liste. */
const IZ_YOLU = {
  'yok.selahattin': 'koridor',
  'yok.ferit': 'arsiv',
  'yok.torpil': 'red',
  'yok.hazirlik': 'satir',
};

describe('yok', () => {
  const hepsi = yollar(newGame(0));

  it('iz seçen yol: Bilgi yeterli/parlak ±%5, zayıf ±%10 (12 sahnelik yol 11 taş öder; karar R19)', () => {
    // 11 × 1,2e9 + 3 × 1,5e9 + sınav + kapanış: 3,12e10 / 4,62e10 / 1,92e10.
    const pay: Record<Kademe, number> = { yeterli: 0.05, parlak: 0.05, zayif: 0.1 };
    for (const k of ['yeterli', 'parlak', 'zayif'] as const) {
      const s = yuru(IZ_YOLU, k);
      expect(s.hikaye.yol.secim['yok.hazirlik']).toMatch(/^satir_/);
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

  it('liste karanlık seçeneği ayrıca 0,2 G (6e9) getirir, vicdan −1 ve hırs +1; Gölge kapanışı', () => {
    const durust = yuru({ 'yok.torpil': 'red' }, 'yeterli');
    const karanlik = yuru({ 'yok.torpil': 'yaz' }, 'yeterli');
    expect(karanlik.hikaye.bolumBilgi - durust.hikaye.bolumBilgi).toBe(6e9);
    expect(karanlik.hayat.vicdan - durust.hayat.vicdan).toBe(-1);
    expect(karanlik.hikaye.iz.hirs - durust.hikaye.iz.hirs).toBe(1);
    expect(aktifSahne(karanlik, B)!.id).toBe('yok.kapanis_golge');
    // Emre varyantı: Cevdet'le ilişki ≥1 ve Emre doğmuşsa liste telefonla gelir; karanlık seçenek iki bayrak kurar.
    const emre = tohumdanDurum({ bayrak: ['docentlik.emre_dogdu'], tanidik: { cocukluk: 1 } });
    const e = yuru({ 'yok.demirsoy': 'kart', 'yok.torpil.emre': 'yaz' }, 'yeterli', emre);
    expect(e.hikaye.yol.secim['yok.torpil.emre']).toBe('yaz');
    expect(e.hikaye.bayrak).toEqual(expect.arrayContaining(['yok.torpil_listesi', 'yok.emre_torpil']));
    expect(e.hikaye.tanidik.cocukluk).toBe(2);
  });

  it('ek karanlık: şikâyet dosyasını rafa kaldırmak 0,1 G, vicdan −1, hırs +1, Ferit −2', () => {
    const t = tohumdanDurum({ bayrak: ['sabanci.kadro_ilani_daraltma'], tanidik: { rakip: 1 } });
    const durust = yuru({ 'yok.selahattin': 'koridor', 'yok.ferit.sikayet': 'cekil', 'yok.torpil': 'red' }, 'yeterli', t);
    const raf = yuru({ 'yok.selahattin': 'koridor', 'yok.ferit.sikayet': 'rafa', 'yok.torpil': 'red' }, 'yeterli', t);
    expect(durust.hikaye.yol.secim['yok.ferit.sikayet']).toMatch(/^cekil_/);
    expect(raf.hikaye.bolumBilgi - durust.hikaye.bolumBilgi).toBe(3e9);
    expect(raf.hayat.vicdan - durust.hayat.vicdan).toBe(-1);
    expect(raf.hikaye.tanidik.rakip).toBe(-1);
    expect(raf.hikaye.bayrak).toContain('yok.dosya_rafa');
  });

  it('her yol 12 sahne görür; yedi kapanışın hepsi seçilir; tohumlu profillerde takılma yok', () => {
    const n = hepsi.map((y) => y.sahne);
    expect(Math.min(...n)).toBe(12);
    expect(Math.max(...n)).toBe(12);
    const profil = [...baslangicProfilleri(), ...(BOLUM_TOHUMLARI.yok as Tohum[]).map(tohumdanDurum)];
    const kapanis = new Set<string>(hepsi.map((y) => y.kapanis));
    for (const p of profil) {
      const y = butunYollar(B, p);
      expect(y.takilan).toEqual([]);
      expect(y.kesildi).toBe(false);
      for (const id of y.ulasilan) if (B.kapanis.includes(id)) kapanis.add(id);
    }
    expect(kapanis).toEqual(new Set(B.kapanis));
  });

  it("defter 3.7'deki bütün yok bayrakları bir yolda kurulur", () => {
    const profil = [newGame(0), ...(BOLUM_TOHUMLARI.yok as Tohum[]).map(tohumdanDurum)];
    const kurulan = new Set<string>();
    for (const p of profil) {
      const y = butunYollar(B, p);
      for (const yer of y.acilan) {
        const [sid, xid] = yer.split('/');
        const x = B.sahneler.find((s) => s.id === sid)!.secenekler!.find((o) => o.id === xid)!;
        for (const f of x.etki?.bayrak ?? []) kurulan.add(f);
      }
    }
    for (const f of [
      'mevzuat_ustasi', 'koridor', 'cekildi', 'dosya_rafa', 'ferit_ortak_onerge', 'uzlasma', 'oylama', 'arsiv',
      'demirsoy_sira', 'demirsoy_rehber', 'torpil_listesi', 'emre_torpil', 'liste_red', 'liste_gundem', 'beyan',
      'kendi_maddesi', 'yonetmelik_duzeltildi', 'genelge', 'selahattin_haberi', 'hazirlik',
    ]) expect(kurulan.has(`yok.${f}`), f).toBe(true);
  });

  it('tanışma: Selahattin Bey sahnelerinin her seçeneği ilişkiye dokunur; hazırlık sınavdan önce disiplin verir', () => {
    for (const id of ['yok.selahattin', 'yok.selahattin.tekrar']) {
      const s = B.sahneler.find((x) => x.id === id)!;
      for (const x of s.secenekler!) expect(x.etki?.tanidik?.burokrat, `${id}/${x.id}`).toBeDefined();
    }
    const s = yuru({ 'yok.selahattin': 'koridor', 'yok.hazirlik': 'satir' }, 'yeterli');
    expect(s.hikaye.iz.disiplin).toBe(1);
    expect(s.hikaye.bayrak).toContain('yok.hazirlik');
  });

  it('Sabancı bayrakları Ferit sahnesini seçer; ikinci hayatta Selahattin Bey tanıdık gelir', () => {
    const sahneSonra = (t: Tohum, secim: Record<string, string>) => {
      let s = baslat(tohumdanDurum(t));
      s = secimYap(s, acikSecenekler(s, aktifSahne(s, B)!)[0].id, B);
      const sahne = aktifSahne(s, B)!;
      const x = acikSecenekler(s, sahne).find((o) => o.id.startsWith(secim[sahne.id] ?? ''))!;
      return aktifSahne(secimYap(s, x.id, B), B)!.id;
    };
    const k = { 'yok.selahattin': 'koridor' };
    expect(sahneSonra({ bayrak: ['sabanci.kadro_ilani_daraltma'], tanidik: { rakip: 2 } }, k)).toBe('yok.ferit.sikayet');
    expect(sahneSonra({ tanidik: { rakip: 2 } }, k)).toBe('yok.ferit.dost');
    expect(sahneSonra({ tanidik: { rakip: 1 }, bayrak: ['docentlik.ferit_ilan'] }, k)).toBe('yok.ferit.dost');
    expect(sahneSonra({ tanidik: { rakip: 1 } }, k)).toBe('yok.ferit');
    expect(sahneSonra({ bayrak: ['docentlik.ferit_ilan'] }, k)).toBe('yok.ferit');
    // Kendi taslağını değil kanunu okuyan da tabana gider: Ferit taslağa karşı çıkar.
    expect(sahneSonra({ bayrak: ['sabanci.kadro_ilani_daraltma'] }, { 'yok.selahattin': 'mevzuat' })).toBe('yok.ferit');
    // İkinci hayat.
    let t = baslat(tohumdanDurum({ hayat: 2 }));
    t = secimYap(t, 'tekrar', B);
    expect(aktifSahne(t, B)!.id).toBe('yok.selahattin.tekrar');
  });

  it('Nevzat Bey (≥2) kademe sahnelerinde isteğe bağlı açılır; atama Selahattin Bey ilişkisine göre gelir', () => {
    const t = tohumdanDurum({ tanidik: { ogretmen: 2 } });
    for (const k of ['parlak', 'yeterli', 'zayif'] as const) {
      const yer = { parlak: 'yok.mevzuat_parlak', yeterli: 'yok.mevzuat_yeterli', zayif: 'yok.mevzuat_zayif' }[k];
      const secim = { [yer]: k === 'zayif' ? 'zarf' : 'posta', 'yok.nevzat.sicak': 'paragraf' };
      const s = yuru(secim, k, t);
      expect(s.hikaye.yol.secim[yer]).toBe(k === 'zayif' ? 'zarf' : 'posta');
      expect(s.hikaye.tanidik.ogretmen).toBe(3);
    }
    // Selahattin Bey ≥2: koridor turu ve taslağı ona sormak; listeyi reddetmek ya da kurula götürmek onu soğutur,
    // Cevdet'e yolu anlatmak (Emre varyantı) ilişkiye dokunmaz.
    const emre = tohumdanDurum({ bayrak: ['docentlik.emre_dogdu'], tanidik: { cocukluk: 1 } });
    const sicak = yuru(
      { 'yok.selahattin': 'koridor', 'yok.demirsoy': 'kart', 'yok.torpil.emre': 'yol', 'yok.hazirlik': 'sor', 'yok.nevzat': 'konus' },
      'yeterli', emre,
    );
    expect(sicak.hikaye.yol.secim['yok.tubitak_atamasi.sicak']).toBeDefined();
    expect(sicak.hikaye.bayrak).toContain('yok.selahattin_haberi');
    expect(aktifSahne(sicak, B)!.id).toBe('yok.kapanis_selahattin');
    // Soğuk: kendi taslağını sunan ve listeyi geri çeviren, atamayı gazeteden öğrenir.
    const s = yuru({ 'yok.selahattin': 'taslak', 'yok.torpil': 'red', 'yok.nevzat': 'konus' }, 'yeterli');
    expect(s.hikaye.tanidik.burokrat).toBe(-2);
    expect(s.koleksiyon.hikaye.gorulen['yok.tubitak_atamasi']).toBe(true);
  });

  it('bir sahnede en çok üç seçenek görünür ve görünen seçeneklerin metinleri birbirinden farklıdır', () => {
    const profiller = [...baslangicProfilleri(), ...(BOLUM_TOHUMLARI.yok as Tohum[]).map(tohumdanDurum)];
    for (const p of profiller) {
      const gez = (s: GameState) => {
        const sahne = aktifSahne(s, B)!;
        if (sahne.cikis) return;
        if (sahne.secenekler) {
          const acik = acikSecenekler(s, sahne);
          expect(acik.length, sahne.id).toBeGreaterThanOrEqual(1);
          expect(acik.length, sahne.id).toBeLessThanOrEqual(3);
          expect(new Set(acik.map((x) => x.metin)).size, sahne.id).toBe(acik.length);
          // Yalnız ilk iki seçenek gezilir: görünen sayı yola değil, taşınan duruma bağlıdır.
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

describe('yok.mevzuat uyarlaması (defter 4.4)', () => {
  const t = MEVZUAT_TASLAKLARI[0];
  const [c1, c2, c3, c4] = t.celiskiler;
  const yanlis: [number, number] = [11, 12];

  it('disiplin ≥5 ise ilk yanlış işaret cezasızdır', () => {
    const u4 = yokMevzuatUyarla(t, 1, 4, false);
    const u5 = yokMevzuatUyarla(t, 1, 5, false);
    expect(u4.cezasiz).toBe(0);
    expect(u5.cezasiz).toBe(1);
    // 4/4 ve iki yanlış: cezasız ilk yanlışla parlak, cezasız değilse yeterli.
    const iki = [c1, c2, c3, c4, yanlis, yanlis] as [number, number][];
    expect(yokMevzuatKademe(t, iki, u4)).toBe('yeterli');
    expect(yokMevzuatKademe(t, iki, u5)).toBe('parlak');
    // 2/4 ve bir yanlış: cezasızla yeterli, değilse zayıf.
    const bir = [c1, c2, yanlis] as [number, number][];
    expect(yokMevzuatKademe(t, bir, u4)).toBe('zayif');
    expect(yokMevzuatKademe(t, bir, u5)).toBe('yeterli');
  });

  it('kendi maddesi: yalnız bayrakla, bir çelişkinin maddesi; tohumla sabit', () => {
    expect(yokMevzuatUyarla(t, 3, 0, false).kendiMaddesi).toBeNull();
    const u = yokMevzuatUyarla(t, 3, 0, true);
    expect(t.celiskiler.some(([a, b]) => a === u.kendiMaddesi || b === u.kendiMaddesi)).toBe(true);
    expect(yokMevzuatUyarla(t, 3, 0, true)).toEqual(u);
    expect(yokKendiMaddesiVar('yok.mevzuat', ['yok.kendi_maddesi'])).toBe(true);
    expect(yokKendiMaddesiVar('yok.mevzuat', [])).toBe(false);
    expect(yokKendiMaddesiVar('docentlik.hakem', ['yok.kendi_maddesi'])).toBe(false);
  });
});
