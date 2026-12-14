/**
 * İşletme verisi (Aşama 3): kantin, arsa, çiftlik, Ar-Ge ve minigame'ler.
 * Bütün denge sayıları burada; tasarım ASAMA-3.md'de.
 */
import type { StatKey } from './prolog';

export type IsletmeId = 'kantin' | 'arsa' | 'ciftlik' | 'yurt' | 'seramik' | 'teknokent' | 'uzay';
/** Rektörlükte açılan ilk üç işletme. */
export const ILK_ISLETMELER: IsletmeId[] = ['kantin', 'arsa', 'ciftlik'];
/** Holding katmanında satın alınan işletmeler. */
export const HOLDING_ISLETMELERI: IsletmeId[] = ['yurt', 'seramik', 'teknokent', 'uzay'];
export type Mekan = 'rektorluk' | IsletmeId;

export interface IsletmeDef {
  id: IsletmeId;
  ad: string;
  /** Açılış ihalesinin adı ve Bilgi bedeli (holding işletmelerinde TL ile satın alma bedeli). */
  ihale: string;
  bedel: number;
  /** Holding işletmesi: ilk holdingden sonra TL ile satın alınır. */
  holding?: boolean;
  sart?: { stat: StatKey; min: number };
  /** Açılışta kasaya konan başlangıç sermayesi (TL): ilk alımlar beklemeden yapılabilsin. */
  sermaye: number;
  /** Ana eylem düğmesinin yazısı. */
  eylem: string;
  /** Açılışta gösterilen hikâye. */
  giris: string[];
}

export const ISLETMELER: IsletmeDef[] = [
  {
    id: 'kantin',
    ad: 'Kantin',
    ihale: 'Kantin ihalesi',
    bedel: 2e12,
    sermaye: 100,
    eylem: 'Yemek servis et',
    giris: [
      'İhale dosyası tek sayfaydı. Tek teklif de rektörlükten geldi. Komisyon oybirliğiyle karar verdi.',
      'Kantin artık Hasan Bey\'in. Çay ocağı, simit tezgâhı ve öğle saatlerinde kapıya dayanan kuyruk dahil.',
    ],
  },
  {
    id: 'arsa',
    ad: 'Arsa',
    ihale: 'Emlak şirketi kuruluşu',
    bedel: 3e13,
    sermaye: 5_000,
    sart: { stat: 'sayginlik', min: 55 },
    eylem: 'Kira topla',
    giris: [
      'Saygın bir rektörün sözüne bankalar da inanır. Kredi onayı aynı gün geldi.',
      'Kampüsün çevresinde boş parseller var. Şimdilik boş.',
    ],
  },
  {
    id: 'ciftlik',
    ad: 'Çiftlik',
    ihale: 'Ziraat arazisi tahsisi',
    bedel: 1e14,
    sermaye: 1_500,
    sart: { stat: 'sevilirlik', min: 55 },
    eylem: 'Hasat et',
    giris: [
      'Öğrenciler "Kantinin domatesi neden plastik tadında?" diye sordu. Hasan Bey cevabı bizzat yetiştirmeye karar verdi.',
      'Arazi tahsis edildi, traktör kiralandı, saman balyaları geldi. Toprak sabırlıdır; Hasan Bey de öyle olmaya çalışacak.',
    ],
  },
  {
    id: 'yurt',
    ad: 'Yurt',
    ihale: 'Özel yurt satın alma',
    bedel: 100_000_000,
    holding: true,
    sermaye: 20_000_000,
    sart: { stat: 'sevilirlik', min: 55 },
    eylem: 'Oda turu',
    giris: [
      'Rakip holdingin yurdu satılıktı: musluklar damlıyor, Wi-Fi yalnızca koridorun ucunda çekiyor.',
      'Hasan Bey sözleşmeyi imzaladı ve ilk iş olarak bir şikâyet kutusu astı. Kutu ertesi sabah doluydu.',
    ],
  },
  {
    id: 'seramik',
    ad: 'Seramik',
    ihale: 'Seramik fabrikası satın alma',
    bedel: 400_000_000,
    holding: true,
    sermaye: 15_000_000,
    eylem: 'Fırını yükle',
    giris: [
      'Kırk yıl önce Newcastle\'da bir fırının başında sabahlamıştı. Şimdi fırın onundu.',
      '"Sıcaklığı ben ayarlarım," dedi ustabaşına. Ustabaşı, bir metalurji profesörüyle tartışmamayı seçti.',
    ],
  },
  {
    id: 'teknokent',
    ad: 'Teknokent',
    ihale: 'Teknokent hisselerinin devri',
    bedel: 2_000_000_000,
    holding: true,
    sermaye: 200_000_000,
    sart: { stat: 'sayginlik', min: 60 },
    eylem: 'Mentorluk',
    giris: [
      'Teknokentin koridorlarında herkes bir şeyi "yeniden tanımlıyordu". Hasan Bey önce kahve makinesini yeniden tanımladı.',
      'Girişimciler sırayla sunum yaptı. Hepsinin son slaytında aynı grafik vardı: sağa ve yukarı.',
    ],
  },
  {
    id: 'uzay',
    ad: 'Uzay',
    ihale: 'Havacılık ve uzay şirketi satın alma',
    bedel: 20_000_000_000,
    holding: true,
    sermaye: 2_000_000_000,
    sart: { stat: 'sayginlik', min: 65 },
    eylem: 'Montaj',
    giris: [
      'Hangarın kapısı açıldığında içeride yarım bir roket duruyordu. Gerisi "bütçe gelince" yapılacaktı.',
      'Bütçe geldi. Hasan Bey ilk toplantıda tek bir şey sordu: "Isı kalkanını kim yapıyor?"',
    ],
  },
];

