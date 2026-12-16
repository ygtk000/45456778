/**
 * Sınav anlarının içerik havuzları. Puanlama src/engine/sinav.ts içindedir;
 * bu dosya yalnızca veri taşır ki arayüz doğrudan tüketebilsin.
 */

export interface Sik {
  metin: string;
  dogru: boolean;
}

export type Ders = 'matematik' | 'fizik' | 'turkce';

/** Tek doğru şıklı soru (lise sınavı ve Newcastle jürisi). */
export interface SecmeliSoru {
  id: string;
  ders?: Ders;
  soru: string;
  siklar: Sik[];
}

/** Doçentlik: hakem eleştirisi ile ona karşılık gelen düzeltme. */
export interface HakemEslesme {
  id: string;
  elestiri: string;
  duzeltme: string;
}

export interface GundemMaddesi {
  id: string;
  metin: string;
}

/** Sabancı kriz masası: maddeler doğru aciliyet sırasıyla (en acil önce) yazılmıştır. */
export interface GundemSeti {
  id: string;
  baslik: string;
  maddeler: GundemMaddesi[];
}

export interface MevzuatMaddesi {
  no: number;
  metin: string;
}

/** YÖK taslağı: celiskiler, birbirini çelen madde numarası çiftleridir (küçük no önce). */
export interface MevzuatTaslagi {
  id: string;
  baslik: string;
  maddeler: MevzuatMaddesi[];
  celiskiler: [number, number][];
}

/** TÜBİTAK paneli: kalite oyuncudan gizlidir; ipucu dikkatli okura onu sezdirir. */
export interface TubitakProjesi {
  id: string;
  baslik: string;
  ozet: string;
  ipucu: string;
  kalite: number;
}

export interface TubitakSeti {
  id: string;
  baslik: string;
  projeler: TubitakProjesi[];
}

/** Fırın hedefi (ODTÜ ısıl işlem, Newcastle ateşleme): hedef sıcaklık (°C) ve tolerans (±°C). */
export interface SicaklikHedefi {
  id: string;
  /** Fırına giren parçanın ekrandaki adı (ODTÜ'de çelik; başka bölümlerde seramik numune de olabilir). */
  celik: string;
  islem: string;
  hedef: number;
  tolerans: number;
  not: string;
  /** İsteğe bağlı: sınavın başlığı (yoksa `SINAV_ADI.sicaklik`). Sınavın ilk hedefininki kullanılır. */
  baslik?: string;
  /** İsteğe bağlı: giriş ekranındaki "nasıl oynanır" cümlesi (yoksa su verme anlatımı). */
  nasil?: string;
  /** İsteğe bağlı: fırını durduran düğmenin etiketi (yoksa "Su ver"). */
  eylem?: string;
}

const secmeli = (id: string, ders: Ders | undefined, soru: string, siklar: string[], dogru: number): SecmeliSoru => ({
  id,
  ...(ders ? { ders } : {}),
  soru,
  siklar: siklar.map((metin, i) => ({ metin, dogru: i === dogru })),
});

const m = (id: string, soru: string, siklar: string[], dogru: number) => secmeli(id, 'matematik', soru, siklar, dogru);
const f = (id: string, soru: string, siklar: string[], dogru: number) => secmeli(id, 'fizik', soru, siklar, dogru);
const t = (id: string, soru: string, siklar: string[], dogru: number) => secmeli(id, 'turkce', soru, siklar, dogru);

