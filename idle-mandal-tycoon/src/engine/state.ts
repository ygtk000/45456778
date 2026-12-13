import Decimal from 'break_infinity.js';
import type { StatKey } from '../data/prolog';
import type { Channel, PostCategory } from '../data/rektor';
import {
  AgilId, BinaId, IsletmeId, IstasyonId, MahalleId, Mekan, TARLA_BASLANGIC, UrunId,
} from '../data/isletme';
import type { DugumId, HayaletTip, KartTur } from '../data/miras';

/** Kayıt formatı sürümü. Alanlar değişirse artırılır ve save.ts'e geçiş yazılır. */
export const SAVE_VERSION = 6;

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

export interface KantinState {
  /** İstasyon seviyeleri (1'den başlar). */
  istasyon: Record<IstasyonId, number>;
  /** Menüdeki tariflerin id'leri. */
  menu: string[];
  sube: number;
  /** Bekleyen müşteri (kesirli). */
  kuyruk: number;
  /** Çiftlikten tedarik açık mı. */
  tedarik: boolean;
  /** Tarif başına son tedarik oranı (0–1). */
  tedarikOrani: Record<string, number>;
  /** Toplam servis edilen porsiyon ve kaçan müşteri (istatistik). */
  servis: number;
  kayip: number;
}

export interface Parsel {
  mahalle: MahalleId;
  slot: number;
  bina?: BinaId;
  /** İnşaat sürüyorsa bitiş zamanı (ms). */
  insaatBitis?: number;
}

export interface ArsaState {
  parseller: Parsel[];
  gelisim: Partial<Record<MahalleId, number>>;
  /** Toplanmayı bekleyen kira (TL). */
  kasa: number;
}

export interface Tarla {
  seviye: number;
  ekin?: UrunId;
  /** Ekin ekiliyse olgunlaşma zamanı (ms). */
  hazir?: number;
  /** Hasattan sonra aynı ekini yeniden ek. */
  tekrar: boolean;
}

export interface Agil {
  seviye: number;
  hayvan: number;
  /** Henüz siloya girmemiş kesirli ürün. */
  birikim: number;
}

export interface CiftlikState {
  tarlalar: Tarla[];
  silo: Partial<Record<UrunId, number>>;
  agil: Record<AgilId, Agil>;
  /** Son adımda hayvanlar aç kaldı mı (yem de para da yoktu). */
  ac: boolean;
}

export interface IsletmeState {
  acik: Partial<Record<IsletmeId, boolean>>;
  kantin: KantinState;
  arsa: ArsaState;
  ciftlik: CiftlikState;
  /** Alınmış Ar-Ge'ler (tarifler 'tarif-<id>'). */
  arge: Record<string, boolean>;
}

export function yeniIsletme(): IsletmeState {
  return {
    acik: {},
    kantin: {
      istasyon: { malzeme: 1, hazirlik: 1, pisirme: 1, servis: 1 },
      menu: ['cay', 'simit'],
      sube: 0,
      kuyruk: 0,
      tedarik: true,
      tedarikOrani: {},
      servis: 0,
      kayip: 0,
    },
    arsa: { parseller: [], gelisim: {}, kasa: 0 },
    ciftlik: {
      tarlalar: Array.from({ length: TARLA_BASLANGIC }, () => ({ seviye: 1, tekrar: true })),
      silo: {},
      agil: { kumes: { seviye: 1, hayvan: 0, birikim: 0 }, ahir: { seviye: 1, hayvan: 0, birikim: 0 } },
      ac: false,
    },
    arge: {},
  };
}

export interface Hayalet {
  id: number;
  /** Kaçıncı hayattan kaldığı. */
  hayat: number;
  tip: HayaletTip;
  seviye: number;
  /** O hayatın Bilgi ve TL toplamlarının log10'u (gösterim için). */
  bilgiLog: number;
  tlLog: number;
}

