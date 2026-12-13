/**
 * Havacılık ve uzay (Aşama 6): parça hatları, hava durumlu fırlatma pencereleri, fırlatma ve
 * yörüngedeki uyduların geliri. Pencereler ve hava zamanın saf fonksiyonudur (herkes için aynı).
 */
import {
  AVIYONIK_2, FIRLATMA_BASARI, FIRLATMA_TAVAN, GOREV_ODULU, HATLAR, HAVA_CEZA, HatDef, HatId, Hava, KALKAN_BASARI,
  KALKAN_KULLANIM, MONTAJ_DAKIKA, PARCA_DEPO, PATENT_FIRLATMA, PATENT_FIRLATMA_TAVAN, PENCERE_PERIYOT, PENCERE_SURE,
  UYDU_GELIR, UYDU_OMUR, YAKIT_HIZ, YER_ISTASYONU,
} from '../data/isletme2';
import { BIRLESME_ETKI, birlesmeEtkisi, birlesmeVar, birlesmeGucu, tlCarpani } from './bonus';
import { acikMi, argeVar, tlEkle, tlHarca } from './isletme';
import { addNotice, clampStat } from './rektor';
import { makeRng } from './rng';
import { patentSayisi } from './seramik';
import { makePost, pushPost } from './sosyal';
import type { GameState, UzayState } from './state';

function uzayGuncelle(state: GameState, fn: (u: UzayState) => UzayState): GameState {
  return { ...state, isletme: { ...state.isletme, uzay: fn(state.isletme.uzay) } };
}

export function hat(id: HatId): HatDef {
  return HATLAR.find((h) => h.id === id)!;
}

/** Hattın dakikada ürettiği parça. */
export function hatHizi(state: GameState, id: HatId): number {
  return hat(id).hiz * state.isletme.uzay.hat[id] * (id === 'motor' && argeVar(state, 'yakit') ? YAKIT_HIZ : 1);
}

export function hatBedeli(state: GameState, id: HatId): number {
  const h = hat(id);
  return Math.round(h.bedel * h.buyume ** (state.isletme.uzay.hat[id] - 1));
}

export function hatYukselt(state: GameState, id: HatId): GameState {
  if (!acikMi(state, 'uzay')) return state;
  const odendi = tlHarca(state, hatBedeli(state, id));
  return odendi ? uzayGuncelle(odendi, (u) => ({ ...u, hat: { ...u.hat, [id]: u.hat[id] + 1 } })) : state;
}

/* ---------------------------------------------------------------- Pencereler */

export interface Pencere {
  /** Pencerenin sırası, başlangıcı ve bitişi (ms). */
  sira: number;
  bas: number;
  son: number;
  acik: boolean;
  hava: Hava;
}

/** Bir pencerenin havası: sırasından türetilir. */
export function pencereHavasi(sira: number): Hava {
  const r = makeRng((Math.imul(sira, 2654435761) ^ 0x9e3779b9) >>> 0).next();
  return r < 0.55 ? 'acik' : r < 0.85 ? 'ruzgarli' : 'firtina';
}

/** Şu anki (açıksa) ya da sıradaki fırlatma penceresi. */
export function pencere(now: number): Pencere {
  const p = PENCERE_PERIYOT * 1000;
  let sira = Math.floor(now / p);
  let bas = sira * p;
  if (now >= bas + PENCERE_SURE * 1000) {
    sira++;
    bas += p;
  }
  return { sira, bas, son: bas + PENCERE_SURE * 1000, acik: now >= bas, hava: pencereHavasi(sira) };
}

/* ---------------------------------------------------------------- Fırlatma */

export function parcaTamam(u: UzayState): boolean {
  return HATLAR.every((h) => u.parca[h.id] >= 1);
}

export function kalkanKullanimi(state: GameState): number {
  return acikMi(state, 'seramik') ? Math.min(KALKAN_KULLANIM, Math.floor(state.isletme.seramik.kalkan)) : 0;
}

/** Fırlatma başarı olasılığı (o anki pencerenin havasıyla). */
export function basariOlasiligi(state: GameState, now: number): number {
  const kalkan = kalkanKullanimi(state) * KALKAN_BASARI * (birlesmeVar(state, 'malzeme-uzay') ? BIRLESME_ETKI.kalkan * birlesmeGucu(state) : 1);
  const patent = Math.min(PATENT_FIRLATMA_TAVAN, PATENT_FIRLATMA * patentSayisi(state, 'savunma'));
  const p = FIRLATMA_BASARI + (argeVar(state, 'aviyonik-2') ? AVIYONIK_2 : 0) + kalkan + patent - HAVA_CEZA[pencere(now).hava];
  return Math.max(0, Math.min(FIRLATMA_TAVAN, p));
}

