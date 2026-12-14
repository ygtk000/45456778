import type { EtkinlikHedefId, EtkinlikId } from '../data/kampus';
import Decimal from 'break_infinity.js';
import type { StatKey } from '../data/prolog';
import type { Channel, PostCategory } from '../data/rektor';
import {
  AgilId, BinaId, IsletmeId, IstasyonId, MahalleId, Mekan, TARLA_BASLANGIC, UrunId,
} from '../data/isletme';
import type { DugumId, HayaletTip, KartTur } from '../data/miras';
import { HatId, HizmetId, SektorId, SeramikUrunId, YURT_ADIL_FIYAT, YURT_BASLANGIC_KAT } from '../data/isletme2';
import type { AlanId, MutevelliId } from '../data/vakif';
import type { KurulKartId, YonetimId } from '../data/holding';
import type { YolDugumId, YolId } from '../data/yol';
import type { MeydanId, RozetId, SonId } from '../data/koleksiyon';
import type { HikayeKalici, HikayeState, YolKaydi } from '../data/hikaye/tipler';

/** Kayıt formatı sürümü. Alanlar değişirse artırılır ve save.ts'e geçiş yazılır. */
export const SAVE_VERSION = 10;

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
  /** Bu parsele ödenen toplam (parsel + bina, TL). Eski kayıtlarda yoktur. */
  alis?: number;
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

export interface YurtState {
  /** Blok başına kat sayısı. */
  bloklar: number[];
  /** Aylık oda ücreti (TL). */
  fiyat: number;
  hizmet: Partial<Record<HizmetId, boolean>>;
  /** 0–100. */
  memnuniyet: number;
  /** Son şikâyet ya da övgü gönderisinin zamanı (ms). */
  sonGonderi: number;
}

export interface Siparis {
  uid: number;
  musteri: string;
  urun: SeramikUrunId;
  adet: number;
  /** En düşük kalite (0–1). */
  kalite: number;
  /** Piyasa fiyatının katı. */
  carpan: number;
  /** Teklifin geliş zamanı; kabulde son teslim zamanı. */
  gelis: number;
  bitis: number;
  /** Teslim edilen adet. */
  teslim: number;
  /** Süre (saat). */
  saat: number;
}

export interface SeramikState {
  firin: number;
  seviye: number;
  /** Fırın sıcaklığı (°C). */
  sicaklik: number;
  urun: SeramikUrunId;
  /** Isı kalkanı karosu stoğu (uzay şirketi kullanır). */
  kalkan: number;
  teklifler: Siparis[];
  aktif: Siparis[];
  sonrakiSiparis: number;
  /** İstatistik: toplam üretim. */
  uretilen: number;
  /** Fırın nöbeti etkisi: bitiş zamanı ve bantta kalma oranı (0–1). */
  nobet?: { bitis: number; oran: number };
}

export interface Girisim {
  uid: number;
  sektor: SektorId;
  ad: string;
  /** 0: Tohum, 1: Seri A, 2: Seri B. */
  asama: number;
  /** Bugüne kadar yatırılan toplam TL. */
  yatirim: number;
  /** Aşamanın bitişi (ms) ve süresi (ms). 0: sıradaki aşamanın yatırımı bekleniyor. */
  bitis: number;
  sure: number;
  muhendis: number;
}

export interface Patent {
  sektor: SektorId;
  ad: string;
  /** Saniyelik telif (TL). */
  telif: number;
}

export interface TeknokentState {
  girisimler: Girisim[];
  /** İşe alınmış toplam mühendis. */
  muhendis: number;
  patentler: Patent[];
  cikis: number;
  batan: number;
  /** Son olaylar (ekranda kısa bir günlük). */
  gunluk: { at: number; text: string; iyi: boolean }[];
}

export interface UzayState {
  hat: Record<HatId, number>;
  /** Depodaki parça (kesirli üretim dahil). */
  parca: Record<HatId, number>;
  /** Yörüngedeki uyduların bitiş zamanları (ms). */
  uydular: number[];
  firlatma: number;
  basarisiz: number;
  /** Son fırlatmanın sonucu (ekranda gösterilir). */
  son: { at: number; basari: boolean; uydu: number } | null;
}