/** 1970'lerin üniversite giriş sınavı düzeyi; beş şık, yanlış dört doğruyu götürür. Cevap anahtarı şıklara dengeli dağılır. */
export const LISE_SORULARI: SecmeliSoru[] = [
  m('m01', '2x + 3 = 11 ise x kaçtır?', ['1', '2', '3', '3,5', '4'], 4),
  m('m02', 'Bir sayının %25\'i 15 ise bu sayı kaçtır?', ['60', '65', '75', '80', '90'], 0),
  m('m03', '(a + b)² = 49 ve a·b = 6 ise a² + b² kaçtır?', ['25', '31', '35', '37', '43'], 3),
  m('m04', 'log₁₀ 1000 kaçtır?', ['3', '4', '10', '30', '100'], 0),
  m('m05', 'Bir üçgenin iki iç açısı 50° ve 60° ise üçüncü açı kaç derecedir?', ['30', '40', '50', '60', '70'], 4),
  m('m06', '3! + 2! kaçtır?', ['5', '6', '8', '9', '12'], 2),
  m('m07', 'x² − 5x + 6 = 0 denkleminin köklerinin toplamı kaçtır?', ['−1', '5', '6', '7', '11'], 1),
  m('m08', 'Dik kenarları 6 cm ve 8 cm olan dik üçgenin hipotenüsü kaç cm\'dir?', ['7', '8', '9', '10', '14'], 3),
  m('m09', '1\'den 10\'a kadar (10 dahil) tam sayıların toplamı kaçtır?', ['50', '55', '60', '65', '100'], 1),
  m('m10', '0,2 × 0,3 işleminin sonucu kaçtır?', ['0,06', '0,1', '0,5', '0,6', '6'], 0),
  m('m11', 'sin 30° kaçtır?', ['1', '√3/2', '√2/2', '1/2', '0'], 3),
  m('m12', 'Yarıçapı 3 cm olan dairenin alanı kaç cm²\'dir? (π = 3 alınız)', ['9', '12', '18', '24', '27'], 4),
  m('m13', '2⁵ kaçtır?', ['10', '16', '32', '64', '128'], 2),
  m('m14', 'Bir işi A 6 günde, B 3 günde bitiriyor. İkisi birlikte bu işi kaç günde bitirir?', ['2', '3', '4', '4,5', '9'], 0),
  m('m15', 'Ardışık üç tek sayının toplamı 45 ise en büyüğü kaçtır?', ['11', '13', '15', '16', '17'], 4),
  m('m16', '12 ile 18\'in en küçük ortak katı kaçtır?', ['24', '36', '54', '72', '216'], 1),

  f('f01', '72 km/h hız kaç m/s\'dir?', ['7,2', '12', '20', '36', '72'], 2),
  f('f02', 'Durgun hâlden serbest düşmeye bırakılan bir cismin 2 saniye sonraki hızı kaç m/s\'dir? (g = 10 m/s²)', ['5', '10', '20', '40', '200'], 2),
  f('f03', 'Kütlesi 2 kg olan bir cisme 10 N net kuvvet uygulanıyor. Cismin ivmesi kaç m/s²\'dir?', ['0,2', '2', '2,5', '5', '20'], 3),
  f('f04', '12 V gerilim altındaki 4 Ω\'luk dirençten geçen akım kaç amperdir?', ['0,33', '3', '8', '16', '48'], 1),
  f('f05', '2 Ω ve 3 Ω\'luk iki direnç seri bağlanırsa eşdeğer direnç kaç Ω olur?', ['1', '1,2', '2,5', '3', '5'], 4),
  f('f06', '6 Ω\'luk iki direnç paralel bağlanırsa eşdeğer direnç kaç Ω olur?', ['3', '6', '9', '12', '36'], 0),
  f('f07', 'Saf su, deniz seviyesinde (1 atm) kaç °C\'de kaynar?', ['80', '90', '100', '110', '120'], 2),
  f('f08', 'Işığın boşluktaki hızı yaklaşık kaç m/s\'dir?', ['340', '3 × 10⁵', '3 × 10⁶', '3 × 10⁸', '3 × 10¹⁰'], 3),
  f('f09', '10 kg\'lık bir cismi sabit hızla 2 m yükseltmek için yapılan iş kaç joule\'dür? (g = 10 m/s²)', ['5', '20', '50', '100', '200'], 4),
  f('f10', 'Kütlesi 2 kg olan ve 3 m/s hızla giden bir cismin kinetik enerjisi kaç joule\'dür?', ['6', '9', '12', '18', '36'], 1),
  f('f11', 'Uluslararası birim sisteminde gücün birimi aşağıdakilerden hangisidir?', ['Watt', 'Joule', 'Newton', 'Pascal', 'Volt'], 0),
  f('f12', 'Düz aynada oluşan görüntü için aşağıdakilerden hangisi doğrudur?', ['Gerçek ve ters', 'Gerçek ve büyük', 'Zahiri ve küçük', 'Zahiri ve ters', 'Zahiri ve cisimle aynı boyda'], 4),
  f('f13', 'Frekansı 50 Hz olan bir dalganın periyodu kaç saniyedir?', ['0,0002', '0,002', '0,01', '0,02', '0,5'], 3),

  t('t01', 'Aşağıdaki kelimelerin hangisinde yapım eki vardır?', ['evler', 'kitaplık', 'okulda', 'annemin', 'yazdım'], 1),
  t('t02', '"Siyah" kelimesinin eş anlamlısı aşağıdakilerden hangisidir?', ['ak', 'boz', 'kızıl', 'kara', 'gök'], 3),
  t('t03', '"Cömert" kelimesinin karşıt anlamlısı aşağıdakilerden hangisidir?', ['cimri', 'eli açık', 'zengin', 'yoksul', 'kibar'], 0),
  t('t04', 'Aşağıdaki kelimelerden hangisinin yazımı doğrudur?', ['herşey', 'birşey', 'pekçok', 'birsürü', 'hiçbir'], 4),
  t('t05', 'Aşağıdaki cümlelerin hangisinde "de" bağlacının yazımı yanlıştır?', ['Ben de geldim.', 'Evde kimse yok.', 'Sende mi gideceksin?', 'Okulda ders var.', 'O da biliyor.'], 2),
  t('t06', 'Aşağıdaki kelimelerden hangisi büyük ünlü uyumuna uymaz?', ['çocuk', 'kitap', 'evler', 'okullar', 'bilgi'], 1),
  t('t07', 'Aşağıdaki cümlelerin hangisinin yüklemi isimdir?', ['Ali okula gitti.', 'Kuşlar uçuyor.', 'Yarın yağmur yağacak.', 'Hava çok soğuk.', 'Kapıyı kapat.'], 3),
  t('t08', 'Divan şiirinde en yaygın kullanılan nazım birimi aşağıdakilerden hangisidir?', ['dörtlük', 'bent', 'beyit', 'terzarima', 'serbest dize'], 2),
  t('t09', 'İstiklal Marşı\'nın şairi aşağıdakilerden hangisidir?', ['Ziya Gökalp', 'Tevfik Fikret', 'Namık Kemal', 'Yahya Kemal Beyatlı', 'Mehmet Akif Ersoy'], 4),
  t('t10', '"Çalıkuşu" romanının yazarı aşağıdakilerden hangisidir?', ['Halide Edip Adıvar', 'Reşat Nuri Güntekin', 'Yakup Kadri Karaosmanoğlu', 'Ömer Seyfettin', 'Sait Faik Abasıyanık'], 1),
  t('t11', 'Aşağıdaki kelimelerden hangisi ünlüyle başlayan bir ek aldığında ünsüz yumuşamasına uğrar?', ['at', 'top', 'kitap', 'saç', 'ok'], 2),
  t('t12', '"Gözden düşmek" deyiminin anlamı aşağıdakilerden hangisidir?', ['Değerini, itibarını yitirmek', 'Uykusuz kalmak', 'Çok ağlamak', 'Bir şeyi kaybetmek', 'Göz hastalığına yakalanmak'], 0),
];