export type FirlatmaEngeli = 'parca' | 'pencere' | 'firtina' | null;

export function firlatmaEngeli(state: GameState, now: number): FirlatmaEngeli {
  if (!parcaTamam(state.isletme.uzay)) return 'parca';
  const p = pencere(now);
  if (!p.acik) return 'pencere';
  if (p.hava === 'firtina') return 'firtina';
  return null;
}

export function uyduBasina(state: GameState): number {
  return argeVar(state, 'buyuk-yuk') ? 2 : 1;
}

export function gorevOdulu(state: GameState): number {
  return GOREV_ODULU * uyduBasina(state) * (1 + birlesmeEtkisi(state, 'savunma', BIRLESME_ETKI.savunma)) * tlCarpani(state, 'uzay');
}

/** Roketi fırlatır: parçalar ve kalkan harcanır; başarıda ödül ve yörüngede uydu. */
export function firlat(state: GameState, now: number): { state: GameState; basari: boolean | null } {
  if (!acikMi(state, 'uzay') || firlatmaEngeli(state, now)) return { state, basari: null };
  const rng = makeRng(state.seed);
  const basari = rng.next() < basariOlasiligi(state, now);
  const kalkan = kalkanKullanimi(state);
  const n = uyduBasina(state);
  const geriDon = basari && argeVar(state, 'yeniden-kullanim');
  let next: GameState = { ...state, seed: rng.seed };
  if (kalkan) next = { ...next, isletme: { ...next.isletme, seramik: { ...next.isletme.seramik, kalkan: next.isletme.seramik.kalkan - kalkan } } };
  next = uzayGuncelle(next, (u) => ({
    ...u,
    parca: {
      govde: u.parca.govde - (geriDon ? 0 : 1),
      motor: u.parca.motor - 1,
      aviyonik: u.parca.aviyonik - 1,
      uydu: u.parca.uydu - 1,
    },
    uydular: basari ? [...u.uydular, ...Array.from({ length: n }, () => now + UYDU_OMUR * 1000)] : u.uydular,
    firlatma: u.firlatma + (basari ? 1 : 0),
    basarisiz: u.basarisiz + (basari ? 0 : 1),
    son: { at: now, basari, uydu: basari ? n : 0 },
  }));
  if (basari) {
    next = tlEkle(next, gorevOdulu(state));
    next = { ...next, stats: { ...next.stats, sayginlik: clampStat(next.stats.sayginlik + 1) } };
    const r2 = makeRng(next.seed);
    next = pushPost(next, makePost(next, r2, now, 'holding', 'olumlu'));
    next = { ...next, seed: r2.seed };
    next = addNotice(next, now, 'Efendim, fırlatma başarılı! Uydu yörüngede. Ankara\'dan tebrik telefonu geldi.');
  } else {
    next = addNotice(next, now, 'Efendim, roket kalkıştan sonra kayboldu. Basına "planlı test" dedik.');
  }
  return { state: next, basari };
}

/* ---------------------------------------------------------------- Uydular ve adım */

export function aktifUydu(state: GameState, now: number): number {
  return state.isletme.uzay.uydular.filter((t) => t > now).length;
}

export function uyduGeliriSaniye(state: GameState, now: number): number {
  if (!acikMi(state, 'uzay')) return 0;
  return aktifUydu(state, now) * UYDU_GELIR * (argeVar(state, 'yer-istasyonu') ? YER_ISTASYONU : 1) * tlCarpani(state, 'uzay');
}

function uret(u: UzayState, state: GameState, dakika: number): UzayState {
  const parca = { ...u.parca };
  for (const h of HATLAR) parca[h.id] = Math.min(PARCA_DEPO, parca[h.id] + hatHizi(state, h.id) * dakika);
  return { ...u, parca };
}

/** Uzay şirketini dt saniye ilerletir: hatlar üretir, uydular gelir getirir, ömrü bitenler düşer. */
export function uzayAdim(state: GameState, now: number, dt: number): GameState {
  if (!acikMi(state, 'uzay')) return state;
  let next = state;
  if (dt > 0) {
    next = tlEkle(next, uyduGeliriSaniye(next, now) * dt);
    next = uzayGuncelle(next, (u) => uret(u, state, dt / 60));
  }
  if (next.isletme.uzay.uydular.some((t) => t <= now)) next = uzayGuncelle(next, (u) => ({ ...u, uydular: u.uydular.filter((t) => t > now) }));
  return next;
}

/** Ana eylem: montaj, bütün hatları biraz ilerletir. */
export function montaj(state: GameState): GameState {
  if (!acikMi(state, 'uzay')) return state;
  return uzayGuncelle(state, (u) => uret(u, state, MONTAJ_DAKIKA));
}
