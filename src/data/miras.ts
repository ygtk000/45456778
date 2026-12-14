/**
 * Yeni hayat verisi (Aşama 4): Miras Puanı, hayat kararı kartları, hayaletler ve kalıcı ağaç.
 * Tasarım ASAMA-4.md'de; denge sayıları burada.
 */
import type { Mekan } from './isletme';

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

/** Prolog her yeni hayatta bu oranla kısalır. */
export const PROLOG_KISALMA = 0.8;
/** Prolog hedefleri bu orandan aşağı inmez. */
export const PROLOG_TABAN = 0.15;

/* ---------------------------------------------------------------- Hayat kararları */

export type KartTur = 'egitim' | 'mentor' | 'sans' | 'karanlik';
export const KART_TURLERI: KartTur[] = ['egitim', 'mentor', 'sans', 'karanlik'];

export const KART_ADI: Record<KartTur, string> = {
  egitim: 'Eğitim yolu',
  mentor: 'Mentor ve rehber',
  sans: 'Şans olayı',
  karanlik: 'Karanlık yol',
};

export const KART_ETKI = {
  /** Eğitim: Bilgi +%25. */
  egitimBilgi: 0.25,
  /** Mentor: tık +%50, saygınlık +3. */
  mentorTik: 0.5,
  mentorSayginlik: 3,
  /** Şans: kasaya SANS_TL × 4^bölüm TL, sevilirlik +3. */
  sansTl: 400,
  sansBuyume: 4,
  sansSevilirlik: 3,
  /** Karanlık: Bilgi +%40, sevilirlik −3, vicdan −1. */
  karanlikBilgi: 0.4,
  karanlikSevilirlik: 3,
};

export const KART_ETKI_YAZISI: Record<KartTur, string> = {
  egitim: 'Bu hayat boyunca Bilgi +%25',
  mentor: 'Tık gücü +%50, saygınlık +3',
  sans: 'Kasaya TL, sevilirlik +3',
  karanlik: 'Bilgi +%40, sevilirlik −3, vicdan −1',
};

/** Bölüm id'si -> dört kartın hikâyesi (başlık ve bir cümle). */
export const HAYAT_KARARLARI: Record<string, Record<KartTur, { baslik: string; metin: string }>> = {
  eskisehir: {
    egitim: { baslik: 'Mahalle kütüphanesi', metin: 'Yazları kütüphanenin serin okuma salonunda geçer. Görevli teyze adını ezberler.' },
    mentor: { baslik: 'Usta çırak', metin: 'Sanayideki tornacı ustası, metalin nasıl soğuduğunu ilk kez ona gösterir.' },
    sans: { baslik: 'Milli piyango', metin: 'Babasının aldığı çeyrek bilet amorti değil, gerçekten ikramiye çıkar.' },
    karanlik: { baslik: 'Karne düzeltmesi', metin: 'Bir "4" kalemle "9" olur. Kimse fark etmez, ama o fark eder.' },
  },
  lise: {
    egitim: { baslik: 'Dershane birincisi', metin: 'Deneme sınavlarında adı her hafta panonun en üstündedir.' },
    mentor: { baslik: 'Fizik öğretmeni', metin: 'Öğretmeni ona üniversite kitaplarını ödünç verir: "Bunlar seni bekliyor."' },
    sans: { baslik: 'Sınavda bildik soru', metin: 'Sınavda çıkan üç soru, önceki gece çözdüğü testten birebir çıkar.' },
    karanlik: { baslik: 'Sızan soru kitapçığı', metin: 'Sınavdan önceki gece bir zarf elden ele dolaşır. Zarfı açar.' },
  },
  odtu: {
    egitim: { baslik: 'Laboratuvar gecesi', metin: 'Fırınların başında sabahlar. Mikroskop artık gözünün bir parçası.' },
    mentor: { baslik: 'Bölüm başkanının gözdesi', metin: 'Bölüm başkanı onu asistan gibi projelere sokar.' },
    sans: { baslik: 'Burs çıktı', metin: 'Adını hiç duymadığı bir vakıf, dört yıllık burs bağlar.' },
    karanlik: { baslik: 'Ödev ortaklığı', metin: 'Dönem projesi bir arkadaşının defterinden "esinlenir".' },
  },
  newcastle: {
    egitim: { baslik: 'Yağmurlu kütüphane', metin: 'İngiliz yağmuru ona okumaktan başka seçenek bırakmaz.' },
    mentor: { baslik: 'Danışman profesör', metin: 'Danışmanı onu her konferansa yanında götürür ve herkese tanıştırır.' },
    sans: { baslik: 'Sanayi ortağı', metin: 'Bir seramik firması tezini fonlamak ister. Çek İngiliz sterlini.' },
    karanlik: { baslik: 'Veri temizliği', metin: 'Uymayan üç ölçüm grafikten sessizce çıkar. Tez daha "temiz" görünür.' },
  },
  docentlik: {
    egitim: { baslik: 'Yayın maratonu', metin: 'Bir yılda dokuz makale. Atıf sayısı ilk kez üç haneye çıkar.' },
    mentor: { baslik: 'Jüri dostluğu', metin: 'Doçentlik jürisindeki hoca, sonradan en yakın akıl hocası olur.' },
    sans: { baslik: 'Patent geliri', metin: 'Yıllar önce aldığı küçük bir patent, beklenmedik şekilde lisanslanır.' },
    karanlik: { baslik: 'İsim eklemece', metin: 'Hiç katkısı olmayan bir makaleye yazar olarak eklenir. Karşılığı sonra istenecek.' },
  },
  sabanci: {
    egitim: { baslik: 'Yönetim eğitimi', metin: 'Akşamları üniversite yönetimi üzerine kurslara gider. Excel artık dostu.' },
    mentor: { baslik: 'Kurucu rektörün yanında', metin: 'Rektör, kriz toplantılarına onu da çağırır. Nasıl susulacağını öğrenir.' },
    sans: { baslik: 'Bağışçı yemeği', metin: 'Yemekte yanına oturan sanayici, laboratuvara bağış sözü verir.' },
    karanlik: { baslik: 'Kadro ilanı', metin: 'Bir kadro ilanının şartları, tek bir adaya uyacak kadar daraltılır.' },
  },
  yok: {
    egitim: { baslik: 'Mevzuat ustası', metin: '2547 sayılı kanunu madde madde ezbere bilir. Toplantılarda kimse itiraz edemez.' },
    mentor: { baslik: 'Ankara koridorları', metin: 'Doğru kapıları çalmayı ona eski bir bürokrat öğretir.' },
    sans: { baslik: 'Kurul kararı', metin: 'Beklenmedik bir kurul kararı, eski projesine ek bütçe getirir.' },
    karanlik: { baslik: 'Torpil listesi', metin: 'Bir masada adı, bir başka listeye yazılır. Liste hiç resmî olmaz.' },
  },
  tubitak: {
    egitim: { baslik: 'Proje değerlendirme', metin: 'Bin proje okur. Türkiye\'deki her laboratuvarın neyle uğraştığını bilir.' },
    mentor: { baslik: 'Bakanlık çayı', metin: 'Bakanla içilen bir çay, rektörlük yolunu düzler.' },
    sans: { baslik: 'Uluslararası fon', metin: 'Avrupa\'dan büyük bir fon onaylanır. Fotoğrafta en önde o durur.' },
    karanlik: { baslik: 'Destek dağıtımı', metin: 'Destekler, kime gideceği önceden belli bir sırayla dağıtılır.' },
  },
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
  oncu: { id: 'oncu', ad: 'Öncü', aciklama: 'İlk hayatın izi. Dengeli çalışır.', hiz: 1, gelir: 0.1, bekleme: 0.06, pencere: 0 },
  hoca: { id: 'hoca', ad: 'Hoca', aciklama: 'Eğitim yolundan gelen. İşleri iki kat hızlı görür.', hiz: 2, gelir: 0.1, bekleme: 0.06, pencere: 0 },
  rehber: { id: 'rehber', ad: 'Rehber', aciklama: 'Mentorlardan öğrenmiş. Geliri iki kat artırır.', hiz: 1, gelir: 0.2, bekleme: 0.06, pencere: 0 },
  talihli: { id: 'talihli', ad: 'Talihli', aciklama: 'Şansı hiç dönmemiş. Minigame pencerelerini uzatır.', hiz: 1, gelir: 0.1, bekleme: 0, pencere: 10 },
  golge: { id: 'golge', ad: 'Gölge', aciklama: 'Karanlık yolun hatırası. Geliri artırır, ama sessizce.', hiz: 1, gelir: 0.15, bekleme: 0.06, pencere: 0 },
};