/** Newcastle doktora jürisi: seramik malzeme bilimi, üç şık. Şık uzunlukları cevabı ele vermez. */
export const NEWCASTLE_JURI: SecmeliSoru[] = [
  secmeli('j01', undefined, 'Katı hal sinterlemesinde (solid-state sintering) yoğunlaşmanın başlıca itici gücü nedir?', [
    'Fırın atmosferindeki gazın toz yüzeyine uyguladığı kısmi basınç farkı',
    'Toplam yüzey ve ara yüzey serbest enerjisinin azalması',
    'Tozlar arasındaki ekzotermik reaksiyondan açığa çıkan ısı',
  ], 1),
  secmeli('j02', undefined, 'Düzlem gerinim kırılma tokluğu K_IC (fracture toughness) hangi birimle ifade edilir?', [
    'MPa·m^½',
    'J/m³',
    'kgf/mm²',
  ], 0),
  secmeli('j03', undefined, 'Bir seramiğin termal şok (thermal shock) direncini en çok hangisi artırır?', [
    'Düşük ısıl genleşme katsayısı ve yüksek kırılma mukavemeti',
    'Yüksek elastik modül ve yüksek yoğunluk',
    'Düşük ısıl iletkenliğe sahip kalın kesit',
  ], 0),
  secmeli('j04', undefined, 'Si₃N₄ neden genellikle sıvı faz sinterlemesi (liquid phase sintering) ile yoğunlaştırılır?', [
    'İnce tozları yüksek sıcaklıkta oksitlenmeye karşı korumak ve rengini açmak için',
    'Malzeme 1200 °C civarında erir ve katı hâlde sinterlenemez',
    'Kovalent bağlar difüzyonu yavaşlatır; oksit katkılar sıvı faz oluşturur',
  ], 2),
  secmeli('j05', undefined, 'Sialon nedir?', [
    'Silisyum ile alüminyumun yüksek sıcaklıkta dökülmüş metalik alaşımı',
    'Si₃N₄ kafesinde Si–N yerine kısmen Al–O girmesiyle oluşan katı çözelti',
    'Alümina tozunun silika camıyla bağlandığı geleneksel bir refrakter karışımı',
  ], 1),
  secmeli('j06', undefined, 'Griffith bağıntısına göre kırılma gerilmesi kritik kusur boyu ile nasıl ilişkilidir?', [
    'Kusur boyuyla doğru orantılı olarak artar',
    'Kusur boyundan bağımsızdır; yalnızca elastik modüle bağlıdır',
    'Kusur boyunun kareköküyle ters orantılıdır',
  ], 2),
  secmeli('j07', undefined, 'Weibull modülünün yüksek olması ne anlama gelir?', [
    'Ortalama mukavemet her durumda yüksektir; tasarım katsayısı gerekmez',
    'Kırılma tokluğu düşüktür ve çatlak kolay ilerler',
    'Mukavemet dağılımı dardır; malzeme daha güvenilirdir',
  ], 2),
  secmeli('j08', undefined, 'Zirkonyada dönüşüm toklaşması (transformation toughening) neye dayanır?', [
    'Çatlak ucundaki gerilmeyle tetragonal → monoklinik dönüşümün getirdiği hacim artışına',
    'Kübikten tetragonale geçişte tanelerin büzülüp çatlağı kapatmasına',
    'Tane sınırındaki amorf fazın kristalleşerek çatlağı durdurmasına',
  ], 0),
  secmeli('j09', undefined, 'Sıcak izostatik preslemenin (hot isostatic pressing, HIP) ayırt edici özelliği nedir?', [
    'Basıncın tek eksende, grafit kalıp içinde zımbayla uygulanması',
    'Gaz basıncının yüksek sıcaklıkta her yönden eşit uygulanması',
    'Tozun oda sıcaklığında lastik kalıpta sıkıştırılması',
  ], 1),
  secmeli('j10', undefined, 'Sinterlemede anormal tane büyümesi (abnormal grain growth) yoğunlaşmayı nasıl etkiler?', [
    'Tane sınırı difüzyonunu artırıp yoğunlaşmayı her durumda hızlandırır',
    'Gözenekleri tane içinde hapsedip tam yoğunluğa ulaşmayı engeller',
    'Yoğunlaşmayı etkilemez; yalnızca yüzey pürüzlülüğünü değiştirir',
  ], 1),
  secmeli('j11', undefined, 'Vickers iz (indentation) yöntemiyle kırılma tokluğu tahmin edilirken esas alınan ölçüm hangisidir?', [
    'İzin köşelerinden yüzey boyunca ilerleyen radyal çatlakların boyu',
    'İzin çevresinde oluşan renk değişiminin genişliği',
    'Yük kaldırıldıktan sonra ölçülen iz derinliği',
  ], 0),
  secmeli('j12', undefined, 'α-Si₃N₄ → β-Si₃N₄ dönüşümüyle oluşan uzun prizmatik β taneleri tokluğu nasıl etkiler?', [
    'Gevrek taneler çatlak başlatıcı olur ve tokluğu belirgin biçimde düşürür',
    'Tokluğu değiştirmez; yalnızca sertliği ve rengi etkiler',
    'Çatlak köprülemesi (crack bridging) ve sapmasıyla tokluğu artırır',
  ], 2),
  secmeli('j13', undefined, 'Sıvı faz sinterlenmiş Si₃N₄\'ün yüksek sıcaklık sürünme (creep) direncini en çok ne sınırlar?', [
    'Oda sıcaklığında başlayan dislokasyon kaymasının hızlanması',
    'Tane sınırlarındaki camsı fazın yüksek sıcaklıkta yumuşaması',
    'Nitrür tanelerinin yüksek sıcaklıkta elektrik iletmeye başlaması',
  ], 1),
  secmeli('j14', undefined, 'R = σ_f(1 − ν)/(E·α) termal şok parametresi neyi verir?', [
    'Malzemenin ani soğutmada hasar görmeden dayanabileceği en büyük sıcaklık farkını',
    'Malzemenin ergime sıcaklığına ne kadar yakın çalıştığını',
    'Tam yoğunluğa ulaşmak için gereken sinterleme süresini',
  ], 0),
];

