/** Bütün yükseltme resimleri; anahtar `<tablo>-<kimlik>`. Kartlar `ui/Resim.tsx` ile çizer. */
import { ILERI } from './ileri';
import { KAMPUS } from './kampus';

export const RESIMLER: Readonly<Record<string, string>> = { ...KAMPUS, ...ILERI };
