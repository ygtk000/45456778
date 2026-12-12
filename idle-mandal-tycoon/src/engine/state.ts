import Decimal from 'break_infinity.js';

/** Kayıt formatı sürümü. Alanlar değişirse artırılır ve save.ts'e geçiş yazılır. */
export const SAVE_VERSION = 1;

/** Çevrimdışı ilerleme için başlangıç limiti (saniye): 2 saat. Ağaçla uzayacak. */
export const BASE_OFFLINE_CAP_SECONDS = 2 * 60 * 60;

export interface GameState {
  version: number;
  /** Son kayıt zamanı (ms, Date.now()). Çevrimdışı süre buradan hesaplanır. */
  lastSeen: number;
  /** Prolog kaynağı. */
  bilgi: Decimal;
  /** Saniyedeki otomatik Bilgi kazancı. */
  bilgiPerSecond: Decimal;
  /** Tıklama başına Bilgi. */
  bilgiPerClick: Decimal;
  /** Çevrimdışı limit (saniye). */
  offlineCapSeconds: number;
}

export function newGame(now: number): GameState {
  return {
    version: SAVE_VERSION,
    lastSeen: now,
    bilgi: new Decimal(0),
    bilgiPerSecond: new Decimal(0),
    bilgiPerClick: new Decimal(1),
    offlineCapSeconds: BASE_OFFLINE_CAP_SECONDS,
  };
}