/**
 * Newcastle savunmasının bayrağa bağlı özel soruları (`savunmaUyarla`, defter §4.4 / §5.4).
 * `zayif`: üç ölçümü grafikten çıkaran adaya gelir; üç cevabın üçü de zayıftır (doğru şık yok).
 * `iyi`: üç noktayı ayrı tartışan adaya gelir; en iyi cevap açıktır.
 */
export const NEWCASTLE_AYKIRI: { zayif: SecmeliSoru; iyi: SecmeliSoru } = {
  zayif: {
    id: 'j-aykiri',
    soru: 'Jüri ham veriyi açar: "Your outliers, where are they?" Aykırı değerleriniz nerede?',
    siklar: [
      { metin: 'Ölçüm hatası olduklarını düşündüm, grafiğe koymadım', dogru: false },
      { metin: 'Eğriyi bozuyorlardı; tezin akışı için çıkardım', dogru: false },
      { metin: 'Sanırım defterde bir yerde duruyorlar', dogru: false },
    ],
  },
  iyi: secmeli('j-aykiri', undefined, 'Jüri: "Your outliers, where are they?" Aykırı değerleriniz nerede?', [
    'Ölçüm hatası olduklarını düşündüm, grafiğe koymadım',
    'Dördüncü bölümde ayrı tartıştım; tane sınırı fazına işaret ediyorlar',
    'Başka bir numuneye aittiler, karışmışlar',
  ], 1),
};

/** `newcastle.pub_quiz`: savunmanın ilk sorusu İngilizce bir deyimdir. */
export const NEWCASTLE_DEYIM: SecmeliSoru = secmeli('j-deyim', undefined, 'Jüri başkanı gülümser: "Well, the proof of the pudding is in the eating." Ne demek istiyor?', [
  'Asıl kanıt sonuçtadır; numune ne diyorsa o',
  'Sunum uzun sürdü; artık yemeğe geçelim',
  'Tezin tadı tuzu yok, baştan yazılmalı',
], 0);

