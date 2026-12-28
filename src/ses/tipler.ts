import type { IsletmeId } from '../data/isletme';

/**
 * Oyundaki efektler. Dosyası `src/assets/ses/sfx-<ad>.wav` olarak gelirse o, yoksa sentez çalar.
 * WAV: MP3 çözücüsünün baştaki dolgusu dokunuş sesini geciktirir.
 */
export type EfektAdi =
  | 'tik' | 'alim' | 'topluAlim' | 'bildirim' | 'sayfa' | 'secim' | 'tiktak' | 'woosh'
  | 'dogru' | 'yanlis' | 'fanfar' | 'rozet' | 'rebirth' | 'tanidik' | 'denetim' | 'seviye';

export const EFEKTLER: readonly EfektAdi[] = [
  'tik', 'alim', 'topluAlim', 'bildirim', 'sayfa', 'secim', 'tiktak', 'woosh',
  'dogru', 'yanlis', 'fanfar', 'rozet', 'rebirth', 'tanidik', 'denetim', 'seviye',
];

export const SABIT_MUZIKLER = ['prolog', 'rektorluk', 'golge', 'sinav', 'minigame'] as const;

/**
 * Müzikler: sabit sahneler, prolog bölümleri ve işletmeler. Dosyası `src/assets/ses/muzik-<ad>.mp3`.
 * Bütün adların listesi `sahne.ts`'te (`MUZIKLER`).
 */
export type MuzikAdi = (typeof SABIT_MUZIKLER)[number] | `bolum-${string}` | `isletme-${IsletmeId}`;

/** Parçanın kendi dosyası yoksa yerine çalacak müzik. */
export function yedekMuzik(ad: MuzikAdi): MuzikAdi | null {
  if (ad.startsWith('bolum-')) return 'prolog';
  if (ad.startsWith('isletme-')) return 'rektorluk';
  return null;
}

export interface SesAyar {
  muzik: boolean;
  /** 0–1 */
  muzikDuzey: number;
  efekt: boolean;
  /** 0–1 */
  efektDuzey: number;
}
