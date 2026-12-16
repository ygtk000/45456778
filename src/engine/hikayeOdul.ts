/**
 * Hikâye Bilgi ödüllerinin saf hesabı (defter 7.2): sahne kilometre taşı, sınav kademesi ve kapanış.
 * Tablo: `BILGI_ODUL`. Tabloda olmayan bölüm ödül almaz.
 */
import { BILGI_ODUL, BilgiOdul } from '../data/hikaye/bilgiOdul';
import type { Kademe } from '../data/hikaye/tipler';

/** Kapanış dışında bir sahneye girilince ödenen kilometre taşı. */
export function sahneOdulu(bolum: string, tablo: Record<string, BilgiOdul> = BILGI_ODUL): number {
  return tablo[bolum]?.sahne ?? 0;
}

/** Sınav bitince kademeye göre ödenen Bilgi: ana sınav ya da tablodaki ek sınav; ötekiler 0. */
export function sinavOdulu(bolum: string, sinav: string, kademe: Kademe, tablo: Record<string, BilgiOdul> = BILGI_ODUL): number {
  const o = tablo[bolum];
  if (!o) return 0;
  if (o.ekSinav?.[sinav]) return o.ekSinav[sinav][kademe];
  return sinav === o.anaSinav ? o.sinav[kademe] : 0;
}

/** Bölümün kapanış kademesi: tekrar sınavı kayıtlıysa onun, yoksa ana sınavın; kayıt yoksa "yeterli". */
export function kapanisKademesi(bolum: string, kayit: Record<string, Kademe>, tablo: Record<string, BilgiOdul> = BILGI_ODUL): Kademe {
  const o = tablo[bolum];
  if (!o) return 'yeterli';
  return (o.tekrarSinav && kayit[o.tekrarSinav]) || kayit[o.anaSinav] || 'yeterli';
}

/** Kapanış sahnesine girilince ödenen Bilgi. */
export function kapanisOdulu(bolum: string, kayit: Record<string, Kademe>, tablo: Record<string, BilgiOdul> = BILGI_ODUL): number {
  const o = tablo[bolum];
  if (!o) return 0;
  return kapanisKademesi(bolum, kayit, tablo) === 'zayif' ? o.kapanis.zayif : o.kapanis.iyi;
}
