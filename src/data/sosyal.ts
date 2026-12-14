/**
 * Oyun içi sosyal medya (X/Twitter tarzı) gönderi şablonları.
 * Çeşitlilik: her şablon {yemek}, {ders}, {yerde}, {kampus}, {bolum}, {fiyat}, {saat}, {sayi} gibi
 * boşluklarla doldurulur; kullanıcı adları da parçalardan üretilir.
 */
import type { PostCategory } from './rektor';

export const FILL: Record<string, string[]> = {
  yemek: ['tost', 'kuru fasulye', 'mercimek çorbası', 'pilav', 'simit', 'menemen', 'karnıyarık', 'su böreği', 'çiğ köfte dürüm', 'sütlaç', 'tavuk sote', 'patates kızartması'],
  ders: ['Fizik 1', 'Mat 1', 'Mat 2', 'Diferansiyel Denklemler', 'Statik', 'Termodinamik', 'Lineer Cebir', 'Mukavemet', 'Olasılık', 'Akışkanlar', 'Devre Teorisi', 'Malzeme Bilimi', 'Kimya 1', 'Programlamaya Giriş'],
  // Yer adları ekleriyle birlikte yazılır; Türkçe ünlü uyumu ve kaynaştırma harfi şablona bırakılmaz.
  kampus: ['Ayazağa', 'Taşkışla', 'Maçka', 'Gümüşsuyu', 'Tuzla'],
  yerde: ["Ayazağa'da", "Taşkışla'da", "Maçka'da", "Gümüşsuyu'nda", "Tuzla'da", 'merkez kütüphanede', "MED'de", 'stadyum yanında', 'ring durağında', 'yurt önünde', 'göl kenarında'],
  yerden: ["Ayazağa'dan", "Taşkışla'dan", "Maçka'dan", "Gümüşsuyu'ndan", "Tuzla'dan", 'merkez kütüphaneden', "MED'den", 'stadyumdan', 'ring durağından', 'yurttan'],
  yere: ["Ayazağa'ya", "Taşkışla'ya", "Maçka'ya", "Gümüşsuyu'na", "Tuzla'ya", 'merkez kütüphaneye', "MED'e", 'stadyuma', 'yurda'],
  bolum: ['makine', 'elektrik', 'inşaat', 'bilgisayar', 'endüstri', 'mimarlık', 'metalurji', 'uçak', 'gemi', 'kimya', 'jeoloji', 'maden', 'elektronik', 'tekstil'],
  fiyat: ['45', '60', '75', '90', '110', '135'],
  saat: ['08.30', '09.30', '12.30', '15.30', '17.30', '23.59'],
  sayi: ['3', '4', '7', '12', '40', '200'],
  ifade: ['😭', '💀', '🙏', '🫠', '😤', '🤡', '✨', '🔥', '👀'],
};

const HANDLE_A = ['ari', 'muhendis', 'ayazaga', 'tasksila', 'mac', 'final', 'ring', 'kantin', 'yurt', 'lab', 'odev', 'kod', 'cay', 'simit', 'gece', 'erken'];
const HANDLE_B = ['cocugu', 'kizi', 'sever', 'kurbani', 'bekcisi', 'canavari', 'tayfa', 'ruhu', 'fani', 'yolcusu', 'nobetcisi'];
const NAMES = ['Ece', 'Mert', 'Zeynep', 'Can', 'Elif', 'Burak', 'Ayşe', 'Emre', 'Defne', 'Kaan', 'Selin', 'Arda', 'İrem', 'Onur', 'Ceren', 'Yiğit', 'Nehir', 'Baran', 'Ela', 'Doruk'];

export const AUTHOR_PARTS = { HANDLE_A, HANDLE_B, NAMES };

