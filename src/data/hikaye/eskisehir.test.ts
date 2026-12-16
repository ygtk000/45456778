import { describe, expect, it } from 'vitest';
import { ESKISEHIR } from './eskisehir';
import type { Kademe } from './tipler';
import { acikSecenekler, aktifSahne, devam, hikayeBaslat, secimYap, sinavBitir } from '../../engine/hikaye';
import { butunYollar } from '../../engine/hikayeDogrula';
import { GameState, newGame } from '../../engine/state';

/** Defter 7.3: eskisehir G = 120; parlak ≈ 1,5 G, zayıf ≈ 0,6 G. */
const HEDEF: Record<Kademe, number> = { yeterli: 120, parlak: 180, zayif: 72 };
/** Bütün dürüst yolların (tanıdık seçenekleri ve piyango dalı dahil) yayılımı için pay. */
const PAY = 0.25;
const B = ESKISEHIR;

/** Bölümü motorun yolundan başlatır (girişin sahne taşı dahil). */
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

/** Bütün yolları yürür (her açık seçenek, her kademe); yol sayısı küçük olduğu için bellek yok. */
function yollar(s0: GameState): Son[] {
  const l: Son[] = [];
  const yuru = (s: GameState, n: number) => {
    const sahne = aktifSahne(s, B)!;
    if (sahne.cikis) {
      l.push({
        kademe: s.hikaye.yol.kademe['eskisehir.radyo'],
        bilgi: s.hikaye.bolumBilgi,
        karanlik: s.hikaye.bayrak.includes('eskisehir.karne_duzeltme'),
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
function yuru(secim: Record<string, string>, kademe: Kademe): GameState {
  let s = baslat();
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

describe('eskisehir', () => {
  const hepsi = yollar(newGame(0));

  it('iz seçen yol: Bilgi defter 7.3 hedefinin ±%5 içinde (yeterli 120, parlak 180, zayıf 72)', () => {
    // Üç iz kapısında iz seçeneği, karnede dürüst tanıdık seçeneği (piyango dalı yok): 9–10 sahne taşı.
    const iz = { 'eskisehir.mahalle': 'porsuk', 'eskisehir.ansiklopedi': 'iade', 'eskisehir.karne': 'ders', 'eskisehir.radyo_bozuldu': 'ciz' };
    for (const k of ['yeterli', 'parlak', 'zayif'] as const) {
      const s = yuru(iz, k);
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

  it('karanlık seçim ayrıca 0,2 G (24) getirir', () => {
    const durust = yuru({ 'eskisehir.karne': 'ders' }, 'yeterli');
    const karanlik = yuru({ 'eskisehir.karne': 'duzelt' }, 'yeterli');
    expect(karanlik.hikaye.bolumBilgi - durust.hikaye.bolumBilgi).toBe(24);
    expect(karanlik.hayat.vicdan - durust.hayat.vicdan).toBe(-1);
  });

  it('her yol 8–12 sahne görür; altı kapanışın hepsi bir yolda seçilir', () => {
    const n = hepsi.map((y) => y.sahne);
    expect(Math.min(...n)).toBeGreaterThanOrEqual(8);
    expect(Math.max(...n)).toBeLessThanOrEqual(12);
    expect(new Set(hepsi.map((y) => y.kapanis))).toEqual(new Set(B.kapanis));
    expect(butunYollar(B, newGame(0)).takilan).toEqual([]);
  });

  it('defter 3.1\'deki bütün eskisehir bayrakları bir yolda kurulur', () => {
    const kurulan = new Set(hepsi.flatMap((y) => y.bayrak));
    for (const f of [
      'porsuk', 'kutuphane_karti', 'torna_ustasi', 'ansiklopedi_iade', 'ansiklopedi_iade_yok', 'ansiklopedi_ozet',
      'karne_duzeltme', 'karne_durust', 'ders_ortakligi', 'ikramiye', 'ikramiye_radyo', 'luletasi', 'usta_radyo', 'hazirlik',
    ]) expect(kurulan.has(`eskisehir.${f}`), f).toBe(true);
  });

  it('tanışma: mahallenin her seçeneği Cevdet ilişkisine dokunur; hazırlık sınavdan önce disiplin verir', () => {
    const mahalle = B.sahneler.find((s) => s.id === 'eskisehir.mahalle')!;
    for (const x of mahalle.secenekler!) expect(x.etki?.tanidik?.cocukluk, x.id).toBeDefined();
    const s = yuru({ 'eskisehir.radyo_bozuldu': 'ciz' }, 'yeterli');
    expect(s.hikaye.iz.disiplin).toBe(1);
    expect(s.hikaye.bayrak).toContain('eskisehir.hazirlik');
  });

  it('seçenek ve sonuç metinleri yazım kurallarına uyar', () => {
    for (const s of B.sahneler) {
      for (const p of s.sayfalar) expect(p, s.id).not.toMatch(/kurgu/i);
      for (const x of s.secenekler ?? []) {
        expect(x.metin, `${s.id}/${x.id}`).not.toMatch(/Hasan/);
        expect(x.sonuc, `${s.id}/${x.id}`).toBeTruthy();
        expect(x.sonuc!.length, `${s.id}/${x.id}`).toBeLessThanOrEqual(140);
      }
    }
  });
});
