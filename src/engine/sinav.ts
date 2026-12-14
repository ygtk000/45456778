import type { Kademe } from '../data/hikaye/tipler';

/** Sınav anlarının saf puanlama fonksiyonları. Her oran [0, 1] aralığındadır. */

const kirp = (x: number): number => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0);

/** Disiplin süreyi ya da toleransı büyütür: 1 + 0,06 × min(10, disiplin). */
export function disiplinCarpani(disiplin: number): number {
  return 1 + 0.06 * Math.min(10, Math.max(0, disiplin));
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

/** Süresinde doğru cevap 1, süre aşımıyla doğru cevap 0,5, yanlış 0; ortalama. */
export function savunmaOran(cevaplar: { dogru: boolean; sure: number }[], sureSiniri: number): number {
  if (cevaplar.length === 0) return 0;
  const toplam = cevaplar.reduce((t, c) => t + (c.dogru ? (c.sure <= sureSiniri ? 1 : 0.5) : 0), 0);
  return kirp(toplam / cevaplar.length);
}

/** Doğru eşleşme / toplam eşleşme. */
export function eslestirOran(dogru: number, toplam: number): number {
  return toplam > 0 ? kirp(dogru / toplam) : 0;
}

/**
 * Kendall tau, (tau + 1) / 2 ile 0–1'e ölçeklenir: doğru sıra 1, tam ters sıra 0.
 * Yalnızca iki listede de bulunan öğeler sayılır.
 */
export function siralaOran(dogruSira: string[], verilen: string[]): number {
  const konum = new Map(dogruSira.map((x, i) => [x, i]));
  const sira = verilen.filter((x) => konum.has(x)).map((x) => konum.get(x)!);
  const n = sira.length;
  if (n === 0) return 0;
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

/**
 * Σ kalite × pay / en iyi dağıtımın değeri. Paylar toplamına bölünerek normalize edilir;
 * en iyi dağıtım bütçenin tamamını en yüksek kaliteli projeye vermektir.
 */
export function butceOran(kalite: number[], dagitim: number[]): number {
  const n = Math.min(kalite.length, dagitim.length);
  let toplamPay = 0;
  let deger = 0;
  let enIyi = 0;
  for (let i = 0; i < n; i++) {
    const pay = Math.max(0, dagitim[i]);
    toplamPay += pay;
    deger += kalite[i] * pay;
    enIyi = Math.max(enIyi, kalite[i]);
  }
  if (toplamPay <= 0 || enIyi <= 0) return 0;
  return kirp(deger / toplamPay / enIyi);
}
