/**
 * Gölge hat verisi (Aşama 5): Tüccar, işletmelerin riskli seçenekleri, Tüccar işleri, aklama,
 * denetim ve baskın. Tasarım ASAMA-5.md'de; denge sayıları burada.
 */
import type { IsletmeId } from './isletme';

export const TUCCAR = 'Tüccar';

/** Tüccar'ın ilk ziyareti: rektörlükte, bir işletme açıkken. */
export const TUCCAR_TANISMA = [
  'Kapı çalınmadan açıldı. Gelen adam şapkasını çıkarmadı; Nurten Hanım\'ın randevu defterinde adı yoktu.',
  '"Hocam, işletmeleriniz güzel. Ama temiz para yavaş akar. Ben size hızlısını göstermeye geldim."',
  '"Kimse zarar görmez. Biraz kalite, biraz kat, biraz etiket. Kayıtlara geçmeyen kısmı da ben hallederim."',
  'Bir kartvizit bıraktı: üzerinde yalnızca bir telefon numarası vardı. "Aklınız yatarsa arayın."',
];

/** Tüccar'la ilk iş yapıldığında. */
export const TUCCAR_ILK_IS = [
  'Telefon tek çalışta açıldı. "Biliyordum," dedi Tüccar. "Siz akıllı adamsınız."',
  'Masanın altındaki çekmeceye yeni bir kasa yerleşti. Anahtarı yalnızca Hasan Bey\'de.',
];

/* ---------------------------------------------------------------- Riskli seçenekler */

export interface RiskliDef {
  isletme: IsletmeId;
  ad: string;
  aciklama: string;
  /** İşletmenin temiz gelirinin bu oranı kadar kara para üretir (gelir düşmez; ek kazanç). */
  karaOrani: number;
  /** Açıkken saniyede denetim artışı (0–100 ölçek). */
  denetim: number;
  /** Açıkken etkilenen stat ve saatlik kaybı. */
  stat?: { ad: 'sevilirlik' | 'sayginlik'; saatlik: number };
  /** Açıldığında vicdan kaybı (bir kez, her açılışta). */
  vicdan: number;
}

export const RISKLI: RiskliDef[] = [
  {
    isletme: 'kantin',
    ad: 'Kaliteden kısma',
    aciklama: 'Ayçiçek yağı yerine "karışım", kıyma yerine "harç". Porsiyon aynı görünür.',
    karaOrani: 0.8,
    denetim: 0.006,
    stat: { ad: 'sevilirlik', saatlik: 2 },
    vicdan: 1,
  },
  {
    isletme: 'arsa',
    ad: 'Kaçak kat',
    aciklama: 'Ruhsat üç katlık. Bina beş katlı. Fark kayıt dışı kiraya verilir.',
    karaOrani: 1.2,
    denetim: 0.01,
    stat: { ad: 'sayginlik', saatlik: 1 },
    vicdan: 2,
  },
  {
    isletme: 'ciftlik',
    ad: 'Etiket oyunu',
    aciklama: 'İthal ürün "Hasan Bey\'in tarlasından, yerli ve organik" etiketiyle satılır.',
    karaOrani: 1,
    denetim: 0.008,
    vicdan: 1,
  },
  {
    isletme: 'yurt',
    ad: 'Yangın merdivenine oda',
    aciklama: 'Yangın merdiveninin sahanlığı camla kapatılır, "ekonomik oda" diye kiralanır. Oda sayısı %15 artar, memnuniyet düşer.',
    karaOrani: 0.9,
    denetim: 0.009,
    stat: { ad: 'sevilirlik', saatlik: 1.5 },
    vicdan: 2,
  },
  {
    isletme: 'seramik',
    ad: 'Kurşunlu sır',
    aciklama: 'Ucuz kurşunlu sır parlak durur. Laboratuvar raporu "kayıp".',
    karaOrani: 1.1,
    denetim: 0.01,
    stat: { ad: 'sayginlik', saatlik: 1 },
    vicdan: 2,
  },
  {
    isletme: 'teknokent',
    ad: 'Şişirilmiş değerleme',
    aciklama: 'Girişimlerin değeri sunumda üçe katlanır; fark yatırımcıdan "danışmanlık" olarak çekilir.',
    karaOrani: 1.4,
    denetim: 0.012,
    stat: { ad: 'sayginlik', saatlik: 1 },
    vicdan: 2,
  },
  {
    isletme: 'uzay',
    ad: 'İzinsiz ihracat',
    aciklama: 'Aviyonik kartlar "yedek parça" faturasıyla gümrükten geçer. Alıcı ülke sorulmaz.',
    karaOrani: 1.6,
    denetim: 0.015,
    vicdan: 3,
  },
];

