/**
 * Üç yol (Aşama 7, katman 4): yollar, Nişan ağacı, yol projeleri ve ofis eşyaları, yol minigame'leri.
 */

export type YolId = 'uluslararasi' | 'bilim' | 'golge';
export const YOL_IDLERI: YolId[] = ['uluslararasi', 'bilim', 'golge'];

/** Yol kurmak için bu dönemin Hissesi. */
export const YOL_ESIK = 60;

export interface YolDef {
  id: YolId;
  ad: string;
  kisa: string;
  aciklama: string;
  sart: string;
  /** Seçili yolun seviye başına pasifi. */
  pasif: { bilgi: number; tl: number };
  pasifYazisi: string;
}

export const YOLLAR: YolDef[] = [
  {
    id: 'uluslararasi',
    ad: 'Uluslararası Üniversite Başkanlığı',
    kisa: 'Uluslararası',
    aciklama: 'Kampüs dünyaya açılır: zirveler, çift diplomalar, dünya sıralamasında İTÜ bayrağı.',
    sart: 'Sevilirlik ve saygınlık ortalaması en az 60, vicdan 0 ya da üstü',
    pasif: { bilgi: 0.5, tl: 0 },
    pasifYazisi: 'Seviye başına Bilgi +%50',
  },
  {
    id: 'bilim',
    ad: 'Bilim Devleti',
    kisa: 'Bilim',
    aciklama: 'Laboratuvarlar şehir olur: hızlandırıcılar, patent havuzları, bir gün belki Nobel.',
    sart: 'En az 6 Ar-Ge projesi bitmiş olmalı',
    pasif: { bilgi: 0.3, tl: 0.3 },
    pasifYazisi: 'Seviye başına Bilgi ve TL +%30',
  },
  {
    id: 'golge',
    ad: 'Gölge İmparatorluğu',
    kisa: 'Gölge',
    aciklama: 'Kravat düzgün, vitrin tertemiz. Arka odada paravan şirketler, gece vardiyaları ve Tüccar artık kâtip.',
    sart: 'Vitrin: saygınlık en az 60. Arka oda: vicdan −5 ya da altı, veya hayatlar boyu 1 Mr TL aklanmış',
    pasif: { bilgi: 0, tl: 0.6 },
    pasifYazisi: 'Seviye başına TL +%60',
  },
];

export const BILIM_ARGE_ESIK = 6;
export const GOLGE_VICDAN_ESIK = -5;
export const GOLGE_KARA_ESIK = 1e9;
/** Gölge İmparatorluğu görünmez bir yapıdır: vitrini (saygınlığı) temiz tutmak şart. */
export const GOLGE_VITRIN_ESIK = 60;
export const ULUSLARARASI_STAT_ESIK = 60;

/* ---------------------------------------------------------------- Nişan ağacı */

export type YolEtki = 'bilgi' | 'tl' | 'mp' | 'vp' | 'hisse' | 'stat' | 'proje' | 'oyun' | 'cevrimdisi';

export type YolDugumId =
  | 'erasmus' | 'cift-diploma' | 'akreditasyon' | 'zirve-hazirlik' | 'siralama'
  | 'hibe' | 'patent-havuzu' | 'hizlandirici' | 'hakem-agi' | 'nobel'
  | 'paravan' | 'sessiz-ortak' | 'kalkan' | 'gece-mesaisi' | 'golge-kabine';

export interface YolDugumDef {
  id: YolDugumId;
  yol: YolId;
  ad: string;
  aciklama: string;
  etki: YolEtki;
  /** Seviye başına etki (oran; stat için puan; çevrimdışı için saniye). */
  deger: number;
  maks: number;
  bedel: number;
  buyume: number;
}

const SAAT = 3600;

