/**
 * Holding işletmeleri (Aşama 6): özel yurt, seramik fabrikası, teknokent, havacılık ve uzay.
 * Bütün denge sayıları burada; tasarım ASAMA-6.md'de.
 */
import type { ArgeDef } from './isletme';

/**
 * İşletme merdiveni: her holding işletmesinin bedelleri ve gelirleri bu çarpanla ölçeklenir, böylece
 * sırayla açılan her işletme bir öncekini geçer (arsa ~300 bin TL/sn'de doyarken yurt ~0,6 M, seramik ~1,5 M,
 * uzay uydularıyla birkaç M). Geri ödeme süreleri ölçekten bağımsızdır. Teknokent yatırımı zaten
 * temiz gelirle ölçeklendiği için yalnızca sabit bedelleri büyür. Denge raporu: design/balance/2026-12-14-isletme.md.
 */
export const OLCEK = { yurt: 1000, seramik: 250, teknokent: 1000, uzay: 2000 } as const;

/* ---------------------------------------------------------------- Özel yurt */

/** Kat başına oda; blok ve kat sınırları. */
export const YURT_ODA_KAT = 20;
export const YURT_BLOK_EN_FAZLA = 6;
export const YURT_KAT_EN_FAZLA = 8;
/** Başlangıç: bir blok, iki kat. */
export const YURT_BASLANGIC_KAT = 2;
/** Kat bedeli: taban × büyüme^(toplam kat − başlangıç). */
export const YURT_KAT_BEDEL = 60_000 * OLCEK.yurt;
export const YURT_KAT_BUYUME = 1.32;
/** Yeni blok bedeli: taban × büyüme^(blok − 1). */
export const YURT_BLOK_BEDEL = 400_000 * OLCEK.yurt;
export const YURT_BLOK_BUYUME = 3.5;

/** Adil aylık ücret tabanı (TL); hizmetler artırır. Bir oyun ayı bir saattir. */
export const YURT_ADIL_FIYAT = 900 * OLCEK.yurt;
export const YURT_AY_SANIYE = 3600;
/** Fiyat esnekliği: doluluk = talep × (adil ÷ fiyat)^esneklik. */
export const YURT_ESNEKLIK = 1.5;
export const YURT_FIYAT_EN_AZ = 200 * OLCEK.yurt;
export const YURT_FIYAT_EN_COK = 20_000 * OLCEK.yurt;
export const YURT_FIYAT_ADIM = 50 * OLCEK.yurt;

/** Akademik takvim: ay (0 = Ocak) -> talep çarpanı. */
/** Yaz okulu Ar-Ge'siyle dönem çarpanının tabanı. */
export const YURT_YAZ_OKULU_TABAN = 0.85;
export const YURT_DONEM = [0.95, 0.9, 1, 1, 0.95, 0.8, 0.45, 0.5, 1.15, 1.1, 1, 0.95];
export const YURT_DONEM_ADI = (ay: number): string =>
  ay === 8 ? 'Kayıt dönemi' : ay === 6 || ay === 7 ? 'Yaz tatili' : ay === 5 ? 'Final haftaları' : 'Dönem içi';

/** Memnuniyet: hedefe saatte bu kadar yaklaşır. */
export const MEMNUNIYET_HIZ = 12;
export const MEMNUNIYET_TABAN = 50;
/** Fiyat adilin altındaysa artı, üstündeyse eksi (oran başına). */
export const MEMNUNIYET_UCUZ = 30;
export const MEMNUNIYET_PAHALI = 40;
/** Neredeyse dolu yurt kalabalıktır. */
export const MEMNUNIYET_KALABALIK = 10;
export const MEMNUNIYET_SIKAYET = 40;
export const MEMNUNIYET_OVGU = 80;
/** Şikâyet ve övgü gönderisi aralığı (saniye) ve şikâyetin sevilirlik bedeli. */
export const YURT_GONDERI_ARALIK = 30 * 60;
export const YURT_SIKAYET_STAT = 0.5;
/** Arsadaki her öğrenci evi talebi artırır. */
export const YURT_OGRENCI_EVI = 0.03;
export const YURT_OGRENCI_EVI_TAVAN = 0.3;