/* ---------------------------------------------------------------- Ürünler */

export type UrunId = 'bugday' | 'domates' | 'patates' | 'mercimek' | 'cay' | 'misir' | 'yumurta' | 'sut';

export interface UrunDef {
  id: UrunId;
  ad: string;
  /** Pazar fiyatı (TL / birim). */
  fiyat: number;
}

export const URUNLER: Record<UrunId, UrunDef> = {
  bugday: { id: 'bugday', ad: 'Buğday', fiyat: 1 },
  domates: { id: 'domates', ad: 'Domates', fiyat: 3 },
  patates: { id: 'patates', ad: 'Patates', fiyat: 2 },
  mercimek: { id: 'mercimek', ad: 'Mercimek', fiyat: 3 },
  cay: { id: 'cay', ad: 'Çay', fiyat: 4 },
  misir: { id: 'misir', ad: 'Mısır', fiyat: 1.5 },
  yumurta: { id: 'yumurta', ad: 'Yumurta', fiyat: 2 },
  sut: { id: 'sut', ad: 'Süt', fiyat: 3 },
};

/* ---------------------------------------------------------------- Kantin */

export type IstasyonId = 'malzeme' | 'hazirlik' | 'pisirme' | 'servis';

export interface IstasyonDef {
  id: IstasyonId;
  ad: string;
  aciklama: string;
  /** Seviye başına saniyelik porsiyon kapasitesi. */
  kapasite: number;
  /** İlk seviye bedeli (TL) ve her seviyede çarpan. */
  bedel: number;
  buyume: number;
}

export const ISTASYONLAR: IstasyonDef[] = [
  { id: 'malzeme', ad: 'Malzeme deposu', aciklama: 'Kolilerin açıldığı yer.', kapasite: 0.5, bedel: 12, buyume: 1.15 },
  { id: 'hazirlik', ad: 'Hazırlık tezgâhı', aciklama: 'Doğrama, yoğurma, dilimleme.', kapasite: 0.4, bedel: 15, buyume: 1.15 },
  { id: 'pisirme', ad: 'Ocak ve fırın', aciklama: 'Tost makinesi dahil.', kapasite: 0.3, bedel: 20, buyume: 1.16 },
  { id: 'servis', ad: 'Servis ve kasa', aciklama: 'Fiş, tepsi, "sıradaki!"', kapasite: 0.5, bedel: 14, buyume: 1.15 },
];

/** Bu seviyelerde istasyon kapasitesi iki katına çıkar. */
export const ISTASYON_ESIKLERI = [10, 25, 50, 100, 200, 300, 400, 500];

