/**
 * Yeni hayat verisi (Aşama 4): Miras Puanı, hayaletler ve kalıcı ağaç.
 * Tasarım ASAMA-4.md'de; denge sayıları burada.
 */
import type { Mekan } from './isletme';
import type { IzId } from './hikaye/tipler';

/* ---------------------------------------------------------------- Miras Puanı */

/** Bilgi tarafı: ⌊(log10 Bilgi − BILGI_ESIK)²⌋. */
export const MP_BILGI_ESIK = 14;
/**
 * Rektörlük görev süresi (saat, gerçek zaman; çevrimdışı da sayılır): rektör olduktan sonra bu süre
 * dolmadan hayat bitirilemez, vakıf da kurulamaz. Hayatların dakikalara inmesini önler
 * (denge raporu 2026-12-14, B3).
 */
export const GOREV_SURESI_SAAT = 36;
/** TL tarafı: ⌊(log10 TL − TL_ESIK)²⌋. */
export const MP_TL_ESIK = 4;

/**
 * Çeşitlilik çarpanı: bu hayatta açık olan farklı işletme sayısına göre MP çarpanı
 * (1 işletme ×1, 2 ×1,4, 3 ×1,9, sonra her biri +0,3). "Kantini aç, hemen yeniden doğ" kestirmesini keser.
 */
export const MP_CESITLILIK = [1, 1, 1.4, 1.9, 2.2, 2.5, 2.8, 3.1];
/** İlk kez görülen hikâye sonu ve ilk kez aşılan stat eşiği başına doğrudan MP. */
export const MP_YENI_SON = 3;
export const MP_YENI_ESIK = 2;
/** Kalıcı ilk-kez eşikleri. */
export const MP_ESIKLER = [
  { id: 'sev-80', stat: 'sevilirlik', min: 80 },
  { id: 'say-80', stat: 'sayginlik', min: 80 },
  { id: 'sev-95', stat: 'sevilirlik', min: 95 },
  { id: 'say-95', stat: 'sayginlik', min: 95 },
] as const;

/* ---------------------------------------------------------------- Eski hayat kararları */

/**
 * Hikâyeli prologdan önceki hayat kararı kartları. Artık seçilmez; eski kayıtlarda o hayat boyunca
 * etkisini sürdürür (bonus.ts) ve kayıt taşınırken ize çevrilir (save.ts).
 */
export type KartTur = 'egitim' | 'mentor' | 'sans' | 'karanlik';

export const KART_ETKI = {
  /** Eğitim: Bilgi +%25. */
  egitimBilgi: 0.25,
  /** Mentor: tık +%50. */
  mentorTik: 0.5,
  /** Karanlık: Bilgi +%40. */
  karanlikBilgi: 0.4,
};

/* ---------------------------------------------------------------- Hayaletler */

export type HayaletTip = 'oncu' | 'hoca' | 'rehber' | 'talihli' | 'golge';

export interface HayaletTipDef {
  id: HayaletTip;
  ad: string;
  aciklama: string;
  /** Otomasyon hızı çarpanı. */
  hiz: number;
  /** Seviye başına gelir çarpanı. */
  gelir: number;
  /** Seviye başına minigame bekleme indirimi. */
  bekleme: number;
  /** Seviye başına minigame penceresi uzatması (dakika). */
  pencere: number;
}

export const HAYALET_TIPLERI: Record<HayaletTip, HayaletTipDef> = {
  oncu: { id: 'oncu', ad: 'Öncü', aciklama: 'Disiplinli bir hayatın izi. Dengeli çalışır.', hiz: 1, gelir: 0.1, bekleme: 0.06, pencere: 0 },
  hoca: { id: 'hoca', ad: 'Hoca', aciklama: 'Merakla yaşanmış bir hayattan. İşleri iki kat hızlı görür.', hiz: 2, gelir: 0.1, bekleme: 0.06, pencere: 0 },
  rehber: { id: 'rehber', ad: 'Rehber', aciklama: 'Çevresi geniş bir hayattan. Geliri iki kat artırır.', hiz: 1, gelir: 0.2, bekleme: 0.06, pencere: 0 },
  talihli: { id: 'talihli', ad: 'Talihli', aciklama: 'Hırsla öne çıkmış, şansı hiç dönmemiş. Minigame pencerelerini uzatır.', hiz: 1, gelir: 0.1, bekleme: 0, pencere: 10 },
  golge: { id: 'golge', ad: 'Gölge', aciklama: 'Karanlık yolun hatırası. Geliri artırır, ama sessizce.', hiz: 1, gelir: 0.15, bekleme: 0.06, pencere: 0 },
};