/* ---------------------------------------------------------------- Tüccar işleri */

export interface TeklifDef {
  id: string;
  ad: string;
  metin: string;
  /** Yatırılacak temiz TL: o anki toplam saniyelik temiz gelirin bu kadar saniyesi. */
  yatirimSaniye: number;
  /** Getiri: yatırımın bu katı kara para. */
  getiri: number;
  /** Süre (dakika). */
  dakika: number;
  /** Kabul edince denetim artışı. */
  denetim: number;
  vicdan: number;
  /** Başarısız olma şansı (0–1): yatırım gider, denetim iki katı artar. */
  risk: number;
}

export const TEKLIFLER: TeklifDef[] = [
  { id: 'cay-kacak', ad: 'Kaçak çay', metin: 'Sınırın öbür yanından gelen çay, kantinin çay ocağından "yerli" diye çıkar.', yatirimSaniye: 600, getiri: 2.2, dakika: 20, denetim: 6, vicdan: 1, risk: 0.05 },
  { id: 'imar-imza', ad: 'İmar imzası', metin: 'Belediyedeki tanıdığa küçük bir "danışmanlık ücreti". Yeşil alan bir gecede konut alanı olur.', yatirimSaniye: 1800, getiri: 2.6, dakika: 60, denetim: 12, vicdan: 2, risk: 0.1 },
  { id: 'hayali-ihracat', ad: 'Hayali ihracat', metin: 'Kâğıt üzerinde tır tır ürün gider, gerçekte tek bir çuval bile kıpırdamaz. Teşvik gerçek.', yatirimSaniye: 3600, getiri: 3, dakika: 120, denetim: 18, vicdan: 2, risk: 0.12 },
  { id: 'burs-fonu', ad: 'Burs fonu "yönetimi"', metin: 'Bağışlar önce bir vakıf hesabında "değerlenir". Burslar biraz gecikir.', yatirimSaniye: 2400, getiri: 2.4, dakika: 90, denetim: 15, vicdan: 3, risk: 0.08 },
  { id: 'kantin-ihale', ad: 'Komşu kantin ihalesi', metin: 'Başka bir fakültenin kantin ihalesinde tek teklif yine bizden gider. Komisyon tanıdık.', yatirimSaniye: 1200, getiri: 2.3, dakika: 45, denetim: 9, vicdan: 1, risk: 0.06 },
  { id: 'kum-ocagi', ad: 'Kaçak kum ocağı', metin: 'Çiftliğin arka tarlası gece kum ocağına döner. Sabah yine tarla.', yatirimSaniye: 4800, getiri: 3.4, dakika: 180, denetim: 22, vicdan: 3, risk: 0.15 },
  { id: 'sahte-fatura', ad: 'Sahte fatura', metin: 'Var olmayan bir temizlik şirketinden var olmayan temizlik hizmeti alınır.', yatirimSaniye: 900, getiri: 2.1, dakika: 30, denetim: 8, vicdan: 1, risk: 0.04 },
];

/** Yeni teklif aralığı (saniye) ve kuyrukta en fazla kaç teklif durur. */
export const TEKLIF_ARALIK = 45 * 60;
export const TEKLIF_KAPASITE = 3;
/** Teklifin kabul edilmezse geçerlilik süresi (saniye). */
export const TEKLIF_OMUR = 3 * 60 * 60;

/* ---------------------------------------------------------------- Aklama */

/** Aklama komisyonu (kara paranın bu kısmı gider). */
export const AKLAMA_KOMISYON = 0.3;
/** Bir saatte aklanabilecek en fazla miktar: temiz saniyelik gelirin bu kadar saniyesi. */
export const AKLAMA_KAPASITE_SANIYE = 1800;
/** Aklama penceresi (saniye): kapasite bu sürede bir yenilenir. */
export const AKLAMA_PENCERE = 60 * 60;
/** Kapasitenin tamamını aklamak denetimi bu kadar artırır (oransal). */
export const AKLAMA_DENETIM = 20;
/** En küçük aklama kapasitesi (işletme geliri çok düşükken bile). */
export const AKLAMA_TABAN = 500;

