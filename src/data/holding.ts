/**
 * Holding (Aşama 6, katman 3): Hisse, yönetim ağacı, birleşmeler ve yönetim kurulu kartları.
 * Tasarım ASAMA-6.md'de.
 */
import type { IsletmeId } from './isletme';

/** Holding kurmak için bu dönemde kazanılmış en az VP. */
export const HOLDING_ESIK = 30;
/** Hisse = ⌊√(çarpan × dönem VP) × Hisse çarpanı⌋. */
export const HISSE_CARPAN = 2;

export type YonetimId = 'sermaye' | 'akademi' | 'satin-alma' | 'koltuk' | 'vakif' | 'birlesme' | 'ihale';

export interface YonetimDef {
  id: YonetimId;
  ad: string;
  aciklama: string;
  maks: number;
  bedel: number;
  buyume: number;
}

export const YONETIM: YonetimDef[] = [
  { id: 'sermaye', ad: 'Sermaye artırımı', aciklama: 'TL geliri +%25', maks: 20, bedel: 1, buyume: 1.5 },
  { id: 'akademi', ad: 'Akademi', aciklama: 'Bilgi geliri +%30', maks: 20, bedel: 1, buyume: 1.5 },
  { id: 'vakif', ad: 'Vakıf bağlantısı', aciklama: 'VP kazancı +%25', maks: 10, bedel: 2, buyume: 1.7 },
  { id: 'satin-alma', ad: 'Satın alma ekibi', aciklama: 'Satın alma bedeli −%15', maks: 5, bedel: 2, buyume: 1.8 },
  { id: 'ihale', ad: 'Tanıdık ihale', aciklama: 'İhale bedeli −%20', maks: 4, bedel: 2, buyume: 1.8 },
  { id: 'koltuk', ad: 'Koltuk', aciklama: 'Kurul kartı +1', maks: 2, bedel: 4, buyume: 2.5 },
  { id: 'birlesme', ad: 'Birleşme uzmanı', aciklama: 'Birleşme etkisi +%50', maks: 4, bedel: 3, buyume: 2 },
];

export const YONETIM_ETKI = { sermaye: 0.25, akademi: 0.3, vakif: 0.25, satinAlma: 0.15, ihale: 0.2, birlesme: 0.5 };

/* ---------------------------------------------------------------- Birleşmeler */

export interface BirlesmeDef {
  id: string;
  ad: string;
  ortaklar: [IsletmeId, IsletmeId];
  etki: string;
}

export const BIRLESMELER: BirlesmeDef[] = [
  { id: 'tedarik', ad: 'Tedarik zinciri', ortaklar: ['ciftlik', 'kantin'], etki: 'Tedarik indirimi tam' },
  { id: 'kampus-kenti', ad: 'Kampüs kenti', ortaklar: ['arsa', 'yurt'], etki: 'Yurt talebi +%20' },
  { id: 'yemekhane', ad: 'Yemekhane', ortaklar: ['kantin', 'yurt'], etki: 'Kantin müşterisi +%25' },
  { id: 'malzeme-uzay', ad: 'Malzeme ve uzay', ortaklar: ['seramik', 'uzay'], etki: 'Isı kalkanı etkisi ×2' },
  { id: 'arge-kumesi', ad: 'Ar-Ge kümesi', ortaklar: ['teknokent', 'seramik'], etki: 'Fırın toleransı +%25, patent şansı +%15' },
  { id: 'savunma', ad: 'Savunma sanayii', ortaklar: ['teknokent', 'uzay'], etki: 'Fırlatma ödülü +%50' },
];

/** Birleşen işletmelerin TL geliri çarpanı. */
export const BIRLESME_GELIR = 0.25;
/** Birleşme bedeli: ortakların açılış bedeli toplamının bu oranı; ilk üç işletme sabit değer sayılır. */
export const BIRLESME_ORAN = 0.5;
export const BIRLESME_ILK_DEGER = 100_000;
export const BIRLESME_ETKI = { kampusKenti: 0.2, yemekhane: 0.25, kalkan: 2, tolerans: 0.25, patent: 0.15, savunma: 0.5 };

/* ---------------------------------------------------------------- Yönetim kurulu */

/** Toplantı aralığı ve kart etkilerinin süresi (saniye). */
export const KURUL_ARALIK = 4 * 60 * 60;
export const KURUL_SURE = 4 * 60 * 60;
export const KURUL_KART = 3;

export type KurulKartId =
  | 'buyume' | 'temettu' | 'arge-butcesi' | 'kucultme' | 'sosyal-sorumluluk' | 'halka-arz' | 'lobi' | 'yeni-pazar'
  | 'kriz' | 'transfer' | 'birlesme-firsati' | 'prim';

export interface KurulKartDef {
  id: KurulKartId;
  ad: string;
  metin: string;
  etki: string;
  /** Destede ağırlık (nadir kartlar düşük). */
  agirlik: number;
  /** Süreli mi (KURUL_SURE boyunca). */
  sureli: boolean;
}

