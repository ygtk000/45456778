import { describe, expect, it } from 'vitest';
import { LISE } from './lise';
import { BOLUM_TOHUMLARI } from '.';
import type { Kademe } from './tipler';
import { acikSecenekler, aktifSahne, devam, hazirlikVar, hikayeBaslat, secimYap, sinavBitir } from '../../engine/hikaye';
import { butunYollar, tohumdanDurum } from '../../engine/hikayeDogrula';
import { GameState, newGame } from '../../engine/state';

/**
 * Defter 7.3: lise G = 3000; parlak 1,5 G. Dershane kolu (7.2 özel durum): zayıf→yeterli ≈ 1,0 G,
 * zayıf→zayıf ≈ 0,7 G. (7.3'teki genel "zayıf yol" 0,6 G = 1800, dört sahnelik kolun kilometre taşlarıyla
 * tutmaz; 7.2'nin lise notu esas alınır.)
 */
const HEDEF = { parlak: 4500, yeterli: 3000, zayifYeterli: 3000, zayifZayif: 2100 } as const;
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

  it('iz seçen yollar: Bilgi defter hedeflerinin ±%5 içinde', () => {
    const olc = (k: Kademe[], hedef: number) => {
      const s = yuru(IZ, k);
      expect(Math.abs(s.hikaye.bolumBilgi / hedef - 1), `${k.join('→')}: ${s.hikaye.bolumBilgi}`).toBeLessThanOrEqual(0.05);
      expect(s.bilgi.toNumber()).toBe(s.hikaye.bolumBilgi);
    };
    olc(['parlak'], HEDEF.parlak);
    olc(['yeterli'], HEDEF.yeterli);
    olc(['zayif', 'yeterli'], HEDEF.zayifYeterli);
    olc(['zayif', 'zayif'], HEDEF.zayifZayif);
  });

  it('iz vermeyen dürüst yolda zayıf→zayıf, defter 7.3\'ün genel zayıf hedefinin (1800) ±%5 içinde', () => {
    const t = { 'lise.fizik_dersi': 'sessiz', 'lise.kitaplar': 'red', 'lise.cevdet_mac': 'cagir', 'lise.zarf': 'iade' };
    const s = yuru(t, ['zayif', 'zayif']);
    expect(Math.abs(s.hikaye.bolumBilgi / 1800 - 1), `${s.hikaye.bolumBilgi}`).toBeLessThanOrEqual(0.05);
  });

  it('"Şartı sor" yolu (bir sahne uzun) da ±%5 içinde kalır', () => {
    const sart = { ...IZ, 'lise.kitaplar': 'sart' };
    for (const [k, h] of [[['parlak'], HEDEF.parlak], [['yeterli'], HEDEF.yeterli], [['zayif', 'yeterli'], HEDEF.zayifYeterli]] as const) {
      const s = yuru(sart, [...k]);
      expect(Math.abs(s.hikaye.bolumBilgi / h - 1), `${k.join('→')}: ${s.hikaye.bolumBilgi}`).toBeLessThanOrEqual(0.05);
    }
  });

  it('karanlık olmayan bütün yollarda Bilgi hedefin ±%25 içinde', () => {
    const grup = (f: (y: Son) => boolean, hedef: number) => {
      const b = hepsi.filter((y) => !y.karanlik && f(y)).map((y) => y.bilgi);
      expect(b.length).toBeGreaterThan(0);
      icinde(Math.min(...b), hedef, PAY);
      icinde(Math.max(...b), hedef, PAY);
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
    expect(Math.min(...ana)).toBeGreaterThanOrEqual(8);
    expect(Math.max(...ana)).toBeLessThanOrEqual(12);
    expect(Math.max(...kol)).toBeLessThanOrEqual(15);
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