/** Kuyruk kapasitesi: taban + servis seviyesi başına. */
export const KUYRUK_TABAN = 20;
export const KUYRUK_SEVIYE = 2;

/** Saniyelik müşteri gelişi tabanı. */
export const MUSTERI_TABAN = 0.4;

/** Dokunuşla servis: taban porsiyon + servis seviyesinin bu kadarı. */
export const DOKUNUS_SERVIS_ORANI = 0.25;

export interface TarifDef {
  id: string;
  ad: string;
  fiyat: number;
  maliyet: number;
  /** Müşteri gelişine çarpan. */
  populerlik: number;
  /** Çiftlikten gelince maliyeti düşüren ürünler (porsiyon başına birer birim). */
  urunler: UrunId[];
  /** Açmak için Ar-Ge bedeli (Bilgi). 0: baştan açık. */
  arge: number;
}

export const TARIFLER: TarifDef[] = [
  { id: 'cay', ad: 'Çay', fiyat: 5, maliyet: 1, populerlik: 1, urunler: ['cay'], arge: 0 },
  { id: 'simit', ad: 'Simit', fiyat: 10, maliyet: 3, populerlik: 1, urunler: ['bugday'], arge: 0 },
  { id: 'tost', ad: 'Kaşarlı tost', fiyat: 25, maliyet: 8, populerlik: 1.1, urunler: ['bugday'], arge: 5e12 },
  { id: 'patates', ad: 'Patates kızartması', fiyat: 28, maliyet: 8, populerlik: 1.2, urunler: ['patates'], arge: 2e13 },
  { id: 'mercimek', ad: 'Mercimek çorbası', fiyat: 30, maliyet: 9, populerlik: 1.2, urunler: ['mercimek'], arge: 4e13 },
  { id: 'sutlac', ad: 'Fırın sütlaç', fiyat: 35, maliyet: 10, populerlik: 1.15, urunler: ['sut'], arge: 8e13 },
  { id: 'menemen', ad: 'Menemen', fiyat: 45, maliyet: 14, populerlik: 1.25, urunler: ['yumurta', 'domates'], arge: 1.5e14 },
  { id: 'doner', ad: 'Tavuk döner', fiyat: 90, maliyet: 30, populerlik: 1.45, urunler: [], arge: 4e14 },
];

/** Menüde aynı anda kaç yemek olabilir (Ar-Ge ile artar). */
export const MENU_TABAN = 2;
export const MENU_EN_FAZLA = 5;

/** Tedarik tam karşılanınca maliyet indirimi ve popülerlik artışı. */
export const TEDARIK_INDIRIM = 0.6;
export const TEDARIK_POPULERLIK = 0.2;

/** Şube bedeli: taban × büyüme^şube sayısı (TL). İlk şubeden sonra her şube bir ticari bina ister. */
export const SUBE_BEDEL = 5000;
export const SUBE_BUYUME = 5;
/**
 * Her şube müşteri akışını, istasyon kapasitesini ve kuyruğu bu kadar katlar (çarpan^şube).
 * 3 ve 5 ile geri ödeme her şubede ×1,67 uzar: 8. şube ~8 saat, kantin ~30 bin TL/sn (arsanın ~%10'u).
 */
export const SUBE_CARPAN = 3;

export interface Dalga {
  ad: string;
  carpan: number;
}

/** Günün saatine göre müşteri dalgası (yerel saat). */
export function kantinDalgasi(saat: number, dakika: number): Dalga {
  const dk = saat * 60 + dakika;
  if (dk >= 11 * 60 + 30 && dk < 14 * 60) return { ad: 'Öğle yoğunluğu', carpan: 3 };
  if (saat >= 8 && saat < 18 && dakika >= 50) return { ad: 'Ders arası', carpan: 2 };
  if (saat >= 18 && saat < 22) return { ad: 'Akşam', carpan: 0.8 };
  if (saat >= 22 || saat < 7) return { ad: 'Gece', carpan: 0.2 };
  return { ad: 'Normal saat', carpan: 1 };
}

/* ---------------------------------------------------------------- Arsa */