export const YOL_AGAC: YolDugumDef[] = [
  { id: 'erasmus', yol: 'uluslararasi', ad: 'Erasmus ağı', aciklama: 'Bilgi +%25', etki: 'bilgi', deger: 0.25, maks: 10, bedel: 1, buyume: 1.6 },
  { id: 'cift-diploma', yol: 'uluslararasi', ad: 'Çift diploma', aciklama: 'MP kazancı +%20', etki: 'mp', deger: 0.2, maks: 5, bedel: 2, buyume: 2 },
  { id: 'akreditasyon', yol: 'uluslararasi', ad: 'Akreditasyon', aciklama: 'Başlangıç statları +4', etki: 'stat', deger: 4, maks: 5, bedel: 2, buyume: 1.8 },
  { id: 'zirve-hazirlik', yol: 'uluslararasi', ad: 'Zirve hazırlığı', aciklama: 'Yol oyunlarının ödülü +%50', etki: 'oyun', deger: 0.5, maks: 4, bedel: 1, buyume: 2 },
  { id: 'siralama', yol: 'uluslararasi', ad: 'Dünya sıralaması', aciklama: 'VP kazancı +%20', etki: 'vp', deger: 0.2, maks: 5, bedel: 3, buyume: 2 },
  { id: 'hibe', yol: 'bilim', ad: 'Araştırma hibesi', aciklama: 'Bilgi +%20', etki: 'bilgi', deger: 0.2, maks: 10, bedel: 1, buyume: 1.6 },
  { id: 'patent-havuzu', yol: 'bilim', ad: 'Patent havuzu', aciklama: 'TL +%20', etki: 'tl', deger: 0.2, maks: 10, bedel: 1, buyume: 1.6 },
  { id: 'hizlandirici', yol: 'bilim', ad: 'Hızlandırıcı', aciklama: 'Yol projeleri %10 kısa', etki: 'proje', deger: 0.1, maks: 5, bedel: 2, buyume: 2 },
  { id: 'hakem-agi', yol: 'bilim', ad: 'Hakem ağı', aciklama: 'Yol oyunlarının ödülü +%50', etki: 'oyun', deger: 0.5, maks: 4, bedel: 1, buyume: 2 },
  { id: 'nobel', yol: 'bilim', ad: 'Nobel komitesi', aciklama: 'Hisse kazancı +%20', etki: 'hisse', deger: 0.2, maks: 5, bedel: 3, buyume: 2 },
  { id: 'paravan', yol: 'golge', ad: 'Paravan şirketler', aciklama: 'TL +%30', etki: 'tl', deger: 0.3, maks: 10, bedel: 1, buyume: 1.6 },
  { id: 'sessiz-ortak', yol: 'golge', ad: 'Sessiz ortak', aciklama: 'MP kazancı +%20', etki: 'mp', deger: 0.2, maks: 5, bedel: 2, buyume: 2 },
  { id: 'kalkan', yol: 'golge', ad: 'Kalkan', aciklama: 'Çevrimdışı limit +2 saat', etki: 'cevrimdisi', deger: 2 * SAAT, maks: 5, bedel: 1, buyume: 1.8 },
  { id: 'gece-mesaisi', yol: 'golge', ad: 'Gece mesaisi', aciklama: 'Yol oyunlarının ödülü +%50', etki: 'oyun', deger: 0.5, maks: 4, bedel: 1, buyume: 2 },
  { id: 'golge-kabine', yol: 'golge', ad: 'Gölge kabine', aciklama: 'Hisse kazancı +%20', etki: 'hisse', deger: 0.2, maks: 5, bedel: 3, buyume: 2 },
];

/* ---------------------------------------------------------------- Projeler */

export const PROJE_SAYISI = 8;
/** i'nci projenin bedeli 10^(TABAN+i) TL, süresi SURE·ARTIS^i saat. */
export const PROJE_BEDEL_US = 8;
export const PROJE_SURE_SAAT = 1;
export const PROJE_SURE_ARTIS = 1.5;
export const SONSUZ_BEDEL = 1e15;
export const SONSUZ_BUYUME = 3;
export const SONSUZ_SAAT = 12;

export interface ProjeDef {
  ad: string;
  metin: string;
  esya: { ad: string; metin: string };
}

