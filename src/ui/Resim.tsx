import { RESIMLER } from '../data/resim';

/** Boyanmış resimler (`tools/yukseltme`): anahtar -> adres. */
const FOTO: Record<string, string> = Object.fromEntries(
  Object.entries(import.meta.glob<string>('../assets/yukseltme/*.webp', { eager: true, import: 'default', query: '?url' })).map(([yol, url]) => [yol.split('/').pop()!.replace('.webp', ''), url]),
);
/** Silodaki hayvan ürünleri yükseltme değildir; üretildikleri yerin resmini kullanır. */
const YERINE: Record<string, string> = { 'urun-yumurta': 'agil-kumes', 'urun-sut': 'agil-ahir' };

/** Kartın arkasındaki yükseltme resmi: bütün kartı kaplar, yazı üstündedir. Boyanmış resmi gelmeyenlerde geçici çizim durur. */
export function Resim({ ad }: { ad: string }) {
  const foto = FOTO[ad] ?? FOTO[YERINE[ad]];
  if (foto) return <img class="kart-foto" src={foto} alt="" loading="lazy" decoding="async" />;
  const cizim = RESIMLER[ad];
  if (!cizim) return null;
  return <svg class="kart-resim" viewBox="0 0 160 100" preserveAspectRatio="xMaxYMid meet" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: cizim }} />;
}