/** Kategoriye göre rastgele kampüs gündemi şablonları. */
export const POSTS: Record<PostCategory, { olumlu: string[]; olumsuz: string[]; notr: string[] }> = {
  kantin: {
    notr: [
      '{kampus} kantininde {yemek} kuyruğu {sayi} kişi, biri ders çıkışıyla yarışıyor {ifade}',
      'bugün {yemek} yedim ve hayatımı sorguladım {ifade}',
      '{yemek} {fiyat} tl ama kahve hâlâ makul, küçük mutluluklar',
      'kantinciye "abi her zamankinden" dedim, beni tanıdı. dönem bitti sayılır',
      '{saat} itibarıyla {kampus} kantininde {yemek} bitmiştir, başınız sağ olsun',
      '{bolum} bölümü olarak kantindeki prizlerin hepsine el koymuş bulunmaktayız',
    ],
    olumlu: [
      '{yemek} zammı iptal ediliyormuş, rektörlüğe selam olsun {ifade}',
      'yemekhanede salı {yemek} çıktı, beklemediğim bir hamle',
      'kantin fiyatları sabit kalmış, ekonominin bile şaşırdığı an',
    ],
    olumsuz: [
      '{yemek} {fiyat} tl olmuş. ben burada mühendis değil muhasebeci oluyorum {ifade}',
      'tost fiyatı yine artmış, bir sonraki zam için kredi çekeceğim',
      'kantin fiyatlarını görünce {ders} finali bile masum geldi',
    ],
  },
  ders: {
    notr: [
      '{ders} finaline {sayi} saat kaldı, ben hâlâ ilk slayttayım {ifade}',
      '{ders} hocası "kolay soru" dedi, sınıfta derin bir sessizlik',
      '{kampus} kütüphanesinde boş masa bulmak {ders} sınavından zor',
      '{bolum} öğrencisiyim, uyku benim için teorik bir kavram',
      '{ders} ödevi {saat}\'da teslim, şu an {saat}\'u {sayi} dakika geçiyor',
      'yoklama için {yerden} koştum, hoca yoklama almadı {ifade}',
      '{ders} bütünlemesi bir hayat tarzına dönüşmek üzere',
    ],
    olumlu: [
      'kütüphane final haftası 7/24 açıkmış, kahve de varmış {ifade}',
      '{ders} sorusu tekrar incelenecekmiş, adalet bazen gelir',
      'eduroam düzelmiş arkadaşlar, tarihî bir gün',
    ],
    olumsuz: [
      'kütüphane yine {saat}\'da kapanıyor, final haftası diye bir şey yok sanki',
      'eduroam yine yok, ödevi güvercinle mi göndereyim {ifade}',
      '{ders} itirazımız reddedildi, moral sıfır',
    ],
  },
  kampus: {
    notr: [
      '{yerde} kediler yine iktidarda',
      '{saat} ringi {sayi} dakika gecikti, ben de derse {sayi} dakika geç kaldım, matematik tutuyor',
      'yurtta biri gece {saat}\'da gitar çalıyor, yeteneği var ama saat yok',
      'göl kenarı bugün çok güzel, ders yerine buraya bakıyorum {ifade}',
      '{bolum} kulübü etkinlikte bedava pizza dağıtıyor, mühendislerin göç yolu belli',
      'yağmur yağınca {kampus} bir göl, ben bir kano',
    ],
    olumlu: [
      'ring seferleri artırılmış, sabah ilk defa oturarak gittim {ifade}',
      'yurtta sıcak su geldi, uygarlığa dönüş',
      'robot kulübü yarışmaya gidiyormuş, rektörlük destek vermiş, helal',
      'mezuniyet kapalı salonda olacakmış, kepler ıslanmayacak {ifade}',
    ],
    olumsuz: [
      'ring yine dolu, yürüyerek {yere} gidiyorum, kardiyo bedava',
      'yurtta sıcak su yok, "mühendis dayanıklı olur" diyorlar {ifade}',
      'kulübe yine bütçe yokmuş, kendi parasıyla robot yapan tek nesil',
    ],
  },
  rektor: {
    notr: [
      'rektörü {yerde} gördüm, elinde {sayi} dosya vardı',
      'rektörlükten yeni bir duyuru geldi, okumaya {sayi} dakika ayırdım',
      'mandal hoca senato toplantısında, kampüs biraz sessiz',
      'rektörlük binasının ışıkları {saat}\'da hâlâ yanıyor',
    ],
    olumlu: [
      'rektör öğrencilerle açık oturuma katılmış, dinleyen bir rektör {ifade}',
      'mandal hoca DM\'ye bizzat dönmüş, inanmadım ekran görüntüsü aldım',
      'sıralamada yükselmişiz, rektörlük bülten yayımladı, gururluyuz',
      'rektörlükten sanayi protokolü, staj yerleri artıyormuş {ifade}',
    ],
    olumsuz: [
      'rektörlüğe yazdık, "ilgili birime iletildi" cevabı geldi, klasik',
      'rektörlükten ses yok, biz yine kendi kendimize {ifade}',
      'açık oturuma rektör gelmedi, yazılı cevap okundu',
    ],
  },
  skandal: {
    notr: [
      'rektörlük önünde {sayi} tane siyah araç var, bir şey mi oluyor {ifade}',
      '{yerde} biri "müfettiş" yazan yelekle dolaşıyor, kantinci çok gergin',
      'grupta bir haber linki dönüyor, açmaya korkuyorum {ifade}',
    ],
    olumlu: [
      'baskın haberini okudum, en azından kantinde artık gerçek yağ kullanılır belki {ifade}',
      'müfettişler gitmiş, {yemek} yine eskisi gibi, demek ki olabiliyormuş',
    ],
    olumsuz: [
      'kantin kasasına el konmuş. simidimi kimden alacağım {ifade}',
      'rektörlüğe baskın yapılmış arkadaşlar, ben {ders} finali için bile bu kadar şaşırmadım',
      '"kaçak kat" ne demek diye aradım, kampüsün yanındaki binanın fotoğrafı çıktı {ifade}',
      'çiftlikten gelen "yerli organik" domatesin üstünde ithal etiketi varmış, gözlerimle gördüm',
      'kantindeki {yemek} neden plastik tadında, şimdi anlaşıldı {ifade}',
      'rektörlük açıklama yapacakmış, "ilgili birime iletildi" yazacaklarına {sayi} lira',
      'mandal hocanın adı gazetede, ama {ders} bölümünde değil {ifade}',
      '{bolum} bölümü olarak baskın haberini {saat}\'da öğrendik, final haftasında moral bu',
    ],
  },
  yurt: {
    notr: [
      'yurtta {saat} itibarıyla sıcak su var mı diye soran tek kişi ben miyim {ifade}',
      'mandal yurdunun kayıt kuyruğu {yerden} görünüyor',
      'oda arkadaşım {ders} çalışıyor, ben de onu izliyorum, verimli bir akşam',
    ],
    olumlu: [
      'mandal yurdunun etüt salonu gece {saat}\'da bile açık, final haftası kurtarıcısı {ifade}',
      'yurdun wifisi {ders} slaytlarını bir saniyede indirdi, ağlıyorum {ifade}',
      'yurt yemekhanesinde {yemek} çıktı, annem yapsa bu kadar olurdu',
      'yurt müdürü odaya bizzat geldi, musluğu kendisi tamir etti. rektörmüş {ifade}',
      'spor salonu, çamaşırhane, etüt... burası yurt değil kamp {ifade}',
    ],
    olumsuz: [
      'yurtta sıcak su yine yok, {ders} finaline kokarak gireceğim {ifade}',
      'mandal yurdu bu ay ücreti {sayi}00 lira artırmış, maaşım mı var {ifade}',
      'odada {sayi} kişiyiz, ranza üçüncü kata çıktı {ifade}',
      'yurdun wifisi yalnızca koridorun ucunda çekiyor, orada {sayi} kişi yan yana oturuyoruz',
      'şikâyet kutusuna yazdım, kutu dolmuş, kutuya şikâyet yazacağım {ifade}',
      'yurt yemekhanesindeki {yemek} dünkü {yemek} ile aynı tabakta geldi',
    ],
  },
  holding: {
    notr: [
      'mandal holding bir şirket daha almış, sırada {kampus} kampüsü mü {ifade}',
      'teknokentte bir girişim {sayi} milyon dolar değerleme almış, ben hâlâ {ders} tekrarındayım',
      'hocam roket fırlatmış arkadaşlar, ben ödevi yükleyemedim {ifade}',
    ],
    olumlu: [
      'mandal holdingin uydusu yörüngede, {bolum} bölümü olarak gururluyuz {ifade}',
      'seramik fabrikası staj ilanı açmış, {bolum} öğrencileri koşun',
      'teknokentteki girişim halka arz oldu, {ders} hocası da yatırımcıymış {ifade}',
    ],
    olumsuz: [
      'roket {saat}\'da patladı, {yerden} bile göründü {ifade}',
      'holding toplantısı yüzünden {ders} dersi iptal, bilmem sevinsem mi',
      'teknokentteki yapay zekâ girişimi batmış, sunumu {ifade} emojisiyle bitirmişler',
    ],
  },
};
