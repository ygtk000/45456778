/** Bağımlılığı olmayan küçük sayı yardımcıları (modüller arası döngüye girmeden her yerden kullanılır). */

/** Stat değerini 0–100 aralığına sıkıştırır. */
export function clampStat(v: number): number {
  return Math.max(0, Math.min(100, v));
}