export const YOL_PROJELERI: Record<YolId, ProjeDef[]> = {
  uluslararasi: [
    {
      ad: 'Değişim ofisi',
      metin: 'Rektörlüğün yanındaki depo boşaltıldı, kapıya on iki dilde "Hoş geldiniz" yazıldı. İlk gün kırk Erasmus öğrencisi kuyruk oldu, üçü yanlışlıkla kantine gitti.',
      esya: { ad: 'Çok dilli kapı tabelası', metin: 'Fince satırında bir harf eksik. Kimse fark etmedi, Fin öğrenci hariç.' },
    },
    {
      ad: 'Çift diploma anlaşması',
      metin: 'Delft ile imzalar atıldı. Hasan imzadan sonra kalemi Hollandalı rektöre hediye etti; o da karşılığında bir kutu stroopwafel verdi.',
      esya: { ad: 'Stroopwafel kutusu', metin: 'Boş. Ama hâlâ masada, hatıra diye.' },
    },
    {
      ad: 'İngilizce kampüs',
      metin: 'Bütün tabelalar iki dilli oldu. "Metalurji ve Malzeme Mühendisliği" İngilizce tabelaya sığmayınca tabela büyütüldü.',
      esya: { ad: 'Fazla geniş tabela', metin: 'Bahçıvan arkasına saksı koyuyor.' },
    },
    {
      ad: 'Rektörler zirvesi',
      metin: 'Yirmi ülkeden rektör Maçka\'da buluştu. Boğaz manzarasıyla açılış konuşması yapıldı, simit kahvaltısıyla kapanış.',
      esya: { ad: 'Zirve yaka kartı', metin: '"Prof. Dr. Hasan Mandal, Host". Host kelimesi gururla altı çizilmiş.' },
    },
    {
      ad: 'Yurt dışı kampüs',
      metin: 'Uzak bir şehirde İTÜ\'nün ilk denizaşırı binası açıldı. Kurdele kesilirken arı amblemli balon uçup gitti.',
      esya: { ad: 'Arı amblemli balonun ipi', metin: 'Balon gitti, ip kaldı. Hasan saklıyor.' },
    },
    {
      ad: 'Dünya sıralaması',
      metin: 'Sıralama listesinde İTÜ ilk yüze girdi. Nurten Hanım sayfanın ekran görüntüsünü alıp çerçeveletti.',
      esya: { ad: 'Çerçeveli ekran görüntüsü', metin: 'Köşesinde bildirim çubuğu da çıkmış: pil %4.' },
    },
    {
      ad: 'Küresel konsorsiyum',
      metin: 'Beş kıtadan elli üniversite tek çatı altında. Toplantılar dokuz saat dilimine bölündü; Hasan sabah üçte kravatla ekrana bağlandı.',
      esya: { ad: 'Dünya saatleri', metin: 'Dokuz saat yan yana. Hepsi bir dakika geri.' },
    },
    {
      ad: 'Dünya Üniversiteleri Başkanlığı',
      metin: 'Oylama oybirliğiyle bitti. Hasan kürsüye çıktı, gözlüğünü düzeltti ve konuşmasına Eskişehir\'deki mutfak masasından başladı.',
      esya: { ad: 'Başkanlık tokmağı', metin: 'Üzerinde küçük bir kalem izi. Merak eden çocuk hiç büyümemiş.' },
    },
  ],
  bilim: [
    {
      ad: 'Açık laboratuvar',
      metin: 'Laboratuvar kapıları gece de açık. Güvenlik görevlisi ilk hafta üç doktora öğrencisini uyurken, birini de buluş yaparken buldu.',
      esya: { ad: 'Laboratuvar anahtarı', metin: 'Kopyası yok. Kopyalanmasına gerek de yok, kapı hep açık.' },
    },
    {
      ad: 'Süper bilgisayar',
      metin: 'Bodrum kata yerleşen makine kampüsün ısınma sorununu da çözdü. Kış boyunca kalorifer yakılmadı.',
      esya: { ad: 'Yanmış işlemci', metin: 'Masada kâğıt ağırlığı. Hâlâ hafif sıcak.' },
    },
    {
      ad: 'Patent havuzu',
      metin: 'Bütün fakültelerin patentleri tek havuzda. İlk lisans geliri bir seramik kaplamadan geldi; Hasan\'ın doktora konusundan.',
      esya: { ad: 'İlk lisans faturası', metin: 'Tutarın sonundaki sıfırları Nurten Hanım iki kez saydı.' },
    },
    {
      ad: 'Parçacık hızlandırıcı',
      metin: 'Ayazağa\'nın altına iki kilometrelik halka kazıldı. Metro inşaatıyla karıştırılınca belediyeden teşekkür mektubu geldi.',
      esya: { ad: 'Belediyenin teşekkür mektubu', metin: '"Metro çalışmalarınız için" diye başlıyor. Düzeltilmedi.' },
    },
    {
      ad: 'Bilim şehri',
      metin: 'Kampüs sınırları kaldırıldı: araştırma enstitüleri, okullar, bir bilim müzesi. Haritacılar yeni ilçe adı soruyor.',
      esya: { ad: 'Bilim şehri maketi', metin: 'Rektörlük binası maketin tam ortasında, biraz büyük yapılmış.' },
    },
    {
      ad: 'Uzay gözlemevi',
      metin: 'Teleskop ilk gece bir kuyruklu yıldız yakaladı. Öğrenciler ona "Mandal-1" demek istedi, Hasan alçakgönüllülükle "İTÜ-1" dedi.',
      esya: { ad: 'Kuyruklu yıldız fotoğrafı', metin: 'Fotoğrafın arkasında öğrencilerin yazısı: "Mandal-1".' },
    },
    {
      ad: 'Uluslararası bilim akademisi',
      metin: 'Akademinin ilk genel kurulu Süleyman Demirel Kültür Merkezi\'nde. Davetiye listesinde yedi Nobelli, bir de Hasan\'ın lise kimya öğretmeni.',
      esya: { ad: 'Lise kimya defteri', metin: 'Kenarında öğretmenin notu: "Bu çocuk bir şey olacak."' },
    },
    {
      ad: 'Bilim Devleti',
      metin: 'Anayasası bir makale, meclisi bir hakem kurulu, bayrağı periyodik tablo. Hasan ilk icraatı olarak bütün dergileri açık erişim yaptı.',
      esya: { ad: 'Periyodik tablo bayrağı', metin: 'Fe kutusu biraz daha parlak: metalurjiye selam.' },
    },
  ],
  golge: [
    {
      ad: 'Paravan şirket',
      metin: 'Adı "Mandal Danışmanlık Ltd." değil; o kadar da değil. "Kuzey Rüzgârı Ticaret". Adresi bir boş ofis, telefonu Tüccar\'ın yeğeni.',
      esya: { ad: 'Kartvizit destesi', metin: 'Beş yüz tane basıldı, biri bile dağıtılmadı.' },
    },
    {
      ad: 'Gece kasası',
      metin: 'Rektörlüğün bodrumuna ikinci bir kasa kondu. Şifresi Hasan\'ın ilk Bilgi rekoru.',
      esya: { ad: 'Kasanın yedek anahtarı', metin: 'Saksının altında. Herkesin bildiği gizli yer.' },
    },
    {
      ad: 'Sessiz ortaklar',
      metin: 'Üç holding, iki inşaat firması, bir kantin zinciri. Toplantılarda kimse kimsenin adını söylemiyor; Tüccar herkese "kardeşim" diyor.',
      esya: { ad: 'İsimsiz yaka kartları', metin: 'Hepsinde aynı yazı: "Misafir".' },
    },
    {
      ad: 'Denetim dostu',
      metin: 'Müfettişlerle her ay bir çay. Raporlar artık önce Hasan\'ın masasına, sonra Ankara\'ya gidiyor.',
      esya: { ad: 'İnce belli çay bardağı', metin: 'Altında dosya numarası yazılı.' },
    },
    {
      ad: 'Medya kalkanı',
      metin: 'Üç haber sitesi, bir dergi, iki köşe yazarı. Manşetler artık Nurten Hanım\'ın onayından geçiyor; o da hepsini okumuyor.',
      esya: { ad: 'Basılmamış manşet', metin: '"Rektörün gizli kasası" diye başlıyor. Çekmecede, kilitli.' },
    },
    {
      ad: 'Yurt dışı hesap',
      metin: 'Hesap açıldı, adı bir kuş türü. Banka müdürü Hasan\'a kartpostal gönderiyor, üstünde hep aynı ada.',
      esya: { ad: 'Ada kartpostalı', metin: 'Arkasında tek kelime: "Güvende."' },
    },
    {
      ad: 'Gölge kabine',
      metin: 'Her perşembe gece yarısı, rektörlüğün ışıkları sönükken yedi kişilik bir masa kuruluyor. Gündem maddesi yok, sadece kararlar.',
      esya: { ad: 'Yedi sandalyeli masa planı', metin: 'Başköşe boş bırakılmış. Herkes biliyor kimin yeri.' },
    },
    {
      ad: 'Gölge İmparatorluğu',
      metin: 'Artık Tüccar bile randevu alıyor. Hasan pencereden kampüse bakıyor; her ışık onun, her gölge de.',
      esya: { ad: 'Tüccar\'ın şapkası', metin: 'Son toplantıda masada unuttu. Belki de bıraktı.' },
    },
  ],
};

