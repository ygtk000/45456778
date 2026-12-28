import Decimal from 'break_infinity.js';
import { ARGE, ArgeDef, ISLETMELER, IsletmeDef, IsletmeId, TARIFLER } from '../data/isletme';
import { ARGE2 } from '../data/isletme2';
import { argeCarpani, ihaleCarpani, satinAlmaCarpani, sermayeCarpani } from './bonus';
import { isRector } from './game';
import type { GameState, IsletmeState } from './state';

export function isletmeDef(id: IsletmeId): IsletmeDef {
  return ISLETMELER.find((i) => i.id === id)!;
}

export function acikMi(state: GameState, id: IsletmeId): boolean {
  return !!state.isletme.acik[id];
}

/** İhale bedeli (Tanıdık komisyon indirir). */
export function ihaleBedeli(state: GameState, id: IsletmeId): number {
  return Math.floor(isletmeDef(id).bedel * ihaleCarpani(state));
}

/** Açılış sermayesi. Sermaye düğümü yalnızca Bilgi ile açılanlarda artırır: holding şirketi TL ile alınır, sermayesi büyürse bedelini geri öder. */
export function sermaye(state: GameState, id: IsletmeId): number {
  const d = isletmeDef(id);
  return d.holding ? d.sermaye : Math.floor(d.sermaye * sermayeCarpani(state));
}

/** Holding şirketinin satın alma bedeli (TL; Satın alma ekibi ve Lobi indirir). */
export function satinAlmaBedeli(state: GameState, id: IsletmeId): number {
  return Math.floor(isletmeDef(id).bedel * satinAlmaCarpani(state));
}

/** Holding şirketleri ilk holdingden sonra görünür. */
export function isletmeGorunur(state: GameState, id: IsletmeId): boolean {
  return !isletmeDef(id).holding || state.holding.sayi > 0;
}

/** İşletme açılabilir mi: rektörlükte, stat şartı tamam ve Bilgi (holding şirketinde TL) yetiyor. */
export function acilabilir(state: GameState, id: IsletmeId): boolean {
  const d = isletmeDef(id);
  if (!isRector(state) || acikMi(state, id) || !sartTamam(state, d) || !isletmeGorunur(state, id)) return false;
  return d.holding ? state.tl.gte(satinAlmaBedeli(state, id)) : state.bilgi.gte(ihaleBedeli(state, id));
}

export function sartTamam(state: GameState, d: IsletmeDef): boolean {
  return !d.sart || state.stats[d.sart.stat] >= d.sart.min;
}

/** İşletmeyi açar (Bilgi harcanır, başlangıç sermayesi TL'ye eklenir) ve o mekâna geçer. */
export function isletmeAc(state: GameState, id: IsletmeId): GameState {
  if (!acilabilir(state, id)) return state;
  const holding = isletmeDef(id).holding;
  return {
    ...state,
    bilgi: holding ? state.bilgi : state.bilgi.sub(ihaleBedeli(state, id)),
    tl: (holding ? state.tl.sub(satinAlmaBedeli(state, id)) : state.tl).add(sermaye(state, id)),
    isletme: { ...state.isletme, acik: { ...state.isletme.acik, [id]: true } },
    mekan: id,
  };
}

export function herhangiAcik(state: GameState): boolean {
  return ISLETMELER.some((i) => acikMi(state, i.id));
}

/* ---------------------------------------------------------------- TL */

/** TL ekler; bu hayatın TL sayacına da (Miras Puanı) yazılır. */
export function tlEkle(state: GameState, miktar: number): GameState {
  if (!(miktar > 0)) return state;
  return { ...state, tl: state.tl.add(miktar), hayat: { ...state.hayat, tl: state.hayat.tl.add(miktar) } };
}

/** TL yetiyorsa harcar; yetmiyorsa null. */
export function tlHarca(state: GameState, miktar: number): GameState | null {
  if (!(miktar >= 0) || state.tl.lt(miktar)) return null;
  return { ...state, tl: state.tl.sub(miktar).max(0) };
}

export function tlVar(state: GameState, miktar: number): boolean {
  return state.tl.gte(new Decimal(miktar));
}

export function isletmeGuncelle(state: GameState, fn: (i: IsletmeState) => IsletmeState): GameState {
  return { ...state, isletme: fn(state.isletme) };
}

/* ---------------------------------------------------------------- Ar-Ge */

/** Bütün Ar-Ge kalemleri: sistemler ve kantin tarifleri. */
export function tumArge(): ArgeDef[] {
  const tarifler: ArgeDef[] = TARIFLER.filter((t) => t.arge > 0).map((t) => ({
    id: `tarif-${t.id}`,
    isletme: 'kantin',
    ad: `Tarif: ${t.ad}`,
    aciklama: `${t.fiyat} TL, popülerlik ×${t.populerlik}.`,
    bedel: t.arge,
  }));
  return [...tarifler, ...ARGE, ...ARGE2];
}

export function argeVar(state: GameState, id: string): boolean {
  return !!state.isletme.arge[id];
}

/** Ar-Ge bedeli (Araştırma bütçesi indirir). */
export function argeBedeli(state: GameState, bedel: number): number {
  return Math.floor(bedel * argeCarpani(state));
}

export function argeAlinabilir(state: GameState, d: ArgeDef): boolean {
  return acikMi(state, d.isletme) && !argeVar(state, d.id) && (!d.once || argeVar(state, d.once)) && state.bilgi.gte(argeBedeli(state, d.bedel));
}

export function argeAl(state: GameState, id: string): GameState {
  const d = tumArge().find((a) => a.id === id);
  if (!d || !argeAlinabilir(state, d)) return state;
  return {
    ...state,
    bilgi: state.bilgi.sub(argeBedeli(state, d.bedel)),
    isletme: { ...state.isletme, arge: { ...state.isletme.arge, [id]: true } },
  };
}
