/**
 * Tohumlu rastgele sayı üreteci (mulberry32). Tohum durumda saklanır;
 * böylece testler tekrarlanabilir ve kayıt/yükleme sonrası akış tutarlı olur.
 */
export interface Rng {
  seed: number;
  /** [0, 1) aralığında sayı. */
  next(): number;
  /** Diziden rastgele bir eleman. */
  pick<T>(items: readonly T[]): T;
  /** [min, max] aralığında tam sayı. */
  int(min: number, max: number): number;
}

export function makeRng(seed: number): Rng {
  const rng: Rng = {
    seed: seed >>> 0,
    next() {
      let t = (rng.seed = (rng.seed + 0x6d2b79f5) >>> 0);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    pick(items) {
      return items[Math.floor(rng.next() * items.length)];
    },
    int(min, max) {
      return min + Math.floor(rng.next() * (max - min + 1));
    },
  };
  return rng;
}
