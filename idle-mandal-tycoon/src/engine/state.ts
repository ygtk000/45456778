import Decimal from 'break_infinity.js';

/** Kayıt formatı sürümü. Alanlar değişirse artırılır ve save.ts'e geçiş yazılır. */
export const SAVE_VERSION = 2;

/** Çevrimdışı ilerleme için başlangıç limiti (saniye): 2 saat. Ağaçla uzayacak. */
export const BASE_OFFLINE_CAP_SECONDS = 2 * 60 * 60;

export interface GameState {
  version: number;
  /** Son kayıt zamanı (ms, Date.now()). Çevrimdışı süre buradan hesaplanır. */
  lastSeen: number;
  /** Prolog kaynağı: harcanabilir Bilgi. */
  bilgi: Decimal;
  /** Aktif prolog bölümünün sırası (0 tabanlı). */
  chapter: number;
  /** Aktif bölümde kazanılan toplam Bilgi (bölüm hedefi buna bakar). */
  chapterEarned: Decimal;
  /** Yükseltme id'si -> kaç tane alındı. */
  owned: Record<string, number>;
  /** Görülmüş hikâye sahneleri ("bölümId:intro" gibi). */
  seenScenes: Record<string, boolean>;
  /** Çevrimdışı limit (saniye). */
  offlineCapSeconds: number;
}

export function newGame(now: number): GameState {
  return {
    version: SAVE_VERSION,
    lastSeen: now,
    bilgi: new Decimal(0),
    chapter: 0,
    chapterEarned: new Decimal(0),
    owned: {},
    seenScenes: {},
    offlineCapSeconds: BASE_OFFLINE_CAP_SECONDS,
  };
}