/** Yol finalleri: vicdan ≥ 0 aydınlık, değilse karanlık. */
export const YOL_FINALLERI: Record<YolId, Record<'iyi' | 'karanlik', { baslik: string; sayfalar: string[] }>> = {
  uluslararasi: {
    iyi: {
      baslik: 'Dünyanın rektörü',
      sayfalar: [
        'Cenevre\'de, elli ülkenin bayrağı önünde Hasan başkanlık kürsüsüne çıktı. Salonda Erasmus öğrencileri, Delft\'in rektörü, bir de arka sırada Nurten Hanım.',
        '"Her şey Eskişehir\'de bir mutfak masasında başladı" dedi. "Bir kalem, bir defter, merak. Bugün o masaya bütün dünyayı oturtuyoruz."',
        'Alkış uzun sürdü. Hasan gözlüğünü çıkardı, sildi, yeniden taktı. Dünya biraz daha netti.',
      ],
    },
    karanlik: {
      baslik: 'Bayrakların gölgesinde',
      sayfalar: [
        'Cenevre\'de oylama oybirliğiyle bitti; bazı oyların nasıl toplandığını yalnızca Hasan ve Tüccar biliyordu.',
        'Kürsüde güzel cümleler kurdu. Alkışlar geldi. Ama salonun arka sırasında bir gazeteci not alıyordu, hiç başını kaldırmadan.',
        'Hasan o gece otel odasında uzun süre uyuyamadı. Dünyanın rektörüydü; aynaya bakmak biraz zordu.',
      ],
    },
  },
  bilim: {
    iyi: {
      baslik: 'Bilim Devleti',
      sayfalar: [
        'Bilim Devleti\'nin ilk günü sessiz geçti: tören yok, nutuk yok. Sadece bütün laboratuvarların ışıkları yanıyordu.',
        'Hasan sabahın erken saatinde bir doktora öğrencisinin yanına oturdu. Deney tutmamıştı. "Ben de Newcastle\'da çok tutturamadım" dedi. "Bir daha deneyelim."',
        'Deney ikinci denemede tuttu. Makale açık erişimde yayımlandı, ilk atıf bir lise öğrencisinden geldi.',
      ],
    },
    karanlik: {
      baslik: 'Laboratuvardaki kilit',
      sayfalar: [
        'Bilim Devleti kuruldu ama kapılar kilitliydi. Patent havuzunun anahtarı tek kişideydi; lisans gelirleri bir paravan şirkete akıyordu.',
        'Genç araştırmacılar sorular sormaya başladı. Hasan cevap vermek yerine yeni bir hızlandırıcı açılışına gitti.',
        'O gece süper bilgisayar bir rapor üretti, kimse istemeden: "Veri tutarsızlığı tespit edildi." Hasan raporu sildi. Makine bir kopyasını saklamıştı.',
      ],
    },
  },
  golge: {
    iyi: {
      baslik: 'Gölgeden çıkış',
      sayfalar: [
        'İmparatorluk tamamlandığı gece Hasan kasayı açtı ve içindekileri tek tek saydı. Sonra telefonu aldı, Tüccar\'ı değil vakfı aradı.',
        'Ertesi sabah kara kasadaki her kuruş burs fonuna aktarıldı. Paravan şirketler kapandı; "Kuzey Rüzgârı Ticaret" tabelası söküldü.',
        'Tüccar kapıda şapkasını çıkardı. "Hiç beklemezdim" dedi. Hasan gülümsedi: "Ben de."',
      ],
    },
    karanlik: {
      baslik: 'Gölgelerin efendisi',
      sayfalar: [
        'Gece yarısı, yedi sandalyeli masada başköşe artık boş değildi. Hasan oturdu; Tüccar ayakta kaldı.',
        'Kampüsün her ışığı onun izniyle yanıyor, her gölge onun izniyle düşüyordu. Kimse sesini yükseltmiyordu.',
        'Pencereden Ayazağa\'ya baktı. Bir zamanlar merak eden bir çocuk vardı. Şimdi sadece hesaplayan bir adam.',
      ],
    },
  },
};

