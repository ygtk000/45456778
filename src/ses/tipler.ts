/** Oyundaki efektler. Dosyası `src/assets/ses/sfx-<ad>.mp3` olarak gelirse o, yoksa sentez çalar. */
export type EfektAdi =
  | 'tik' | 'alim' | 'topluAlim' | 'bildirim' | 'sayfa' | 'secim' | 'tiktak' | 'woosh'
  | 'dogru' | 'yanlis' | 'fanfar' | 'rozet' | 'rebirth' | 'tanidik' | 'denetim' | 'seviye';

export const EFEKTLER: readonly EfektAdi[] = [
  'tik', 'alim', 'topluAlim', 'bildirim', 'sayfa', 'secim', 'tiktak', 'woosh',
  'dogru', 'yanlis', 'fanfar', 'rozet', 'rebirth', 'tanidik', 'denetim', 'seviye',
];

/** Sahne müzikleri. Dosyası `src/assets/ses/muzik-<ad>.mp3`. */
export type MuzikAdi = 'prolog' | 'rektorluk' | 'golge' | 'sinav' | 'minigame';

export interface SesAyar {
  muzik: boolean;
  /** 0–1 */
  muzikDuzey: number;
  efekt: boolean;
  /** 0–1 */
  efektDuzey: number;
}