export const KURUL_KARTLARI: KurulKartDef[] = [
  { id: 'buyume', ad: 'Agresif büyüme', metin: 'Üye Bey masaya vurdu: "Pazar bizi beklemez!"', etki: 'TL ×1,4 · denetim artışı ×1,3', agirlik: 3, sureli: true },
  { id: 'temettu', ad: 'Temettü dağıt', metin: 'Hissedarlar mutlu, kasa biraz incelir.', etki: 'Anında 30 dk\'lık gelir · sonra TL ×0,9', agirlik: 3, sureli: true },
  { id: 'arge-butcesi', ad: 'Ar-Ge bütçesi', metin: '"Biz bir üniversite holdingiyiz," dedi Hasan Bey. Kimse itiraz etmedi.', etki: 'Bilgi ×1,5', agirlik: 3, sureli: true },
  { id: 'kucultme', ad: 'Küçülme', metin: 'Danışmanlık firması 80 sayfalık rapor getirdi. Özeti: "Az çalışan, çok kâr."', etki: 'TL ×1,25 · sevilirlik −6', agirlik: 2, sureli: true },
  { id: 'sosyal-sorumluluk', ad: 'Sosyal sorumluluk', metin: 'Köy okuluna kütüphane. Fotoğraf çekildi ama kitaplar da gerçek.', etki: 'Sevilirlik +6 · vicdan +1 · Fon +2', agirlik: 3, sureli: false },
  { id: 'halka-arz', ad: 'Halka arz', metin: 'Gong çaldı. Hisse senedi ilk gün tavan.', etki: 'Hisse +1 · saygınlık −3', agirlik: 0.6, sureli: false },
  { id: 'lobi', ad: 'Lobi faaliyeti', metin: 'Ankara\'da üç gün, on iki toplantı, bir sürü çay.', etki: 'İhale ve satın alma −%30 · denetim +10', agirlik: 2, sureli: true },
  { id: 'yeni-pazar', ad: 'Yeni pazar', metin: 'Körfez\'den bir heyet geldi. Yurt, seramik ve uydu istiyorlar.', etki: 'Holding işletmeleri TL ×1,5', agirlik: 2, sureli: true },
  { id: 'kriz', ad: 'Kriz yönetimi', metin: 'İletişim ajansı bir açıklama metni yazdı. Hiçbir şey söylemiyor, çok iyi.', etki: 'Denetim −25 · itibar cezası biter', agirlik: 2, sureli: false },
  { id: 'transfer', ad: 'Teknoloji transferi', metin: 'Bir Alman firmasıyla ortak proje. Toplantı tutanakları iki dilde.', etki: 'Ar-Ge bedeli −%40', agirlik: 2, sureli: true },
  { id: 'birlesme-firsati', ad: 'Birleşme fırsatı', metin: 'Rakip holdingin CFO\'su istifa etti. Kapılar açık.', etki: 'Birleşme bedeli −%50', agirlik: 2, sureli: true },
  { id: 'prim', ad: 'Performans primi', metin: 'Çalışanlara prim. Hayaletler de pay istedi.', etki: 'Hayalet hızı ×1,5', agirlik: 2, sureli: true },
];

export const KURUL_ETKI = {
  buyumeTl: 1.4, buyumeDenetim: 1.3, temettuSaniye: 1800, temettuTl: 0.9, argeBilgi: 1.5, kucultmeTl: 1.25, kucultmeStat: 6,
  sosyalStat: 6, sosyalFon: 2, halkaArzStat: 3, lobi: 0.7, lobiDenetim: 10, yeniPazar: 1.5, kriz: 25, transfer: 0.6,
  birlesme: 0.5, prim: 1.5,
};

export const HOLDING_HIKAYESI = [
  'Vakıf büyüdü, büyüdü; bir gün bir bankacı geldi ve "Bu artık bir holding efendim," dedi.',
  'Hasan Bey kartvizitini yeniden bastırdı: "Prof. Dr. Hasan Mandal, Yönetim Kurulu Başkanı."',
  'Ama her holding gibi bu da sıfırdan başladı: Eskişehir, bir defter, bir kalem. Bu sefer cebinde bir hisse senedi vardı.',
];

export const HOLDING_BILDIRIM = {
  kurul: 'Efendim, yönetim kurulu toplandı. Sizin kararınızı bekliyorlar.',
  satinAlma: (ad: string) => `Efendim, ${ad} artık bizim. Rakip holding açıklama yapmadı.`,
  birlesme: (ad: string) => `Efendim, ${ad} birleşmesi imzalandı.`,
};

/* ---------------------------------------------------------------- Pazarlık minigame'i */

/** Temsilcinin açılış teklifi (puan), bastırınca artış aralığı ve sabır kaybı aralığı. */
export const PAZARLIK = { acilis: 1, artis: [0.15, 0.4], sabir: 100, kayip: [12, 30] };

export const TEMSILCILER = [
  { ad: 'Selim Bey', metin: 'Rakip holdingin CFO\'su. Hesap makinesini masaya koydu.' },
  { ad: 'Gönül Hanım', metin: 'Hukuk direktörü. Her cümleden sonra not alıyor.' },
  { ad: 'Tarık Bey', metin: 'Yönetim kurulu üyesi. Saatine bakıp duruyor.' },
  { ad: 'Aslı Hanım', metin: 'Yatırım bankacısı. Gülümsüyor ama gözleri gülmüyor.' },
];