export interface IsletmeState {
  acik: Partial<Record<IsletmeId, boolean>>;
  kantin: KantinState;
  arsa: ArsaState;
  ciftlik: CiftlikState;
  yurt: YurtState;
  seramik: SeramikState;
  teknokent: TeknokentState;
  uzay: UzayState;
  /** Alınmış Ar-Ge'ler (tarifler 'tarif-<id>'). */
  arge: Record<string, boolean>;
  /** Bu hayatta yapılmış birleşmeler. */
  birlesme: Record<string, boolean>;
}

export function yeniYurt(): YurtState {
  return { bloklar: [YURT_BASLANGIC_KAT], fiyat: YURT_ADIL_FIYAT, hizmet: {}, memnuniyet: 60, sonGonderi: 0 };
}

export function yeniSeramik(): SeramikState {
  return { firin: 1, seviye: 1, sicaklik: 1000, urun: 'cini', kalkan: 0, teklifler: [], aktif: [], sonrakiSiparis: 0, uretilen: 0 };
}

export function yeniTeknokent(): TeknokentState {
  return { girisimler: [], muhendis: 0, patentler: [], cikis: 0, batan: 0, gunluk: [] };
}

export function yeniUzay(): UzayState {
  return {
    hat: { govde: 1, motor: 1, aviyonik: 1, uydu: 1 },
    parca: { govde: 0, motor: 0, aviyonik: 0, uydu: 0 },
    uydular: [],
    firlatma: 0,
    basarisiz: 0,
    son: null,
  };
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
    yurt: yeniYurt(),
    seramik: yeniSeramik(),
    teknokent: yeniTeknokent(),
    uzay: yeniUzay(),
    arge: {},
    birlesme: {},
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
  /** O hayatın prologda izlediği yol (sürüm 10 öncesindeki hayaletlerde yoktur). */
  yol?: YolKaydi;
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
  /** Son vakıftan beri kazanılan MP (vakıf şartı ve VP buna bakar). */
  donem: number;
}

export interface Bursiyer {
  uid: number;
  ad: string;
  memleket: string;
  alan: AlanId;
  /** Okunan süre (saniye). */
  okunan: number;
}

/** Vakıf katmanı (holding kurulunca sıfırlanır; emekli gücü kalır). */
export interface VakifState {
  /** Kaç kez vakıf kuruldu (bu holding döneminde). */
  sayi: number;
  /** Harcanabilir Vakıf Puanı. */
  puan: number;
  /** Bugüne kadar kazanılan toplam VP (leaderboard; hiç sıfırlanmaz). */
  toplam: number;
  /** Son holdingden beri kazanılan VP. */
  donem: number;
  agac: Partial<Record<MutevelliId, number>>;
  /** Emekli hayaletlerin toplam seviyesi (holdingde de kalır). */
  emekli: number;
  fon: number;
  bursiyerler: Bursiyer[];
  mezun: Partial<Record<AlanId, number>>;
  kampanya: { id: string; bitis: number; fon: number } | null;
  /** Bu hayatta yapılan bağış sayısı (bedel katlanır). */
  bagis: number;
  /** Fon tükendi uyarısı verildi mi. */
  fonUyari: boolean;
}

export function yeniVakif(): VakifState {
  return {
    sayi: 0, puan: 0, toplam: 0, donem: 0, agac: {}, emekli: 0, fon: 0, bursiyerler: [], mezun: {}, kampanya: null, bagis: 0,
    fonUyari: false,
  };
}

/** Holding katmanı (hiç sıfırlanmaz). */
export interface HoldingState {
  sayi: number;
  /** Harcanabilir Hisse ve toplam (leaderboard). */
  hisse: number;
  toplam: number;
  agac: Partial<Record<YonetimId, number>>;
  /** Bir sonraki kurul toplantısı (ms); 0: henüz holding yok. */
  sonrakiKurul: number;
  /** Seçilmeyi bekleyen kartlar (boşsa toplantı yok). */
  kartlar: KurulKartId[];
  /** Süren kart etkileri. */
  etkiler: { id: KurulKartId; bitis: number }[];
  /** Son yoldan beri kazanılan Hisse (yol şartı ve Nişan buna bakar). */
  donem: number;
}

