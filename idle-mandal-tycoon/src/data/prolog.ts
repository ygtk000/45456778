/**
 * Prolog verisi: bölümler, yükseltmeler ve hikâye sahneleri.
 * Sayısal denge değerleri burada toplanır; kodun geri kalanına dokunmadan ayarlanır.
 * Hikâye metinleri yer tutucudur, Aşama 2'de yazılacak.
 */

export interface UpgradeDef {
  id: string;
  name: string;
  desc: string;
  /** click: tıklama başına kazancı artırır. auto: saniyelik kazancı artırır. */
  kind: 'click' | 'auto';
  amount: number;
  baseCost: number;
  /** Her alımda maliyet çarpanı. */
  growth: number;
}

export interface ChapterDef {
  id: string;
  title: string;
  /** Chibi Hasan'ın evre numarası (0–7). */
  stage: number;
  clickLabel: string;
  /** Bölümü bitirmek için bu bölümde kazanılması gereken toplam Bilgi. */
  goal: number;
  intro: string[];
  outro: string[];
  upgrades: UpgradeDef[];
  /** false ise bölüm henüz oynanamaz (sonraki aşamalarda eklenecek). */
  ready: boolean;
}

const later = (id: string, title: string, stage: number): ChapterDef => ({
  id, title, stage, clickLabel: '', goal: 0, intro: [], outro: [], upgrades: [], ready: false,
});

export const CHAPTERS: ChapterDef[] = [
  {
    id: 'eskisehir',
    title: 'Eskişehir: Çocukluk',
    stage: 0,
    clickLabel: 'Merak et',
    goal: 120,
    intro: [
      'Eskişehir. Küçük Hasan, her şeyin neden öyle olduğunu sorar. Cevap bulamayınca bir defter açar.',
      'Çevresi buna meraklı demez; çok soru soran çocuk derler. Defter ise şikâyet etmez.',
    ],
    outro: [
      'Defter doldu, yenisi alındı. Merak, bu ailede ilk kez ciddi bir yatırım olarak kayda geçti.',
    ],
    upgrades: [
      { id: 'defter', name: 'Yeni defter', desc: 'Her merakta daha fazla not.', kind: 'click', amount: 1, baseCost: 10, growth: 1.4 },
      { id: 'kutuphane', name: 'Kütüphane kartı', desc: 'Kendi kendine okuma saatleri.', kind: 'auto', amount: 0.5, baseCost: 25, growth: 1.5 },
      { id: 'ansiklopedi', name: 'Komşunun ansiklopedisi', desc: 'Ödünç alındı, iade tarihi belirsiz.', kind: 'auto', amount: 2, baseCost: 120, growth: 1.55 },
    ],
    ready: true,
  },
  {
    id: 'lise',
    title: 'Lise ve Üniversite Sınavı',
    stage: 1,
    clickLabel: 'Soru çöz',
    goal: 3000,
    intro: [
      'Lise. Merak artık bir ders programına, program da bir sınav takvimine dönüşmüş durumda.',
      'Önünde tek bir hedef var: sınav. Geri kalan her şey, sınavdan sonra konuşulacak.',
    ],
    outro: [
      'Sonuçlar açıklandı. Hasan, yazı tura atmadan bir bölüm seçti: Metalurji ve Malzeme.',
    ],
    upgrades: [
      { id: 'soru-bankasi', name: 'Soru bankası', desc: 'Çözülmüş sorular çoğalıyor.', kind: 'click', amount: 5, baseCost: 200, growth: 1.45 },
      { id: 'etut', name: 'Etüt grubu', desc: 'Birlikte çalışmak, tek başına çalışmaktan hızlı.', kind: 'auto', amount: 8, baseCost: 400, growth: 1.5 },
      { id: 'deneme', name: 'Haftalık deneme sınavı', desc: 'Stres düzenli olunca verim sayılır.', kind: 'auto', amount: 30, baseCost: 1800, growth: 1.55 },
    ],
    ready: true,
  },
  later('odtu', 'ODTÜ Metalurji', 2),
  later('newcastle', 'Newcastle: Doktora', 3),
  later('docentlik', 'Doçentlik ve Profesörlük', 4),
  later('sabanci', 'Sabancı: Rektör Yardımcılığı', 5),
  later('yok', 'YÖK', 6),
  later('tubitak', 'TÜBİTAK Başkanlığı', 7),
];