export type MahalleId = 'ayazaga' | 'maslak' | 'sariyer' | 'levent' | 'besiktas' | 'kadikoy';

export interface MahalleDef {
  id: MahalleId;
  ad: string;
  /** Parselin taban değeri (TL). */
  deger: number;
  kampus: boolean;
  /** Piyasa dalgası: büyük dalganın periyodu (saat) ve evresi. */
  periyot: number;
  evre: number;
  /** İnşaat süresi çarpanı (pahalı mahallede iş uzun sürer). */
  sure: number;
  /**
   * Kira getirisi çarpanı: pahalı mahalle daha çok kira getirir ama yatırımı daha geç öder.
   * Konutun geri ödemesi Ayazağa'da ~1 saat, Kadıköy'de ~6 saat (KIRA_ORANI ile).
   */
  getiri: number;
}

export const MAHALLELER: MahalleDef[] = [
  { id: 'ayazaga', ad: 'Ayazağa', deger: 2_000, kampus: true, periyot: 9, evre: 0.3, sure: 1, getiri: 1 },
  { id: 'maslak', ad: 'Maslak', deger: 15_000, kampus: true, periyot: 11, evre: 2.1, sure: 1.2, getiri: 0.75 },
  { id: 'sariyer', ad: 'Sarıyer', deger: 100_000, kampus: false, periyot: 13, evre: 4.0, sure: 1.4, getiri: 0.55 },
  { id: 'levent', ad: 'Levent', deger: 800_000, kampus: false, periyot: 8, evre: 1.2, sure: 1.6, getiri: 0.4 },
  { id: 'besiktas', ad: 'Beşiktaş', deger: 6_000_000, kampus: false, periyot: 15, evre: 5.3, sure: 1.8, getiri: 0.3 },
  { id: 'kadikoy', ad: 'Kadıköy', deger: 50_000_000, kampus: false, periyot: 10, evre: 3.4, sure: 2, getiri: 0.22 },
];

export const PARSEL_SAYISI = 3;

/** Piyasa dalgasının genliği: büyük dalga ve kısa dalgalanma. */
export const PIYASA_GENLIK = 0.25;
export const PIYASA_KISA_GENLIK = 0.08;
export const PIYASA_KISA_PERIYOT = 1.7;

export type BinaId = 'konut' | 'ticari' | 'ogrenci' | 'ofis';

export interface BinaDef {
  id: BinaId;
  ad: string;
  aciklama: string;
  /** Bedel: parsel taban değerinin katı. */
  bedel: number;
  /** İnşaat süresi (dakika), mahalle çarpanıyla. */
  dakika: number;
  /** Kira çarpanı. */
  kira: number;
  /** Kirayı besleyen stat (0,5 + stat/100 çarpanı). */
  stat?: StatKey;
  /** Kampüs çevresine yapılınca verdiği stat. */
  kampusEtkisi?: { stat: StatKey; deger: number };
}

export const BINALAR: BinaDef[] = [
  { id: 'konut', ad: 'Konut', aciklama: 'Sakin kiracı, düzenli kira.', bedel: 1.5, dakika: 10, kira: 1 },
  { id: 'ticari', ad: 'Ticari bina', aciklama: 'Kantin şubesi için yer.', bedel: 2, dakika: 20, kira: 1.3 },
  {
    id: 'ogrenci', ad: 'Öğrenci evi', aciklama: 'Kirası sevilirlikle artar.', bedel: 1.6, dakika: 15, kira: 1.1, stat: 'sevilirlik',
    kampusEtkisi: { stat: 'sevilirlik', deger: 2 },
  },
  {
    id: 'ofis', ad: 'Ofis', aciklama: 'Kirası saygınlıkla artar.', bedel: 2.5, dakika: 30, kira: 1.5, stat: 'sayginlik',
    kampusEtkisi: { stat: 'sayginlik', deger: 2 },
  },
];