export type HizmetId = 'yemekhane' | 'camasirhane' | 'etut' | 'spor' | 'guvenlik' | 'wifi';

export interface HizmetDef {
  id: HizmetId;
  ad: string;
  aciklama: string;
  bedel: number;
  /** Memnuniyet hedefine katkı ve adil fiyata çarpan. */
  memnuniyet: number;
  fiyat: number;
  /** Gelirin bu oranı gider olur. */
  gider: number;
}

export const HIZMETLER: HizmetDef[] = [
  { id: 'wifi', ad: 'Hızlı Wi-Fi', aciklama: 'Ödev teslim gecesi çökmeyen ağ.', bedel: 30_000 * OLCEK.yurt, memnuniyet: 6, fiyat: 0.05, gider: 0.01 },
  { id: 'camasirhane', ad: 'Çamaşırhane', aciklama: 'Kurutma makinesi dahil. Çorap kaybolma oranı düşük.', bedel: 80_000 * OLCEK.yurt, memnuniyet: 5, fiyat: 0.06, gider: 0.02 },
  { id: 'etut', ad: 'Etüt salonu', aciklama: '24 saat açık. Final haftası dolu.', bedel: 150_000 * OLCEK.yurt, memnuniyet: 7, fiyat: 0.08, gider: 0.02 },
  { id: 'yemekhane', ad: 'Yemekhane', aciklama: 'Kantin açıksa yemekler oradan gelir.', bedel: 250_000 * OLCEK.yurt, memnuniyet: 9, fiyat: 0.12, gider: 0.04 },
  { id: 'guvenlik', ad: 'Güvenlik ve resepsiyon', aciklama: 'Gece 23:00\'ten sonra misafir yok. Esneyerek.', bedel: 400_000 * OLCEK.yurt, memnuniyet: 6, fiyat: 0.08, gider: 0.03 },
  { id: 'spor', ad: 'Spor salonu', aciklama: 'Koşu bandı final haftasında boş kalır.', bedel: 700_000 * OLCEK.yurt, memnuniyet: 8, fiyat: 0.12, gider: 0.03 },
];

/** Oda turu: anında bu kadar saniyelik kira ve memnuniyet artışı. */
export const ODA_TURU_SANIYE = 4;
export const ODA_TURU_MEMNUNIYET = 0.4;

/* ---------------------------------------------------------------- Seramik fabrikası */

export type SeramikUrunId = 'cini' | 'vitrifiye' | 'porselen' | 'alumina' | 'kalkan';

export interface SeramikUrunDef {
  id: SeramikUrunId;
  ad: string;
  /** İdeal pişirme sıcaklığı (°C) ve birim fiyatı (TL). */
  ideal: number;
  fiyat: number;
  /** Fırın başına saniyelik üretim çarpanı (zor ürün yavaş pişer). */
  hiz: number;
  /** Açmak için gereken Ar-Ge. */
  arge?: string;
}

export const SERAMIK_URUNLER: SeramikUrunDef[] = [
  { id: 'cini', ad: 'İznik çinisi', ideal: 1000, fiyat: 60 * OLCEK.seramik, hiz: 1 },
  { id: 'vitrifiye', ad: 'Vitrifiye', ideal: 1200, fiyat: 150 * OLCEK.seramik, hiz: 0.7 },
  { id: 'porselen', ad: 'Porselen', ideal: 1350, fiyat: 420 * OLCEK.seramik, hiz: 0.5, arge: 'porselen' },
  { id: 'kalkan', ad: 'Isı kalkanı karosu', ideal: 1500, fiyat: 1200 * OLCEK.seramik, hiz: 0.3, arge: 'isi-kalkani' },
  { id: 'alumina', ad: 'Alümina teknik seramik', ideal: 1600, fiyat: 1800 * OLCEK.seramik, hiz: 0.25, arge: 'alumina' },
];

