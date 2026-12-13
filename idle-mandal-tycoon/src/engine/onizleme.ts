/** Prolog önizlemeleri: tetik, puanlama ve ödül. */
import Decimal from 'break_infinity.js';
import { ONIZLEMELER, ONIZLEME_SAHNE, OnizlemeDef, OnizlemeId } from '../data/onizleme';
import { CHAPTERS } from '../data/prolog';
import { earn, isRector } from './game';
import { sahneEkle, sahneGosterildi } from './koleksiyon';
import type { GameState } from './state';

export function onizlemeDef(id: string): OnizlemeDef | undefined {
  return ONIZLEMELER.find((o) => o.id === id);
}

export const onizlemeAnahtari = (id: OnizlemeId) => `${ONIZLEME_SAHNE}:${id}`;

/** Bölüm hedefinin eşiği geçildiyse ve daha önce oynanmadıysa önizlemeyi kuyruğa ekler. */
export function onizlemeTetik(state: GameState): GameState {
  if (isRector(state)) return state;
  const bolum = CHAPTERS[state.chapter];
  const o = ONIZLEMELER.find((x) => x.bolum === bolum?.id);
  if (!o) return state;
  const key = onizlemeAnahtari(o.id);
  if (state.seenScenes[key] || state.koleksiyon.bekleyen.includes(key)) return state;
  if (state.chapterEarned.lt(bolum.goal * o.esik)) return state;
  return sahneEkle(state, key);
}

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