export const KART_HAYALET: Record<KartTur, HayaletTip> = { egitim: 'hoca', mentor: 'rehber', sans: 'talihli', karanlik: 'golge' };

/** Otomasyon: seviye başına saniyede dokunuş. */
export const HAYALET_DOKUNUS = 0.5;
export const HAYALET_BEKLEME_TAVAN = 0.6;
export const HAYALET_PENCERE_TAVAN = 90;

/** Hayaletin görev alabileceği yerler. */
export const GOREV_YERLERI: Mekan[] = ['rektorluk', 'kantin', 'arsa', 'ciftlik', 'yurt', 'seramik', 'teknokent', 'uzay'];

export const GOREV_YAZISI: Record<Mekan, string> = {
  rektorluk: 'Evrak imzalar, prologda ders çalışır',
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
  { id: 'kestirme', dal: 'bilgi', ad: 'Kestirme yol', aciklama: 'Prolog hedefleri −%8', maks: 8, bedel: 2, buyume: 1.8 },
  { id: 'uzun-nobet', dal: 'bilgi', ad: 'Uzun nöbet', aciklama: 'Çevrimdışı limit +1 saat', maks: 10, bedel: 2, buyume: 1.7 },
  { id: 'kalem', dal: 'bilgi', ad: 'Kalem gücü', aciklama: 'Tık gücü +%50', maks: 20, bedel: 3, buyume: 1.6 },
  { id: 'arastirma', dal: 'bilgi', ad: 'Araştırma bütçesi', aciklama: 'Ar-Ge bedeli −%10', maks: 5, bedel: 5, buyume: 2 },

  { id: 'halkla', dal: 'insan', ad: 'Halkla ilişkiler', aciklama: 'Başlangıç sevilirlik +5', maks: 6, bedel: 1, buyume: 1.8 },
  { id: 'kursu', dal: 'insan', ad: 'Kürsü', aciklama: 'Başlangıç saygınlık +5', maks: 6, bedel: 2, buyume: 1.8 },
  { id: 'ofis', dal: 'insan', ad: 'Hayalet ofisi', aciklama: 'Görevdeki hayalet +1', maks: 3, bedel: 4, buyume: 3 },
  { id: 'egitim', dal: 'insan', ad: 'Hayalet eğitimi', aciklama: 'Hayalet etkileri +%25', maks: 10, bedel: 5, buyume: 1.7 },
  { id: 'fenomen', dal: 'insan', ad: 'Kampüs fenomeni', aciklama: 'Saygınlığın Bilgi çarpanı +%20', maks: 10, bedel: 6, buyume: 1.7 },

  { id: 'sermaye', dal: 'is', ad: 'Sermaye', aciklama: 'İşletme açılış sermayesi +%100', maks: 10, bedel: 1, buyume: 1.6 },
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