/** Doçentlik dosyası: hakemin eleştirisi ↔ adayın düzeltmesi. */
export const HAKEM_ESLESMELERI: HakemEslesme[] = [
  { id: 'h01', elestiri: 'Deney tekrar sayısı belirtilmemiş; sonuçların istatistiksel anlamlılığı değerlendirilemiyor.', duzeltme: 'Her koşul için beş bağımsız numune test edildi; ortalama ve standart sapma Tablo 2\'ye eklendi.' },
  { id: 'h02', elestiri: 'Yoğunluk ölçüm yöntemi belirsiz.', duzeltme: 'Yoğunluklar Arşimet yöntemiyle saf suda ölçüldü; teorik yoğunluk karışım kuralıyla hesaplandı.' },
  { id: 'h03', elestiri: 'XRD desenlerinde faz tanımlamasının dayanağı verilmemiş.', duzeltme: 'Pikler JCPDS kartlarıyla eşleştirildi; kart numaraları şekil altyazısına eklendi.' },
  { id: 'h04', elestiri: 'Literatür taraması on yıl öncesinde kalmış.', duzeltme: 'Son beş yılın ilgili çalışmaları giriş bölümüne eklenip tartışıldı.' },
  { id: 'h05', elestiri: 'Mikroyapı fotoğraflarında ölçek çubuğu yok.', duzeltme: 'Tüm SEM görüntülerine ölçek çubuğu eklendi.' },
  { id: 'h06', elestiri: 'Kırılma tokluğu tek yöntemle ölçülmüş; yönteme bağımlılık tartışılmamış.', duzeltme: 'Çentikli kiriş yöntemiyle ikinci bir ölçüm seti alındı ve iz yöntemiyle karşılaştırıldı.' },
  { id: 'h07', elestiri: 'Sonuç bölümü bulguların ötesine geçen iddialar içeriyor.', duzeltme: 'Endüstriyel uygulanabilirlik iddiası çıkarıldı; sonuçlar ölçülen aralıkla sınırlandırıldı.' },
  { id: 'h08', elestiri: 'Özet, makalenin ana bulgusunu söylemiyor.', duzeltme: 'Özete ana bulgu sayısal değeriyle birlikte eklendi.' },
  { id: 'h09', elestiri: 'Sinterleme sıcaklık profili verilmemiş.', duzeltme: 'Isıtma hızı, bekleme süresi ve fırın atmosferi deneysel bölüme eklendi.' },
  { id: 'h10', elestiri: 'Birimler tutarsız; aynı tabloda hem kgf/mm² hem GPa kullanılmış.', duzeltme: 'Tüm değerler SI birimine (GPa) dönüştürüldü.' },
  { id: 'h11', elestiri: 'Şekil 4 ile metindeki sayısal değerler uyuşmuyor.', duzeltme: 'Şekil 4 yeniden çizildi; metindeki değerler grafikle eşitlendi.' },
  { id: 'h12', elestiri: 'Kaynakça biçimi derginin yazım kurallarına uymuyor.', duzeltme: 'Kaynakça dergi biçimine göre baştan düzenlendi.' },
];

/** Sabancı kriz masası; maddeler doğru aciliyet sırasındadır, arayüz karıştırarak sunar. */
export const SABANCI_GUNDEMLERI: GundemSeti[] = [
  {
    id: 'g1',
    baslik: 'Pazartesi sabahı',
    maddeler: [
      { id: 'gaz', metin: 'Laboratuvar katında gaz kaçağı alarmı çaldı; bina boşaltılıyor.' },
      { id: 'imza', metin: 'Yarın sabah dolan bir proje başvurusunun imza sayfası eksik.' },
      { id: 'vize', metin: 'Bir doktora öğrencisinin oturum izni bu hafta sona eriyor.' },
      { id: 'tutanak', metin: 'Fakülte kurulu tutanağı onay bekliyor.' },
      { id: 'program', metin: 'Gelecek dönemin ders programı taslağı.' },
      { id: 'corba', metin: 'Kafeteryaya mercimek çorbası eklenmesi için imzalı dilekçe.' },
    ],
  },
  {
    id: 'g2',
    baslik: 'Akreditasyon haftası',
    maddeler: [
      { id: 'duman', metin: 'Kimya binasının çatı katındaki laboratuvardan duman geliyor; yangın alarmı çalıyor.' },
      { id: 'heyet', metin: 'Akreditasyon heyeti iki saat sonra geliyor; öz değerlendirme raporu basılmadı.' },
      { id: 'fatura', metin: 'Sanayi ortağının ödemesine ait fatura bugün kesilmezse mali yıl kapanıyor.' },
      { id: 'terfi', metin: 'Bir öğretim üyesinin terfi dosyası jüriye gönderilecek; süre gelecek ay doluyor.' },
      { id: 'tören', metin: 'Mezuniyet töreni oturma planı.' },
      { id: 'tablo', metin: 'Rektörlük koridoruna asılacak tablonun seçimi.' },
    ],
  },
  {
    id: 'g3',
    baslik: 'Bütçe kapanışı',
    maddeler: [
      { id: 'vana', metin: 'Deney düzeneğinde yüksek basınç vanası arızalandı; düzenek hâlâ basınç altında.' },
      { id: 'ihale', metin: 'Bu akşam saat beşte kapanan uluslararası çağrının teklif belgesi.' },
      { id: 'harcama', metin: 'Ay sonuna kadar muhasebeye teslim edilecek harcama belgeleri.' },
      { id: 'kadro', metin: 'Yeni araştırma görevlisi kadro ilanının metni.' },
      { id: 'foto', metin: 'Bölüm web sayfasındaki on yıllık grup fotoğrafı.' },
      { id: 'kedi', metin: 'Kampüs kedisinin isim oylaması; katılım beklentinin üzerinde.' },
    ],
  },
  {
    // Hikâye defteri 5.6: `sabanci.kriz` sahnesinin gündemi (sahne bu seti adıyla ister).
    id: 'g4',
    baslik: 'Kriz toplantısı',
    maddeler: [
      { id: 'alarm', metin: 'Laboratuvar binasında yangın alarmı çalıyor; bina boşaltılıyor.' },
      { id: 'su', metin: 'Yurtta sabahtan beri su yok; akşam yemeği saatine kadar gelmeyecek.' },
      { id: 'haber', metin: 'Bir gazetede üniversite hakkında yanlış bir haber çıktı; telefonlar susmuyor.' },
      { id: 'senato', metin: 'Senatoda bir yönetmelik maddesi üzerine tartışma; oylama yarın.' },
      { id: 'cadir', metin: 'Mezuniyet töreni için kurulacak çadırın yeri.' },
      { id: 'tost', metin: 'Kantinde tost fiyatına zam; öğrenci temsilcisi görüşme istiyor.' },
    ],
  },
];

