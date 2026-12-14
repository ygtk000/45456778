/**
 * Seçenek uyarıları: bir seçeneğin oyuncuyu bekleyen bedelini (ör. meydan okumanın bozulması)
 * seçimden önce, düğmenin üstünde kısa bir etiketle söyler. Uyarı yoksa null.
 * Seçenek kilitlenmez; oyuncu bilerek seçebilir. Bozulmanın kendisi `koleksiyonAdim`dadır.
 */
import type { Secenek } from '../data/hikaye/tipler';
import { aktifMeydan } from './bonus';
import type { GameState } from './state';

export function secenekUyarisi(state: GameState, s: Secenek): string | null {
  const v = s.etki?.vicdan ?? 0;
  // Temiz el: vicdan 0'ın altına inerse bozulur (koleksiyon.ts, temizElBozuldu).
  if (aktifMeydan(state) === 'temiz-el' && v < 0 && state.hayat.vicdan + v < 0) return 'Temiz el bozulur';
  return null;
}
