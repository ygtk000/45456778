/**
 * Vakıf (Aşama 6, katman 2): Vakıf Puanı, emekli hayaletler, burs fonu, bursiyerler, kampanyalar ve
 * mütevelli heyeti. Tasarım ASAMA-6.md'de.
 */
import type { StatKey } from './prolog';

/** Vakıf kurmak için bu dönemde kazanılmış en az MP. */
export const VAKIF_ESIK = 300;
/** VP = ⌊√(dönem MP ÷ bölen) × çarpan⌋. */
export const VP_BOLEN = 10;

/** Emekli gücü başına bütün gelire katkı. */
export const EMEKLI_KATKI = 0.005;

export type AlanId = 'muhendislik' | 'isletme' | 'sosyal' | 'hukuk';

export interface AlanDef {
  id: AlanId;
  ad: string;
  /** Mezun başına etki yazısı. */
  etki: string;
}

export const ALANLAR: AlanDef[] = [
  { id: 'muhendislik', ad: 'Mühendislik', etki: 'Bilgi +%4' },
  { id: 'isletme', ad: 'İşletme', etki: 'TL +%4' },
  { id: 'sosyal', ad: 'Sosyal bilimler', etki: 'Başlangıç statları +1' },
  { id: 'hukuk', ad: 'Hukuk', etki: 'Denetim artışı −%5' },
];

export const MEZUN_ETKI = { muhendislik: 0.04, isletme: 0.04, sosyal: 1, sosyalTavan: 25, hukuk: 0.05 };

/** Bursiyer: saatte harcadığı Fon ve mezuniyet süresi (saat). */
export const BURS_FON_SAAT = 1;
export const BURS_SAAT = 6;
/** Alanın mezun sayısı başına süre uzaması. */
export const BURS_UZAMA = 0.05;
export const KONTENJAN = 2;

export const BURSIYER_ADLARI = [
  'Ayşe', 'Mehmet', 'Zehra', 'Ali', 'Fatma', 'Mustafa', 'Elif', 'Hüseyin', 'Merve', 'Yusuf', 'Büşra', 'Emre',
  'Hatice', 'Ömer', 'Sude', 'Kerem', 'Rabia', 'Tuna', 'Gizem', 'Barış',
];
export const BURSIYER_MEMLEKET = ['Eskişehir', 'Kars', 'Sinop', 'Hatay', 'Bitlis', 'Muğla', 'Artvin', 'Kırşehir', 'Van', 'Edirne', 'Rize', 'Niğde'];

/** Bağış: temiz TL ile 1 Fon. Bedel saniyelik gelirin bu kadarı; hayat içinde her bağışta katlanır. */
export const VAKIF_BAGIS_SANIYE = 600;
export const VAKIF_BAGIS_TABAN = 1000;
export const VAKIF_BAGIS_BUYUME = 1.25;

export interface KampanyaDef {
  id: string;
  ad: string;
  metin: string;
  saat: number;
  fon: number;
  /** Kazancı belirleyen stat(lar) ve en düşük değer. */
  stat: StatKey[];
  min: number;
  /** Bedel: saniyelik temiz gelirin bu kadar saniyesi (en az KAMPANYA_TABAN). */
  bedelSaniye: number;
}

export const KAMPANYALAR: KampanyaDef[] = [
  { id: 'sosyal-medya', ad: 'Sosyal medya kampanyası', metin: '"Bir simit parası bir öğrencinin yarını." Etiket gündemde.', saat: 1, fon: 2, stat: ['sevilirlik'], min: 0, bedelSaniye: 120 },
  { id: 'mezunlar', ad: 'Mezunlar gecesi', metin: 'Eski öğrenciler, eski şarkılar, yeni bağışlar.', saat: 2, fon: 4, stat: ['sevilirlik'], min: 50, bedelSaniye: 300 },
  { id: 'sanayici', ad: 'Sanayici turu', metin: 'Organize sanayi bölgesinde fabrika fabrika gezilir. Çay çok, söz çok.', saat: 4, fon: 9, stat: ['sayginlik'], min: 55, bedelSaniye: 900 },
  { id: 'gala', ad: 'Yıldızlar gecesi', metin: 'Smokin, senfoni, sessiz müzayede. Hasan Bey kravatını üç kez değiştirdi.', saat: 8, fon: 20, stat: ['sevilirlik', 'sayginlik'], min: 60, bedelSaniye: 2400 },
];
export const KAMPANYA_TABAN = 500;

/* ---------------------------------------------------------------- Mütevelli heyeti */

export type MutevelliId = 'kontenjan' | 'hizli' | 'kampanya' | 'miras' | 'emekli' | 'hafiza' | 'kisa-yol';

export interface MutevelliDef {
  id: MutevelliId;
  ad: string;
  aciklama: string;
  maks: number;
  bedel: number;
  buyume: number;
}

