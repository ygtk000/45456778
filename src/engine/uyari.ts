/**
 * Seçenek uyarıları: bir seçeneğin oyuncuyu bekleyen bedelini (ör. meydan okumanın bozulması)
 * seçimden önce, düğmenin üstünde kısa bir etiketle söyler. Uyarı yoksa null.
 * Kurallar Task 5'te doldurulur; arayüz şimdiden bu fonksiyonu çağırır.
 */
import type { Secenek } from '../data/hikaye/tipler';
import type { GameState } from './state';

export function secenekUyarisi(_state: GameState, _s: Secenek): string | null {
  return null;
}
