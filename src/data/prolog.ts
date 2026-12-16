/**
 * Prolog verisi: bölümler, yükseltmeler ve hikâye sahneleri.
 * Sayısal denge değerleri burada toplanır; kodun geri kalanına dokunmadan ayarlanır.
 * Sayılar ilk taslaktır; denge Aşama 9'da yapılacak.
 */

export type StatKey = 'sevilirlik' | 'sayginlik';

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
  /** Kilit açıcı eşik: bu stat en az bu değerde olmalı (rektörlükte). */
  requires?: { stat: StatKey; min: number };
}

export interface ChapterDef {
  id: string;
  title: string;
  /** Chibi Hasan'ın evre numarası (0–7 prolog, 8 rektör). */
  stage: number;
  clickLabel: string;
  /** Tıklamalı prologda bölüm hedefiydi; hikâyeli prologda kullanılmaz (eski kod ve testler için kalır). */
  goal: number;
  intro: string[];
  outro: string[];
  /** Prolog bölümlerinde boştur: hikâyeli prologda yükseltme yoktur (kariyer birikimi gelir). */
  upgrades: UpgradeDef[];
  /** false ise bölüm henüz oynanamaz. */
  ready: boolean;
  /** true ise bölümün hedefi yoktur, bitmez (rektörlük). */
  endless?: boolean;
}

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
    outro: ['Defter doldu, yenisi alındı. Merak, bu ailede ilk kez ciddi bir yatırım olarak kayda geçti.'],
    upgrades: [],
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
    outro: ['Sonuçlar açıklandı. Hasan, yazı tura atmadan bir bölüm seçti: Metalurji.'],
    upgrades: [],
    ready: true,
  },
  {
    id: 'odtu',
    title: 'ODTÜ Metalurji',
    stage: 2,
    clickLabel: 'Deney yap',
    goal: 80_000,
    intro: [
      'Ankara. Kampüs geniş, laboratuvar soğuk, fırın sıcak. Malzeme bilimi ilk bakışta sabır bilimi gibi görünüyor.',
      'Hocalar not verirken cömert değil. Hasan bunu bir eksiklik değil, bir ölçüm hassasiyeti olarak kaydediyor.',
    ],
    outro: ['Lisans tamamlandı. Laboratuvar defterinin son sayfasına tek kelime düşüldü: Devam.'],
    upgrades: [],
    ready: true,
  },
  {
    id: 'newcastle',
    title: 'Newcastle: Doktora',
    stage: 3,
    clickLabel: 'Numune pişir',
    goal: 2_000_000,
    intro: [
      'İngiltere, Newcastle. Hava kapalı, çay sıcak, seramikler ısrarla çatlamaya meyilli.',
      'Tez konusu belli: seramik malzemeler. Hasan çatlakları kişisel algılamamaya karar veriyor.',
    ],
    outro: ['Tez savunuldu. Jüri ikna oldu, fırın da. Unvan artık Doktor.'],
    upgrades: [],
    ready: true,
  },
  {
    id: 'docentlik',
    title: 'Doçentlik ve Profesörlük',
    stage: 4,
    clickLabel: 'Makale yaz',
    goal: 50_000_000,
    intro: [
      'Yurda dönüş. Ders, proje, yayın: üçü birden ve aynı anda.',
      'Doçentlik dosyası kalınlaşıyor. Dosyanın ağırlığı, akademik ağırlığın ilk somut göstergesi kabul ediliyor.',
    ],
    outro: ['Profesörlük kadrosu onaylandı. Kapıdaki isim tabelası bir kez daha değiştirildi.'],
    upgrades: [],
    ready: true,
  },
  {
    id: 'sabanci',
    title: 'Sabancı: Rektör Yardımcılığı',
    stage: 5,
    clickLabel: 'Toplantı yönet',
    goal: 1_200_000_000,
    intro: [
      'İstanbul. İlk yöneticilik görevi. Laboratuvar yerine toplantı odası, deney yerine gündem maddesi.',
      'Gündem maddeleri de bazen çatlıyor. Hasan bu konuda tecrübeli.',
    ],
    outro: ['Görev süresi doldu. Ankara\'dan bir telefon geldi; konuşma kısa, anlamı uzun.'],
    upgrades: [],
    ready: true,
  },
  {
    id: 'yok',
    title: 'YÖK',
    stage: 6,
    clickLabel: 'Mevzuat incele',
    goal: 30_000_000_000,
    intro: [
      'Ankara, Yükseköğretim Kurulu. Artık bir üniversiteyi değil, bir sistemi yönetiyorsunuz.',
      'Mevzuatın satır araları, seramiğin mikro yapısından daha karmaşık çıktı. Hasan iki alanda da sabırlı.',
    ],
    outro: ['Yeni bir atama: TÜBİTAK. Kurum değişti, toplantı sayısı değişmedi.'],
    upgrades: [],
    ready: true,
  },
  {
    id: 'tubitak',
    title: 'TÜBİTAK Başkanlığı',
    stage: 7,
    clickLabel: 'Proje değerlendir',
    goal: 800_000_000_000,
    intro: [
      'TÜBİTAK. Bilimin bütçesi, bütçenin bilimi. Masada yüzlerce proje dosyası var.',
      'Her dosyanın sahibi kendi projesinin en önemlisi olduğuna inanıyor. Hasan hepsini okuyor.',
    ],
    outro: [
      'İki dönem tamamlandı. Resmî Gazete\'de bir satır: İstanbul Teknik Üniversitesi Rektörlüğü.',
      'Ayazağa\'da bir makam odası, bir masa ve hiç bitmeyen bir gelen kutusu bekliyor.',
    ],
    upgrades: [],
    ready: true,
  },
];
