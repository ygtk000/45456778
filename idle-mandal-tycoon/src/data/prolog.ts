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
  /** Bölümü bitirmek için bu bölümde kazanılması gereken toplam Bilgi. */
  goal: number;
  intro: string[];
  outro: string[];
  upgrades: UpgradeDef[];
  /** false ise bölüm henüz oynanamaz. */
  ready: boolean;
  /** true ise bölümün hedefi yoktur, bitmez (rektörlük). */
  endless?: boolean;
}

/** Bir bölümün üç yükseltmesini kısa yazmak için yardımcı. */
const up = (
  id: string, name: string, desc: string, kind: 'click' | 'auto', amount: number, baseCost: number, growth = 1.5,
): UpgradeDef => ({ id, name, desc, kind, amount, baseCost, growth });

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
    upgrades: [
      up('defter', 'Yeni defter', 'Her merakta daha fazla not.', 'click', 1, 10, 1.4),
      up('kutuphane', 'Kütüphane kartı', 'Kendi kendine okuma saatleri.', 'auto', 0.5, 25),
      up('ansiklopedi', 'Komşunun ansiklopedisi', 'Ödünç alındı, iade tarihi belirsiz.', 'auto', 2, 120, 1.55),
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
    outro: ['Sonuçlar açıklandı. Hasan, yazı tura atmadan bir bölüm seçti: Metalurji.'],
    upgrades: [
      up('soru-bankasi', 'Soru bankası', 'Çözülmüş sorular çoğalıyor.', 'click', 5, 200, 1.45),
      up('etut', 'Etüt grubu', 'Birlikte çalışmak, tek başına çalışmaktan hızlı.', 'auto', 8, 400),
      up('deneme', 'Haftalık deneme sınavı', 'Stres düzenli olunca verim sayılır.', 'auto', 30, 1800, 1.55),
    ],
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
    upgrades: [
      up('lab-onlugu', 'Laboratuvar önlüğü', 'Ciddiyet kıyafetle başlar.', 'click', 50, 4_000, 1.45),
      up('asistan-notu', 'Asistanın ders notları', 'Fotokopisi yapılmış, kenarına not düşülmüş.', 'auto', 240, 8_000),
      up('gece-lab', 'Gece laboratuvarı', 'Fırın kapanmıyor, Hasan da.', 'auto', 1_000, 40_000, 1.55),
    ],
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
    upgrades: [
      up('firin-ayari', 'Fırın ayarı', 'Doğru sıcaklık, daha az çatlak.', 'click', 800, 100_000, 1.45),
      up('danisman', 'Danışman görüşmesi', 'Haftada bir, kısa ve öz.', 'auto', 5_000, 200_000),
      up('makale-taslagi', 'Makale taslağı', 'Üçüncü düzeltme turunda.', 'auto', 20_000, 1_000_000, 1.55),
    ],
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
    upgrades: [
      up('yuksek-lisans', 'Yüksek lisans öğrencileri', 'Deneyleri onlar yapar, sorumluluk hocanındır.', 'click', 16_000, 2_500_000, 1.45),
      up('proje-butcesi', 'Proje bütçesi', 'Teçhizat alındı, rapor yazılacak.', 'auto', 100_000, 5_000_000),
      up('patent', 'Patent başvurusu', 'Altısından biri; sayılmaya devam ediliyor.', 'auto', 400_000, 25_000_000, 1.55),
    ],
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
    upgrades: [
      up('gundem', 'Net gündem', 'Toplantı başlamadan biter.', 'click', 320_000, 60_000_000, 1.45),
      up('komisyon', 'Komisyon kurmak', 'Bir işi çözmenin en kurumsal yolu.', 'auto', 2_000_000, 120_000_000),
      up('sanayi', 'Sanayi iş birliği', 'Tanışma kahvesi, ardından protokol.', 'auto', 8_000_000, 600_000_000, 1.55),
    ],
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
    upgrades: [
      up('genelge', 'Genelge taslağı', 'Tek sayfa, ama yedi ekli.', 'click', 6_400_000, 1_500_000_000, 1.45),
      up('rektorler', 'Rektörler toplantısı', 'Herkes söz alır, kimse süresini aşmaz.', 'auto', 40_000_000, 3_000_000_000),
      up('istatistik', 'İstatistik birimi', 'Her şey tabloya döner.', 'auto', 160_000_000, 15_000_000_000, 1.55),
    ],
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
    upgrades: [
      up('hakem', 'Hakem havuzu', 'Her proje üç kez okunur.', 'click', 128_000_000, 40_000_000_000, 1.45),
      up('cagri', 'Çağrı programları', 'Başvuru yağmuru, otomatik değerlendirme.', 'auto', 800_000_000, 80_000_000_000),
      up('ar-ge', 'Ulusal Ar-Ge ağı', 'Laboratuvarlar ülke çapında bağlanır.', 'auto', 3_200_000_000, 400_000_000_000, 1.55),
    ],
    ready: true,
  },
];
