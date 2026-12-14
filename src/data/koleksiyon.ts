/**
 * Miras koleksiyonu (Aşama 7): rozetler, meydan okumalar, hikâye sonları ve dönüm noktaları.
 */

/* ---------------------------------------------------------------- Rozetler */

export type RozetId =
  | 'koltuk' | 'ilk-miras' | 'miras-100' | 'miras-10k' | 'vakif' | 'vakif-100' | 'holding' | 'holding-100'
  | 'yol' | 'uc-yol' | 'final' | 'uc-final' | 'sonsuz'
  | 'imparatorluk' | 'birlesme' | 'tum-birlesme' | 'mezun-10'
  | 'kara-mr' | 'temiz-vicdan' | 'karanlik' | 'populer' | 'saygin'
  | 'trilyon' | 'bilgi-dev' | 'meydan' | 'dort-meydan' | 'tum-sonlar'
  | 'donem-birincisi' | 'istikrarli' | 'cok-yonlu' | 'kampusun-sesi';

export type RozetGrup = 'kariyer' | 'katman' | 'isletme' | 'karakter' | 'koleksiyon';

export interface RozetDef {
  id: RozetId;
  grup: RozetGrup;
  ad: string;
  aciklama: string;
}

export const ROZET_GRUP_ADI: Record<RozetGrup, string> = {
  kariyer: 'Kariyer',
  katman: 'Katmanlar',
  isletme: 'İşletmeler',
  karakter: 'Karakter',
  koleksiyon: 'Koleksiyon',
};

/** Her rozetin kalıcı Bilgi ve TL katkısı. */
export const ROZET_ETKI = 0.02;

export const ROZETLER: RozetDef[] = [
  { id: 'koltuk', grup: 'kariyer', ad: 'Koltuk', aciklama: 'İTÜ rektörü ol' },
  { id: 'trilyon', grup: 'kariyer', ad: 'Trilyoner kasa', aciklama: 'Kasada 1 Tn TL' },
  { id: 'bilgi-dev', grup: 'kariyer', ad: 'Bilgi devi', aciklama: '1e20 Bilgi biriktir' },
  { id: 'ilk-miras', grup: 'katman', ad: 'Yeniden doğuş', aciklama: 'İlk Miras Puanını kazan' },
  { id: 'miras-100', grup: 'katman', ad: 'Köklü aile', aciklama: 'Toplam 100 MP' },
  { id: 'miras-10k', grup: 'katman', ad: 'Hanedan', aciklama: 'Toplam 10.000 MP' },
  { id: 'vakif', grup: 'katman', ad: 'Hayırsever', aciklama: 'İlk vakfı kur' },
  { id: 'vakif-100', grup: 'katman', ad: 'Mütevelli', aciklama: 'Toplam 100 VP' },
  { id: 'holding', grup: 'katman', ad: 'Patron', aciklama: 'İlk holdingi kur' },
  { id: 'holding-100', grup: 'katman', ad: 'Yönetim kurulu başkanı', aciklama: 'Toplam 100 Hisse' },
  { id: 'yol', grup: 'katman', ad: 'Yol ayrımı', aciklama: 'İlk yolu seç' },
  { id: 'uc-yol', grup: 'katman', ad: 'Üç yolun yolcusu', aciklama: 'Üç yolun üçünü de aç' },
  { id: 'final', grup: 'katman', ad: 'Son sayfa', aciklama: 'Bir yolun finaline ulaş' },
  { id: 'uc-final', grup: 'katman', ad: 'Üç son', aciklama: 'Üç yolun da finaline ulaş' },
  { id: 'sonsuz', grup: 'katman', ad: 'Sonsuzluk', aciklama: 'Bir sonsuz proje bitir' },
  { id: 'imparatorluk', grup: 'isletme', ad: 'Kampüs imparatorluğu', aciklama: 'Yedi işletmenin hepsini aç' },
  { id: 'birlesme', grup: 'isletme', ad: 'Evlilik', aciklama: 'İlk birleşmeyi yap' },
  { id: 'tum-birlesme', grup: 'isletme', ad: 'Konglomera', aciklama: 'Bütün birleşmeleri yap' },
  { id: 'mezun-10', grup: 'isletme', ad: 'Mezuniyet töreni', aciklama: 'Toplam 10 bursiyer mezun et' },
  { id: 'populer', grup: 'karakter', ad: 'Kampüsün sevgilisi', aciklama: 'Sevilirlik 95' },
  { id: 'saygin', grup: 'karakter', ad: 'Akademinin yıldızı', aciklama: 'Saygınlık 95' },
  { id: 'temiz-vicdan', grup: 'karakter', ad: 'Temiz vicdan', aciklama: 'Vicdan +10' },
  { id: 'karanlik', grup: 'karakter', ad: 'Karanlık taraf', aciklama: 'Vicdan −15' },
  { id: 'kara-mr', grup: 'karakter', ad: 'Çamaşırhane', aciklama: 'Hayatlar boyu 1 Mr TL akla' },
  { id: 'meydan', grup: 'koleksiyon', ad: 'Meydan okuyan', aciklama: 'Bir meydan okumayı tamamla' },
  { id: 'dort-meydan', grup: 'koleksiyon', ad: 'Dört meydan', aciklama: 'Dört meydan okumanın hepsini tamamla' },
  { id: 'tum-sonlar', grup: 'koleksiyon', ad: 'Bütün hayatlar', aciklama: 'Sekiz hikâye sonunun hepsini gör' },
  { id: 'donem-birincisi', grup: 'kariyer', ad: 'Dönem birincisi', aciklama: 'Bir Akademik Dönemde şubende birinci ol' },
  { id: 'istikrarli', grup: 'kariyer', ad: 'İstikrarlı yönetim', aciklama: 'Üç dönem üst üste şubende ilk %20' },
  { id: 'cok-yonlu', grup: 'kariyer', ad: 'Çok yönlü rektör', aciklama: 'Üç farklı dönem temasında ilk %25' },
  { id: 'kampusun-sesi', grup: 'karakter', ad: 'Kampüsün sesi', aciklama: 'Panodaki bir gönderin günün ilk üçüne girsin' },
];

