import { geciciAdim, sayacIzle } from './cevrimici';
import { akisTetikAdim, kampusAdim } from './kampus';
import { onizlemeTetik } from './onizleme';
import { arsaAdim } from './arsa';
import { ciftlikAdim } from './ciftlik';
import { offlineSeconds, tick } from './game';
import { golgeAdim } from './golge';
import { hayaletAdim } from './hayalet';
import { holdingAdim } from './holding';
import { kantinAdim } from './kantin';
import { seramikAdim } from './seramik';
import { teknokentAdim } from './teknokent';
import { uzayAdim } from './uzay';
import { vakifAdim } from './vakif';
import { yurtAdim } from './yurt';
import { yolAdim } from './yol';
import { koleksiyonAdim } from './koleksiyon';
import { world } from './rektor';
import type { GameState } from './state';

/** İşletme adımının en uzun parçası (saniye): saat dalgaları ve piyasa bu aralıkla izlenir. */
const PARCA = 60;

/**
 * İşletmeleri dt saniye ilerletir. Uzun süre (çevrimdışı) parçalara bölünür; her parça kendi
 * saatindeki dalga, mevsim ve piyasayla hesaplanır. Görevdeki hayaletler de parça parça çalışır.
 */
export function isletmeAdim(state: GameState, now: number, dtSeconds: number): GameState {
  let next = state;
  let kalan = Math.max(0, dtSeconds);
  let t = now - kalan * 1000;
  do {
    const dt = Math.min(PARCA, kalan);
    t += dt * 1000;
    next = ciftlikAdim(next, t, dt);
    next = kantinAdim(next, t, dt);
    next = arsaAdim(next, t, dt);
    next = yurtAdim(next, t, dt);
    next = seramikAdim(next, t, dt);
    next = teknokentAdim(next, t, dt);
    next = uzayAdim(next, t, dt);
    next = hayaletAdim(next, t, dt);
    next = golgeAdim(next, t, dt);
    next = vakifAdim(next, t, dt);
    next = holdingAdim(next, t);
    next = yolAdim(next, t);
    next = kampusAdim(next, t, dt);
    kalan -= dt;
  } while (kalan > 1e-9);
  return next;
}

/** Bir canlı adım: dt saniye ekonomi ve işletmeler, sonra dünya (olaylar, gönderiler) ve lastSeen. */
export function step(state: GameState, now: number, dtSeconds: number): GameState {
  return { ...geciciAdim(sayacIzle(akisTetikAdim(onizlemeTetik(koleksiyonAdim(world(isletmeAdim(tick(state, dtSeconds), now, dtSeconds), now), now)), now), now, dtSeconds), now), lastSeen: now };
}

/**
 * Uygulamaya dönüşte çevrimdışı süreyi uygular. Ekonomi limitle (offlineCapSeconds) sınırlıdır;
 * olaylar ise kendi kuyruk kapasiteleriyle sınırlıdır (dolan depo).
 */
export function applyOffline(state: GameState, now: number): { state: GameState; seconds: number } {
  const seconds = offlineSeconds(state, now);
  return { state: step(state, now, seconds), seconds };
}