export const MUTEVELLI: MutevelliDef[] = [
  { id: 'miras', ad: 'Miras çarpanı', aciklama: 'MP kazancı +%15', maks: 20, bedel: 1, buyume: 1.5 },
  { id: 'kontenjan', ad: 'Kontenjan', aciklama: 'Bursiyer yeri +1', maks: 4, bedel: 2, buyume: 2 },
  { id: 'hizli', ad: 'Hızlı mezuniyet', aciklama: 'Mezuniyet süresi −%10', maks: 5, bedel: 1, buyume: 1.8 },
  { id: 'kampanya', ad: 'Kampanya ağı', aciklama: 'Kampanya Fon\'u +%25', maks: 8, bedel: 1, buyume: 1.6 },
  { id: 'emekli', ad: 'Emekliler derneği', aciklama: 'Emekli bonusu +%50', maks: 5, bedel: 3, buyume: 1.8 },
  { id: 'hafiza', ad: 'Hayalet hafızası', aciklama: 'Vakıf kurulurken en güçlü hayalet kalır (+1)', maks: 3, bedel: 5, buyume: 2.5 },
  { id: 'kisa-yol', ad: 'Kısa yol', aciklama: 'Kariyer birikimi +%5', maks: 6, bedel: 2, buyume: 1.8 },
];

export const MUTEVELLI_ETKI = { miras: 0.15, hizli: 0.1, kampanya: 0.25, emekli: 0.5, kisaYol: 0.05 };

export const VAKIF_HIKAYESI = [
  'Hasan Bey bir sabah eski hayatlarının hepsini bir masaya dizdi: rektörlükler, kantinler, çiftlikler.',
  '"Bunların hiçbiri bende kalmayacak," dedi. "Ama bir öğrencinin bursu, onun çocuğuna da kalır."',
  'Vakfın tabelası asıldı. Hayaletler emekliye ayrıldı; ama koridorlarda hâlâ adımları duyuluyordu.',
];

export const VAKIF_BILDIRIM = {
  mezun: (ad: string, alan: string) => `Efendim, bursiyerimiz ${ad} ${alan} bölümünden mezun oldu. Size teşekkür mektubu yazmış.`,
  fonBitti: 'Efendim, burs fonu tükendi. Öğrencilerimiz bekliyor.',
  kampanyaBitti: (ad: string, fon: number) => `Efendim, ${ad} bitti. Fona ${fon} birim eklendi.`,
};

/* ---------------------------------------------------------------- Bağış kampanyası minigame'i */

export type ProjeId = 'burs' | 'laboratuvar' | 'kutuphane' | 'spor' | 'yurt';

export const PROJELER: { id: ProjeId; ad: string }[] = [
  { id: 'burs', ad: 'Burs' },
  { id: 'laboratuvar', ad: 'Laboratuvar' },
  { id: 'kutuphane', ad: 'Kütüphane' },
  { id: 'spor', ad: 'Spor' },
  { id: 'yurt', ad: 'Yurt' },
];

/** Bağışçılar: kim olduğu ve gönlünü çalan proje. */
export const BAGISCILAR: { ad: string; metin: string; proje: ProjeId }[] = [
  { ad: 'Fethiye Hanım', metin: 'Köyünden üniversiteye giden ilk kızmış. Bunu üç kez anlattı.', proje: 'burs' },
  { ad: 'Necmi Bey', metin: 'Lise harçlığını bir öğretmeni ödemiş. Hâlâ teşekkür mektubu yazıyor.', proje: 'burs' },
  { ad: 'Kemal Usta', metin: 'Bir dökümhane kurmuş. Kartvizitinde erimiş metal fotoğrafı var.', proje: 'laboratuvar' },
  { ad: 'Dr. Sevim Aydın', metin: 'Emekli kimyager. Çantasında hâlâ bir pipet taşıyor.', proje: 'laboratuvar' },
  { ad: 'Turgut Bey', metin: 'Sahaf. Eski bir Divan\'ı göstermek için bütün yemeği bekledi.', proje: 'kutuphane' },
  { ad: 'Leyla Hanım', metin: 'Gençliğini Beyazıt Devlet Kütüphanesi\'nde geçirmiş. Sessiz konuşuyor.', proje: 'kutuphane' },
  { ad: 'Oğuz Bey', metin: 'Eski milli voleybolcu. Selam verirken herkesin elini acıttı.', proje: 'spor' },
  { ad: 'Melis Hanım', metin: 'Sabah 5\'te koşmaya başlıyor. Gala davetine spor ayakkabıyla geldi.', proje: 'spor' },
  { ad: 'Rıza Bey', metin: 'Öğrenciyken İstanbul\'da yurt bulamamış, bir yıl akrabada yatmış.', proje: 'yurt' },
  { ad: 'Nermin Hanım', metin: 'Taşradan gelen torunu ev kiraları yüzünden okulu bırakmayı düşünmüş.', proje: 'yurt' },
];