export const FIRIN_SICAKLIK_EN_AZ = 800;
export const FIRIN_SICAKLIK_EN_COK = 1700;
export const FIRIN_SICAKLIK_ADIM = 25;
/** Kalite toleransı (°C). */
export const FIRIN_TOLERANS = 150;
/** Fırın başına saniyelik üretim (birim) ve hat seviyesi başına artış. */
export const FIRIN_URETIM = 0.5;
export const FIRIN_SEVIYE_ARTIS = 0.25;
/** Yakıt gideri: fırın başına saniyede sıcaklık × bu kadar TL. */
export const FIRIN_YAKIT = 0.004 * OLCEK.seramik;
export const FIRIN_EN_FAZLA = 8;
export const FIRIN_BEDEL = 150_000 * OLCEK.seramik;
export const FIRIN_BUYUME = 3;
export const FIRIN_SEVIYE_BEDEL = 20_000 * OLCEK.seramik;
export const FIRIN_SEVIYE_BUYUME = 1.55;
/** Fırını yükle: bu kadar saniyelik üretim. */
export const FIRIN_YUKLE_SANIYE = 5;

/** Sipariş (sözleşme) teklifleri. */
export const SIPARIS_ARALIK = 40 * 60;
export const SIPARIS_KAPASITE = 3;
export const SIPARIS_AKTIF = 2;
/** Siparişin adedi: o ürünün bu kadar saniyelik üretimi. */
export const SIPARIS_SANIYE = [600, 1800];
export const SIPARIS_SURE_SAAT = [2, 6];
export const SIPARIS_CARPAN = [2, 3];
export const SIPARIS_KALITE = [0.6, 0.9];
/** Kabul edilmeyen teklifin ömrü (saniye). */
export const SIPARIS_OMUR = 2 * 60 * 60;

export const SIPARIS_MUSTERI = [
  'Belediye metro inşaatı', 'Otel zinciri', 'Hastane projesi', 'Savunma sanayii', 'Cami restorasyonu',
  'Uydu firması', 'Mutfak markası', 'İTÜ kampüs yenileme',
];

/* ---------------------------------------------------------------- Teknokent */

export type SektorId = 'yapay-zeka' | 'malzeme' | 'savunma' | 'biyotek' | 'oyun';

export interface SektorDef {
  id: SektorId;
  ad: string;
  aciklama: string;
  /** Aşama başına başarı olasılığı (mühendisler artırır). */
  basari: number;
  /** Tohum aşamasının süresi (dakika); her aşama ×1,5. */
  dakika: number;
  /** Tohum yatırımı: saniyelik temiz gelirin bu kadar saniyesi; her aşama ×2,5. */
  yatirimSaniye: number;
  /** Çıkışta toplam yatırımın katı. */
  carpan: number;
  /** Çıkışta patent olasılığı. */
  patent: number;
}

export const SEKTORLER: SektorDef[] = [
  { id: 'oyun', ad: 'Oyun stüdyosu', aciklama: 'Hızlı ve güvenli. Bir idle oyun yapıyorlar.', basari: 0.85, dakika: 20, yatirimSaniye: 300, carpan: 3.2, patent: 0.1 },
  { id: 'malzeme', ad: 'Malzeme girişimi', aciklama: 'Hasan Bey\'in alanı. Patentleri fırını iyileştirir.', basari: 0.75, dakika: 40, yatirimSaniye: 600, carpan: 4.5, patent: 0.5 },
  { id: 'savunma', ad: 'Savunma teknolojisi', aciklama: 'Patentleri fırlatma başarısını artırır.', basari: 0.7, dakika: 60, yatirimSaniye: 900, carpan: 5.5, patent: 0.45 },
  { id: 'yapay-zeka', ad: 'Yapay zekâ', aciklama: 'Ya çok büyük ya hiç.', basari: 0.58, dakika: 45, yatirimSaniye: 1200, carpan: 9, patent: 0.3 },
  { id: 'biyotek', ad: 'Biyoteknoloji', aciklama: 'Uzun, riskli, çok kârlı.', basari: 0.55, dakika: 90, yatirimSaniye: 1800, carpan: 12, patent: 0.4 },
];

export const ASAMA_ADI = ['Tohum', 'Seri A', 'Seri B'];
export const ASAMA_SURE_BUYUME = 1.5;
export const ASAMA_YATIRIM_BUYUME = 2.5;
export const GIRISIM_YER = 3;
export const GIRISIM_YER_EN_FAZLA = 8;
export const GIRISIM_EN_AZ_YATIRIM = 5_000 * OLCEK.teknokent;