/** YÖK taslakları: dört çift madde birbirini çeler, kalanlar masum. */
export const MEVZUAT_TASLAKLARI: MevzuatTaslagi[] = [
  {
    id: 'y1',
    baslik: 'Lisansüstü Eğitim ve Öğretim Yönetmeliği Taslağı',
    maddeler: [
      { no: 1, metin: 'Tezli yüksek lisans programının azami süresi dört yarıyıldır.' },
      { no: 2, metin: 'Tez önerisi en geç ikinci yarıyılın sonunda enstitüye sunulur.' },
      { no: 3, metin: 'Tezli yüksek lisans öğrencisi tezini altıncı yarıyılın sonuna kadar savunabilir; bu süre azami sürenin içindedir.' },
      { no: 4, metin: 'Yüksek lisans tez jürisi üç asil üyeden oluşur.' },
      { no: 5, metin: 'Yüksek lisans tez jürisi en az beş asil üyeden oluşur.' },
      { no: 6, metin: 'Tez danışmanı, programın yürütüldüğü üniversitenin kadrolu öğretim üyesi olmak zorundadır.' },
      { no: 7, metin: 'Tez danışmanı başka bir kurumdan atanabilir; kadro şartı aranmaz.' },
      { no: 8, metin: 'Öğrenci, ders aşamasında en az yirmi bir kredilik ders almakla yükümlüdür.' },
      { no: 9, metin: 'Bilimsel hazırlık programında alınan dersler kredi hesabına katılmaz.' },
      { no: 10, metin: 'Bilimsel hazırlıkta alınan dersler yirmi bir kredilik yükün hesabına katılır.' },
      { no: 11, metin: 'Bu Yönetmelik yayımı tarihinde yürürlüğe girer.' },
      { no: 12, metin: 'Bu Yönetmelik hükümlerini Yükseköğretim Kurulu Başkanı yürütür.' },
    ],
    celiskiler: [[1, 3], [4, 5], [6, 7], [9, 10]],
  },
  {
    id: 'y2',
    baslik: 'Öğretim Üyeliğine Yükseltilme ve Atanma Yönetmeliği Taslağı',
    maddeler: [
      { no: 1, metin: 'Yardımcı doçent kadrosuna atama iki yıl süreyle yapılır.' },
      { no: 2, metin: 'Yardımcı doçentler dört yıl süreyle atanır.' },
      { no: 3, metin: 'Profesör kadrosuna atanabilmek için doçent unvanını aldıktan sonra en az beş yıl çalışmış olmak gerekir.' },
      { no: 4, metin: 'Doçent unvanını alan aday, çalışma süresi şartı aranmaksızın profesör kadrosuna atanabilir.' },
      { no: 5, metin: 'Atama jürisi üç profesörden oluşur.' },
      { no: 6, metin: 'Jüri üyelerinden en az biri başka bir yükseköğretim kurumundan seçilir.' },
      { no: 7, metin: 'Jüri üyelerinin tamamı atamanın yapılacağı üniversiteden seçilir.' },
      { no: 8, metin: 'Başvurular ilan tarihinden itibaren on beş gün içinde yapılır.' },
      { no: 9, metin: 'Başvuruda merkezî yabancı dil sınavından en az elli beş puan şartı aranır.' },
      { no: 10, metin: 'Hiçbir kadroya başvuruda yabancı dil şartı aranmaz.' },
      { no: 11, metin: 'Başvurular elden veya iadeli taahhütlü posta ile yapılabilir.' },
      { no: 12, metin: 'Bu Yönetmelik yayımı tarihinde yürürlüğe girer.' },
    ],
    celiskiler: [[1, 2], [3, 4], [6, 7], [9, 10]],
  },
  {
    id: 'y3',
    baslik: 'Araştırma Altyapıları Yönetmeliği Taslağı',
    maddeler: [
      { no: 1, metin: 'Merkez müdürü üç yıl için atanır.' },
      { no: 2, metin: 'Merkez müdürünün görev süresi beş yıldır.' },
      { no: 3, metin: 'Cihaz kullanım ücretleri yönetim kurulunca belirlenir.' },
      { no: 4, metin: 'Cihaz kullanım ücretlerini yalnızca rektör belirler.' },
      { no: 5, metin: 'Merkez her yıl ocak ayında faaliyet raporu sunar.' },
      { no: 6, metin: 'Danışma kurulu yılda en az iki kez toplanır.' },
      { no: 7, metin: 'Danışma kurulu yılda bir kez toplanır; daha sık toplanamaz.' },
      { no: 8, metin: 'Merkezde elde edilen gelirin tamamı merkez bütçesine aktarılır.' },
      { no: 9, metin: 'Merkez gelirinin yarısı üniversitenin genel bütçesine aktarılır.' },
      { no: 10, metin: 'Bu Yönetmelik yayımı tarihinde yürürlüğe girer.' },
    ],
    celiskiler: [[1, 2], [3, 4], [6, 7], [8, 9]],
  },
];

