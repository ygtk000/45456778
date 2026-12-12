import Decimal from 'break_infinity.js';
import { CHAPTERS, ChapterDef, UpgradeDef } from '../data/prolog';
import { GameState } from './state';

export function currentChapter(state: GameState): ChapterDef {
  return CHAPTERS[Math.min(state.chapter, CHAPTERS.length - 1)];
}

/** Tüm bölümlerin yükseltmeleri bir arada; alınanlar bölüm değişince de geçerli kalır. */
function allUpgrades(): UpgradeDef[] {
  return CHAPTERS.flatMap((c) => c.upgrades);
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
  return { perClick: new Decimal(perClick), perSecond: new Decimal(perSecond) };
}

function earn(state: GameState, amount: Decimal): GameState {
  return { ...state, bilgi: state.bilgi.add(amount), chapterEarned: state.chapterEarned.add(amount) };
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

export function canBuy(state: GameState, def: UpgradeDef): boolean {
  return state.bilgi.gte(upgradeCost(def, state.owned[def.id] ?? 0));
}

/** Yükseltme alır. Parası yetmezse durumu aynen döndürür. */
export function buy(state: GameState, def: UpgradeDef): GameState {
  const owned = state.owned[def.id] ?? 0;
  const cost = upgradeCost(def, owned);
  if (state.bilgi.lt(cost)) return state;
  return { ...state, bilgi: state.bilgi.sub(cost), owned: { ...state.owned, [def.id]: owned + 1 } };
}

export function isChapterComplete(state: GameState): boolean {
  const c = currentChapter(state);
  return c.ready && state.chapterEarned.gte(c.goal);
}

/** Bölümü bitirir; sonraki bölüme geçer. Bölüm bitmediyse ya da son hazır bölümse değişmez. */
export function advanceChapter(state: GameState): GameState {
  if (!isChapterComplete(state)) return state;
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

export function applyOffline(state: GameState, now: number): { state: GameState; seconds: number } {
  const seconds = offlineSeconds(state, now);
  return { state: { ...tick(state, seconds), lastSeen: now }, seconds };
}