/* ---------------------------------------------------------------- Meydan okumalar */

export type MeydanId = 'temiz-el' | 'sadece-isletme' | 'populist' | 'evil';

export interface MeydanDef {
  id: MeydanId;
  ad: string;
  kural: string;
  hedef: string;
  odul: string;
  /** Rektörlük Bilgisi çarpanı (kural). */
  bilgi: number;
}

export const MEYDANLAR: MeydanDef[] = [
  {
    id: 'temiz-el',
    ad: 'Temiz el',
    kural: 'Tüccar işi, riskli iş ya da kara para yok; vicdan 0\'ın altına inmez.',
    hedef: 'Rektörken bu hayatta 1 Mr TL kazan.',
    odul: 'Kalıcı Bilgi +%25',
    bilgi: 1,
  },
  {
    id: 'sadece-isletme',
    ad: 'Sadece işletmeler',
    kural: 'Rektörlük Bilgisi dörtte bir.',
    hedef: 'Bu hayatta 10 Mr TL kazan.',
    odul: 'Kalıcı TL +%25',
    bilgi: 0.25,
  },
  {
    id: 'populist',
    ad: 'Popülist',
    kural: 'Rektörlük Bilgisi yarı yarıya.',
    hedef: 'Sevilirlik 95 ve üstü, saygınlık 30 ve altı.',
    odul: 'Her hayata +10 sevilirlikle başla',
    bilgi: 0.5,
  },
  {
    id: 'evil',
    ad: 'Evil Mandal',
    kural: 'Rektörlük Bilgisi yarı yarıya.',
    hedef: 'Sevilirlik ve saygınlık 20 ve altı, vicdan −10 ve altı. Kampüsle açıkça çatışan, korkulan rektör ol.',
    odul: 'Kalıcı Bilgi ve TL +%10',
    bilgi: 0.5,
  },
];

export const MEYDAN_HEDEF = {
  temizTl: 1e9,
  isletmeTl: 1e10,
  populistSev: 95,
  populistSay: 30,
  evilStat: 20,
  evilVicdan: -10,
};

export const MEYDAN_ODUL = { temizBilgi: 0.25, isletmeTl: 0.25, populistSev: 10, evil: 0.1 };

/* ---------------------------------------------------------------- Hikâye sonları */

export type SonId = 'golgede' | 'efsane' | 'temiz' | 'halkin' | 'fildisi' | 'korkulan' | 'unutulan' | 'dengeli';

export interface SonDef {
  id: SonId;
  ad: string;
  sart: string;
  sayfalar: string[];
}