/** Mühendis: başarı ve hız katkısı, işe alım bedeli. */
export const MUHENDIS_BASARI = 0.03;
export const MUHENDIS_HIZ = 0.15;
export const MUHENDIS_BEDEL = 25_000 * OLCEK.teknokent;
export const MUHENDIS_BUYUME = 1.3;
export const BASARI_TAVAN = 0.95;
/**
 * Patent: çıkış değerinin bu oranı saniyelik telif olur. Çıkış değeri ~26.000 saniyelik gelir olduğundan
 * bir patent gelire ~%5 ekler (eskiden 0,0002 ile ~%500 ekliyor, teknokenti sınırsız büyütüyordu).
 */
export const PATENT_TELIF = 0.000002;
/** Malzeme patenti fırın toleransını, savunma patenti fırlatma başarısını artırır. */
export const PATENT_TOLERANS = 0.1;
export const PATENT_TOLERANS_TAVAN = 0.5;
export const PATENT_FIRLATMA = 0.03;
export const PATENT_FIRLATMA_TAVAN = 0.15;
/** Mentorluk: süren aşamalardan bu kadar saniye ve kalanın bu oranı düşer. */
export const MENTORLUK_SANIYE = 2;
export const MENTORLUK_ORAN = 0.004;

export const GIRISIM_ADLARI: Record<SektorId, string[]> = {
  oyun: ['Simit Studios', 'Kuyruk Games', 'Final Haftası Interactive', 'Arı Oyun'],
  malzeme: ['Sinter Labs', 'Kaolen Teknoloji', 'NanoToz', 'Fırın Zekâ'],
  savunma: ['Ayazağa Savunma', 'Kalkan Sistem', 'Göktürk Elektronik', 'Radar Kuşu'],
  'yapay-zeka': ['Mandal AI', 'Derin Simit', 'BoğazGPT', 'Tahmin.io'],
  biyotek: ['Hücre Bio', 'Enzim Vadisi', 'Mikrop Avcısı', 'GenAyazağa'],
};

/* ---------------------------------------------------------------- Havacılık ve uzay */

export type HatId = 'govde' | 'motor' | 'aviyonik' | 'uydu';

export interface HatDef {
  id: HatId;
  ad: string;
  /** Seviye başına dakikada üretilen parça. */
  hiz: number;
  bedel: number;
  buyume: number;
}

export const HATLAR: HatDef[] = [
  { id: 'govde', ad: 'Gövde hattı', hiz: 0.04, bedel: 60_000 * OLCEK.uzay, buyume: 1.55 },
  { id: 'motor', ad: 'Motor hattı', hiz: 0.03, bedel: 90_000 * OLCEK.uzay, buyume: 1.6 },
  { id: 'aviyonik', ad: 'Aviyonik hattı', hiz: 0.05, bedel: 50_000 * OLCEK.uzay, buyume: 1.5 },
  { id: 'uydu', ad: 'Uydu hattı', hiz: 0.025, bedel: 120_000 * OLCEK.uzay, buyume: 1.6 },
];

/** Bir parçanın depodaki üst sınırı. */
export const PARCA_DEPO = 5;
/** Fırlatma pencereleri: periyot, açık kalma süresi (saniye). */
export const PENCERE_PERIYOT = 3 * 60 * 60;
export const PENCERE_SURE = 45 * 60;
export type Hava = 'acik' | 'ruzgarli' | 'firtina';
export const HAVA_ADI: Record<Hava, string> = { acik: 'Açık hava', ruzgarli: 'Rüzgârlı', firtina: 'Fırtına: iptal' };
export const HAVA_CEZA: Record<Hava, number> = { acik: 0, ruzgarli: 0.1, firtina: 1 };
export const FIRLATMA_BASARI = 0.75;
/** Isı kalkanı: her fırlatmada en çok bu kadar karo kullanılır, her biri başarıya katkı. */
export const KALKAN_KULLANIM = 5;
export const KALKAN_BASARI = 0.02;
export const FIRLATMA_TAVAN = 0.98;
/** Görev ödülü (TL, uydu başına) ve uydunun saniyelik geliri, ömrü. */
export const GOREV_ODULU = 150_000 * OLCEK.uzay;
export const UYDU_GELIR = 250 * OLCEK.uzay;
export const UYDU_OMUR = 24 * 60 * 60;
/** Montaj: her hatta bu kadar dakikalık üretim. */
export const MONTAJ_DAKIKA = 0.15;

