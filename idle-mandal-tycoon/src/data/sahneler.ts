/**
 * Ana ekran sahneleri: Hasan masasının arkasında. Görseller src/assets/sahne/sahne-<evre>-<ruh hâli>.webp,
 * 1000x1000 kare çerçeve, kırpılmadan. Tıklama bölgeleri bu çerçevenin yüzdesi olarak verilir; aynı
 * kompozisyondaki ruh hâli varyantları aynı bölgeleri kullanır.
 */

/** Sahnedeki bir nesneye dokununca ne olur. */
export type HotspotAction =
  | 'tikla' // bölümün ana eylemi (İmza at, Merak et...)
  | 'inbox'
  | 'telefon'
  | 'takvim'
  | 'lamba'
  | 'tepki'; // yalnızca Hasan'ın kısa bir cümlesi

export interface Hotspot {
  id: string;
  label: string;
  action: HotspotAction;
  /** Yüzde: sol, üst, genişlik, yükseklik. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** action 'tepki' için Hasan'ın söyleyebileceği cümleler (sırayla döner). */
  lines?: string[];
}

/** Çerçevenin yüzdesi olarak bir dikdörtgen: sol, sağ, üst, alt. */
export interface Alan {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

export interface SceneDef {
  /**
   * Ekranda her zaman görünmesi gereken bölge. Sahne bu bölgeyi ekrana sığdıracak kadar büyür,
   * dışında kalan kısım (masanın uçları, boşluk) dar ekranda kırpılabilir. Alt kenarı ekranın altına oturur.
   */
  alan: Alan;
  hotspots: Hotspot[];
}

export const SCENES: Record<number, SceneDef> = {
  8: {
    alan: { x0: 12, x1: 90, y0: 5, y1: 97 },
    hotspots: [
      // Sıra önemli: sonraki bölgeler öncekilerin üstünde durur. Önce büyük alanlar.
      { id: 'hasan', label: 'Hasan', action: 'tikla', x: 21, y: 6, w: 55, h: 64 },
      { id: 'evrak', label: 'İmza bekleyen evrak', action: 'tikla', x: 32, y: 71, w: 36, h: 5 },
      { id: 'yigin', label: 'Gelen kutusu', action: 'inbox', x: 65, y: 70, w: 13, h: 6 },
      { id: 'yigin2', label: 'Gelen kutusu', action: 'inbox', x: 83, y: 63, w: 10, h: 7 },
      {
        id: 'kitaplar',
        label: 'Kitaplar',
        action: 'tepki',
        x: 74,
        y: 60,
        w: 14,
        h: 14,
        lines: [
          'Bunların hepsini okudum. Çoğunu.',
          'Metalurji el kitabı. Hâlâ en iyi uyku ilacı.',
          'Bir gün emekli olunca tekrar okuyacağım.',
        ],
      },
      { id: 'lamba', label: 'Masa lambası', action: 'lamba', x: 10, y: 56, w: 13, h: 16 },
      {
        id: 'kahve',
        label: 'Kahve',
        action: 'tepki',
        x: 19,
        y: 68,
        w: 8,
        h: 6,
        lines: ['Üçüncü kahve. Belki dördüncü.', 'Kahve soğumuş. Toplantı uzamış demek.', 'Nurten Hanım kahveyi tam kıvamında yapar.'],
      },
      {
        id: 'kalemlik',
        label: 'Kalemlik',
        action: 'tepki',
        x: 27,
        y: 67,
        w: 5,
        h: 8,
        lines: ['Her kalemin ayrı bir imzası var.', 'Kırmızı kalem yalnızca bütçe için.', 'Dolma kalem mürekkebi bitmek üzere.'],
      },
    ],
  },
};

/**
 * Kendi sahne görseli henüz olmayan evreler: chibi Hasan, CSS ile çizilen dönem masasının arkasında
 * durur. Gemini katmanları gelince her evre kendi tanımına geçer.
 */
export const YEDEK_SAHNE: SceneDef = {
  alan: { x0: 14, x1: 86, y0: 4, y1: 97 },
  hotspots: [
    { id: 'hasan', label: 'Hasan', action: 'tikla', x: 22, y: 6, w: 56, h: 56 },
    { id: 'masa', label: 'Masa', action: 'tikla', x: 6, y: 58, w: 88, h: 36 },
  ],
};