export const SONLAR: SonDef[] = [
  {
    id: 'golgede',
    ad: 'Gölgede kalan',
    sart: 'Vicdan −10 ya da altı',
    sayfalar: [
      'Veda töreninde salon doluydu ama alkışlar kısa kesildi. Herkes bir şey biliyordu, kimse bir şey söylemiyordu.',
      'Hasan rektörlük odasının anahtarını teslim ederken çekmeceye son bir kez baktı. Kasa boştu; izler değil.',
    ],
  },
  {
    id: 'efsane',
    ad: 'Efsane rektör',
    sart: 'Sevilirlik ve saygınlık 80 ve üstü',
    sayfalar: [
      'Son gününde öğrenciler rektörlüğün önünde arıdan bir koridor yaptı: iki sıra, sarı-siyah formalar, bir de pankart: "Hocam, iyi ki."',
      'Akademik kurul ayakta alkışladı. Hasan kısa konuştu: "Merak eden herkes bu okulun sahibidir." Sonra gözlüğünü çıkarıp sildi; uzun uzun.',
    ],
  },
  {
    id: 'temiz',
    ad: 'Temiz sayfa',
    sart: 'Vicdan +10 ve üstü',
    sayfalar: [
      'Görev süresi bittiğinde hesaplar kuruşu kuruşuna kapandı. Müfettişler denetim raporuna tek cümle yazdı: "Bulgu yoktur."',
      'Hasan raporu çerçeveletmedi ama çekmecesinde sakladı. Bazı başarılar duvara asılmaz.',
    ],
  },
  {
    id: 'halkin',
    ad: 'Halkın adamı',
    sart: 'Sevilirlik 80 ve üstü, saygınlık 40 ve altı',
    sayfalar: [
      'Kantinde onun adına bir simit çeşidi var, yurtlarda onun adına bir maç turnuvası. Sıralama tablolarında ise adı pek geçmiyor.',
      'Bir gazeteci sordu: "Akademisyenler sizi pek sevmedi." Hasan omuz silkti: "Öğrenciler sevdi. Onlar da bir gün akademisyen olacak."',
    ],
  },
  {
    id: 'fildisi',
    ad: 'Fildişi kule',
    sart: 'Saygınlık 80 ve üstü, sevilirlik 40 ve altı',
    sayfalar: [
      'Dergiler, ödüller, davetler: hepsi geldi. Öğrenci temsilcisi ise veda mesajında yalnızca "Görüşmek üzere hocam" yazdı.',
      'Hasan son kez kampüste yürürken kimse selam vermedi; herkes saygıyla yol açtı. İkisi aynı şey değildi.',
    ],
  },
  {
    id: 'korkulan',
    ad: 'Korkulan rektör',
    sart: 'Sevilirlik 30 ve altı, saygınlık 60 ve üstü',
    sayfalar: [
      'Koridorlarda onun ayak sesi duyulunca kapılar kapanıyordu. İşler zamanında bitiyor, kimse gülmüyordu.',
      'Veda gününde odasına kimse uğramadı. Masasında tek bir not vardı, imzasız: "Verimliydi."',
    ],
  },
  {
    id: 'unutulan',
    ad: 'Unutulan rektör',
    sart: 'Sevilirlik ve saygınlık 30 ve altı',
    sayfalar: [
      'Görev süresi bitti; tören yapılmadı, haber çıkmadı. Rektörler galerisine fotoğrafı asıldı, biraz yamuk.',
      'Yıllar sonra bir öğrenci fotoğrafa bakıp sordu: "Bu kim?" Kimse emin değildi.',
    ],
  },
  {
    id: 'dengeli',
    ad: 'Dengeli lider',
    sart: 'Diğer her durum',
    sayfalar: [
      'Ne efsane ne skandal: sağlam bir dönem. Bütçe denk, binalar ayakta, mezunlar iş bulmuş.',
      'Veda konuşmasında Hasan "Elimden geleni yaptım" dedi. Salondaki herkes bunun doğru olduğunu biliyordu.',
    ],
  },
];

/* ---------------------------------------------------------------- Dönüm noktaları */

export type DonumId =
  | 'sevilen' | 'saygin' | 'efsane' | 'yuhalanan' | 'itibarsiz' | 'karanlik' | 'aydinlik' | 'mufettis' | 'iki-kahve' | 'gece-caycisi';

export interface DonumDef {
  id: DonumId;
  ad: string;
  sayfalar: string[];
}

