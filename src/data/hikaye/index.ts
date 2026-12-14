/**
 * Bölüm id'si -> bölümün hikâye sahneleri.
 * Şimdilik her bölüm iki sahnelik bir yer tutucudur (giriş: bölümün `intro` metni, çıkış: `outro`).
 * Gerçek içerik ve sahne grafiği doğrulayıcısı sonraki adımlarda gelir.
 */
import { CHAPTERS } from '../prolog';
import type { BolumHikaye } from './tipler';

function yerTutucu(bolum: string, intro: string[], outro: string[]): BolumHikaye {
  const giris = `${bolum}.giris`;
  const cikis = `${bolum}.cikis`;
  return {
    bolum,
    giris,
    kapanis: [cikis],
    sahneler: [
      { id: giris, sayfalar: [intro.join(' ')], sonraki: cikis },
      { id: cikis, sayfalar: outro, cikis: true },
    ],
  };
}

export const BOLUM_SAHNELERI: Record<string, BolumHikaye> = Object.fromEntries(
  CHAPTERS.map((c) => [c.id, yerTutucu(c.id, c.intro, c.outro)]),
);
