import Decimal from 'break_infinity.js';
import type { StatKey } from '../data/prolog';
import type { Channel, PostCategory } from '../data/rektor';

/** Kayıt formatı sürümü. Alanlar değişirse artırılır ve save.ts'e geçiş yazılır. */
export const SAVE_VERSION = 3;

/** Çevrimdışı ilerleme için başlangıç limiti (saniye): 2 saat. Ağaçla uzayacak. */
export const BASE_OFFLINE_CAP_SECONDS = 2 * 60 * 60;

/** Statların başlangıç değeri (0–100 arası). */
export const START_STAT = 50;

export interface EventInstance {
  uid: number;
  defId: string;
  channel: Channel;
  createdAt: number;
  /** Takvim gibi süreli olaylarda son geçerlilik zamanı (ms). */
  expiresAt?: number;
}

export interface Post {
  uid: number;
  at: number;
  name: string;
  handle: string;
  text: string;
  category: PostCategory;
  likes: number;
}

export interface Notice {
  uid: number;
  at: number;
  text: string;
}

export type Schedule = Record<Channel | 'post', number>;

export interface GameState {
  version: number;
  /** Son kayıt zamanı (ms, Date.now()). Çevrimdışı süre buradan hesaplanır. */
  lastSeen: number;
  /** Prolog ve rektörlük kaynağı: harcanabilir Bilgi. */
  bilgi: Decimal;
  /** Aktif prolog bölümünün sırası (0 tabanlı). Bölüm sayısına eşitse rektörlük. */
  chapter: number;
  /** Aktif bölümde kazanılan toplam Bilgi (bölüm hedefi buna bakar). */
  chapterEarned: Decimal;
  /** Yükseltme id'si -> kaç tane alındı. */
  owned: Record<string, number>;
  /** Görülmüş hikâye sahneleri ("bölümId:intro" gibi). */
  seenScenes: Record<string, boolean>;
  /** Çevrimdışı limit (saniye). */
  offlineCapSeconds: number;
  /** Sevilirlik ve saygınlık (0–100). */
  stats: Record<StatKey, number>;
  /** Bekleyen rektörlük olayları (gelen kutusu, DM, takvim). */
  events: EventInstance[];
  /** Her kanalın bir sonraki olay zamanı (ms). 0: henüz başlamadı. */
  nextAt: Schedule;
  /** Sosyal medya akışı, en yeni başta. */
  feed: Post[];
  /** Özel kalem müdürünün bildirimleri, en yeni başta. */
  notices: Notice[];
  /** Okunmuş en büyük bildirim uid'i. */
  noticesRead: number;
  /** Rastgele sayı tohumu. */
  seed: number;
  /** Bir sonraki benzersiz kimlik. */
  nextUid: number;
}

export function newGame(now: number, seed = (now ^ 0x5eed) >>> 0): GameState {
  return {
    version: SAVE_VERSION,
    lastSeen: now,
    bilgi: new Decimal(0),
    chapter: 0,
    chapterEarned: new Decimal(0),
    owned: {},
    seenScenes: {},
    offlineCapSeconds: BASE_OFFLINE_CAP_SECONDS,
    stats: { sevilirlik: START_STAT, sayginlik: START_STAT },
    events: [],
    nextAt: { inbox: 0, dm: 0, takvim: 0, post: 0 },
    feed: [],
    notices: [],
    noticesRead: 0,
    seed,
    nextUid: 1,
  };
}
