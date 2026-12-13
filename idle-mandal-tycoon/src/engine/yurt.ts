/**
 * Özel yurt (Aşama 6): bloklar ve katlar, aylık ücret, akademik takvime göre talep, ek hizmetler,
 * memnuniyet ve kampüs akışına düşen şikâyetler.
 */
import {
  AKILLI_YURT, HIZMETLER, HizmetDef, HizmetId, MEMNUNIYET_HIZ, MEMNUNIYET_KALABALIK, MEMNUNIYET_OVGU, MEMNUNIYET_PAHALI,
  MEMNUNIYET_SIKAYET, MEMNUNIYET_TABAN, MEMNUNIYET_UCUZ, ODA_TURU_MEMNUNIYET, ODA_TURU_SANIYE, YURT_ADIL_FIYAT,
  YURT_AY_SANIYE, YURT_BASLANGIC_KAT, YURT_BLOK_BEDEL, YURT_BLOK_BUYUME, YURT_BLOK_EN_FAZLA, YURT_DONEM, YURT_YAZ_OKULU_TABAN, YURT_ESNEKLIK,
  YURT_FIYAT_ADIM, YURT_FIYAT_EN_AZ, YURT_FIYAT_EN_COK, YURT_GONDERI_ARALIK, YURT_KAT_BEDEL, YURT_KAT_BUYUME,
  YURT_KAT_EN_FAZLA, YURT_ODA_KAT, YURT_OGRENCI_EVI, YURT_OGRENCI_EVI_TAVAN, YURT_SIKAYET_STAT,
} from '../data/isletme2';
import { BIRLESME_ETKI, birlesmeEtkisi, tlCarpani } from './bonus';
import { acikMi, argeVar, tlEkle, tlHarca } from './isletme';
import { clampStat } from './rektor';
import { makeRng } from './rng';
import { makePost, pushPost } from './sosyal';
import type { GameState, YurtState } from './state';

/** Riskli seçenek (yangın merdivenine oda) açıkken oda sayısı ve memnuniyet etkisi. */
export const RISKLI_ODA = 1.15;
export const RISKLI_MEMNUNIYET = 12;

function yurtGuncelle(state: GameState, fn: (y: YurtState) => YurtState): GameState {
  return { ...state, isletme: { ...state.isletme, yurt: fn(state.isletme.yurt) } };
}

export function hizmet(id: HizmetId): HizmetDef {
  return HIZMETLER.find((h) => h.id === id)!;
}

function alinanHizmetler(y: YurtState): HizmetDef[] {
  return HIZMETLER.filter((h) => y.hizmet[h.id]);
}

export function toplamKat(y: YurtState): number {
  return y.bloklar.reduce((t, k) => t + k, 0);
}

export function odaSayisi(state: GameState): number {
  const oda = toplamKat(state.isletme.yurt) * YURT_ODA_KAT;
  return state.golge.riskli.yurt ? Math.floor(oda * RISKLI_ODA) : oda;
}

/** Adil aylık ücret: taban × (1 + hizmetlerin fiyat katkısı). */
export function adilFiyat(state: GameState): number {
  return YURT_ADIL_FIYAT * (1 + alinanHizmetler(state.isletme.yurt).reduce((t, h) => t + h.fiyat, 0));
}

export function hizmetGideri(state: GameState): number {
  return alinanHizmetler(state.isletme.yurt).reduce((t, h) => t + h.gider, 0);
}

/** Gerçek takvimin akademik dönem çarpanı. */
export function donemCarpani(now: number, state?: GameState): number {
  const c = YURT_DONEM[new Date(now).getMonth()];
  return state && argeVar(state, 'yurt-yaz-okulu') ? Math.max(YURT_YAZ_OKULU_TABAN, c) : c;
}

export function ogrenciEviBonusu(state: GameState): number {
  if (!acikMi(state, 'arsa')) return 0;
  const n = state.isletme.arsa.parseller.filter((p) => p.bina === 'ogrenci' && p.insaatBitis === undefined).length;
  return Math.min(YURT_OGRENCI_EVI_TAVAN, YURT_OGRENCI_EVI * n);
}

/** Talep (1 civarında): dönem × memnuniyet × sevilirlik × öğrenci evleri × Kampüs kenti. */
export function talep(state: GameState, now: number): number {
  const y = state.isletme.yurt;
  return (
    donemCarpani(now, state) *
    (0.5 + y.memnuniyet / 100) *
    (0.75 + state.stats.sevilirlik / 200) *
    (1 + ogrenciEviBonusu(state)) *
    (1 + birlesmeEtkisi(state, 'kampus-kenti', BIRLESME_ETKI.kampusKenti))
  );
}

/** Doluluk oranı (0–1): talep × (adil ÷ fiyat)^esneklik. */
export function doluluk(state: GameState, now: number): number {
  const y = state.isletme.yurt;
  return Math.max(0, Math.min(1, talep(state, now) * (adilFiyat(state) / y.fiyat) ** YURT_ESNEKLIK));
}

/** Saniyelik net kira (TL). */
export function yurtGelirSaniye(state: GameState, now: number): number {
  if (!acikMi(state, 'yurt')) return 0;
  const y = state.isletme.yurt;
  return (odaSayisi(state) * doluluk(state, now) * y.fiyat / YURT_AY_SANIYE) * (1 - hizmetGideri(state)) * tlCarpani(state, 'yurt');
}