export const DONUMLER: DonumDef[] = [
  {
    id: 'sevilen',
    ad: 'Kampüste alkış',
    sayfalar: [
      'Hasan yemekhaneye girdiğinde sıradaki öğrenciler alkışlamaya başladı. Tepsisini bırakıp şaşkınca etrafına baktı.',
      'Arkadan biri bağırdı: "Hocam simit zammını geri aldığınız için!" Hasan güldü; zammı Nurten Hanım geri aldırmıştı.',
    ],
  },
  {
    id: 'saygin',
    ad: 'Uzaktan bir telefon',
    sayfalar: [
      'Telefon sabah yedide çaldı. Hattın öbür ucunda bir bilim dergisinin editörü vardı: "Kapak için sizinle görüşmek istiyoruz."',
      'Hasan kapattıktan sonra beş dakika sessizce oturdu. Sonra annesini aradı.',
    ],
  },
  {
    id: 'efsane',
    ad: 'İki kanat',
    sayfalar: [
      'Akademik kurul toplantısında ilk kez hiç itiraz çıkmadı. Öğrenci konseyi de aynı gün teşekkür mektubu gönderdi.',
      'Nurten Hanım iki mektubu yan yana koydu: "Hocam, bu ikisi aynı gün hiç gelmemişti." Hasan ikisini de çerçeveletti.',
    ],
  },
  {
    id: 'yuhalanan',
    ad: 'Pankart',
    sayfalar: [
      'Rektörlük binasının önüne kocaman bir pankart asıldı. Üzerinde Hasan\'ın karikatürü vardı, gözlükleri fazla büyük çizilmişti.',
      'Hasan pencereden uzun süre baktı. "Gözlükler yanlış değil aslında" dedi Nurten Hanım\'a. Ama kimse gülmedi.',
    ],
  },
  {
    id: 'itibarsiz',
    ad: 'Boş sandalye',
    sayfalar: [
      'Uluslararası bir konferansta Hasan\'ın konuşmasına gelen kişi sayısı on ikiydi; dördü İTÜ\'den, biri Nurten Hanım.',
      'Konuşmanın sonunda tek soru geldi: "Salon kaçta boşalacak?"',
    ],
  },
  {
    id: 'karanlik',
    ad: 'Aynadaki adam',
    sayfalar: [
      'Sabah tıraş olurken Hasan aynada bir an kendini tanımadı. Gözlükleri aynıydı, kravatı aynıydı; bakışı değil.',
      'Masasına döndüğünde çekmecedeki kasaya dokunmadan önce bir süre bekledi. Sonra yine dokundu.',
    ],
  },
  {
    id: 'aydinlik',
    ad: 'Mektup',
    sayfalar: [
      'Posta kutusunda el yazısıyla bir zarf vardı: Kars\'tan bir bursiyerin annesi. "Oğlum mühendis oldu. Sizin sayenizde."',
      'Hasan mektubu iki kez okudu ve masanın camının altına koydu. Kötü günlerde oraya bakacaktı.',
    ],
  },
  {
    id: 'mufettis',
    ad: 'Kapıda müfettiş',
    sayfalar: [
      'Kapı çalındı. İçeri iki takım elbiseli, bir de dosya dolu bavul girdi. "Rutin bir inceleme, hocam."',
      'Hasan gülümsedi, çay söyledi. Masanın altında dizleri titriyordu.',
    ],
  },
  {
    id: 'iki-kahve',
    ad: 'İki kahve mi, altı mı?',
    sayfalar: [
      'Nurten Hanım kapıyı araladı: "Efendim, misafirleriniz için sade mi orta mı yaptırayım?" Odada Hasan\'dan başka kimse görünmüyordu.',
      'Hasan masadaki boş sandalyelere baktı. Eski hayatlarından kalan dört, beş Hasan, her biri bir işin başında. "Altı kahve, Nurten Hanım. Biri sade, gerisi orta."',
      'O günden sonra rektörlük mutfağına altılı bir fincan takımı alındı. Kimse sormadı. Nurten Hanım hepsini sıcak getirdi.',
    ],
  },
  {
    id: 'gece-caycisi',
    ad: 'Gece çaycısı',
    sayfalar: [
      'Gece yarısını çoktan geçmiş. Kütüphane kapanmış, kantinin ışığı yanıyor. Tezgâhın arkasında önlük giymiş biri çay dolduruyor.',
      'Sınav haftasının yorgun öğrencisi bardağı aldı, başını kaldırdı ve dondu kaldı. "Hocam... siz misiniz?" Hasan göz kırptı: "Şekerin yanda."',
      'Ertesi sabah kampüs hesapları bu fotoğrafla doldu. Altına bir öğrenci yazdı: "Rektör değil, gece çaycısı."',
    ],
  },
];

/** Dönüm noktalarından kazanılan kalıcı eşyalar. */
export const DONUM_ESYALARI: Partial<Record<DonumId, { ad: string; metin: string }>> = {
  'iki-kahve': { ad: 'Altılı fincan takımı', metin: 'Biri sade, gerisi orta. Bütün işletme geliri kalıcı olarak %3 fazla.' },
  'gece-caycisi': { ad: 'Gece çaycısının önlüğü', metin: 'Kantinin çay lekeli önlüğü. Kantin geliri kalıcı olarak %3 fazla.' },
};

/** İki kahve mi, altı mı: görevdeki hayalet sayısı. Gece çaycısı: sevilirlik, gece saatleri (dakika). */
export const DONUM_KAMPUS = { hayalet: 4, sevilirlik: 85, geceBas: 0, geceBit: 5 * 60, esyaEtki: 0.03 };

export const DONUM_ESIK = { sevilen: 90, saygin: 90, efsane: 85, yuhalanan: 15, itibarsiz: 15, karanlik: -12, aydinlik: 12, mufettis: 90 };
