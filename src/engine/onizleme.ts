/**
 * Prolog önizlemeleri: puanlama ve ödül. Kendiliğinden tetiklenmez; içerikleri bölüm sahnelerine
 * taşınır. Anılar'daki `onizleme:<id>` kayıtları okunmaya devam eder.
 */
import Decimal from 'break_infinity.js';
import { ONIZLEMELER, ONIZLEME_SAHNE, OnizlemeDef, OnizlemeId } from '../data/onizleme';
import { CHAPTERS } from '../data/prolog';
import { earn } from './game';
import { sahneGosterildi } from './koleksiyon';
import type { GameState } from './state';

export function onizlemeDef(id: string): OnizlemeDef | undefined {
  return ONIZLEMELER.find((o) => o.id === id);
}

export const onizlemeAnahtari = (id: OnizlemeId) => `${ONIZLEME_SAHNE}:${id}`;

/** Sıcaklık önizlemesinin başarısı (0–1). */
export function sicaklikSkoru(o: OnizlemeDef, t: number): number {
  const d = (t - (o.hedef ?? 0)) / (o.tolerans ?? 1);
  return Math.max(0, 1 - d * d);
}

export function onizlemeOdulu(o: OnizlemeDef, skor: number): number {
  const goal = CHAPTERS.find((c) => c.id === o.bolum)?.goal ?? 0;
  return Math.round(goal * o.odul * Math.max(0, Math.min(1, skor)));
}

/** Önizlemeyi kapatır: Bilgi öder, Anılar'a yazar, kuyruktan düşer. Tekrar oynanmaz. */
export function onizlemeBitir(state: GameState, id: OnizlemeId, skor: number): GameState {
  const o = onizlemeDef(id);
  const key = onizlemeAnahtari(id);
  if (!o || state.seenScenes[key]) return sahneGosterildi(state, key);
  const odul = onizlemeOdulu(o, skor);
  let next: GameState = { ...state, seenScenes: { ...state.seenScenes, [key]: true } };
  if (odul > 0) next = earn(next, new Decimal(odul));
  return sahneGosterildi(next, key);
}
