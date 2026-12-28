/** Boyanmış yükseltme resimleri (`tools/yukseltme` ile kesilir): `<tablo>-<id>` -> adres. */
const RESIMLER: Record<string, string> = Object.fromEntries(
  Object.entries(import.meta.glob<string>('../assets/yukseltme/*.webp', { eager: true, import: 'default', query: '?url' })).map(([yol, url]) => [yol.split('/').pop()!.replace('.webp', ''), url]),
);
/** Silodaki hayvan ürünleri yükseltme değildir; üretildikleri yerin resmini kullanır. */
export const YERINE: Record<string, string> = { 'urun-yumurta': 'agil-kumes', 'urun-sut': 'agil-ahir' };

/** Kartın arkasındaki yükseltme resmi: bütün kartı kaplar, yazı üstündedir. */
export function Resim({ ad }: { ad: string }) {
  const url = RESIMLER[YERINE[ad] ?? ad];
  return url ? <img class="kart-foto" data-ad={ad} src={url} alt="" decoding="async" /> : null;
}