/* ---------------------------------------------------------------- Yol minigame'leri */

export type ZirveAnlasma = 'degisim' | 'cift' | 'lab' | 'yaz';
export const ZIRVE_ANLASMALAR: { id: ZirveAnlasma; ad: string }[] = [
  { id: 'degisim', ad: 'Öğrenci değişimi' },
  { id: 'cift', ad: 'Çift diploma' },
  { id: 'lab', ad: 'Ortak laboratuvar' },
  { id: 'yaz', ad: 'Yaz okulu' },
];

export const ZIRVE_REKTORLERI: { ad: string; metin: string; anlasma: ZirveAnlasma }[] = [
  { ad: 'Prof. Lindqvist, Stockholm', metin: '"Öğrencilerimiz bir dönem İstanbul\'da yaşasın, sizinkiler de karı görsün."', anlasma: 'degisim' },
  { ad: 'Prof. Moreau, Lyon', metin: '"Mezunlarımız iki imzalı bir diploma alsın: biri sizin, biri bizim."', anlasma: 'cift' },
  { ad: 'Prof. Tanaka, Osaka', metin: '"Robotik ekiplerimiz aynı tezgâhta çalışsın, aynı cihazları paylaşsın."', anlasma: 'lab' },
  { ad: 'Prof. García, Valencia', metin: '"Temmuzda üç haftalık bir program: sabah ders, öğleden sonra Boğaz."', anlasma: 'yaz' },
  { ad: 'Prof. Okafor, Lagos', metin: '"Malzeme bilimi laboratuvarınızı ortak kullanalım, numuneleri biz getirelim."', anlasma: 'lab' },
  { ad: 'Prof. Novak, Prag', metin: '"Lisans öğrencilerimiz bir yıl sizde okusun, krediler sayılsın."', anlasma: 'degisim' },
  { ad: 'Prof. Schmidt, Aachen', metin: '"Ortak bir yüksek lisans: iki ülke, tek program, iki diploma."', anlasma: 'cift' },
  { ad: 'Prof. Rossi, Milano', metin: '"Tasarım öğrencilerimiz bir yaz İstanbul\'da atölye yapsın."', anlasma: 'yaz' },
  { ad: 'Prof. Kowalski, Varşova', metin: '"Bir dönemlik karşılıklı öğrenci akışı, yurtlar bizden."', anlasma: 'degisim' },
  { ad: 'Prof. Kim, Seul', metin: '"Yarı iletken laboratuvarı kuralım, cihazların yarısı bizden."', anlasma: 'lab' },
  { ad: 'Prof. Silva, Lizbon', metin: '"Öğrencilerimiz mezun olurken iki üniversitenin cübbesini giysin."', anlasma: 'cift' },
  { ad: 'Prof. Haddad, Beyrut', metin: '"Kısa, yoğun, eğlenceli: bir yaz programı, sertifikalı."', anlasma: 'yaz' },
];