/** Memnuniyetin kaydığı hedef. */
export function memnuniyetHedefi(state: GameState, now: number): number {
  const y = state.isletme.yurt;
  const oran = y.fiyat / adilFiyat(state);
  let h = MEMNUNIYET_TABAN + alinanHizmetler(y).reduce((t, x) => t + x.memnuniyet, 0);
  if (argeVar(state, 'yurt-akilli')) h += AKILLI_YURT;
  h += oran < 1 ? MEMNUNIYET_UCUZ * (1 - oran) : -MEMNUNIYET_PAHALI * (oran - 1);
  if (doluluk(state, now) > 0.95) h -= MEMNUNIYET_KALABALIK;
  if (state.golge.riskli.yurt) h -= RISKLI_MEMNUNIYET;
  return Math.max(0, Math.min(100, h));
}

/** Yurdu dt saniye ilerletir: kira, memnuniyet kayması, şikâyet ve övgü gönderileri. */
export function yurtAdim(state: GameState, now: number, dt: number): GameState {
  if (!acikMi(state, 'yurt') || dt <= 0) return state;
  let next = tlEkle(state, yurtGelirSaniye(state, now) * dt);
  const hedef = memnuniyetHedefi(next, now);
  next = yurtGuncelle(next, (y) => {
    const fark = hedef - y.memnuniyet;
    const adim = Math.min(Math.abs(fark), (MEMNUNIYET_HIZ * dt) / 3600);
    return { ...y, memnuniyet: y.memnuniyet + Math.sign(fark) * adim };
  });
  const y = next.isletme.yurt;
  if (now - y.sonGonderi < YURT_GONDERI_ARALIK * 1000) return next;
  const sikayet = y.memnuniyet < MEMNUNIYET_SIKAYET;
  const ovgu = y.memnuniyet > MEMNUNIYET_OVGU;
  if (!sikayet && !ovgu) return next;
  const rng = makeRng(next.seed);
  next = pushPost(next, makePost(next, rng, now, 'yurt', sikayet ? 'olumsuz' : 'olumlu'));
  next = { ...next, seed: rng.seed };
  if (sikayet && !argeVar(next, 'yurt-uygulama')) {
    next = { ...next, stats: { ...next.stats, sevilirlik: clampStat(next.stats.sevilirlik - YURT_SIKAYET_STAT) } };
  }
  return yurtGuncelle(next, (x) => ({ ...x, sonGonderi: now }));
}

/** Ana eylem: oda turu, birkaç saniyelik kira ve biraz memnuniyet. */
export function odaTuru(state: GameState, now: number): { state: GameState; kazanc: number } {
  if (!acikMi(state, 'yurt')) return { state, kazanc: 0 };
  const kazanc = yurtGelirSaniye(state, now) * ODA_TURU_SANIYE;
  const next = yurtGuncelle(tlEkle(state, kazanc), (y) => ({ ...y, memnuniyet: Math.min(100, y.memnuniyet + ODA_TURU_MEMNUNIYET) }));
  return { state: next, kazanc };
}

export function katBedeli(state: GameState): number {
  return Math.round(YURT_KAT_BEDEL * YURT_KAT_BUYUME ** Math.max(0, toplamKat(state.isletme.yurt) - YURT_BASLANGIC_KAT));
}

export function katEklenebilir(state: GameState, blok: number): boolean {
  const k = state.isletme.yurt.bloklar[blok];
  return k !== undefined && k < YURT_KAT_EN_FAZLA;
}

export function katEkle(state: GameState, blok: number): GameState {
  if (!acikMi(state, 'yurt') || !katEklenebilir(state, blok)) return state;
  const odendi = tlHarca(state, katBedeli(state));
  if (!odendi) return state;
  return yurtGuncelle(odendi, (y) => ({ ...y, bloklar: y.bloklar.map((k, i) => (i === blok ? k + 1 : k)) }));
}

export function blokBedeli(state: GameState): number {
  return Math.round(YURT_BLOK_BEDEL * YURT_BLOK_BUYUME ** (state.isletme.yurt.bloklar.length - 1));
}

export function blokEklenebilir(state: GameState): boolean {
  return state.isletme.yurt.bloklar.length < YURT_BLOK_EN_FAZLA;
}

/** Yeni blok tek katla başlar. */
export function blokEkle(state: GameState): GameState {
  if (!acikMi(state, 'yurt') || !blokEklenebilir(state)) return state;
  const odendi = tlHarca(state, blokBedeli(state));
  if (!odendi) return state;
  return yurtGuncelle(odendi, (y) => ({ ...y, bloklar: [...y.bloklar, 1] }));
}

export function hizmetAl(state: GameState, id: HizmetId): GameState {
  if (!acikMi(state, 'yurt') || state.isletme.yurt.hizmet[id]) return state;
  const odendi = tlHarca(state, hizmet(id).bedel);
  if (!odendi) return state;
  return yurtGuncelle(odendi, (y) => ({ ...y, hizmet: { ...y.hizmet, [id]: true } }));
}

export function fiyatAyarla(state: GameState, fiyat: number): GameState {
  const f = Math.max(YURT_FIYAT_EN_AZ, Math.min(YURT_FIYAT_EN_COK, Math.round(fiyat / YURT_FIYAT_ADIM) * YURT_FIYAT_ADIM));
  return yurtGuncelle(state, (y) => ({ ...y, fiyat: f }));
}
