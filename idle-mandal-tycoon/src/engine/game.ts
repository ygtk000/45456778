import { GameState } from './state';

/** Oyunu dt saniye ilerletir. Saf fonksiyon: yeni durum döndürür. */
export function tick(state: GameState, dtSeconds: number): GameState {
  if (dtSeconds <= 0) return state;
  return { ...state, bilgi: state.bilgi.add(state.bilgiPerSecond.mul(dtSeconds)) };
}

/** Bir tıklamanın kazancını ekler. */
export function click(state: GameState): GameState {
  return { ...state, bilgi: state.bilgi.add(state.bilgiPerClick) };
}

/**
 * Oyuncu uygulamadan ayrıldığı sürede kaç saniyelik ilerleme alacağını döndürür.
 * Limit aşılırsa limite kısalır. Saat geriye alınırsa 0 döner.
 */
export function offlineSeconds(state: GameState, now: number): number {
  const elapsed = Math.max(0, (now - state.lastSeen) / 1000);
  return Math.min(elapsed, state.offlineCapSeconds);
}

export function applyOffline(state: GameState, now: number): { state: GameState; seconds: number } {
  const seconds = offlineSeconds(state, now);
  return { state: { ...tick(state, seconds), lastSeen: now }, seconds };
}