/** Prologdaki hayalet işaretinin fiili (hikâye defteri 6.1): "<Tip> hayaletin burada '…' <fiil>." */
export const HAYALET_FIIL: Record<HayaletTip, string> = {
  hoca: 'demişti', rehber: 'önermişti', talihli: 'seçmişti', oncu: 'yazmıştı', golge: 'fısıldamıştı',
};

/** Hayalet tipi en yüksek izden (tasarım 7.2). */
export const IZ_HAYALET: Record<IzId, HayaletTip> = { merak: 'hoca', cevre: 'rehber', hirs: 'talihli', disiplin: 'oncu' };
/** Vicdan bu değer ya da altındaysa hayalet Gölge olur (−3'ün altı: en az dört karanlık seçim). */
export const VICDAN_GOLGE = -4;

/** Otomasyon: seviye başına saniyede dokunuş. */
export const HAYALET_DOKUNUS = 0.5;
export const HAYALET_BEKLEME_TAVAN = 0.6;
export const HAYALET_PENCERE_TAVAN = 90;

/** Hayaletin görev alabileceği yerler. */
export const GOREV_YERLERI: Mekan[] = ['rektorluk', 'kantin', 'arsa', 'ciftlik', 'yurt', 'seramik', 'teknokent', 'uzay'];

export const GOREV_YAZISI: Record<Mekan, string> = {
  rektorluk: 'Evrak imzalar; prologda eski seçimlerini hatırlatır',
  kantin: 'Kuyruğa servis yapar',
  arsa: 'Kira kasasını toplar',
  ciftlik: 'Olgun tarlaları hasat eder',
  yurt: 'Oda turuna çıkar, memnuniyeti korur',
  seramik: 'Fırını yükler',
  teknokent: 'Girişimlere mentorluk yapar',
  uzay: 'Montaj hattında çalışır, pencerede fırlatır',
};

/* ---------------------------------------------------------------- Kalıcı ağaç */

export type Dal = 'bilgi' | 'insan' | 'is' | 'golge';

export const DAL_ADI: Record<Dal, string> = {
  bilgi: 'Bilgi',
  insan: 'İnsan',
  is: 'İş ve Ticaret',
  golge: 'Gölge',
};

export type DugumId =
  | 'hizli-okuma' | 'kestirme' | 'uzun-nobet' | 'kalem' | 'arastirma'
  | 'halkla' | 'kursu' | 'ofis' | 'egitim' | 'fenomen'
  | 'sermaye' | 'ticaret' | 'komisyon' | 'pazarlik' | 'salon'
  | 'kayit-disi' | 'denetim' | 'tuccar';

export interface DugumDef {
  id: DugumId;
  dal: Dal;
  ad: string;
  /** {n} yerine seviye başı etki yazılır. */
  aciklama: string;
  maks: number;
  bedel: number;
  buyume: number;
  /** Gölge dalı: Tüccar'la ilk iş yapılınca (miras.golgeAcik) açılır. */
  golge?: boolean;
}