export const HAKEM_KUSURLU = [
  'Örneklem: 3 kişi (yazarın ailesi)',
  'Sonuç: p = 0,049 (yedinci denemede)',
  'Kaynakça: 42 kaynağın 40\'ı yazarın kendisi',
  'Yöntem: "Ayrıntılar talep hâlinde verilir"',
  'Şekil 2: Excel\'in varsayılan teması, eksen etiketi yok',
  'Veri: "Kedimiz klavyeye bastığı için kayboldu"',
  'Teşekkür: Hakem 2\'ye "yorumlarını önceden ilettiği için"',
  'Ölçüm: Termometre güneşte unutulmuş',
];

export const HAKEM_TEMIZ = [
  'Örneklem: 1.240 numune, üç laboratuvar',
  'Yöntem: Ön kayıtlı protokol, kör değerlendirme',
  'Veri: Açık depoda, kodla birlikte',
  'Sonuç: Etki küçük ama tekrarlanabilir',
  'Kaynakça: 58 kaynak, güncel ve dengeli',
  'Şekil 3: Hata çubukları ve güven aralıkları',
];

export const HAKEM_KONULAR = [
  'Seramik kaplamalarda ısıl şok direnci',
  'Kampüs kantininde simit talebinin mevsimselliği',
  'Bor katkılı alaşımlarda tane büyümesi',
  'Boğaz akıntılarında mikroplastik dağılımı',
  'Yapay zekâ destekli malzeme keşfi',
  'Arı kolonilerinde iş bölümü ve verimlilik',
  'Metro tünellerinde titreşim sönümleme',
  'Çay demlenme süresinin dikkat üzerine etkisi',
];