/** TÜBİTAK değerlendirme panelleri; bütçe gizli kaliteye göre dağıtılmalı. */
export const TUBITAK_SETLERI: TubitakSeti[] = [
  {
    id: 'p1',
    baslik: 'Malzeme Paneli',
    projeler: [
      { id: 'bor', baslik: 'Bor katkılı seramik kesici uçlar', ozet: 'Yerli bor kaynaklarıyla kesici uç ömrünün uzatılması.', ipucu: 'Ön denemelerde takım ömrü yüzde otuz arttı; ölçüm protokolü ekte, sanayi ortağı numune vermeyi taahhüt etmiş.', kalite: 0.88 },
      { id: 'nano', baslik: 'Her şeyin nano ölçekte iyileştirilmesi', ozet: 'Nanoteknolojinin bütün malzemelere uygulanması.', ipucu: 'Yöntem bölümü tek paragraf; "gerekli görüldükçe" ifadesi dört kez geçiyor.', kalite: 0.12 },
      { id: 'atik', baslik: 'Döküm atıklarından geri kazanım', ozet: 'Döküm kumunun yapı malzemesine dönüştürülmesi.', ipucu: 'Sanayi ortağının destek mektubu var, ama bütçede ortak payı sıfır gösterilmiş.', kalite: 0.5 },
      { id: 'implant', baslik: 'Biyouyumlu zirkonya implant', ozet: 'Diş implantları için toklaştırılmış zirkonya.', ipucu: 'Hedefler ölçülebilir; iş paketleri ise ekibin deneyimine göre iddialı.', kalite: 0.64 },
      { id: 'kuantum', baslik: 'Kuantum seramikler', ozet: 'Seramiklerde henüz adı konmamış kuantum etkilerinin keşfi.', ipucu: 'Bütçenin yarısı yurt dışı toplantılara ayrılmış; deney malzemesi kalemi yok.', kalite: 0.08 },
      { id: 'refrakter', baslik: 'Refrakter tuğla ömür modeli', ozet: 'Çelik potalarında tuğla aşınmasının modellenmesi.', ipucu: 'Mütevazı hedef, eksiksiz risk planı; yürütücünün önceki projesinin çıktıları yayımlanmış.', kalite: 0.76 },
    ],
  },
  {
    id: 'p2',
    baslik: 'Enerji Paneli',
    projeler: [
      { id: 'yakit', baslik: 'Katı oksit yakıt hücresi elektroliti', ozet: 'Düşük sıcaklıkta çalışan seryum oksit esaslı elektrolit.', ipucu: 'İletkenlik ölçümleri ekte; karşılaştırma literatürdeki en iyi değerlerle yapılmış, abartı yok.', kalite: 0.9 },
      { id: 'ruzgar', baslik: 'Kampüs çatısına rüzgâr türbini', ozet: 'Rektörlük binası çatısına deneme türbini.', ipucu: 'Rüzgâr ölçümü yapılmamış; fizibilite "çatı yeterince yüksek" cümlesine dayanıyor.', kalite: 0.18 },
      { id: 'batarya', baslik: 'Sodyum iyon batarya katotları', ozet: 'Lityuma bağımlılığı azaltacak katot malzemeleri.', ipucu: 'Konu güncel, ekip genç; iki iş paketinin süresi örtüşüyor ama bağımlılık tablosu yok.', kalite: 0.58 },
      { id: 'jeo', baslik: 'Jeotermal boru korozyonu', ozet: 'Jeotermal hatlarda kabuklanma ve korozyon önleme.', ipucu: 'Saha verisi iki santralden alınmış; yöntem sağlam, yaygın etki bölümü kısa.', kalite: 0.72 },
      { id: 'perpetuum', baslik: 'Kendi kendine şarj olan pil', ozet: 'Dış kaynak gerektirmeyen sürekli enerji üretimi.', ipucu: 'Termodinamiğin birinci yasasıyla ilgili bölüm "ileride ele alınacaktır" diye bitiyor.', kalite: 0.02 },
      { id: 'gunes', baslik: 'Güneş paneli kaplama dayanımı', ozet: 'Anadolu iklim koşullarında kaplama yaşlanması.', ipucu: 'Hızlandırılmış yaşlandırma testleri planlı, ama saha doğrulaması bütçeden çıkarılmış.', kalite: 0.46 },
    ],
  },
  {
    id: 'p3',
    baslik: 'Sanayi Ar-Ge Paneli',
    projeler: [
      { id: 'cam', baslik: 'Düşük enerjili cam ergitme', ozet: 'Cam fırınlarında yakıt tüketiminin azaltılması.', ipucu: 'Fabrika ortağı fırın zamanı ayırmış; her iş paketinin başarı ölçütü sayısal.', kalite: 0.86 },
      { id: 'yapayzeka', baslik: 'Yapay zekâ ile her şeyin optimizasyonu', ozet: 'Bütün üretim süreçlerinin akıllı hâle getirilmesi.', ipucu: 'Hangi sürecin, hangi veriyle optimize edileceği belirtilmemiş.', kalite: 0.15 },
      { id: 'karo', baslik: 'Seramik karoda sır hatası tespiti', ozet: 'Üretim hattında görüntü işlemeyle hata ayıklama.', ipucu: 'Veri seti hazır ve etiketli; tek risk, kamera bütçesinin eski fiyatla hesaplanmış olması.', kalite: 0.7 },
      { id: 'dokum', baslik: 'Alüminyum döküm gözenekliliği', ozet: 'Basınçlı dökümde gaz gözenekliliğinin azaltılması.', ipucu: 'Ekip güçlü, ama aynı konuda iki yıl önce desteklenen projenin sonuç raporu hâlâ verilmemiş.', kalite: 0.42 },
      { id: 'logo', baslik: 'Kurumsal kimlik yenileme', ozet: 'Ar-Ge birimi için yeni logo ve tanıtım filmi.', ipucu: 'Ar-Ge bileşeni bulunmuyor; bütçenin tamamı ajans hizmeti.', kalite: 0.05 },
      { id: 'kaynak', baslik: 'Kaynak dikişi yorulma ömrü', ozet: 'Köprü çeliklerinde kaynak dikişlerinin yorulma testi.', ipucu: 'Test makinesi mevcut, yöntem standarda dayalı; hedefler temkinli.', kalite: 0.66 },
    ],
  },
];