/** Kira: parsel değerinin bu kadarı saniyede (taban, mahalle getirisiyle çarpılır). 1/1800: yarım saatte bir parsel değeri. */
export const KIRA_ORANI = 1 / 1800;
/** Kampüs çevresi kira çarpanı. */
export const KAMPUS_KIRA = 1.25;
/** Kira kasası kaç saniyelik kirayı alır. */
export const KASA_SANIYE = 2 * 60 * 60;
/** Satışta binanın bedelinin geri dönen oranı. */
export const BINA_SATIS_ORANI = 0.8;

/** Mahalle geliştirme: seviye başına kira ve değer artışı, bedel. */
export const GELISIM_KIRA = 0.15;
export const GELISIM_DEGER = 0.1;
export const GELISIM_BEDEL = 2;
export const GELISIM_BUYUME = 2;

/* ---------------------------------------------------------------- Çiftlik */

export type Mevsim = 'ilkbahar' | 'yaz' | 'sonbahar' | 'kis';
export const MEVSIMLER: Mevsim[] = ['ilkbahar', 'yaz', 'sonbahar', 'kis'];
export const MEVSIM_ADI: Record<Mevsim, string> = { ilkbahar: 'İlkbahar', yaz: 'Yaz', sonbahar: 'Sonbahar', kis: 'Kış' };
/** Bir mevsimin gerçek süresi (saniye). */
export const MEVSIM_SANIYE = 3 * 60 * 60;
/** Mevsimi dışındaki ürünün pazar fiyatı çarpanı. */
export const MEVSIM_DISI_FIYAT = 1.5;

export interface EkinDef {
  id: UrunId;
  /** Büyüme süresi (dakika). */
  dakika: number;
  mevsimler: Mevsim[];
  /** Tarla seviyesi başına hasat verimi. */
  verim: number;
}

export const EKINLER: EkinDef[] = [
  { id: 'bugday', dakika: 20, mevsimler: ['ilkbahar', 'sonbahar'], verim: 40 },
  { id: 'domates', dakika: 30, mevsimler: ['ilkbahar', 'yaz'], verim: 30 },
  { id: 'patates', dakika: 25, mevsimler: ['ilkbahar', 'sonbahar', 'kis'], verim: 35 },
  { id: 'mercimek', dakika: 40, mevsimler: ['sonbahar', 'kis'], verim: 30 },
  { id: 'cay', dakika: 60, mevsimler: ['yaz'], verim: 50 },
  { id: 'misir', dakika: 35, mevsimler: ['yaz'], verim: 45 },
];

export const TARLA_BASLANGIC = 2;
export const TARLA_EN_FAZLA = 12;
/** Yeni tarla bedeli: taban × büyüme^(tarla sayısı − başlangıç). */
export const TARLA_BEDEL = 500;
export const TARLA_BUYUME = 3;
/** Tarla seviyesi bedeli: taban × büyüme^seviye. */
export const TARLA_SEVIYE_BEDEL = 20;
export const TARLA_SEVIYE_BUYUME = 1.65;
/**
 * Hasat verimi seviyeyle katlanır: verim × büyüme^(seviye − 1). Geri ödeme her seviyede ×1,1 uzar:
 * ilk seviye ~30 dk, 28. seviye ~8 saat (tarla başına ~2 bin TL/sn).
 */
export const TARLA_VERIM_BUYUME = 1.5;
/** Tarla seviyesi tavanı: verim katlandığı için tavansız çiftlik servetle sınırsız büyür (25. seviye ~560× buğday). */
export const TARLA_SEVIYE_EN_FAZLA = 25;
/** Silo en az bu kadar tam hasat alır (tarla başına en verimli ekinle). */
export const SILO_HASAT = 3;

export type AgilId = 'kumes' | 'ahir';

export interface AgilDef {
  id: AgilId;
  ad: string;
  hayvan: string;
  urun: UrunId;
  /** Hayvan başına bir ürün için saniye. */
  saniye: number;
  /** Hayvan başına dakikalık yem. */
  yem: number;
  /** Hayvan bedeli: taban × büyüme^sayı. */
  bedel: number;
  buyume: number;
  /** Seviye başına hayvan kapasitesi ve seviye bedeli. */
  kapasite: number;
  seviyeBedel: number;
  seviyeBuyume: number;
}

