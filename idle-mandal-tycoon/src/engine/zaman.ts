import { MEVSIMLER, MEVSIM_SANIYE, Mevsim, MahalleDef, PIYASA_GENLIK, PIYASA_KISA_GENLIK, PIYASA_KISA_PERIYOT } from '../data/isletme';

/** Yerel saatle günün dakikası (0–1439). */
export function gunDakikasi(now: number): number {
  const d = new Date(now);
  return d.getHours() * 60 + d.getMinutes();
}

/** Yerel saat ve dakika. */
export function saatDakika(now: number): [number, number] {
  const d = new Date(now);
  return [d.getHours(), d.getMinutes()];
}

/** Gerçek zamanlı mevsim: her mevsim MEVSIM_SANIYE sürer, herkes için aynı. */
export function mevsim(now: number): Mevsim {
  return MEVSIMLER[Math.floor(now / 1000 / MEVSIM_SANIYE) % 4];
}

/** Mevsimin bitmesine kalan süre (ms). */
export function mevsimKalan(now: number): number {
  const ms = MEVSIM_SANIYE * 1000;
  return ms - (now % ms);
}

/**
 * Mahallenin piyasa endeksi (1 civarında): saatler süren büyük dalga ve kısa dalgalanma.
 * Zamanın saf fonksiyonudur; kayıt gerektirmez, çevrimdışıyken de doğru işler.
 */
export function piyasa(m: MahalleDef, now: number): number {
  const saat = now / 3_600_000;
  return (
    1 +
    PIYASA_GENLIK * Math.sin((2 * Math.PI * saat) / m.periyot + m.evre) +
    PIYASA_KISA_GENLIK * Math.sin((2 * Math.PI * saat) / PIYASA_KISA_PERIYOT + m.evre * 1.7)
  );
}

/** Piyasa yükseliyor mu? (Bir dakika sonraki değerle karşılaştırır.) */
export function piyasaYukseliyor(m: MahalleDef, now: number): boolean {
  return piyasa(m, now + 60_000) > piyasa(m, now);
}