export interface AklamaYoluDef {
  id: string;
  ad: string;
  metin: string;
  /** Komisyon çarpanı ve denetim çarpanı. */
  komisyon: number;
  denetim: number;
  /** Hangi işletme açıksa kullanılabilir. */
  isletme: IsletmeId;
}

export const AKLAMA_YOLLARI: AklamaYoluDef[] = [
  { id: 'kantin-kasa', ad: 'Kantin kasası', metin: 'Satılmayan simitler satılmış sayılır.', komisyon: 1, denetim: 1, isletme: 'kantin' },
  { id: 'kira-makbuz', ad: 'Kira makbuzu', metin: 'Boş daireler doluymuş gibi kiralanır.', komisyon: 0.85, denetim: 1.2, isletme: 'arsa' },
  { id: 'hasat-fazlasi', ad: 'Rekor hasat', metin: 'Tarlalar bu yıl üç kat verim vermiştir. Kâğıt üzerinde.', komisyon: 0.9, denetim: 0.8, isletme: 'ciftlik' },
];

/* ---------------------------------------------------------------- Denetim ve baskın */

/** Riskli iş yokken denetimin saniyede düşüşü; riskli iş varken bu kadarı (yavaş). */
export const DENETIM_SOGUMA = 0.004;
export const DENETIM_SOGUMA_RISKLI = 0.001;
/** Özel kalem müdürü bu eşiklerde uyarır. */
export const DENETIM_UYARI = [50, 80];

/** Baskından sonra son aklama yapılan işletmeye gelen müfettiş incelemesi (saniye). */
export const INCELEME_SURE = 12 * 60 * 60;

export const BASKIN = {
  /** Kara kasanın el konan oranı. */
  elKoyma: 0.6,
  /** Bütün işletme gelirine itibar cezası ve süresi (saniye). */
  itibar: 0.7,
  itibarSure: 6 * 60 * 60,
  /** Görevdeki hayaletlerden biri bu süre çalışamaz (saniye). */
  hayaletSure: 4 * 60 * 60,
  stat: 8,
  vicdan: 2,
  /** Baskından sonra denetim buraya iner. */
  sonraDenetim: 25,
};

export const BASKIN_HIKAYESI = [
  'Sabah yedide kapı çalındı. Bu sefer şapkalı değildi: yeleklerinde "Müfettiş" yazan dört kişi.',
  'Çekmecedeki kasa açıldı, defterler kolilendi. Nurten Hanım kahve ikram etmeyi bile unuttu.',
];

/* ---------------------------------------------------------------- Vicdan */

/** Vicdan aralığı. 0 temiz başlangıç. */
export const VICDAN_EN_AZ = -50;
export const VICDAN_EN_COK = 10;
/** Burs bağışı: temiz TL ile vicdan onarımı; bedel saniyelik temiz gelirin bu kadar saniyesi, her bağışta katlanır. */
export const BAGIS_SANIYE = 900;
export const BAGIS_BUYUME = 1.6;

/** Vicdan seviyesine göre ad (arayüz). */
export function vicdanAdi(v: number): string {
  if (v >= VICDAN_TERTEMIZ) return 'Tertemiz';
  if (v >= 0) return 'Temiz';
  if (v > -8) return 'Lekeli';
  if (v > -20) return 'Kirli';
  return 'Kapkara';
}

/** Kirli ve kapkara vicdan, vakıf kampanyalarının bağış verimini düşürür (bağışçı haberleri okur). */
export function vicdanKampanyaCarpani(v: number): number {
  if (v <= -20) return 0.5;
  if (v <= -8) return 0.75;
  return 1;
}

/** Özel kalem müdürü bildirimleri. */
export const GOLGE_BILDIRIM = {
  uyari50: 'Efendim, maliyeden biri kantin faturalarını sordu. Önemli değil diye düşünüyorum. Umarım.',
  uyari80: 'Efendim, müfettişler bu hafta kampüste. Kasayı... çekmecede tutmasak mı?',
  baskin: 'Efendim, baskın oldu. Kasaya el kondu, işletmelerin adı gazetede. Telefonlar susmuyor.',
  teklif: 'Efendim, o şapkalı bey yine aradı. "Yeni bir iş var" dedi.',
  isBitti: 'Efendim, şapkalı beyden bir zarf geldi. Kalın bir zarf.',
  isBatti: 'Efendim, şapkalı bey "İş yattı, kimse bir şey sormasın" dedi. Para da yattı.',
};

/** Tertemiz vicdanın alt sınırı. */
export const VICDAN_TERTEMIZ = 5;
