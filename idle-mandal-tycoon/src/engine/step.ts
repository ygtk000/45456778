import { offlineSeconds, tick } from './game';
import { world } from './rektor';
import type { GameState } from './state';

/** Bir canlı adım: dt saniye ekonomi, sonra dünya (olaylar, gönderiler) ve lastSeen. */
export function step(state: GameState, now: number, dtSeconds: number): GameState {
  return { ...world(tick(state, dtSeconds), now), lastSeen: now };
}

/**
 * Uygulamaya dönüşte çevrimdışı süreyi uygular. Ekonomi limitle (offlineCapSeconds) sınırlıdır;
 * olaylar ise kendi kuyruk kapasiteleriyle sınırlıdır (dolan depo).
 */
export function applyOffline(state: GameState, now: number): { state: GameState; seconds: number } {
  const seconds = offlineSeconds(state, now);
  return { state: step(state, now, seconds), seconds };
}