/** Eskişehir: radyo tamircisinin tezgâhındaki parçalar; hafıza dizisi bunlardan kurulur. */
export const ESKISEHIR_PARCALARI: string[] = [
  'elektron lambası',
  'redresör lambası',
  'şebeke trafosu',
  'çıkış trafosu',
  'ara frekans trafosu',
  'anten bobini',
  'varyabl kondansatör',
  'elektrolitik kondansatör',
  'direnç',
  'potansiyometre',
  'hoparlör',
  'skala ipi',
];

/** ODTÜ ısıl işlem laboratuvarı: su verme ve temperleme hedefleri. */
export const ODTU_HEDEFLERI: SicaklikHedefi[] = [
  { id: '1045-ost', celik: 'AISI 1045', islem: 'Östenitleme (suda su verme öncesi)', hedef: 845, tolerans: 10, not: 'Az kalırsa ferrit kalır; fazlası tane büyütür.' },
  { id: '1045-nor', celik: 'AISI 1045', islem: 'Normalizasyon', hedef: 900, tolerans: 15, not: 'Havada soğutulur; kimse acele etmez.' },
  { id: '1045-tem', celik: 'AISI 1045', islem: 'Temperleme', hedef: 550, tolerans: 10, not: 'Sertlikten biraz verip tokluk kazanılır.' },
  { id: '4140-ost', celik: 'AISI 4140', islem: 'Östenitleme (yağda su verme öncesi)', hedef: 855, tolerans: 10, not: 'Yağ banyosu hazır olmadan fırın açılmaz.' },
  { id: '4140-tem', celik: 'AISI 4140', islem: 'Temperleme', hedef: 540, tolerans: 10, not: 'Temperden sonra hızla soğutulur; temper gevrekliğine fırsat verilmez.' },
  { id: 'd2-ost', celik: 'AISI D2', islem: 'Sertleştirme', hedef: 1010, tolerans: 8, not: 'Takım çeliği hatayı affetmez, raporu da affetmez.' },
  { id: 'd2-tem', celik: 'AISI D2', islem: 'Düşük sıcaklık temperleme', hedef: 200, tolerans: 8, not: 'Sertlik korunur, iç gerilim alınır.' },
  { id: '52100-ost', celik: 'AISI 52100', islem: 'Östenitleme (rulman çeliği)', hedef: 845, tolerans: 8, not: 'Karbürler tam çözülmemeli; ölçü burada.' },
  { id: '52100-tem', celik: 'AISI 52100', islem: 'Temperleme', hedef: 175, tolerans: 8, not: 'Bilyeler sert kalmalı; asistan da sakin.' },
];

/**
 * Newcastle ilk ateşlemesi (önizlemedeki fırın): seramik numune, 1450 °C, ±40 (ODTÜ'deki gibi tolerans
 * "tam" bandıdır; kademe bantları motorda). Yalnız `hedefler` ile seçilir; tohumlu rastgele seçim yalnız
 * `ODTU_HEDEFLERI`nden yapılır (ODTÜ'nün çelik fırınına karışmaz).
 */
export const NEWCASTLE_HEDEFLERI: SicaklikHedefi[] = [
  {
    id: 'newcastle-alumina',
    celik: 'Alümina numunesi',
    islem: 'Sinterleme (ilk ateşleme)',
    hedef: 1450,
    tolerans: 40,
    not: 'Seramik acele sevmez; fırını doğru anda kapat.',
    baslik: 'İlk ateşleme',
    nasil: 'Fırın ısınır. Sıcaklık hedef bandına girdiğinde fırını kapat. Numune bir kez puanlanır.',
    eylem: 'Fırını kapat',
  },
];

/** `sicaklik.hedefler` kimliklerinin arandığı bütün fırın hedefleri. */
export const SICAKLIK_HEDEFLERI: SicaklikHedefi[] = [...ODTU_HEDEFLERI, ...NEWCASTLE_HEDEFLERI];
