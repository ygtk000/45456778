import Decimal from 'break_infinity.js';
import { GameState, SAVE_VERSION, newGame } from './state';

const KEY = 'idle-mandal-tycoon/save';

interface RawSave {
  version: number;
  lastSeen: number;
  bilgi: string;
  bilgiPerSecond: string;
  bilgiPerClick: string;
  offlineCapSeconds: number;
}

export function serialize(state: GameState): string {
  const raw: RawSave = {
    version: state.version,
    lastSeen: state.lastSeen,
    bilgi: state.bilgi.toString(),
    bilgiPerSecond: state.bilgiPerSecond.toString(),
    bilgiPerClick: state.bilgiPerClick.toString(),
    offlineCapSeconds: state.offlineCapSeconds,
  };
  return JSON.stringify(raw);
}

/** Geçersiz ya da bozuk veri için null döner; çağıran yeni oyun başlatır. */
export function deserialize(text: string): GameState | null {
  try {
    const raw = JSON.parse(text) as Partial<RawSave>;
    if (typeof raw.version !== 'number' || raw.version > SAVE_VERSION) return null;
    // Eski sürümler için geçişler buraya eklenecek (raw.version < SAVE_VERSION).
    const base = newGame(raw.lastSeen ?? Date.now());
    return {
      version: SAVE_VERSION,
      lastSeen: typeof raw.lastSeen === 'number' ? raw.lastSeen : base.lastSeen,
      bilgi: new Decimal(raw.bilgi ?? 0),
      bilgiPerSecond: new Decimal(raw.bilgiPerSecond ?? 0),
      bilgiPerClick: new Decimal(raw.bilgiPerClick ?? 1),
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
