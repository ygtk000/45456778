/**
 * Hangi ekranda hangi taban müziğin çalacağı ve oyundaki bütün müzik adlarının listesi.
 * Adlar `CHAPTERS` ve `ISLETMELER`'den türer: yeni bölüm ya da işletme eklenince liste kendiliğinden büyür.
 */
import { ISLETMELER } from '../data/isletme';
import { CHAPTERS } from '../data/prolog';
import type { GameState } from '../engine/state';
import { SABIT_MUZIKLER, type MuzikAdi } from './tipler';

export const MUZIKLER: readonly MuzikAdi[] = [
  ...SABIT_MUZIKLER,
  ...CHAPTERS.map((c) => `bolum-${c.id}` as const),
  ...ISLETMELER.map((i) => `isletme-${i.id}` as const),
];

/**
 * Taban müzik: prologda bölümün, rektörlükte bulunulan mekânın müziği.
 * `sahneAnahtari` açık sahne penceresidir; Anılar'dan yeniden okunan bölüm girişi (`<bölüm>:intro`)
 * açık kaldıkça o bölümün müziğini getirir. Sınav, minigame ve gölge istekleri bunun önüne geçer.
 */
export function tabanMuzik(state: Pick<GameState, 'chapter' | 'mekan'>, sahneAnahtari: string | null = null): MuzikAdi {
  const bolum = CHAPTERS.find((c) => `${c.id}:intro` === sahneAnahtari) ?? CHAPTERS[state.chapter];
  if (bolum) return `bolum-${bolum.id}`;
  return state.mekan === 'rektorluk' ? 'rektorluk' : `isletme-${state.mekan}`;
}