/** Hayatlar arasında kalan her şey. */
export interface MirasState {
  /** Harcanabilir Miras Puanı. */
  puan: number;
  /** Bugüne kadar kazanılan toplam MP (leaderboard ölçütü). */
  toplam: number;
  /** Şu anki hayatın sırası (1'den başlar). */
  hayat: number;
  agac: Partial<Record<DugumId, number>>;
  hayaletler: Hayalet[];
  /** Görev yeri -> hayalet id. */
  gorev: Partial<Record<Mekan, number>>;
  /** Tüccar'la ilk iş yapıldı mı (Gölge dalı açılır; hayatlar arasında kalır). */
  golgeAcik: boolean;
  /** Bütün hayatlarda aklanan toplam kara para (leaderboard: kara para ilişkisi). */
  karaToplam: number;
}

export interface Teklif {
  uid: number;
  id: string;
  /** Teklif geldiği anda sabitlenen yatırım (TL). */
  yatirim: number;
  gelis: number;
}

export interface SuregenIs {
  uid: number;
  id: string;
  yatirim: number;
  /** Başarılı olursa gelecek kara para. */
  getiri: number;
  bitis: number;
  /** Kabul anında belirlenir; oyuncu görmez. */
  batar: boolean;
}

export interface Baskin {
  at: number;
  elKonan: number;
  /** Kilitlenen hayaletin id'si (varsa). */
  hayalet?: number;
}

/** Gölge hat (bu hayat; yeni hayatta sıfırlanır). */
export interface GolgeState {
  /** Kara kasa (kayıt dışı TL). */
  kara: number;
  /** Denetim ölçeği 0–100; 100'de baskın. */
  denetim: number;
  riskli: Partial<Record<IsletmeId, boolean>>;
  teklifler: Teklif[];
  isler: SuregenIs[];
  /** Bir sonraki Tüccar teklifinin zamanı (ms). 0: Tüccar'la henüz tanışılmadı. */
  sonrakiTeklif: number;
  /** Aklama penceresinin başlangıcı ve o pencerede aklanan miktar. */
  aklamaPencere: number;
  aklanan: number;
  /** İtibar cezasının bitişi (ms); 0: ceza yok. */
  itibarBitis: number;
  /** Hayalet id -> çalışamayacağı sürenin bitişi (ms). */
  hayaletKilit: Record<number, number>;
  baskinSayisi: number;
  /** Henüz gösterilmemiş son baskın. */
  sonBaskin: Baskin | null;
  /** Özel kalemin uyardığı en yüksek denetim eşiği. */
  uyari: number;
  /** Yapılan burs bağışı sayısı (bedel katlanır). */
  bagis: number;
}

export function yeniGolge(): GolgeState {
  return {
    kara: 0, denetim: 0, riskli: {}, teklifler: [], isler: [], sonrakiTeklif: 0, aklamaPencere: 0, aklanan: 0,
    itibarBitis: 0, hayaletKilit: {}, baskinSayisi: 0, sonBaskin: null, uyari: 0, bagis: 0,
  };
}

/** Bu hayatın sayaçları ve kararları (yeni hayatta sıfırlanır). */
export interface HayatState {
  /** Bu hayatta kazanılan toplam Bilgi ve TL. */
  bilgi: Decimal;
  tl: Decimal;
  /** Bölüm id -> seçilen hayat kararı. */
  kartlar: Record<string, KartTur>;
  /** Karanlık yolun izi (Aşama 5'te gölge hatta etkisi olacak). */
  vicdan: number;
  /** Hayalet otomasyonunun kesirli birikimi (yer -> dokunuş). */
  birikim: Partial<Record<Mekan, number>>;
}

export function yeniMiras(): MirasState {
  return { puan: 0, toplam: 0, hayat: 1, agac: {}, hayaletler: [], gorev: {}, golgeAcik: false, karaToplam: 0 };
}

export function yeniHayatSayaci(): HayatState {
  return { bilgi: new Decimal(0), tl: new Decimal(0), kartlar: {}, vicdan: 0, birikim: {} };
}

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
  /** İşletmelerin parası. */
  tl: Decimal;
  isletme: IsletmeState;
  /** Minigame id -> son oynanma zamanı (ms). */
  minigame: Record<string, number>;
  /** Ekranda açık mekân. */
  mekan: Mekan;
  miras: MirasState;
  hayat: HayatState;
  golge: GolgeState;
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
    tl: new Decimal(0),
    isletme: yeniIsletme(),
    minigame: {},
    mekan: 'rektorluk',
    miras: yeniMiras(),
    hayat: yeniHayatSayaci(),
    golge: yeniGolge(),
  };
}