export const AGAC: DugumDef[] = [
  { id: 'hizli-okuma', dal: 'bilgi', ad: 'Hızlı okuma', aciklama: 'Bilgi üretimi +%25', maks: 20, bedel: 1, buyume: 1.6 },
  { id: 'kestirme', dal: 'bilgi', ad: 'Kestirme yol', aciklama: 'Kariyer birikimi +%8', maks: 8, bedel: 2, buyume: 1.8 },
  { id: 'uzun-nobet', dal: 'bilgi', ad: 'Uzun nöbet', aciklama: 'Çevrimdışı limit +1 saat', maks: 10, bedel: 2, buyume: 1.7 },
  { id: 'kalem', dal: 'bilgi', ad: 'Kalem gücü', aciklama: 'Tık gücü +%50', maks: 20, bedel: 3, buyume: 1.6 },
  { id: 'arastirma', dal: 'bilgi', ad: 'Araştırma bütçesi', aciklama: 'Ar-Ge bedeli −%10', maks: 5, bedel: 5, buyume: 2 },

  { id: 'halkla', dal: 'insan', ad: 'Halkla ilişkiler', aciklama: 'Başlangıç sevilirlik +5', maks: 6, bedel: 1, buyume: 1.8 },
  { id: 'kursu', dal: 'insan', ad: 'Kürsü', aciklama: 'Başlangıç saygınlık +5', maks: 6, bedel: 2, buyume: 1.8 },
  { id: 'ofis', dal: 'insan', ad: 'Hayalet ofisi', aciklama: 'Görevdeki hayalet +1', maks: 3, bedel: 4, buyume: 3 },
  { id: 'egitim', dal: 'insan', ad: 'Hayalet eğitimi', aciklama: 'Hayalet etkileri +%25', maks: 10, bedel: 5, buyume: 1.7 },
  { id: 'fenomen', dal: 'insan', ad: 'Kampüs fenomeni', aciklama: 'Saygınlığın Bilgi çarpanı +%20', maks: 10, bedel: 6, buyume: 1.7 },

  { id: 'sermaye', dal: 'is', ad: 'Sermaye', aciklama: 'Kantin, arsa ve çiftlik açılış sermayesi +%100', maks: 10, bedel: 1, buyume: 1.6 },
  { id: 'ticaret', dal: 'is', ad: 'Ticaret odası', aciklama: 'TL geliri +%20', maks: 20, bedel: 2, buyume: 1.6 },
  { id: 'komisyon', dal: 'is', ad: 'Tanıdık komisyon', aciklama: 'İhale bedeli −%15', maks: 5, bedel: 3, buyume: 2 },
  { id: 'pazarlik', dal: 'is', ad: 'Pazarlıkçı', aciklama: 'Kantin ve ürün fiyatı +%10', maks: 10, bedel: 4, buyume: 1.7 },
  { id: 'salon', dal: 'is', ad: 'Geniş salon', aciklama: 'Kuyruk ve kira kasası +%25', maks: 8, bedel: 5, buyume: 1.8 },

  { id: 'kayit-disi', dal: 'golge', ad: 'Kayıt dışı', aciklama: 'Aklama komisyonu −%10, kapasite +%25', maks: 5, bedel: 3, buyume: 1.8, golge: true },
  { id: 'denetim', dal: 'golge', ad: 'Denetim direnci', aciklama: 'Denetim artışı −%10', maks: 6, bedel: 4, buyume: 1.8, golge: true },
  { id: 'tuccar', dal: 'golge', ad: 'Tüccarın güveni', aciklama: 'Riskli işlerin getirisi +%15', maks: 10, bedel: 5, buyume: 1.7, golge: true },
];

/** Ağaç etkileri, seviye başına. */
export const AGAC_ETKI = {
  hizliOkuma: 0.25,
  kestirme: 0.08,
  uzunNobet: 60 * 60,
  kalem: 0.5,
  arastirma: 0.1,
  halkla: 5,
  kursu: 5,
  egitim: 0.25,
  fenomen: 0.2,
  sermaye: 1,
  ticaret: 0.2,
  komisyon: 0.15,
  pazarlik: 0.1,
  salon: 0.25,
  kayitDisiKomisyon: 0.1,
  kayitDisiKapasite: 0.25,
  denetim: 0.1,
  tuccar: 0.15,
};

export const DALLAR: Dal[] = ['bilgi', 'insan', 'is', 'golge'];

/** Yeni hayat hikâyesi. */
export const YENI_HAYAT_HIKAYESI = [
  'Makam odasının ışığı söndü. Koltukta bir an daha oturdu; sonra her şey bembeyaz oldu.',
  'Eskişehir. Bir sabah ezanı, bir simit kokusu. Küçük Hasan gözlerini açtığında aklında tuhaf bir tanıdıklık vardı.',
  'Bu sefer yolu biliyordu. Ve yalnız değildi: eski hayatından biri, odanın köşesinde sessizce bekliyordu.',
];