export const AGILLAR: AgilDef[] = [
  { id: 'kumes', ad: 'Kümes', hayvan: 'Tavuk', urun: 'yumurta', saniye: 60, yem: 0.5, bedel: 200, buyume: 1.12, kapasite: 10, seviyeBedel: 1_000, seviyeBuyume: 2.5 },
  { id: 'ahir', ad: 'Ahır', hayvan: 'İnek', urun: 'sut', saniye: 30, yem: 2, bedel: 2_000, buyume: 1.15, kapasite: 5, seviyeBedel: 8_000, seviyeBuyume: 2.8 },
];

/** Yem olarak kullanılan ürünler ve silo boşken satın alınan yemin TL fiyatı. */
export const YEM_URUNLERI: UrunId[] = ['misir', 'bugday'];
export const YEM_FIYATI = 1.5;

/** Silo kapasitesi (birim). */
export const SILO_TABAN = 2_000;

/* ---------------------------------------------------------------- Ar-Ge */

export interface ArgeDef {
  id: string;
  isletme: IsletmeId;
  ad: string;
  aciklama: string;
  /** Bilgi bedeli. */
  bedel: number;
  /** Önce açılması gereken Ar-Ge. */
  once?: string;
}

export const ARGE: ArgeDef[] = [
  { id: 'menu-3', isletme: 'kantin', ad: 'Menü genişletme', aciklama: 'Menüde 3 yemek.', bedel: 1e13 },
  { id: 'menu-4', isletme: 'kantin', ad: 'İkinci ocak hattı', aciklama: 'Menüde 4 yemek.', bedel: 1e14, once: 'menu-3' },
  { id: 'menu-5', isletme: 'kantin', ad: 'Açık büfe', aciklama: 'Menüde 5 yemek.', bedel: 1e15, once: 'menu-4' },
  { id: 'e-tahsilat', isletme: 'arsa', ad: 'E-tahsilat sistemi', aciklama: 'Kira kasası kendiliğinden boşalır.', bedel: 2e14 },
  { id: 'sera', isletme: 'ciftlik', ad: 'Sera', aciklama: 'Her ekin her mevsimde ekilir.', bedel: 3e14 },
  { id: 'damla', isletme: 'ciftlik', ad: 'Damla sulama', aciklama: 'Ekinler %25 hızlı büyür.', bedel: 1.5e14 },
  { id: 'islah', isletme: 'ciftlik', ad: 'Tohum ıslahı', aciklama: 'Hasat verimi %50 artar.', bedel: 4e14 },
  { id: 'hasat-makinesi', isletme: 'ciftlik', ad: 'Hasat makinesi', aciklama: 'Olgun tarlalar kendiliğinden hasat edilir.', bedel: 8e14 },
  { id: 'soguk-hava', isletme: 'ciftlik', ad: 'Soğuk hava deposu', aciklama: 'Silo kapasitesi üç katına çıkar.', bedel: 2.5e14 },
  { id: 'yem-fabrikasi', isletme: 'ciftlik', ad: 'Yem fabrikası', aciklama: 'Hayvanlar %40 az yem yer.', bedel: 3.5e14 },
];

export const DAMLA_HIZ = 0.75;
export const ISLAH_VERIM = 1.5;
export const SOGUK_HAVA_SILO = 3;
export const YEM_FABRIKASI = 0.6;

/* ---------------------------------------------------------------- Minigame */

export interface Pencere {
  ad: string;
  /** Yerel saatle başlangıç ve bitiş (dakika olarak gün içinde). */
  bas: number;
  bit: number;
}

export interface MinigameDef {
  id: 'evrak' | 'servis' | 'bagis' | 'pazarlik' | 'zirve' | 'hakem' | 'gece' | 'firin' | 'parsel';
  /** Katman şartı: vakıf ya da holding kurulmuş olmalı; yol oyunlarında o yol seçili olmalı. */
  katman?: 'vakif' | 'holding' | 'yol';
  /** Yol oyunlarında hangi yolun oyunu olduğu. */
  yol?: 'uluslararasi' | 'bilim' | 'golge';
  ad: string;
  mekan: Mekan;
  aciklama: string;
  pencereler: Pencere[];
  /** Oynadıktan sonra kilit süresi (saniye). */
  bekleme: number;
  /** Oyun süresi (saniye). */
  sure: number;
  /** Her doğru hamlenin ödülü: o anki saniyelik gelirin bu kadar saniyesi. */
  odulSaniye: number;
}

