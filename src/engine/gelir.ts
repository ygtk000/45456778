/**
 * İşletmelerin saniyelik temiz geliri: gölge hat, vakıf bağışları, kampanyalar ve girişim
 * yatırımları bu ölçüyle ölçeklenir.
 */
import { ISLETMELER, IsletmeId } from '../data/isletme';
import { arsaKiraSaniye } from './arsa';
import { ciftlikDegerSaniye } from './ciftlik';
import { acikMi } from './isletme';
import { kantinKarSaniye } from './kantin';
import { seramikGelirSaniye } from './seramik';
import { teknokentGelirSaniye } from './teknokent';
import { uyduGeliriSaniye } from './uzay';
import { yurtGelirSaniye } from './yurt';
import type { GameState } from './state';

/** Bir işletmenin saniyelik temiz geliri (TL). */
export function isletmeGeliri(state: GameState, id: IsletmeId, now: number): number {
  if (!acikMi(state, id)) return 0;
  switch (id) {
    case 'kantin': return kantinKarSaniye(state, now);
    case 'arsa': return arsaKiraSaniye(state, now);
    case 'ciftlik': return ciftlikDegerSaniye(state, now);
    case 'yurt': return yurtGelirSaniye(state, now);
    case 'seramik': return Math.max(0, seramikGelirSaniye(state));
    case 'teknokent': return teknokentGelirSaniye(state);
    case 'uzay': return uyduGeliriSaniye(state, now);
  }
}

/** Bütün işletmelerin saniyelik temiz geliri; haric verilirse o işletme sayılmaz (kendini besleyen ölçekler için). */
export function temizGelir(state: GameState, now: number, haric?: IsletmeId): number {
  return ISLETMELER.reduce((t, i) => t + (i.id === haric ? 0 : isletmeGeliri(state, i.id, now)), 0);
}
