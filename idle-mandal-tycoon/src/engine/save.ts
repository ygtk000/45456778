import Decimal from 'break_infinity.js';
import { GameState, GolgeState, HayatState, IsletmeState, MirasState, SAVE_VERSION, newGame, yeniGolge, yeniHayatSayaci, yeniIsletme, yeniMiras } from './state';

const KEY = 'idle-mandal-tycoon/save';

/** Kayıtta Decimal alanlar metin olarak tutulur; geri kalanı olduğu gibi. */
type RawHayat = Omit<HayatState, 'bilgi' | 'tl'> & { bilgi: string; tl: string };
type RawSave = Omit<GameState, 'bilgi' | 'chapterEarned' | 'tl' | 'hayat'> & {
  bilgi: string;
  chapterEarned: string;
  tl: string;
  hayat: RawHayat;
};

/** Miras (sürüm 5 öncesinde yoktur: birinci hayat). */
function mirasBirlestir(raw: Partial<MirasState> | undefined): MirasState {
  const v = yeniMiras();
  if (!raw || typeof raw !== 'object') return v;
  return {
    puan: typeof raw.puan === 'number' ? raw.puan : v.puan,
    toplam: typeof raw.toplam === 'number' ? raw.toplam : v.toplam,
    hayat: typeof raw.hayat === 'number' ? raw.hayat : v.hayat,
    agac: raw.agac ?? v.agac,
    hayaletler: Array.isArray(raw.hayaletler) ? raw.hayaletler : v.hayaletler,
    gorev: raw.gorev ?? v.gorev,
    golgeAcik: raw.golgeAcik ?? v.golgeAcik,
    karaToplam: typeof raw.karaToplam === 'number' ? raw.karaToplam : v.karaToplam,
  };
}

/** Gölge hat (sürüm 6 öncesinde yoktur). */
function golgeBirlestir(raw: Partial<GolgeState> | undefined): GolgeState {
  const v = yeniGolge();
  if (!raw || typeof raw !== 'object') return v;
  return { ...v, ...raw, riskli: raw.riskli ?? v.riskli, hayaletKilit: raw.hayaletKilit ?? v.hayaletKilit };
}

/** Bu hayatın sayaçları. Eski kayıtta yoksa mevcut Bilgi ve TL'den başlar (hiçbir şey kaybolmaz). */
function hayatBirlestir(raw: Partial<RawHayat> | undefined, bilgi: Decimal, tl: Decimal): HayatState {
  const v = yeniHayatSayaci();
  if (!raw || typeof raw !== 'object') return { ...v, bilgi, tl };
  return {
    bilgi: new Decimal(raw.bilgi ?? 0),
    tl: new Decimal(raw.tl ?? 0),
    kartlar: raw.kartlar ?? v.kartlar,
    vicdan: typeof raw.vicdan === 'number' ? raw.vicdan : v.vicdan,
    birikim: raw.birikim ?? v.birikim,
  };
}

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
  const raw: RawSave = {
    ...state,
    bilgi: state.bilgi.toString(),
    chapterEarned: state.chapterEarned.toString(),
    tl: state.tl.toString(),
    hayat: { ...state.hayat, bilgi: state.hayat.bilgi.toString(), tl: state.hayat.tl.toString() },
  };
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
    const bilgi = new Decimal(raw.bilgi ?? 0);
    const tl = new Decimal(raw.tl ?? 0);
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
      bilgi,
      chapterEarned: new Decimal(raw.chapterEarned ?? 0),
      tl,
      isletme: isletmeBirlestir(raw.isletme),
      minigame: raw.minigame ?? base.minigame,
      mekan: raw.mekan ?? base.mekan,
      miras: mirasBirlestir(raw.miras),
      hayat: hayatBirlestir(raw.hayat, bilgi, tl),
      golge: golgeBirlestir(raw.golge),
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
