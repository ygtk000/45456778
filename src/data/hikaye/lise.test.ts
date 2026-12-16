import { describe, expect, it } from 'vitest';
import { LISE } from './lise';
import { BOLUM_TOHUMLARI } from '.';
import type { Kademe } from './tipler';
import { acikSecenekler, aktifSahne, devam, hazirlikVar, hikayeBaslat, secimYap, sinavBitir } from '../../engine/hikaye';
import { butunYollar, tohumdanDurum } from '../../engine/hikayeDogrula';
import { GameState, newGame } from '../../engine/state';

/**
 * Defter 7.3: lise G = 3000; parlak 1,5 G. Dershane kolu (7.2 özel durum): zayıf→yeterli ≈ 1,0 G,
 * zayıf→zayıf ≈ 0,7 G = 2100 (karar: lisenin zayıf hedefi 7.2'nin ≈2100'üdür).
 * Pay (karar R19): yeterli/parlak ±%5, zayıf ±%10.
 */
const HEDEF = { parlak: 4500, yeterli: 3000, zayifYeterli: 3000, zayifZayif: 2100 } as const;
const PAY_HEDEF = { parlak: 0.05, yeterli: 0.05, zayifYeterli: 0.05, zayifZayif: 0.1 } as const;
/** Büyük dizilerde `Math.min(...x)` yığını taşırır. */
const enAz = (x: number[]) => x.reduce((a, b) => Math.min(a, b), Infinity);
const enCok = (x: number[]) => x.reduce((a, b) => Math.max(a, b), -Infinity);
/** Bütün dürüst yolların yayılımı için pay. */
const PAY = 0.25;
const B = LISE;

function baslat(s: GameState = newGame(0)): GameState {
  return hikayeBaslat(s, B);
}

interface Son {
  kademe: Kademe;
  kademe2?: Kademe;
  bilgi: number;
  karanlik: boolean;
  kapanis: string;
  sahne: number;
  bayrak: string[];
  tanidik: GameState['hikaye']['tanidik'];
}

