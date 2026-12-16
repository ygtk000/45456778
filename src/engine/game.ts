import Decimal from 'break_infinity.js';
import { CHAPTERS, ChapterDef, UpgradeDef } from '../data/prolog';
import { RECTOR_CHAPTER } from '../data/rektor';
import { bilgiCarpani, sayginlikAgirligi, tikCarpani } from './bonus';
import { prologBitir } from './hikaye';
import { GameState } from './state';

/** Prolog bitti mi? (Bütün bölümler tamamlandıysa rektörlükteyiz.) */
export function isRector(state: GameState): boolean {
  return state.chapter >= CHAPTERS.length;
}

export function currentChapter(state: GameState): ChapterDef {
  return isRector(state) ? RECTOR_CHAPTER : CHAPTERS[state.chapter];
}

/** Tüm yükseltmeler bir arada; alınanlar bölüm değişince de geçerli kalır. */
function allUpgrades(): UpgradeDef[] {
  return [...CHAPTERS.flatMap((c) => c.upgrades), ...RECTOR_CHAPTER.upgrades];
}

/** Rektörlükte saygınlık Bilgi üretimini çarpar (saygınlık 100 → x2; Kampüs fenomeni artırır). */
export function statMultiplier(state: GameState): number {
  return isRector(state) ? 1 + (state.stats.sayginlik / 100) * sayginlikAgirligi(state) : 1;
}

/** Tıklama başına Bilgi ve saniyelik Bilgi, alınan yükseltmelerden türetilir. */
export function rates(state: GameState): { perClick: Decimal; perSecond: Decimal } {
  let perClick = 1;
  let perSecond = 0;
  for (const u of allUpgrades()) {
    const n = state.owned[u.id] ?? 0;
    if (u.kind === 'click') perClick += u.amount * n;
    else perSecond += u.amount * n;
  }
  // Kariyer birikimi (hikâyeli prolog): tık tabanı rates()'in taban 1'ini içerir, iki kez sayılmaz.
  const b = state.hikaye.birikim;
  perSecond += b.bilgiSn;
  perClick += Math.max(0, b.tik - 1);
  const m = statMultiplier(state) * bilgiCarpani(state);
  return { perClick: new Decimal(perClick).mul(m * tikCarpani(state)), perSecond: new Decimal(perSecond).mul(m) };
}

export function earn(state: GameState, amount: Decimal): GameState {
  return {
    ...state,
    bilgi: state.bilgi.add(amount),
    chapterEarned: state.chapterEarned.add(amount),
    hayat: { ...state.hayat, bilgi: state.hayat.bilgi.add(amount) },
  };
}

/** Oyunu dt saniye ilerletir. Saf fonksiyon: yeni durum döndürür. */
export function tick(state: GameState, dtSeconds: number): GameState {
  if (dtSeconds <= 0) return state;
  return earn(state, rates(state).perSecond.mul(dtSeconds));
}

/** Bir tıklamanın kazancını ekler. */
export function click(state: GameState): GameState {
  return earn(state, rates(state).perClick);
}

export function upgradeCost(def: UpgradeDef, owned: number): Decimal {
  return new Decimal(def.baseCost).mul(new Decimal(def.growth).pow(owned)).floor();
}

/** Stat eşiği karşılanıyor mu? (Eşiği olmayan yükseltme her zaman açık.) */
export function isUnlocked(state: GameState, def: UpgradeDef): boolean {
  return !def.requires || state.stats[def.requires.stat] >= def.requires.min;
}

export function canBuy(state: GameState, def: UpgradeDef): boolean {
  return isUnlocked(state, def) && state.bilgi.gte(upgradeCost(def, state.owned[def.id] ?? 0));
}

/** Yükseltme alır. Alınamıyorsa durumu aynen döndürür. */
export function buy(state: GameState, def: UpgradeDef): GameState {
  if (!canBuy(state, def)) return state;
  const owned = state.owned[def.id] ?? 0;
  const cost = upgradeCost(def, owned);
  return { ...state, bilgi: state.bilgi.sub(cost), owned: { ...state.owned, [def.id]: owned + 1 } };
}

/** Eski tıklamalı prologun bölüm hedefi. Hikâyeli prolog bunu kullanmaz; yalnızca `isChapterComplete` (rektörlükte sonsuz bölüm) ve testler için kalır. */
export function bolumHedefi(state: GameState): Decimal {
  return new Decimal(currentChapter(state).goal);
}

export function isChapterComplete(state: GameState): boolean {
  const c = currentChapter(state);
  return c.ready && !c.endless && state.chapterEarned.gte(bolumHedefi(state));
}

/** Bölümü bitirir; sonraki bölüme geçer. Son bölümden sonra prolog biter (kariyer birikimiyle rektörlük). */
export function advanceChapter(state: GameState): GameState {
  if (!isChapterComplete(state)) return state;
  if (state.chapter >= CHAPTERS.length - 1) return prologBitir(state);
  return { ...state, chapter: state.chapter + 1, chapterEarned: new Decimal(0) };
}

export function markSeen(state: GameState, key: string): GameState {
  if (state.seenScenes[key]) return state;
  return { ...state, seenScenes: { ...state.seenScenes, [key]: true } };
}

/**
 * Oyuncu uygulamadan ayrıldığı sürede kaç saniyelik ilerleme alacağını döndürür.
 * Limit aşılırsa limite kısalır. Saat geriye alınırsa 0 döner.
 */
export function offlineSeconds(state: GameState, now: number): number {
  const elapsed = Math.max(0, (now - state.lastSeen) / 1000);
  return Math.min(elapsed, state.offlineCapSeconds);
}