const dk = (s: number, d = 0) => s * 60 + d;

export const MINIGAMES: MinigameDef[] = [
  {
    id: 'evrak',
    ad: 'Evrak ve imza yarışı',
    mekan: 'rektorluk',
    aciklama: 'Evraklar akıyor. Sahte tarihi, şişirilmiş tutarı, taklit imzayı yakala; gerisini imzala.',
    pencereler: [{ ad: 'Mesai saatleri', bas: dk(9), bit: dk(18) }],
    bekleme: 30 * 60,
    sure: 30,
    odulSaniye: 20,
  },
  {
    id: 'servis',
    ad: 'Kantin servis hızı',
    mekan: 'kantin',
    aciklama: 'Kuyruktaki öğrencinin siparişini menüden seç. Sabırları tükenmeden.',
    pencereler: [
      { ad: 'Öğle yoğunluğu', bas: dk(11, 30), bit: dk(14) },
      { ad: 'Akşam çıkışı', bas: dk(16, 30), bit: dk(18, 30) },
    ],
    bekleme: 20 * 60,
    sure: 30,
    odulSaniye: 30,
  },
  {
    id: 'parsel',
    ad: 'Parsel ihalesi',
    mekan: 'arsa',
    aciklama: 'Parsel dosyaları masadan kayıyor. Piyasa endeksinin altındaki kelepire onay ver, şişirilmiş fiyata pas de.',
    pencereler: [
      { ad: 'Tapu mesaisi', bas: dk(10), bit: dk(12) },
      { ad: 'Öğleden sonra tapu', bas: dk(14), bit: dk(17) },
    ],
    bekleme: 30 * 60,
    sure: 30,
    odulSaniye: 25,
  },
  {
    id: 'firin',
    ad: 'Fırın nöbeti',
    mekan: 'seramik',
    aciklama: 'İbre oynuyor. Basılı tut ısıt, bırak soğusun; ürünün ideal bandında tut. Parti kalitesi, ısı kalkanı ve yakıt bundan payını alır.',
    pencereler: [
      { ad: 'Sabah ateşlemesi', bas: dk(5), bit: dk(8) },
      { ad: 'Gece ateşi', bas: dk(21), bit: dk(23) },
    ],
    bekleme: 30 * 60,
    sure: 30,
    odulSaniye: 30,
  },
  {
    id: 'bagis',
    ad: 'Bağış kampanyası yönetimi',
    mekan: 'rektorluk',
    katman: 'vakif',
    aciklama: 'Bağışçılar sırada. Her birinin gönlünü çalan projeyi bul: burs, laboratuvar, kütüphane, spor ya da yurt.',
    pencereler: [
      { ad: 'Öğle yemeği', bas: dk(12), bit: dk(14) },
      { ad: 'Gala gecesi', bas: dk(19), bit: dk(23) },
    ],
    bekleme: 40 * 60,
    sure: 30,
    odulSaniye: 0,
  },
  {
    id: 'pazarlik',
    ad: 'Yönetim kurulu pazarlığı',
    mekan: 'rektorluk',
    katman: 'holding',
    aciklama: 'Rakip holdingin temsilcisi masada. Bastırdıkça teklif yükselir, sabrı azalır. Ne zaman anlaşacağını sen bil.',
    pencereler: [
      { ad: 'Sabah toplantısı', bas: dk(10), bit: dk(12) },
      { ad: 'Öğleden sonra toplantısı', bas: dk(15), bit: dk(17) },
    ],
    bekleme: 45 * 60,
    sure: 40,
    odulSaniye: 60,
  },
  {
    id: 'zirve',
    ad: 'Rektörler zirvesi',
    mekan: 'rektorluk',
    katman: 'yol',
    yol: 'uluslararasi',
    aciklama: 'Yabancı rektörler sırayla masada. Her birinin ne istediğini anla, doğru anlaşmayı imzala.',
    pencereler: [
      { ad: 'Sabah oturumu', bas: dk(10), bit: dk(12) },
      { ad: 'Öğleden sonra oturumu', bas: dk(15), bit: dk(17) },
    ],
    bekleme: 45 * 60,
    sure: 30,
    odulSaniye: 40,
  },
  {
    id: 'hakem',
    ad: 'Hakem masası',
    mekan: 'rektorluk',
    katman: 'yol',
    yol: 'bilim',
    aciklama: 'Makaleler yığıldı. Kusurlu olanı reddet, sağlam olanı kabul et. Bilim Devleti hakemine güvenir.',
    pencereler: [
      { ad: 'Sabah kahvesi', bas: dk(7), bit: dk(9) },
      { ad: 'Gece okuması', bas: dk(20), bit: dk(24) },
    ],
    bekleme: 45 * 60,
    sure: 30,
    odulSaniye: 40,
  },
  {
    id: 'gece',
    ad: 'Gece vardiyası',
    mekan: 'rektorluk',
    katman: 'yol',
    yol: 'golge',
    aciklama: 'Kasalar bodruma taşınacak. Her kasa göze batmayı artırır; doymadan "Kapat" de, yoksa o parti gider.',
    pencereler: [
      { ad: 'Gece yarısı', bas: dk(0), bit: dk(4) },
      { ad: 'Akşam karanlığı', bas: dk(22), bit: dk(24) },
    ],
    bekleme: 45 * 60,
    sure: 40,
    odulSaniye: 60,
  },
];