/** Bütün yolları yürür (her açık seçenek, her kademe). */
function yollar(s0: GameState): Son[] {
  const l: Son[] = [];
  const yuru = (s: GameState, n: number) => {
    const sahne = aktifSahne(s, B)!;
    if (sahne.cikis) {
      l.push({
        kademe: s.hikaye.yol.kademe['lise.sinav'],
        kademe2: s.hikaye.yol.kademe['lise.sinav2'],
        bilgi: s.hikaye.bolumBilgi,
        karanlik: s.hikaye.bayrak.includes('lise.zarf_acildi'),
        kapanis: sahne.id,
        sahne: n,
        bayrak: s.hikaye.bayrak,
        tanidik: s.hikaye.tanidik,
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

/** Senaryolu yürüyüş: her seçimli sahnede verilen seçenek (yoksa ilk açık); sınavlarda sırayla verilen kademeler. */
function yuru(secim: Record<string, string>, kademeler: Kademe[], s0: GameState = newGame(0)): GameState {
  let s = baslat(s0);
  const k = [...kademeler];
  for (let i = 0; i < 50; i++) {
    const sahne = aktifSahne(s, B)!;
    if (sahne.cikis) return s;
    if (sahne.secenekler) {
      const acik = acikSecenekler(s, sahne);
      s = secimYap(s, (acik.find((x) => x.id === secim[sahne.id]) ?? acik[0]).id, B);
    } else if (sahne.sinav) s = sinavBitir(s, k.shift()!, B);
    else s = devam(s, B);
  }
  throw new Error('çıkışa varılmadı');
}

const icinde = (x: number, hedef: number, pay: number) => {
  expect(x).toBeGreaterThanOrEqual(hedef * (1 - pay));
  expect(x).toBeLessThanOrEqual(hedef * (1 + pay));
};

/** Üç iz kapısında iz seçeneği (K2'de "Kitapları al"), zarfta dürüst seçenek. */
const IZ = { 'lise.fizik_dersi': 'teneffus', 'lise.kitaplar': 'al', 'lise.cevdet_mac': 'deneme', 'lise.zarf': 'iade' };

describe('lise', () => {
  const profiller = [newGame(0), ...BOLUM_TOHUMLARI.lise.map(tohumdanDurum)];
  const profilYollari = profiller.map((p) => ({ p, y: yollar(p) }));
  const hepsi = profilYollari.flatMap((x) => x.y);
  const kolu = (y: Son) => y.bayrak.includes('lise.ikinci_sinav');

  const olc = (secim: Record<string, string>, k: Kademe[], ad: keyof typeof HEDEF) => {
    const s = yuru(secim, k);
    expect(Math.abs(s.hikaye.bolumBilgi / HEDEF[ad] - 1), `${k.join('→')}: ${s.hikaye.bolumBilgi}`)
      .toBeLessThanOrEqual(PAY_HEDEF[ad]);
    expect(s.bilgi.toNumber()).toBe(s.hikaye.bolumBilgi);
    return s;
  };

  it('iz seçen yollar: Bilgi defter hedeflerinin içinde (yeterli/parlak ±%5, zayıf ±%10)', () => {
    olc(IZ, ['parlak'], 'parlak');
    olc(IZ, ['yeterli'], 'yeterli');
    olc(IZ, ['zayif', 'yeterli'], 'zayifYeterli');
    olc(IZ, ['zayif', 'zayif'], 'zayifZayif');
  });

  it('"Şartı sor" yolu (bir sahne uzun, en yüksek dürüst Bilgi) da aynı paylar içinde kalır', () => {
    const sart = { ...IZ, 'lise.kitaplar': 'sart' };
    olc(sart, ['parlak'], 'parlak');
    olc(sart, ['yeterli'], 'yeterli');
    olc(sart, ['zayif', 'yeterli'], 'zayifYeterli');
    olc(sart, ['zayif', 'zayif'], 'zayifZayif');
  });

  it('ek yerleştirme (zayıf→zayıf) tercih bayraklarını kurar ve Bilgi vermez', () => {
    const sicak = tohumdanDurum({ bayrak: ['eskisehir.torna_ustasi'] });
    const once = yuru({ ...IZ, 'lise.dershane_yili': 'program' }, ['zayif', 'zayif']);
    const metal = yuru({ ...IZ, 'lise.sinav2_zayif': 'metal' }, ['zayif', 'zayif'], sicak);
    expect(metal.hikaye.bayrak).toContain('lise.tercih_metal');
    expect(metal.koleksiyon.hikaye.gorulen['lise.tercih']).toBeFalsy();
    expect(once.hikaye.bayrak).toContain('lise.tercih_bos');
    expect(metal.hikaye.bolumBilgi).toBe(once.hikaye.bolumBilgi);
  });

  it('cildi lisede iade eden: "M cildini hatırla" kapanır, "Nevzat Bey\'in önerisine uy" açılır', () => {
    const p = tohumdanDurum({ bayrak: ['eskisehir.ansiklopedi_iade_yok'], tanidik: { cocukluk: 1 } });
    const tercih = B.sahneler.find((x) => x.id === 'lise.tercih')!;
    const tut = yuru({ ...IZ, 'lise.cevdet_mac': 'deneme' }, ['yeterli'], p);
    const iade = yuru({ ...IZ, 'lise.cevdet_mac': 'cilt' }, ['yeterli'], p);
    expect(tut.hikaye.bayrak).toContain('lise.tercih_cilt');
    expect(iade.hikaye.bayrak).toContain('lise.cilt_iade');
    expect(iade.hikaye.bayrak).not.toContain('lise.tercih_cilt');
    // Tercih sahnesinde, iade edilmiş ve öğretmenle sıcak bir durum.
    const durum = { ...iade, hikaye: { ...iade.hikaye, sahne: 'lise.tercih', tanidik: { ...iade.hikaye.tanidik, ogretmen: 2 } } };
    const acik = acikSecenekler(durum, tercih).map((x) => x.id);
    expect(acik).not.toContain('cilt');
    expect(acik).toContain('hoca_iade');
  });

  it('karanlık olmayan bütün yollarda Bilgi hedefin ±%25 içinde', () => {
    const grup = (f: (y: Son) => boolean, hedef: number) => {
      const b = hepsi.filter((y) => !y.karanlik && f(y)).map((y) => y.bilgi);
      expect(b.length).toBeGreaterThan(0);
      icinde(enAz(b), hedef, PAY);
      icinde(enCok(b), hedef, PAY);
    };
    grup((y) => y.kademe === 'parlak', HEDEF.parlak);
    grup((y) => y.kademe === 'yeterli', HEDEF.yeterli);
    grup((y) => y.kademe === 'zayif' && y.kademe2 !== 'zayif', HEDEF.zayifYeterli);
    grup((y) => y.kademe2 === 'zayif', HEDEF.zayifZayif);
  });

  it('karanlık seçim ayrıca 0,2 G (600) getirir', () => {
    const durust = yuru({ ...IZ, 'lise.zarf': 'iade' }, ['yeterli']);
    const karanlik = yuru({ ...IZ, 'lise.zarf': 'ac' }, ['yeterli']);
    expect(karanlik.hikaye.bolumBilgi - durust.hikaye.bolumBilgi).toBe(600);
    expect(karanlik.hayat.vicdan - durust.hayat.vicdan).toBe(-1);
    expect(karanlik.hikaye.iz.hirs - durust.hikaye.iz.hirs).toBe(1);
  });

  it('yollar 8–12 sahne, dershane kolu en çok 15; altı kapanışın hepsi seçilir', () => {
    const ana = hepsi.filter((y) => !kolu(y)).map((y) => y.sahne);
    const kol = hepsi.filter(kolu).map((y) => y.sahne);
    expect(enAz(ana)).toBeGreaterThanOrEqual(8);
    expect(enCok(ana)).toBeLessThanOrEqual(12);
    expect(enCok(kol)).toBeLessThanOrEqual(15);
    expect(new Set(hepsi.map((y) => y.kapanis))).toEqual(new Set(B.kapanis));
    expect(butunYollar(B, newGame(0)).takilan).toEqual([]);
  });

  it('defter 3.2\'deki bütün lise bayrakları bir yolda kurulur', () => {
    const kurulan = new Set(hepsi.flatMap((y) => y.bayrak));
    for (const f of [
      'mektup_sozu', 'ogretmen_kitaplari', 'kitap_red', 'hazirlik', 'mac_gitti', 'cilt_iade', 'dershane', 'kutuphane',
      'calisma_grubu', 'zarf_acildi', 'zarf_iade', 'zarf_ihbar', 'derece', 'erken_ankara', 'ikinci_sinav',
      'tezgah_hafta_sonu', 'hesap_cetveli', 'tercih_metal', 'tercih_cilt', 'tercih_hoca', 'tercih_bos',
    ]) expect(kurulan.has(`lise.${f}`), f).toBe(true);
  });

  it('tanışma: fizik dersinin her seçeneği Nevzat Bey ilişkisine dokunur; hazırlık sınavdan önce disiplin verir', () => {
    const fizik = B.sahneler.find((s) => s.id === 'lise.fizik_dersi')!;
    for (const x of fizik.secenekler!) expect(x.etki?.tanidik?.ogretmen, x.id).toBeDefined();
    const s = yuru({ 'lise.kitaplar': 'al', 'lise.cevdet_mac': 'deneme' }, ['yeterli']);
    expect(s.hikaye.iz.disiplin).toBe(1);
    expect(s.hikaye.bayrak).toContain('lise.hazirlik');
  });

  it('Cevdet ilişkiye göre döner: sıcakta biletli maç ve tezgâh varyantı, Eskişehir kumbarası dershane parası olur', () => {
    const sicak = tohumdanDurum({ tanidik: { cocukluk: 2 }, bayrak: ['eskisehir.ikramiye'] });
    const cevdet = (s: GameState) => acikSecenekler(s, B.sahneler.find((x) => x.id === 'lise.cevdet_mac')!).map((x) => x.id);
    expect(cevdet(sicak)).toContain('mac_bilet');
    expect(cevdet(sicak)).not.toContain('mac');
    expect(cevdet(newGame(0))).toContain('mac');
    const dershane = (s: GameState) => acikSecenekler(s, B.sahneler.find((x) => x.id === 'lise.dershane')!).map((x) => x.id);
    expect(dershane(sicak)).toEqual(expect.arrayContaining(['kumbara']));
    expect(dershane(sicak)).not.toContain('dershane');
    expect(dershane(newGame(0))).toContain('dershane');
    const s = yuru({ 'lise.dershane_yili': 'cevdet' }, ['zayif', 'yeterli'], sicak);
    expect(s.koleksiyon.hikaye.gorulen['lise.dershane_cevdet.sicak']).toBe(true);
  });

  it('bir tanıdığın ilişkisi bölümde en çok ±2 değişir (Nevzat Bey tanışma bölümünde 3\'e kadar çıkar)', () => {
    for (const { p, y } of profilYollari) {
      for (const son of y) {
        const fark = (son.tanidik.cocukluk ?? 0) - (p.hikaye.tanidik.cocukluk ?? 0);
        expect(Math.abs(fark)).toBeLessThanOrEqual(2);
        expect(son.tanidik.ogretmen).toBeGreaterThanOrEqual(-2);
        expect(son.tanidik.ogretmen).toBeLessThanOrEqual(3);
      }
    }
    expect(hepsi.some((y) => y.tanidik.ogretmen === 3)).toBe(true);
  });

  it('seçenek ve sonuç metinleri yazım kurallarına uyar; aynı anda en çok üç seçenek görünür', () => {
    for (const s of B.sahneler) {
      for (const p of s.sayfalar) expect(p, s.id).not.toMatch(/kurgu/i);
      for (const x of s.secenekler ?? []) {
        expect(x.metin, `${s.id}/${x.id}`).not.toMatch(/Hasan/);
        expect(x.sonuc, `${s.id}/${x.id}`).toBeTruthy();
        expect(x.sonuc!.length, `${s.id}/${x.id}`).toBeLessThanOrEqual(140);
      }
    }
    // Her profilde, yol boyunca görülen her seçimli sahnede açık seçenek sayısı 1–3.
    for (const p of profiller) {
      const gez = (s: GameState) => {
        const sahne = aktifSahne(s, B)!;
        if (sahne.cikis) return;
        if (sahne.secenekler) {
          const acik = acikSecenekler(s, sahne);
          expect(acik.length, sahne.id).toBeGreaterThanOrEqual(1);
          expect(acik.length, sahne.id).toBeLessThanOrEqual(3);
          // Bir dal yeterli: yürüyüşü ilk açık seçenekle sürdür.
          gez(secimYap(s, acik[0].id, B));
        } else if (sahne.sinav) gez(sinavBitir(s, 'zayif', B));
        else gez(devam(s, B));
      };
      gez(baslat(p));
    }
  });
});

describe('lise hazırlığı (R18): bayrak, kurulduktan sonra ilk kayda geçen sınavda bir kez işler', () => {
  /** Sınav sahnesine kadar yürür. */
  const sinavaKadar = (secim: Record<string, string>, kademeler: Kademe[], hedef: string): GameState => {
    let s = baslat();
    const k = [...kademeler];
    for (let i = 0; i < 50; i++) {
      const sahne = aktifSahne(s, B)!;
      if (sahne.sinav?.id === hedef) return s;
      if (sahne.secenekler) {
        const acik = acikSecenekler(s, sahne);
        s = secimYap(s, (acik.find((x) => x.id === secim[sahne.id]) ?? acik[0]).id, B);
      } else if (sahne.sinav) s = sinavBitir(s, k.shift()!, B);
      else s = devam(s, B);
    }
    throw new Error(`${hedef} gelmedi`);
  };

  it('maçtan önce deneme çözülürse ana sınav kolaylaşır, ikinci sınav kolaylaşmaz', () => {
    const ana = sinavaKadar({ 'lise.cevdet_mac': 'deneme' }, [], 'lise.sinav');
    expect(hazirlikVar(ana, 'lise', 'lise.sinav')).toBe(true);
    const ikinci = sinavaKadar({ 'lise.cevdet_mac': 'deneme', 'lise.dershane_yili': 'program' }, ['zayif'], 'lise.sinav2');
    expect(ikinci.hikaye.bayrak).toContain('lise.yerel_hazirlik_kullanildi');
    expect(hazirlikVar(ikinci, 'lise', 'lise.sinav2')).toBe(false);
  });

  it('dershane yılında programla çalışılırsa yalnız ikinci sınav kolaylaşır', () => {
    const ana = sinavaKadar({ 'lise.cevdet_mac': 'mac' }, [], 'lise.sinav');
    expect(hazirlikVar(ana, 'lise', 'lise.sinav')).toBe(false);
    const ikinci = sinavaKadar({ 'lise.cevdet_mac': 'mac', 'lise.dershane_yili': 'program' }, ['zayif'], 'lise.sinav2');
    expect(hazirlikVar(ikinci, 'lise', 'lise.sinav2')).toBe(true);
    const yok = sinavaKadar({ 'lise.cevdet_mac': 'mac', 'lise.dershane_yili': 'dershane' }, ['zayif'], 'lise.sinav2');
    expect(hazirlikVar(yok, 'lise', 'lise.sinav2')).toBe(false);
    // İkinci sınav kayda geçince bayrak kullanılmış olur.
    const sonra = sinavBitir(ikinci, 'yeterli', B);
    expect(sonra.hikaye.bayrak).toContain('lise.yerel_hazirlik_kullanildi');
  });

  it('başka sınav kimliği ve tekrar sınavı olmayan bölüm etkilenmez', () => {
    const ana = sinavaKadar({ 'lise.cevdet_mac': 'deneme' }, [], 'lise.sinav');
    expect(hazirlikVar(ana, 'lise', 'lise.baska')).toBe(false);
    const s = sinavBitir(ana, 'parlak', B);
    expect(s.hikaye.bayrak).toContain('lise.yerel_hazirlik_kullanildi');
  });
});
