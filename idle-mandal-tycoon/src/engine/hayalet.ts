/**
 * Görevdeki hayaletlerin otomasyonu (Aşama 4): oyuncu yokken de çalışır, çevrimdışı dahil.
 */
import { kiraTopla } from './arsa';
import { hayaletHizi } from './bonus';
import { hasat, olgunTarla } from './ciftlik';
import { earn, rates } from './game';
import { acikMi } from './isletme';
import { dokunusPorsiyon, servisYap } from './kantin';
import type { GameState } from './state';

/** Hayaletleri dt saniye çalıştırır (now: adımın sonu). */
export function hayaletAdim(state: GameState, now: number, dt: number): GameState {
  if (dt <= 0 || !Object.keys(state.miras.gorev).length) return state;
  let next = state;

  // Rektörlük: saniyede hız kadar imza (prologda ders çalışma) = o kadar tık.
  const imza = hayaletHizi(next, 'rektorluk');
  if (imza > 0) next = earn(next, rates(next).perClick.mul(imza * dt));

  // Kantin: kuyruktan dokunuş hızında servis; kuyruğu aşamaz.
  const servis = hayaletHizi(next, 'kantin');
  if (servis > 0 && acikMi(next, 'kantin')) {
    const k = next.isletme.kantin;
    const n = Math.min(k.kuyruk, dokunusPorsiyon(k) * servis * dt);
    if (n > 0) next = servisYap(next, n).state;
  }

  // Arsa: kasa birikince toplar.
  if (hayaletHizi(next, 'arsa') > 0 && next.isletme.arsa.kasa > 0) next = kiraTopla(next).state;

  // Çiftlik: olgun tarlaları hasat eder (tekrar açık tarlalar yeniden ekilir).
  if (hayaletHizi(next, 'ciftlik') > 0 && olgunTarla(next, now) > 0) next = hasat(next, now).state;

  return next;
}
