/**
 * Kalıcı sayaçlar (Aşama 8): dönem puanları için hayat ve katman sıfırlamalarında da kalan toplamlar.
 * Bağımlılığı yok; motorun her yerinden çağrılabilir.
 */
import type { GameState } from './state';

export type SayacId =
  | 'karar' | 'minigame' | 'hasat' | 'arsaSatis' | 'tuccar' | 'sozlesme'
  | 'mp' | 'mezun' | 'temizTl' | 'servis' | 'aklanan' | 'argeAlim' | 'firlatma' | 'patent' | 'dakika' | 'temizSaniye';

export function sayacEkle(state: GameState, id: SayacId, n = 1): GameState {
  if (!(n > 0)) return state;
  const k = state.koleksiyon;
  return { ...state, koleksiyon: { ...k, sayac: { ...k.sayac, [id]: (k.sayac?.[id] ?? 0) + n } } };
}

export function sayac(state: GameState, id: SayacId): number {
  return state.koleksiyon.sayac?.[id] ?? 0;
}
