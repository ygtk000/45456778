/**
 * Ana ekran sahneleri: Hasan masasının arkasında. Bütün sahneler 1000x1000 kare bir çerçevede kurulur;
 * konumlar bu çerçevenin yüzdesidir.
 *
 * Katmanlı sahne (Gemini brifi, GEMINI-BRIEF.md): görseller src/assets/katman/<evre>/ altında.
 *   hasan-<ruh hâli>.webp  Hasan, masasız, çerçeveyle aynı boyda (ruh hâline göre değişir)
 *   hasan-eylem.webp       ana eylemde kısa bir an gösterilen poz
 *   masa.webp              üstü boş masa, Hasan'ın önünde
 *   <nesne>.webp           masadaki her eşya ayrı; konumu ve davranışı aşağıda
 * Katmanlı sahnesi olmayan evrede chibi Hasan, CSS ile çizilen dönem masasının arkasında durur.
 */

/** Sahnede bir şeye dokununca ne olur. */
export type HotspotAction =
  | 'tikla' // bölümün ana eylemi (İmza at, Merak et...)
  | 'inbox'
  | 'telefon'
  | 'takvim'
  | 'lamba'
  | 'tepki'; // yalnızca Hasan'ın kısa bir cümlesi

/** Çerçevenin yüzdesi olarak bir dikdörtgen: sol, sağ, üst, alt. */
export interface Alan {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

export interface Hotspot {
  id: string;
  label: string;
  action: HotspotAction;
  /** Yüzde: sol, üst, genişlik, yükseklik. */
  x: number;
  y: number;
  w: number;
  h: number;
  lines?: string[];
}

/** Nesnenin görselini seçerken bakılan anlık durum. */
export interface NesneDurum {
  lambaAcik: boolean;
  /** Kanal başına bekleyen iş sayısı. */
  bekleyen: { inbox: number; telefon: number; takvim: number };
}

export interface Nesne {
  id: string;
  label: string;
  /** Görsel adı (uzantısız) ya da duruma göre seçen işlev. */
  gorsel: string | ((d: NesneDurum) => string);
  /** Yatay merkez, tabanın dikey konumu ve genişlik (yüzde). Yükseklik görselin oranından gelir. */
  x: number;
  alt: number;
  w: number;
  action: HotspotAction;
  /** action 'tepki' için Hasan'ın cümleleri (sırayla döner). */
  lines?: string[];
  /** Yalnızca bu yükseltme alındıysa masada görünür. */
  yukseltme?: string;
  /** Üstüne yazılan metin (isimlik). */
  yazi?: string;
}

export interface SceneDef {
  /**
   * Ekranda her zaman görünmesi gereken bölge. Sahne bu bölgeyi ekrana sığdıracak kadar büyür,
   * dışında kalan kısım dar ekranda kırpılabilir. Alt kenarı ekranın altına oturur.
   */
  alan: Alan;
  /** Nesnelerin arkasında kalan tıklama bölgeleri (Hasan, masa). */
  hotspots: Hotspot[];
  /** Katmanlı sahnede masadaki nesneler; arkadan öne (alt değerine göre) çizilir. */
  nesneler?: Nesne[];
}

const tepsi = (d: NesneDurum) => (d.bekleyen.inbox >= 3 ? 'tepsi-dolu' : d.bekleyen.inbox > 0 ? 'tepsi-yari' : 'tepsi-bos');

export const SCENES: Record<number, SceneDef> = {
  8: {
    alan: { x0: 14, x1: 86, y0: 5, y1: 89 },
    hotspots: [
      { id: 'hasan', label: 'Hasan', action: 'tikla', x: 24, y: 4, w: 52, h: 56 },
      { id: 'masa', label: 'Masa', action: 'tikla', x: 8, y: 66, w: 84, h: 22 },
    ],
    nesneler: [
      { id: 'lamba', label: 'Masa lambası', gorsel: (d) => (d.lambaAcik ? 'lamba-acik' : 'lamba-kapali'), x: 19, alt: 65, w: 11, action: 'lamba' },
      {
        id: 'kitaplar',
        label: 'Kitaplar',
        gorsel: 'kitaplar',
        x: 82,
        alt: 64.5,
        w: 10,
        action: 'tepki',
        lines: ['Bunların hepsini okudum. Çoğunu.', 'Metalurji el kitabı. Hâlâ en iyi uyku ilacı.', 'Bir gün emekli olunca tekrar okuyacağım.'],
      },
      {
        id: 'ari',
        label: 'Arı biblosu',
        gorsel: 'ari',
        x: 22,
        alt: 64.5,
        w: 5,
        action: 'tepki',
        lines: ['Vızzz. Arı da İTÜ’lü, çalışkan.', 'Bal yapmıyor ama moral yapıyor.', 'Mezunlardan hediye.'],
      },
      {
        id: 'flama',
        label: 'Öğrenci konseyi hediyesi',
        gorsel: 'flama',
        x: 77,
        alt: 64.5,
        w: 8,
        action: 'tepki',
        yukseltme: 'ogrenci-konseyi',
        lines: ['Konseyin hediyesi. Kupayı neden verdiler, hâlâ bilmiyorum.', 'Simitler de güzeldi.'],
      },
      { id: 'takvim', label: 'Takvim', gorsel: 'takvim', x: 68, alt: 67.5, w: 7, action: 'takvim' },
      {
        id: 'cay',
        label: 'Çay',
        gorsel: 'cay',
        x: 28,
        alt: 70,
        w: 5.5,
        action: 'tepki',
        lines: ['Nurten Hanım’ın çayı. Tavşan kanı.', 'Üçüncü çay. Belki dördüncü.', 'Çay soğumuş. Toplantı uzamış demek.'],
      },
      {
        id: 'zil',
        label: 'Masa zili',
        gorsel: 'zil',
        x: 21,
        alt: 72.5,
        w: 7,
        action: 'tepki',
        yukseltme: 'ozel-kalem',
        lines: ['Dıın! Nurten Hanım geliyor.', 'Özel kalem hazır, efendim.'],
      },
      {
        id: 'hokka',
        label: 'Islak imza seti',
        gorsel: 'hokka',
        x: 33.5,
        alt: 71,
        w: 5.5,
        action: 'tepki',
        yukseltme: 'islak-imza',
        lines: ['Islak imza, kuru imzadan iyidir.', 'Mürekkep lacivert. Mavi değil, lacivert.'],
      },
      { id: 'telefon', label: 'Telefon', gorsel: (d) => (d.bekleyen.telefon > 0 ? 'telefon-yanik' : 'telefon-sonuk'), x: 39, alt: 72.5, w: 6.5, action: 'telefon' },
      { id: 'sumen', label: 'İmza bekleyen evrak', gorsel: 'sumen', x: 50, alt: 71, w: 18, action: 'tikla' },
      {
        id: 'e-imza',
        label: 'E-imza okuyucu',
        gorsel: 'e-imza',
        x: 62,
        alt: 71.5,
        w: 6.5,
        action: 'tepki',
        yukseltme: 'e-imza',
        lines: ['E-imza: imza atmanın en az romantik hâli.', 'PIN’i Nurten Hanım biliyor. Ben bilmiyorum.'],
      },
      { id: 'tepsi', label: 'Gelen evrak', gorsel: tepsi, x: 79, alt: 71, w: 11, action: 'inbox' },
      {
        id: 'isimlik',
        label: 'İsimlik',
        gorsel: 'isimlik',
        x: 50,
        alt: 76.5,
        w: 15,
        action: 'tepki',
        yazi: 'Prof. Dr. Hasan Mandal',
        lines: ['Unvanlar uzun, isimlik kısa.', 'Rektör. Hâlâ alışamadım.'],
      },
    ],
  },
};

export const YEDEK_SAHNE: SceneDef = {
  alan: { x0: 14, x1: 86, y0: 4, y1: 97 },
  hotspots: [
    { id: 'hasan', label: 'Hasan', action: 'tikla', x: 22, y: 6, w: 56, h: 56 },
    { id: 'masa', label: 'Masa', action: 'tikla', x: 6, y: 58, w: 88, h: 36 },
  ],
};
