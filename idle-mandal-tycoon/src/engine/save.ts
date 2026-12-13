import Decimal from 'break_infinity.js';
import { GameState, IsletmeState, SAVE_VERSION, newGame, yeniIsletme } from './state';

const KEY = 'idle-mandal-tycoon/save';

/** Kayıtta Decimal alanlar metin olarak tutulur; geri kalanı olduğu gibi. */
type RawSave = Omit<GameState, 'bilgi' | 'chapterEarned' | 'tl'> & { bilgi: string; chapterEarned: string; tl: string };

/** Eski ya da eksik işletme verisini varsayılanla birleştirir (sürüm 4 öncesinde hiç yoktur). */
function isletmeBirlestir(raw: Partial<IsletmeState> | undefined): IsletmeState {
  const v = yeniIsletme();
  if (!raw || typeof raw !== 'object') return v;
  return {
    acik: { ...v.acik, ...(raw.acik ?? {}) },
    kantin: { ...v.kantin, ...(raw.kantin ?? {}), istasyon: { ...v.kantin.istasyon, ...(raw.kantin?.istasyon ?? {}) } },
    arsa: { ...v.arsa, ...(raw.arsa ?? {}) },
    ciftlik: { ...v.ciftlik, ...(raw.ciftlik ?? {}) },
    arge: raw.arge ?? v.arge,
  };
}

export function serialize(state: GameState): string {
  const raw: RawSave = { ...state, bilgi: state.bilgi.toString(), chapterEarned: state.chapterEarned.toString(), tl: state.tl.toString() };
  return JSON.stringify(raw);
}

/**
 * Geçersiz ya da bozuk veri için null döner; çağıran yeni oyun başlatır.
 * Eski sürümler (1: yalnızca Bilgi, 2: prolog) eksik alanları varsayılandan alır.
 */
export function deserialize(text: string): GameState | null {
  try {
    const raw = JSON.parse(text) as Partial<RawSave>;
    if (typeof raw.version !== 'number' || raw.version > SAVE_VERSION) return null;
    const base = newGame(typeof raw.lastSeen === 'number' ? raw.lastSeen : Date.now());
    return {
      ...base,
      chapter: typeof raw.chapter === 'number' ? raw.chapter : base.chapter,
      owned: raw.owned ?? base.owned,
      seenScenes: raw.seenScenes ?? base.seenScenes,
      offlineCapSeconds: raw.offlineCapSeconds ?? base.offlineCapSeconds,
      stats: raw.stats ?? base.stats,
      events: raw.events ?? base.events,
      nextAt: raw.nextAt ?? base.nextAt,
      feed: raw.feed ?? base.feed,
      notices: raw.notices ?? base.notices,
      noticesRead: raw.noticesRead ?? base.noticesRead,
      seed: raw.seed ?? base.seed,
      nextUid: raw.nextUid ?? base.nextUid,
      version: SAVE_VERSION,
      bilgi: new Decimal(raw.bilgi ?? 0),
      chapterEarned: new Decimal(raw.chapterEarned ?? 0),
      tl: new Decimal(raw.tl ?? 0),
      isletme: isletmeBirlestir(raw.isletme),
      minigame: raw.minigame ?? base.minigame,
      mekan: raw.mekan ?? base.mekan,
    };
  } catch {
    return null;
  }
}

export function saveToStorage(state: GameState): void {
  localStorage.setItem(KEY, serialize(state));
}

export function loadFromStorage(): GameState | null {
  const text = localStorage.getItem(KEY);
  return text ? deserialize(text) : null;
}

/** Yedek dosyası olarak indirmek için metin. */
export function exportSave(state: GameState): string {
  return serialize(state);
}

/** Yedek dosyasından içe aktarma; geçersizse null. */
export function importSave(text: string): GameState | null {
  return deserialize(text);
}