/** Gece vardiyası: her kasa değeri ve göze batma artışı. */
export const GECE = { kasa: [0.6, 1.4], risk: [14, 30], esik: 100 };
export const GECE_FISILTI = [
  'Koridorda bir ayak sesi...',
  'Bekçi fenerini yaktı.',
  'Kamera dönüyor.',
  'Uzaktan bir köpek havladı.',
  'Asansör kendi kendine çalıştı.',
  'Telefon titredi: "Acele et."',
];

/** Yol kurulurken gösterilen giriş sahnesi. */
export const YOL_GIRIS: Record<YolId, string[]> = {
  uluslararasi: [
    'Holdingin son yönetim kurulu toplantısında Hasan ayağa kalktı: "Bu masayı büyüttük. Şimdi dünyaya açalım."',
    'Pasaportu yenilendi, valizi hazırlandı. Nurten Hanım yanına üç adaptör, bir kutu lokum ve on iki dilde kartvizit koydu.',
    'Yine Eskişehir\'den başlayacak her şey. Ama bu sefer yolun sonunda bütün dünyanın üniversiteleri var.',
  ],
  bilim: [
    'Hasan holdingin bütün hisselerini bir dosyaya koydu, dosyayı kapattı ve laboratuvarın anahtarını aldı.',
    '"Para yetti" dedi. "Şimdi soru soralım." Hızlandırıcılar, gözlemevleri, açık dergiler: hepsi bir devletin parçası olacak.',
    'Yine Eskişehir\'den başlayacak her şey. Ama merak eden o çocuk bu sefer bir bilim devleti kuracak.',
  ],
  golge: [
    'Gece yarısı Tüccar holdingin kapısını çaldı. Bu sefer şapkasını çıkarmadı. "Artık ortak değiliz, hocam. Sen patronsun."',
    'Paravan şirketler, gece kasaları, sessiz ortaklar. Hiçbirinin adı bir yerde yazmayacak.',
    'Yine Eskişehir\'den başlayacak her şey. Ama bu sefer her ışığın yanında bir gölge büyüyecek.',
  ],
};