export function yeniHolding(): HoldingState {
  return { sayi: 0, hisse: 0, toplam: 0, agac: {}, sonrakiKurul: 0, kartlar: [], etkiler: [], donem: 0 };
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
  /** Müfettiş incelemesine alınan işletme (varsa). */
  inceleme?: IsletmeId;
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
  /** Son aklamanın yapıldığı işletme (baskında incelemeye alınır). */
  sonAklama?: IsletmeId;
  /** İşletme -> müfettiş incelemesinin bitişi (ms): aklama durur, riskli seçenek kapalı. */
  inceleme?: Partial<Record<IsletmeId, number>>;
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
  /** Bölüm id -> seçilen eski hayat kararı (hikâyeli prologdan önceki kayıtlar; artık seçilmez). */
  kartlar: Record<string, KartTur>;
  /** Karanlık yolun izi (Aşama 5'te gölge hatta etkisi olacak). */
  vicdan: number;
  /** Hayalet otomasyonunun kesirli birikimi (yer -> dokunuş). */
  birikim: Partial<Record<Mekan, number>>;
  /** Bu hayatın meydan okuması ve bozulup bozulmadığı. */
  meydan: MeydanId | null;
  meydanBozuk: boolean;
  /** Bu hayatta ilk kez (bütün hayatlar boyunca) aşılan stat eşikleri: MP bonusu verir. */
  yeniEsik: string[];
  /** Hayat biterken kaydedilen son ilk kez mi görüldü (keşif bonusu için). */
  yeniSon?: boolean;
  /** Bu hayatta rektörlüğün başladığı an (görev süresi buradan sayılır). */
  rektorBas?: number;
}

/** Süren yol projesi (katman sıfırlamalarında da kalır). */
export interface SurenProje {
  yol: YolId;
  bitis: number;
  /** Sonsuz mod projesi mi. */
  sonsuz: boolean;
}

export interface YolState {
  /** Kaç kez yol kuruldu. */
  sayi: number;
  /** Harcanabilir Nişan ve toplam (leaderboard). */
  nisan: number;
  toplam: number;
  secili: YolId | null;
  /** Şartı bir kez sağlanmış (kalıcı açık) yollar. */
  acik: Partial<Record<YolId, boolean>>;
  agac: Partial<Record<YolDugumId, number>>;
  /** Bitmiş proje sayısı (0–8). */
  proje: Partial<Record<YolId, number>>;
  /** Bitmiş sonsuz proje sayısı. */
  sonsuz: Partial<Record<YolId, number>>;
  suren: SurenProje | null;
  /** Ulaşılan final ve sürümü. */
  final: Partial<Record<YolId, 'iyi' | 'karanlik'>>;
}

export interface KoleksiyonState {
  /** Rozet -> kazanıldığı zaman (ms). */
  rozet: Partial<Record<RozetId, number>>;
  /** Hikâye sonu -> kaç kez görüldü. */
  son: Partial<Record<SonId, number>>;
  /** Meydan okuma -> tamamlandığı zaman (ms). */
  meydan: Partial<Record<MeydanId, number>>;
  /** Gösterilmeyi bekleyen sahne anahtarları (dönüm, proje, final, son). */
  bekleyen: string[];
  /** İlk kez aşılan stat eşikleri (kalıcı): eşik -> zaman. */
  esik: Record<string, number>;
  /** Bu haftanın kampüs etkinliği (yoksa henüz başlamadı). */
  haftalik?: HaftalikEtkinlik;
  /** Tamamlanan kampüs etkinlikleri: etkinlik -> kaç kez. */
  etkinlik: Partial<Record<EtkinlikId, number>>;
  /** Özel akış tetiklerinin son çalıştığı gün/mevsim numarası. */
  tetik: Record<string, number>;
  /** Kalıcı sayaçlar (dönem puanları) ve fark izlemesi için son okunan ham değerler. */
  sayac: Record<string, number>;
  sayacSon: Record<string, number>;
  /** Katmanlara ilk ulaşma zamanları (sağlık paketi). */
  gecis: Record<string, number>;
  /** Meydan okuma -> en kısa gerçek süre (sn). Gölge: baskın yemeden tek hayatta en çok aklanan. */
  hiz: Partial<Record<MeydanId, number>>;
  golgeRekor: number;
  /** Sunucudan gelen ödüller ve dönem geçmişi. */
  sunucu: SunucuOdul;
  /** Hikâyeli prologun hayatlar boyunca kalan kaydı. */
  hikaye: HikayeKalici;
}

