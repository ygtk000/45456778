import type { SecmeliSoru, Sik } from '../data/hikaye/sinav';
import type { Kademe } from '../data/hikaye/tipler';
import { makeRng } from './rng';

/** Sınav anlarının saf puanlama fonksiyonları. Her oran [0, 1] aralığındadır. */

const kirp = (x: number): number => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0);

/** Disiplin süreyi ya da toleransı büyütür: 1 + 0,06 × min(10, disiplin). Sonlu olmayan değer 0 sayılır. */
export function disiplinCarpani(disiplin: number): number {
  const d = Number.isFinite(disiplin) ? disiplin : 0;
  return 1 + 0.06 * Math.min(10, Math.max(0, d));
}

/** Hazırlık bayrağının bölümün ana sınavına bir kerelik ek kolaylığı (defter 4.4: +%10). */
export const HAZIRLIK_EK = 0.1;

/** Sınavın ana kolaylık çarpanı (süre ya da tolerans): disiplin çarpanı, hazırlıkta + `HAZIRLIK_EK`. */
export function kolaylikCarpani(disiplin: number, hazirlik = false): number {
  return disiplinCarpani(disiplin) + (hazirlik ? HAZIRLIK_EK : 0);
}

/** ≥ 0,8 parlak, ≥ 0,45 yeterli, değilse zayıf. */
export function kademe(oran: number): Kademe {
  if (oran >= 0.8) return 'parlak';
  if (oran >= 0.45) return 'yeterli';
  return 'zayif';
}

/** Doğru hatırlanan dizinin uzunluğu / hedef uzunluk. */
export function hafizaOran(dogruUzunluk: number, hedef: number): number {
  return hedef > 0 ? kirp(dogruUzunluk / hedef) : 0;
}

/** Dönemin sınav usulü: net = doğru − yanlış/4, oran = net / toplam. */
export function cokluSecimOran(dogru: number, yanlis: number, toplam: number): number {
  return toplam > 0 ? kirp((dogru - yanlis / 4) / toplam) : 0;
}

/**
 * Her ölçüm için: sapma ≤ tolerans → 1; tolerans ile 2×tolerans arasında doğrusal azalır;
 * 2×tolerans ve ötesinde 0. Oran ölçümlerin ortalamasıdır.
 */
export function sicaklikOran(hedef: number, tolerans: number, olculen: number[]): number {
  if (olculen.length === 0 || tolerans <= 0) return 0;
  const puan = olculen.map((o) => {
    const sapma = Math.abs(o - hedef);
    return kirp(1 - (sapma - tolerans) / tolerans);
  });
  return kirp(puan.reduce((a, b) => a + b, 0) / olculen.length);
}

/**
 * Süresinde doğru cevap 1, süre aşımıyla doğru cevap 0,5, yanlış 0; ortalama.
 * Süresi sonlu olmayan cevap (ölçülemeyen) yanlış sayılır.
 */
export function savunmaOran(cevaplar: { dogru: boolean; sure: number }[], sureSiniri: number): number {
  if (cevaplar.length === 0) return 0;
  const puan = (c: { dogru: boolean; sure: number }) =>
    !c.dogru || !Number.isFinite(c.sure) ? 0 : c.sure <= sureSiniri ? 1 : 0.5;
  const toplam = cevaplar.reduce((t, c) => t + puan(c), 0);
  return kirp(toplam / cevaplar.length);
}

/** Doğru eşleşme / toplam eşleşme. */
export function eslestirOran(dogru: number, toplam: number): number {
  return toplam > 0 ? kirp(dogru / toplam) : 0;
}

/**
 * Kendall tau, (tau + 1) / 2 ile 0–1'e ölçeklenir: doğru sıra 1, tam ters sıra 0.
 * Verilen sıra, doğru sıranın tam bir permütasyonu değilse (eksik, fazla, tekrar) 0.
 */
export function siralaOran(dogruSira: string[], verilen: string[]): number {
  const konum = new Map(dogruSira.map((x, i) => [x, i]));
  const n = dogruSira.length;
  if (n === 0 || konum.size !== n || verilen.length !== n) return 0;
  if (new Set(verilen).size !== n || !verilen.every((x) => konum.has(x))) return 0;
  const sira = verilen.map((x) => konum.get(x)!);
  if (n === 1) return 1;
  let uyumlu = 0;
  let ters = 0;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (sira[i] < sira[j]) uyumlu++;
      else if (sira[i] > sira[j]) ters++;
    }
  }
  const ciftler = (n * (n - 1)) / 2;
  return kirp(((uyumlu - ters) / ciftler + 1) / 2);
}

/** Her yanlış işaret yarım doğruyu götürür: (doğru − yanlış/2) / toplam çelişki. */
export function mevzuatOran(dogruIsaret: number, yanlisIsaret: number, toplamCeliski: number): number {
  return toplamCeliski > 0 ? kirp((dogruIsaret - yanlisIsaret / 2) / toplamCeliski) : 0;
}

/** Bir projenin alabileceği en yüksek bütçe payı. */
export const BUTCE_TAVANI = 0.4;

/**
 * Σ kalite × pay / tavanlı en iyi dağıtımın değeri. Paylar toplamına bölünerek normalize edilir;
 * her proje en fazla BUTCE_TAVANI kadar sayılır (fazlası boşa gider). En iyi değer, kaliteye göre
 * azalan sırada her projeye tavan kadar doldurarak (açgözlü) bulunur.
 */
export function butceOran(kalite: number[], dagitim: number[]): number {
  const n = Math.min(kalite.length, dagitim.length);
  const paylar = dagitim.slice(0, n).map((d) => (Number.isFinite(d) ? Math.max(0, d) : 0));
  const toplamPay = paylar.reduce((a, b) => a + b, 0);
  if (toplamPay <= 0) return 0;
  let deger = 0;
  for (let i = 0; i < n; i++) deger += kalite[i] * Math.min(BUTCE_TAVANI, paylar[i] / toplamPay);
  let enIyi = 0;
  let kalan = 1;
  for (const k of kalite.slice(0, n).sort((a, b) => b - a)) {
    if (kalan <= 0) break;
    const pay = Math.min(BUTCE_TAVANI, kalan);
    enIyi += k * pay;
    kalan -= pay;
  }
  return enIyi > 0 ? kirp(deger / enIyi) : 0;
}

/**
 * Tohumlu Fisher–Yates karıştırma; girdiyi değiştirmez, yeni bir permütasyon döner.
 * Arayüz şıkları ve gündem maddelerini gösterirken bunu kullanmalıdır.
 */
export function karistir<T>(dizi: readonly T[], tohum: number): T[] {
  const rng = makeRng(tohum);
  const sonuc = [...dizi];
  for (let i = sonuc.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    [sonuc[i], sonuc[j]] = [sonuc[j], sonuc[i]];
  }
  return sonuc;
}

/** Bir sorunun şıklarını tohumla karıştırır ve doğru şıkkın yeni yerini verir. Arayüz bunu kullanmalıdır. */
export function karistirSoru(soru: SecmeliSoru, tohum: number): { siklar: Sik[]; dogruIndeks: number } {
  const siklar = karistir(soru.siklar, tohum);
  return { siklar, dogruIndeks: siklar.findIndex((k) => k.dogru) };
}