/** Bağış oyununda doğru eşleşme başına Fon. */
export const BAGIS_OYUN_FON = 0.25;

/** Seri bonusu: her doğru seride ödül bu kadar artar (en fazla SERI_TAVAN kat). */
export const SERI_ARTIS = 0.1;
export const SERI_TAVAN = 2;

/**
 * Gerçek saat pencereleri kilit değil, çarpandır: oyun her zaman oynanır (bekleme hariç),
 * pencere içinde başlatılan oyunun ödülü bu kadar katlanır. Gece vardiyasında pencere ödülü
 * değil riski yarıya indirir.
 */
export const PENCERE_CARPANI = 2;
export const GECE_PENCERE_RISK = 0.5;

/**
 * Fırın nöbeti: puan = bantta geçen süre oranı × 10. Oran 1 saat boyunca fırına işler:
 * tolerans +%50, ısı kalkanı verimi +%100, yakıt −%50 (oranla ölçeklenir).
 */
export const FIRIN_NOBET = { puanTavan: 10, sure: 60 * 60, tolerans: 0.5, kalkan: 1, yakit: 0.5, bant: 110 };
/** Parsel ihalesi: her 4 puanda saygınlık +1 (en çok +3). */
export const PARSEL_IHALE = { puanSayginlik: 4, sayginlikTavan: 3, dosya: 8 };

/** Evrak yarışının şüpheli işaretleri (reddedilmesi gereken evrak). */
export const EVRAK_SAHTE: string[] = [
  'Tarih: 31 Şubat',
  'Tutar: 9.999.999.999 TL',
  'İmza: "Hasan Mandall"',
  'Mühür: ters basılmış',
  'Konu: Rektörün maaşının yarıya indirilmesi',
  'Ek: "Ek-7 yok, sonra getiririz"',
  'Gönderen: Kendisi',
  'Tarih: 2087',
  'Bütçe kalemi: "Diğer, çeşitli, muhtelif"',
  'Onay: "Ben onayladım, siz de onaylayın"',
];

/** Evrak yarışının olağan evrakı (imzalanmalı). */
export const EVRAK_TEMIZ: string[] = [
  'Laboratuvar malzeme alımı',
  'Kütüphane açılış saatleri',
  'Yaz okulu takvimi',
  'Mezuniyet töreni salonu',
  'Erasmus anlaşması yenileme',
  'Yurt ısıtma bakımı',
  'Konferans katılım izni',
  'Bölüm başkanı ataması',
  'Araştırma projesi başvurusu',
  'Kantin denetim raporu',
  'Ders programı değişikliği',
  'Spor salonu tadilatı',
];