/* ---------------------------------------------------------------- Ar-Ge */

export const ARGE2: ArgeDef[] = [
  { id: 'yurt-akilli', isletme: 'yurt', ad: 'Akıllı yurt', aciklama: 'Memnuniyet hedefi +8.', bedel: 4e15 },
  { id: 'yurt-uygulama', isletme: 'yurt', ad: 'Yurt uygulaması', aciklama: 'Şikâyetler sevilirliği etkilemez.', bedel: 8e15 },
  { id: 'yurt-yaz-okulu', isletme: 'yurt', ad: 'Yaz okulu ve stajyer misafirhanesi', aciklama: 'Yaz aylarında talep en az %85.', bedel: 6e15 },

  { id: 'sinterleme', isletme: 'seramik', ad: 'Sinterleme', aciklama: 'Fırın toleransı ×1,5.', bedel: 6e15 },
  { id: 'porselen', isletme: 'seramik', ad: 'Porselen reçetesi', aciklama: 'Porselen üretimi.', bedel: 4e15 },
  { id: 'isi-kalkani', isletme: 'seramik', ad: 'Isı kalkanı', aciklama: 'Uzay için ısı kalkanı karosu.', bedel: 1.5e16, once: 'porselen' },
  { id: 'alumina', isletme: 'seramik', ad: 'Alümina tozu', aciklama: 'Teknik seramik üretimi.', bedel: 3e16, once: 'porselen' },
  { id: 'tunel-firin', isletme: 'seramik', ad: 'Tünel fırın', aciklama: 'Üretim hızı ×2.', bedel: 2e16 },

  { id: 'kulucka', isletme: 'teknokent', ad: 'Kuluçka katı', aciklama: 'Girişim yeri +2.', bedel: 8e15 },
  { id: 'hizlandirici', isletme: 'teknokent', ad: 'Hızlandırıcı programı', aciklama: 'Aşama süreleri −%25.', bedel: 1.2e16 },
  { id: 'melek', isletme: 'teknokent', ad: 'Melek yatırımcı ağı', aciklama: 'Yatırımlar −%20.', bedel: 1.6e16 },
  { id: 'patent-ofisi', isletme: 'teknokent', ad: 'Patent ofisi', aciklama: 'Patent şansı +%20.', bedel: 2.5e16 },

  { id: 'aviyonik-2', isletme: 'uzay', ad: 'Gelişmiş aviyonik', aciklama: 'Fırlatma başarısı +%10.', bedel: 2e16 },
  { id: 'yakit', isletme: 'uzay', ad: 'Yeni nesil yakıt', aciklama: 'Motor hattı ×1,5.', bedel: 2.5e16 },
  { id: 'yeniden-kullanim', isletme: 'uzay', ad: 'Yeniden kullanılabilir roket', aciklama: 'Başarılı fırlatmada gövde geri döner.', bedel: 5e16 },
  { id: 'buyuk-yuk', isletme: 'uzay', ad: 'Büyük faydalı yük', aciklama: 'Her fırlatma iki uydu taşır.', bedel: 8e16, once: 'yakit' },
  { id: 'yer-istasyonu', isletme: 'uzay', ad: 'Yer istasyonu', aciklama: 'Uydu geliri +%50.', bedel: 4e16 },
];

export const SINTERLEME = 1.5;
export const TUNEL_FIRIN = 2;
export const KULUCKA_YER = 2;
export const HIZLANDIRICI = 0.75;
export const MELEK = 0.8;
export const PATENT_OFISI = 0.2;
export const AVIYONIK_2 = 0.1;
export const YAKIT_HIZ = 1.5;
export const YER_ISTASYONU = 1.5;
export const AKILLI_YURT = 8;
