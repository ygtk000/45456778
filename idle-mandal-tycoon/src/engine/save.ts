import Decimal from 'break_infinity.js';
import { GameState, SAVE_VERSION, newGame } from './state';

const KEY = 'idle-mandal-tycoon/save';

interface RawSave {
  version: number;
  lastSeen: number;
  bilgi: string;
  chapter: number;
  chapterEarned: string;
  owned: Record<string, number>;
  seenScenes: Record<string, boolean>;
  offlineCapSeconds: number;
}

export function serialize(state: GameState): string {
  const raw: RawSave = {
    version: state.version,
    lastSeen: state.lastSeen,
    bilgi: state.bilgi.toString(),
    chapter: state.chapter,
    chapterEarned: state.chapterEarned.toString(),
    owned: state.owned,
    seenScenes: state.seenScenes,
    offlineCapSeconds: state.offlineCapSeconds,
  };
  return JSON.stringify(raw);
}

/**
 * Geçersiz ya da bozuk veri için null döner; çağıran yeni oyun başlatır.
 * Sürüm 1 kayıtları (Aşama 0) yalnızca Bilgi taşır; geri kalan alanlar varsayılan alınır.
 */
export function deserialize(text: string): GameState | null {
  try {
    const raw = JSON.parse(text) as Partial<RawSave>;
    if (typeof raw.version !== 'number' || raw.version > SAVE_VERSION) return null;
    const base = newGame(typeof raw.lastSeen === 'number' ? raw.lastSeen : Date.now());
    return {
      version: SAVE_VERSION,
      lastSeen: base.lastSeen,
      bilgi: new Decimal(raw.bilgi ?? 0),
      chapter: typeof raw.chapter === 'number' ? raw.chapter : base.chapter,
      chapterEarned: new Decimal(raw.chapterEarned ?? 0),
      owned: raw.owned ?? base.owned,
      seenScenes: raw.seenScenes ?? base.seenScenes,
      offlineCapSeconds: raw.offlineCapSeconds ?? base.offlineCapSeconds,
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