export interface SunucuOdul {
  /** Dönem Şilti derecesi (ilk %10 ya da ilk 3 sayısı). */
  derece: number;
  birinci: boolean;
  /** Üst üste ilk %20 sayısı ve en son işlenen dönem. */
  ustUste: number;
  sonDonem: number;
  /** İlk %25'e girilen temalar. */
  temalar: string[];
  /** Kampüsün Sesi seçildi mi; Bilgi +%5 bitişi. */
  ses: boolean;
  sesBitis: number;
  /** Geçici stat bonusları: bitince geri alınır. */
  gecici: { stat: StatKey; miktar: number; bitis: number }[];
  /** Dönem puanının taban değeri (katılınan dönem ve o andaki puan). */
  baz?: { donem: number; tema: string; sayac: Record<string, number> };
}

export function yeniSunucuOdul(): SunucuOdul {
  return { derece: 0, birinci: false, ustUste: 0, sonDonem: -1, temalar: [], ses: false, sesBitis: 0, gecici: [] };
}

export interface HaftalikEtkinlik {
  hafta: number;
  id: EtkinlikId;
  /** Hedef (işletme açıldığında o anki hızdan ölçeklenir). */
  hedef: Partial<Record<EtkinlikHedefId, number>>;
  ilerleme: Partial<Record<EtkinlikHedefId, number>>;
  /** Sayaçların son okunan değeri (fark buradan alınır). */
  son: Partial<Record<EtkinlikHedefId, number>>;
  tamam: boolean;
}

export function yeniYol(): YolState {
  return { sayi: 0, nisan: 0, toplam: 0, secili: null, acik: {}, agac: {}, proje: {}, sonsuz: {}, suren: null, final: {} };
}

export function yeniKoleksiyon(): KoleksiyonState {
  return {
    rozet: {}, son: {}, meydan: {}, bekleyen: [], esik: {}, etkinlik: {}, tetik: {},
    sayac: {}, sayacSon: {}, gecis: {}, hiz: {}, golgeRekor: 0, sunucu: yeniSunucuOdul(), hikaye: yeniHikayeKalici(),
  };
}

export function yeniHikaye(): HikayeState {
  return {
    sahne: null,
    iz: { merak: 0, disiplin: 0, cevre: 0, hirs: 0 },
    bayrak: [],
    tanidik: {},
    yol: { secim: {}, kademe: {} },
    bolumBilgi: 0,
    birikim: { bilgiSn: 0, tik: 0 },
    geciliyor: false,
  };
}

export function yeniHikayeKalici(): HikayeKalici {
  return { gorulen: {}, kapanis: {}, tanidik: {}, sonYol: null };
}

export function yeniMiras(): MirasState {
  return { puan: 0, toplam: 0, hayat: 1, agac: {}, hayaletler: [], gorev: {}, golgeAcik: false, karaToplam: 0, donem: 0 };
}

export function yeniHayatSayaci(): HayatState {
  return { bilgi: new Decimal(0), tl: new Decimal(0), kartlar: {}, vicdan: 0, birikim: {}, meydan: null, meydanBozuk: false, yeniEsik: [] };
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
  /** Hikâyeli prologun bu hayattaki durumu. */
  hikaye: HikayeState;
  golge: GolgeState;
  vakif: VakifState;
  holding: HoldingState;
  yol: YolState;
  koleksiyon: KoleksiyonState;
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
    hikaye: yeniHikaye(),
    golge: yeniGolge(),
    vakif: yeniVakif(),
    holding: yeniHolding(),
    yol: yeniYol(),
    koleksiyon: yeniKoleksiyon(),
  };
}
