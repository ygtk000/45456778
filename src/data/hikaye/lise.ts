/**
 * Lise, 1970'lerin sonu: merak bir programa, program bir sınav takvimine dönüşür.
 * Harita: hikâye defteri 5.2; bayraklar 3.2 (okunanlar 3.1); iz kapıları 4.2; sınav 4.4; Bilgi 7.2–7.3.
 *
 * Yapı (bir oyunda 11–12 sahne; dershane kolunda 14–15):
 *   giris -> fizik_dersi (K1, Nevzat Bey tanışma) -> kitaplar (K2) -> [kitaplar_sart]
 *   -> cevdet_mac (K3 hazırlık, Cevdet dönüşü) -> dershane -> zarf (KK)
 *   -> sinav_sabahi (sınav: lise.sinav)
 *      parlak  -> sonuc_parlak  -> tercih
 *      yeterli -> sonuc_yeterli -> tercih
 *      zayif   -> dershane_yili -> dershane_cevdet | dershane_cevdet.sicak -> dershane_mektup
 *                 -> sinav2 (lise.sinav2): parlak/yeterli -> tercih; zayif -> sinav2_zayif
 *   tercih -> veda_ogretmen | veda_ogretmen.sicak -> kapanış (ilk uyan varyant).
 *   sinav2_zayif (ek yerleştirme) tercihin seçeneklerini taşır -> veda_ogretmen | veda_ogretmen.sicak.
 *
 * Varyantlar (karar R13):
 * - Bir önceki sahnede yeri olan varyantlar ayrı sahnedir ve koşullu seçenekle açılır:
 *   `dershane_cevdet.sicak` (dershane_yili, Cevdet ≥2), `veda_ogretmen.sicak` (tercih, Nevzat Bey ≥2).
 * - Önceki sahnesi seçeneklerle dolu olan varyantlar (cevdet_mac `.ansiklopedi` / `.sicak`, tercih `.cilt`,
 *   veda `.notr`, dershane_mektup `.sicak` / `.notr`) aynı sahnede birbirini dışlayan koşullu seçenekler olarak
 *   yazılır; sayfa metni bütün hâllerde doğru kalacak biçimde kurulur. Her an en çok üç seçenek görünür.
 * - Defterdeki `lise.sinav_sabahi` ile `lise.sinav` tek sahnedir (sahne `lise.sinav_sabahi`, sınav kimliği
 *   `lise.sinav`): ayrı sahne her yolu bir sahne uzatırdı. Sabah varyantları (hazır, maç) ilk sayfadadır;
 *   `.tekrar` (ikinci hayat) girişte `hayatEnAz: 2` seçeneğidir (karar R17).
 *
 * Hazırlık (R16, R18): `lise.hazirlik` cevdet_mac'te ("Deneme çöz") ana sınavı, dershane yılında
 * ("Bu kez evde, programla çalış") ikinci sınavı kolaylaştırır; bayrak bir kez, ilk kayda geçen sınavda işler.
 *
 * Bilgi (defter 7.4): sahne taşı, sınav ve kapanış ödülünü motor öder (`BILGI_ODUL.lise`).
 * Seçeneklerde yalnız iz kapısı ($S) ve karanlık seçenek ($D) Bilgi taşır.
 */
import { BILGI_ODUL } from './bilgiOdul';
import type { BolumHikaye, Secenek } from './tipler';

const S = BILGI_ODUL.lise.iz;
const D = BILGI_ODUL.lise.karanlik;

const KAPANIS = 'lise.kapanis_golge';

/**
 * Veda: hesap cetveli seçenekleri. Sıcak varyantta koşulsuz; taban sahnede ogretmen >= 2 ister. Taban
 * sahnenin metni cetvelin sahibini açık bırakır (cetvel kapıda verilebilir).
 */
const cetvelSecenekleri = (kosul?: Secenek['kosul']): Secenek[] => [
  {
    id: 'cetvel_soz',
    metin: 'Cetveli al, mektup sözü ver',
    kosul,
    etki: { bayrak: ['lise.hesap_cetveli', 'lise.mektup_sozu'] },
    sonuc: 'Cetvel çantaya, söz deftere girdi. Nevzat Bey ilk mektubun tarihini sormadı; nasılsa gelecekti.',
    sonraki: KAPANIS,
  },
  {
    id: 'cetvel_tesekkur',
    metin: 'Cetveli al, teşekkür et',
    kosul,
    etki: { bayrak: ['lise.hesap_cetveli'] },
    sonuc: 'Hasan cetveli iki eliyle aldı. Nevzat Bey "Sürgüsü biraz sıkıdır," dedi; bu bir vedaydı.',
    sonraki: KAPANIS,
  },
];

/** Dershane yılında Cevdet'in tezgâhı: iki varyantta aynı iki seçenek. */
const tezgahSecenekleri = (calisMetin: string, calisSonuc: string, dersSonuc: string): Secenek[] => [
  {
    id: 'tezgah',
    metin: calisMetin,
    etki: { tanidik: { cocukluk: 1 }, bayrak: ['lise.tezgah_hafta_sonu'] },
    sonuc: calisSonuc,
    sonraki: 'lise.dershane_mektup',
  },
  {
    id: 'ders',
    metin: 'Hafta sonu da ders çalış',
    sonuc: dersSonuc,
    sonraki: 'lise.dershane_mektup',
  },
];

/**
 * Tercih: tercih formunda ve ikinci sınavdan sonraki ek yerleştirmede aynı seçenekler. Birbirini dışlayan
 * koşullar sayesinde en çok üçü birden görünür. "Nevzat Bey'in önerisine uy" sıcak vedaya gider.
 */
const tercihSecenekleri = (): Secenek[] => {
  const hoca = (id: string, kosul: Secenek['kosul']): Secenek => ({
    id,
    metin: "Nevzat Bey'in önerisine uy",
    kosul,
    etki: { tanidik: { ogretmen: 1 }, bayrak: ['lise.tercih_hoca'] },
    sonuc: 'Nevzat Bey "Metalurji. Malzeme yalan söylemez," demişti. Hasan formu doldurdu, öğretmenine götürdü.',
    sonraki: 'lise.veda_ogretmen.sicak',
  });
  return [
    {
      id: 'cilt',
      metin: 'M cildini hatırla',
      kosul: { bayrak: ['eskisehir.ansiklopedi_iade_yok'], bayrakYok: ['lise.cilt_iade'] },
      etki: { bayrak: ['lise.tercih_cilt'] },
      sonuc: 'MA–ME cildi hâlâ masadaydı, "Metal" maddesi hâlâ açıktı. Cevap oradaydı; cilt ise hâlâ başkasınındı.',
      sonraki: 'lise.veda_ogretmen',
    },
    {
      id: 'metal',
      metin: 'Metalin soğumasını hatırla',
      kosul: { bayrak: ['eskisehir.torna_ustasi'] },
      etki: { bayrak: ['lise.tercih_metal'] },
      sonuc: 'Usta Rıza\'nın su kovası hatırlandı: cızırtı, buhar, "Sertleşti." Babası cevabı deftere tek kelimeyle yazdı: "Merak."',
      sonraki: 'lise.veda_ogretmen',
    },
    hoca('hoca', { tanidik: { ogretmen: 2 }, bayrakYok: ['eskisehir.ansiklopedi_iade_yok'] }),
    // Cildi lisede iade eden oyuncu: M cildi seçeneği kapanır, öneri yeniden açılır.
    hoca('hoca_iade', { tanidik: { ogretmen: 2 }, bayrak: ['eskisehir.ansiklopedi_iade_yok', 'lise.cilt_iade'] }),
    {
      id: 'bos',
      metin: 'Kimsenin seçmediğini seç',
      etki: { bayrak: ['lise.tercih_bos'] },
      sonuc: 'Tanıdığı kimse Metalurji yazmamıştı. Hasan bunu bir eksiklik değil, boş bir sıra olarak gördü.',
      sonraki: 'lise.veda_ogretmen',
    },
  ];
};

export const LISE: BolumHikaye = {
  bolum: 'lise',
  giris: 'lise.giris',
  kapanis: [
    'lise.kapanis_golge',
    'lise.kapanis_derece',
    'lise.kapanis_dershane',
    'lise.kapanis_disiplin',
    'lise.kapanis_cevre',
    'lise.kapanis_varsayilan',
  ],
  sahneler: [
    /* ------------------------------------------------------------ Giriş */
    {
      id: 'lise.giris',
      sayfalar: [
        'Lise. Merak artık bir ders programına, program da bir sınav takvimine dönüşmüştür. Genç Hasan\'ın defteri kalınlaşmış, soruları kısalmıştır.',
        'Önünde tek bir hedef vardır: üniversite sınavı. Geri kalan her şey, sınavdan sonra konuşulacaktır. Mahalle bu kararı onaylar; mahalle kahvesi ise maç saatlerini hatırlatmaya devam eder.',
      ],
      secenekler: [
        {
          id: 'program',
          metin: 'Ders programını defterin ilk sayfasına yaz',
          sonuc: 'Program yazıldı: her gün, her saat, her ders. Boş kalan tek satıra "maç?" yazıldı.',
          sonraki: 'lise.fizik_dersi',
        },
        {
          id: 'tekrar',
          metin: 'Sınav sorularını önceden biliyormuş gibi çalış',
          kosul: { hayatEnAz: 2 },
          sonuc: 'Hasan test kitabını açtı ve bazı soruları tanıdı. Daha önce çözmemişti; yine de tanıdı.',
          sonraki: 'lise.fizik_dersi',
        },
      ],
    },

    /* ------------------------------------------------------------ Beat 1: fizik dersi (K1, Nevzat Bey tanışma) */
    {
      id: 'lise.fizik_dersi',
      kisi: 'ogretmen',
      ruh: 'saskin',
      sayfalar: [
        'Fizik öğretmeni Nevzat Bey tahtaya bir sarkaç çizer ve sınıfa döner. İnce, uzundur; gri yeleğinin cebinde bir hesap cetveli durur.',
        '"Sarkaç neden yavaşlar?" Sınıf susar. Nevzat Bey de susar; onun susması daha uzun sürer.',
        'Ders başında defterleri dolaşmıştır. Kenarına özet çıkarılmış bir defter görünce "Özet çıkarmayı kim öğretti?" diye sorar; cevabı yine de deftere değil, yüze bakarak bekler.',
      ],
      secenekler: [
        {
          id: 'parmak',
          metin: 'Parmak kaldır, yanlış da olsa cevapla',
          etki: { iz: { hirs: 1 }, tanidik: { ogretmen: 0 }, bilgi: S },
          sonuc: 'Cevap yarı yarıya doğruydu. Nevzat Bey yanlış yarısını tahtaya yazdı, doğru yarısını Hasan\'a bıraktı.',
          sonraki: 'lise.kitaplar',
        },
        {
          id: 'teneffus',
          metin: 'Teneffüste gidip sor',
          etki: { iz: { cevre: 1 }, tanidik: { ogretmen: 1 }, bilgi: S },
          sonuc: 'Teneffüs bitti, soru bitmedi. Nevzat Bey zili duymamış gibi yaptı.',
          sonraki: 'lise.kitaplar',
        },
        {
          id: 'sessiz',
          metin: 'Sessizce deftere yaz',
          etki: { tanidik: { ogretmen: 0 }, bayrak: ['lise.yerel_sessiz'] },
          sonuc: 'Soru deftere girdi, cevabı yanına boşluk olarak bırakıldı. Boşluk Hasan\'ın en çok güvendiği sütundu.',
          sonraki: 'lise.kitaplar',
        },
      ],
    },

    /* ------------------------------------------------------------ Beat 2: kitaplar (K2) */
    {
      id: 'lise.kitaplar',
      kisi: 'ogretmen',
      ruh: 'saskin',
      sayfalar: [
        'Ders bitince Nevzat Bey, Hasan\'ı kürsüye çağırır. Kürsüde üç kalın kitap durmaktadır; üçünün de sırtında "Üniversite" yazar.',
        '"Bu kitapları sana veriyorum. Ama bir şartım var." Kitaplar ağırdır. Şart, belli ki daha ağırdır.',
      ],
      secenekler: [
        {
          id: 'sart',
          metin: 'Şartı sor',
          etki: { iz: { disiplin: 1 }, tanidik: { ogretmen: 1 }, bayrak: ['lise.mektup_sozu', 'lise.ogretmen_kitaplari'], bilgi: S },
          sonuc: 'Şart basitti: her ay bir problem. Basit şartlar en uzun sürenlerdir.',
          sonraki: 'lise.kitaplar_sart',
        },
        {
          id: 'al',
          metin: 'Kitapları al, teşekkür et',
          etki: { iz: { merak: 1 }, bayrak: ['lise.ogretmen_kitaplari'], bilgi: S },
          sonuc: 'Hasan kitapları aldı. Şartı hiç öğrenmedi; Nevzat Bey de hiç söylemedi.',
          sonraki: 'lise.cevdet_mac',
        },
        {
          id: 'red',
          metin: 'Kibarca reddet',
          etki: { tanidik: { ogretmen: -1 }, bayrak: ['lise.kitap_red'] },
          sonuc: 'Nevzat Bey kitapları rafa geri koydu. Raf bunu bir kazanç olarak gördü.',
          sonraki: 'lise.cevdet_mac',
        },
      ],
    },
    {
      id: 'lise.kitaplar_sart',
      kisi: 'ogretmen',
      sayfalar: [
        'Şart şudur: her ay bir problem çözülecek, çözüm Nevzat Bey\'in masasına bırakılacaktır. Ne not verilecek ne teşekkür edilecektir.',
        'İlk problem kitabın 400. sayfasındadır. Genç Hasan kitabı o sayfadan açar ve ilk 399 sayfayı da okumaya karar verir; problem bunu gerektirmektedir.',
      ],
      sonraki: 'lise.cevdet_mac',
    },

    /* ------------------------------------------------------------ Beat 3: maç mı deneme mi (K3 hazırlık, Cevdet dönüşü) */
    {
      id: 'lise.cevdet_mac',
      kisi: 'cocukluk',
      sayfalar: [
        'Cumartesi akşamı mahalle kahvesinde Eskişehirspor maçı vardır. Cevdet artık sanayi meslek lisesindedir; ellerinde yağ izi, kahvenin önünde durur ve pencereye bakar.',
        'Masada açılmamış bir deneme kitabı durur. Kahveden ilk tezahürat sesi gelir; sınava daha aylar vardır, deneme kitabının ise sabrı yoktur.',
      ],
      secenekler: [
        {
          id: 'deneme',
          metin: 'Deneme çöz',
          etki: { iz: { disiplin: 1 }, bayrak: ['lise.hazirlik'], bilgi: S },
          sonuc: 'Kahveden gelen her "gol" sesinde bir soru daha çözüldü. Skor bilinmiyordu; net belliydi.',
          sonraki: 'lise.dershane',
        },
        {
          id: 'mac',
          metin: 'Maça git',
          kosul: { tanidikEnCok: { cocukluk: 1 } },
          etki: { iz: { cevre: 1 }, tanidik: { cocukluk: 1 }, bayrak: ['lise.mac_gitti'], bilgi: S },
          sonuc: 'Kahvede yer yoktu; Cevdet Hasan\'a kapının yanında yer açtı. Eskişehirspor kazandı, Hasan\'ın sesi kaybetti.',
          sonraki: 'lise.dershane',
        },
        {
          id: 'mac_bilet',
          metin: 'Biletlerden birini al, stada git',
          kosul: { tanidik: { cocukluk: 2 } },
          etki: { iz: { cevre: 1 }, tanidik: { cocukluk: 1 }, bayrak: ['lise.mac_gitti'], bilgi: S },
          sonuc: 'Cevdet iki bilet çıkardı; babasından izin de almıştı. Tribünde ikisi birden bağırdı; Hasan\'ın sesi günlerce kısık kaldı.',
          sonraki: 'lise.dershane',
        },
        {
          id: 'cilt',
          metin: 'Cildi şimdi iade et',
          kosul: { bayrak: ['eskisehir.ansiklopedi_iade_yok'] },
          etki: { tanidik: { cocukluk: 1 }, bayrak: ['lise.cilt_iade'] },
          sonuc: '"Annem MA–ME\'yi soruyor," dedi Cevdet. Cilt yıllar sonra dolabına döndü; Saadet Hanım ciltleri yeniden saydı.',
          sonraki: 'lise.dershane',
        },
        {
          id: 'cagir',
          metin: "Cevdet'i de denemeye çağır",
          kosul: { tanidik: { cocukluk: 1 }, bayrakYok: ['eskisehir.ansiklopedi_iade_yok', 'eskisehir.ders_ortakligi'] },
          etki: { tanidik: { cocukluk: 0 }, bayrak: ['lise.yerel_cevdet_deneme'] },
          sonuc: 'Cevdet iki soruya baktı, üçüncüde maçı hatırladı. Yine de kapıdan çıkarken "Bir dahakine," dedi.',
          sonraki: 'lise.dershane',
        },
        {
          id: 'cagir_soz',
          metin: 'Çalışma sözünü hatırlat, denemeye çağır',
          kosul: { tanidik: { cocukluk: 1 }, bayrak: ['eskisehir.ders_ortakligi'], bayrakYok: ['eskisehir.ansiklopedi_iade_yok'] },
          etki: { tanidik: { cocukluk: 0 }, bayrak: ['lise.yerel_cevdet_deneme'] },
          sonuc: 'Çalışma sözü hâlâ geçerliydi. Cevdet oturdu, maçı radyodan dinleyerek beş soru çözdü; ikisi doğruydu.',
          sonraki: 'lise.dershane',
        },
      ],
    },

    /* ------------------------------------------------------------ Dershane parası */
    {
      id: 'lise.dershane',
      kisi: 'baba',
      sayfalar: [
        'Babası akşam defterini açar; bu kez başlık "Dershane"dir. Ücret yazılır, altı çizilir, yanına bir soru işareti konur.',
        'Babası kalemi bırakır ve Hasan\'a bakar: "Sen ne dersin?" Defterde dershane, kütüphane ve arkadaş masası alt alta yazılıdır; yanlarında henüz işaret yoktur.',
      ],
      secenekler: [
        {
          id: 'dershane',
          metin: 'Dershaneye yazıl',
          kosul: { bayrakYok: ['eskisehir.ikramiye'] },
          etki: { bayrak: ['lise.dershane'] },
          sonuc: 'Babası taksitleri deftere yazdı. Hasan dershanede pencere kenarındaki sırayı seçti; sıra da onu seçti.',
          sonraki: 'lise.zarf',
        },
        {
          id: 'kumbara',
          metin: 'Kumbarayı aç, dershaneye yazıl',
          kosul: { bayrak: ['eskisehir.ikramiye'] },
          etki: { bayrak: ['lise.dershane'] },
          sonuc: 'Çeyrek biletten artan para kumbaradan çıktı. Babası defterdeki "ileride" yazısının yanına bugünün tarihini yazdı.',
          sonraki: 'lise.zarf',
        },
        {
          id: 'kutuphane',
          metin: 'Kütüphanede kendin çalış',
          kosul: { bayrakYok: ['eskisehir.kutuphane_karti'] },
          etki: { bayrak: ['lise.kutuphane'] },
          sonuc: 'Kütüphanenin en arka masası Hasan\'ın oldu. Masa bunu kimseye söylemedi.',
          sonraki: 'lise.zarf',
        },
        {
          id: 'kutuphane_hayriye',
          metin: 'Kütüphanede kendin çalış',
          kosul: { bayrak: ['eskisehir.kutuphane_karti'] },
          etki: { bayrak: ['lise.kutuphane'] },
          sonuc: 'Hayriye Hanım adını sormadan arka odanın kapısını açtı. Arka odada gecikme cezası tablosu da yoktu.',
          sonraki: 'lise.zarf',
        },
        {
          id: 'grup',
          metin: 'Bir çalışma grubu kur',
          etki: { bayrak: ['lise.calisma_grubu'] },
          sonuc: 'Grup dört kişiyle başladı, ikinci haftada yedi oldu. Program tablosu üç kez yeniden çizildi.',
          sonraki: 'lise.zarf',
        },
      ],
    },

    /* ------------------------------------------------------------ Beat 4: zarf (KK) */
    {
      id: 'lise.zarf',
      kisi: 'tuncay',
      ruh: 'saskin',
      sayfalar: [
        'Sınavdan önceki gece kapı çalar. Gelen, sıra arkadaşı Tuncay\'dır; elinde kahverengi bir zarf vardır ve sesi fısıltıya yakındır.',
        '"Yarının soruları. Kuzenimin arkadaşının ağabeyinden." Tuncay kötü biri değildir, sadece acelecidir. Zarfın ağzı yapıştırılmamıştır.',
        'Kalemle neler yapılabileceğini insan erken öğrenir. Bir zarfla neler yapılabileceğini ise genellikle bir gece önce.',
      ],
      secenekler: [
        {
          id: 'ac',
          metin: 'Zarfı aç',
          etki: { iz: { hirs: 1 }, vicdan: -1, bayrak: ['lise.zarf_acildi'], bilgi: D },
          sonuc: 'Zarfta üç soru vardı. Hasan üçünü de çözdü, sonra uzun süre tavana baktı.',
          sonraki: 'lise.sinav_sabahi',
        },
        {
          id: 'iade',
          metin: 'Zarfı açmadan geri ver',
          etki: { bayrak: ['lise.zarf_iade'] },
          sonuc: 'Tuncay zarfı aldı, omuz silkti ve merdivenleri ikişer ikişer indi. Zarf açılmadan gitti.',
          sonraki: 'lise.sinav_sabahi',
        },
        {
          id: 'ihbar',
          metin: "Zarfı Nevzat Bey'e götür",
          kosul: { tanidik: { ogretmen: 1 } },
          etki: { tanidik: { ogretmen: 1 }, bayrak: ['lise.zarf_ihbar'] },
          sonuc: 'Nevzat Bey zarfı açmadan çekmeceye koydu. "Doğru," dedi. Tuncay\'ın adını sormadı.',
          sonraki: 'lise.sinav_sabahi',
        },
      ],
    },

    /* ------------------------------------------------------------ Sınav (sabah ve sınav tek sahne) */
    {
      id: 'lise.sinav_sabahi',
      sayfalar: [
        'Sınav sabahı. Salon kalabalıktır, sıralar numaralıdır, optik form beyazdır. Deneme çözenin eli titremez; maçtan gelenin sesi yoklamada biraz kısık çıkar.',
        'Görevli zarfları açar; bu zarflar resmîdir. Kitapçığın ilk sorularından biri bazen dün gece çözülmüş bir sorunun ikizidir. Saat başlar.',
      ],
      sinav: {
        id: 'lise.sinav',
        tur: 'cokluSecim',
        parametre: { havuz: 'lise', adet: 20, sure: 90 },
        sonraki: { parlak: 'lise.sonuc_parlak', yeterli: 'lise.sonuc_yeterli', zayif: 'lise.dershane_yili' },
      },
    },

    /* ------------------------------------------------------------ Kademe kolları */
    {
      id: 'lise.sonuc_parlak',
      ruh: 'gururlu',
      sayfalar: [
        'Sonuçlar gazetede çıkar. Genç Hasan\'ın adı derece yapanlar arasında, küçük bir fotoğrafla birlikte durur.',
        'Burs yazısı gelir; ODTÜ\'nün yaz okulu ve yurdu için de bir davet. Mahalle kahvesinde gazete elden ele dolaşır.',
      ],
      secenekler: [
        {
          id: 'ankara',
          metin: "Yazı Ankara'da geçir, hazırlığa başla",
          etki: { bayrak: ['lise.derece', 'lise.erken_ankara'] },
          sonuc: 'Bavul yazın ortasında hazırlandı. Annesi bez torbaya kuru yemiş koydu; Ankara\'nın ayazı henüz duyulmamıştı.',
          sonraki: 'lise.tercih',
        },
        {
          id: 'mahalle',
          metin: 'Yazı mahallede geçir',
          etki: { bayrak: ['lise.derece'], tanidik: { cocukluk: 1 } },
          sonuc: 'Cevdet gazeteyi tezgâhın üstüne astı. Müşteriler önce fotoğrafa, sonra tornaya baktı.',
          sonraki: 'lise.tercih',
        },
      ],
    },
    {
      id: 'lise.sonuc_yeterli',
      sayfalar: [
        'Sonuç zarfı postayla gelir. Puan yeter; ne gazeteye çıkacak kadar yüksek ne de ikinci bir yıl gerektirecek kadar düşüktür.',
        'Babası puanı deftere yazar ve yanına bir işaret koyar: "yeter." Masaya tercih formu konur.',
      ],
      sonraki: 'lise.tercih',
    },
    {
      id: 'lise.dershane_yili',
      ruh: 'yorgun',
      sayfalar: [
        'Puan yetmez. Bir yıl daha vardır; bu kez lise yoktur, yalnız bir sınav takvimi ve nasıl çalışılacağı sorusu vardır.',
        'Genç Hasan defterine yeni bir başlık açar: "İkinci ölçüm." İlk ölçümün sonucu sayfanın en üstüne, düzeltme yapılmadan yazılır.',
      ],
      secenekler: [
        {
          id: 'dershane',
          metin: 'Aynı dershaneye dön',
          kosul: { bayrak: ['lise.dershane'] },
          etki: { bayrak: ['lise.ikinci_sinav'] },
          sonuc: 'Kayıt memuru Hasan\'ı hatırladı. Hasan da kayıt memurunu; ikisi de bunu belli etmedi. Sıra bile aynıydı.',
          sonraki: 'lise.dershane_cevdet',
        },
        {
          id: 'dershane_yeni',
          metin: 'Dershaneye yazıl',
          kosul: { bayrakYok: ['lise.dershane'] },
          etki: { bayrak: ['lise.ikinci_sinav'] },
          sonuc: 'Babası taksitleri deftere yazdı, bu kez başlığa "ikinci yıl" ekledi. Pencere kenarındaki sıra boştu.',
          sonraki: 'lise.dershane_cevdet',
        },
        {
          id: 'program',
          metin: 'Bu kez evde, programla çalış',
          etki: { bayrak: ['lise.ikinci_sinav', 'lise.yerel_program', 'lise.hazirlik'] },
          sonuc: 'Duvara bir program tablosu asıldı. Tablonun her satırının yanında küçük bir kutu vardı; kutular işaret bekliyordu.',
          sonraki: 'lise.dershane_cevdet',
        },
        {
          id: 'cevdet',
          metin: "Önce Cevdet'in tezgâhına uğra",
          kosul: { tanidik: { cocukluk: 2 } },
          etki: { bayrak: ['lise.ikinci_sinav'] },
          sonuc: 'Plan sonraya kaldı, çay önce geldi. Cevdet "Bir yıl dediğin nedir," dedi; tezgâh da onu onayladı.',
          sonraki: 'lise.dershane_cevdet.sicak',
        },
      ],
    },
    {
      id: 'lise.dershane_cevdet.sicak',
      kisi: 'cocukluk',
      ruh: 'mutlu',
      sayfalar: [
        'Tokgöz Torna\'nın tezgâhında çay demlenir. Cevdet iş tulumuyla, elleri yağlı, bir bardağı Hasan\'a uzatır.',
        '"Hafta sonları gel. Babam ölçü alana para verir, sen de ölçüyü seversin." Usta Rıza arkadan başını sallar; az konuşur, çok gösterir.',
      ],
      secenekler: tezgahSecenekleri(
        'Teklifi kabul et, hafta sonları çalış',
        'Cumartesileri tezgâhta geçti. Hasan ilk haftada kumpas okumayı, ikinci haftada susmayı öğrendi.',
        'Çay içildi, teklif teşekkürle geri verildi. Cevdet bardağı yine doldurdu; teklif çaydan ayrıydı.',
      ),
    },
    {
      id: 'lise.dershane_cevdet',
      kisi: 'cocukluk',
      sayfalar: [
        'Yol sanayiden geçer. Tokgöz Torna\'nın vitrininden içerisi görünür: Cevdet tezgâhın başında, Usta Rıza arkada.',
        'Hasan vitrinin önünde bir an durur. Cevdet işinden başını kaldırmaz; tezgâhın sesi camın ardından gelir. İçeri girmek için kapıyı itmek yeterlidir.',
      ],
      secenekler: [
        ...tezgahSecenekleri(
          'Hafta sonları tezgâhta çalış',
          'Hasan içeri girdi, iş sordu. Cevdet bir an düşündü, sonra ona bir süpürge ve bir kumpas verdi.',
          'Hasan vitrinden bir kez daha baktı ve yürüdü. Tezgâhın sesi köşeyi dönene kadar arkasından geldi.',
        ),
        {
          id: 'radyo',
          metin: "Usta Rıza'ya radyonun hâlini anlat",
          kosul: { bayrak: ['eskisehir.usta_radyo'] },
          sonuc: 'Usta Rıza radyoyu sordu. Hasan "Çalışıyor," dedi. Usta "Sen sökmüştün," dedi ve tezgâhına döndü.',
          sonraki: 'lise.dershane_mektup',
        },
      ],
    },
    {
      id: 'lise.dershane_mektup',
      kisi: 'ogretmen',
      sayfalar: [
        'İkinci yılın ortası. Genç Hasan her akşam dönüşte apartmanın posta kutusuna bakar; bazen iki kez.',
        'Nevzat Bey\'in el yazısını uzaktan tanıyacağından emindir. Posta kutusunun anahtarı, bu yıl evin en çok kullanılan anahtarıdır.',
      ],
      secenekler: [
        {
          id: 'program',
          metin: 'Sıradaki konuyu aç',
          sonuc: 'Defter bir konu ilerledi. Posta kutusu bekleyebilirdi; sınav bekleyemezdi.',
          sonraki: 'lise.sinav2',
        },
        {
          id: 'problem',
          metin: 'Çözümlü problemi satır satır oku',
          kosul: { tanidik: { ogretmen: 2 } },
          sonuc: 'Zarftan çözümlü bir problem çıktı, son satırı boş bırakılmıştı. Hasan o satırı doldurdu; Nevzat Bey bunu bekliyordu.',
          sonraki: 'lise.sinav2',
        },
        {
          id: 'not',
          metin: 'Kısa notu defterin kapağına iliştir',
          kosul: { tanidik: { ogretmen: 0 }, tanidikEnCok: { ogretmen: 1 } },
          sonuc: 'Notta tek cümle vardı: "Bir yıl kısa sürer." Hasan notu defterin kapağına iliştirdi.',
          sonraki: 'lise.sinav2',
        },
        {
          id: 'kutu',
          metin: 'Posta kutusuna bir kez daha bak',
          kosul: { tanidikEnCok: { ogretmen: -1 } },
          sonuc: 'Kutu ikinci bakışta da boştu. Hasan bunu bir ölçüm olarak kaydetti; sonuç aynı çıktı.',
          sonraki: 'lise.sinav2',
        },
      ],
    },
    {
      id: 'lise.sinav2',
      sayfalar: [
        'Bir yıl sonra aynı salon, aynı optik form, başka sorular. Genç Hasan bu kez salona erken gelir ve sırasını ilk denemede bulur.',
        'Görevli zarfı açar; bu kez de resmîdir. Kitapçığın ilk sayfası geçen yılınkine benzer, ama soruları başkadır. Saat başlar.',
      ],
      sinav: {
        id: 'lise.sinav2',
        tur: 'cokluSecim',
        parametre: { havuz: 'lise', adet: 20, sure: 90 },
        sonraki: { parlak: 'lise.tercih', yeterli: 'lise.tercih', zayif: 'lise.sinav2_zayif' },
      },
    },
    {
      id: 'lise.sinav2_zayif',
      ruh: 'yorgun',
      sayfalar: [
        'Puan yine sınırdadır. Sonra ek yerleştirme listesi çıkar: ODTÜ Metalurji\'de boş kontenjan kalmıştır.',
        'Ek yerleştirme formu tek satırlıktır. Hasan kontenjanı değil, bölümü seçtiğini söyler; kimse sormamıştır. Babası yine de nedenini deftere yazacaktır.',
      ],
      secenekler: tercihSecenekleri(),
    },

    /* ------------------------------------------------------------ Tercih (omurga) */
    {
      id: 'lise.tercih',
      sayfalar: [
        'Tercih formu masadadır ve tek satırı doludur: ODTÜ Metalurji. Babası nedenini sorar; cevabı deftere yazacaktır.',
        'Genç Hasan kalemi alır ve bir süre bekler. Neden sorusu, her zamanki gibi, cevaptan uzundur.',
      ],
      secenekler: tercihSecenekleri(),
    },

    /* ------------------------------------------------------------ Veda (Nevzat Bey dönüşü) */
    {
      id: 'lise.veda_ogretmen.sicak',
      kisi: 'ogretmen',
      ruh: 'mutlu',
      sayfalar: [
        'Okulun son günü Nevzat Bey, genç Hasan\'ı boş sınıfa çağırır. Tahtada hâlâ o sarkaç çizilidir; kimse silmeye cesaret etmemiştir.',
        'Yeleğinin cebinden hesap cetvelini çıkarır ve kürsüye koyar. "Bende otuz yıl çalıştı. Sende de çalışır. Arada bir mektup yazarsan, nasıl çalıştığını öğrenirim."',
      ],
      secenekler: cetvelSecenekleri(),
    },
    {
      id: 'lise.veda_ogretmen',
      kisi: 'ogretmen',
      sayfalar: [
        'Okulun son günü. Nevzat Bey sınıfın kapısında, elinde mezunlar listesiyle durur; listeyi okur gibi değil, ölçer gibi tutar.',
        'Öğrenciler tek tek geçer. Kimine el sıkar, kimine başını sallar. Yeleğinin cebinde otuz yıllık hesap cetveli durur; kimin çantasına gireceğine Nevzat Bey kapıda karar verecektir.',
      ],
      secenekler: [
        {
          id: 'basla',
          metin: 'Başını salla, kapıdan geç',
          sonuc: 'Nevzat Bey de başını salladı. İki baş hareketi, bir veda için yeterli sayıldı.',
          sonraki: KAPANIS,
        },
        {
          id: 'liste',
          metin: 'Listedeki adını göster',
          kosul: { tanidikEnCok: { ogretmen: -1 } },
          sonuc: 'Nevzat Bey listede adı bir an aradı, sonra buldu ve işaretledi. İşaret küçüktü; kayda geçti.',
          sonraki: KAPANIS,
        },
        {
          id: 'sik',
          metin: 'Elini sık',
          kosul: { tanidik: { ogretmen: 0 }, tanidikEnCok: { ogretmen: 1 } },
          sonuc: 'Nevzat Bey elini sıktı. "Doğru," dedi. Başka bir şey demedi; gerek yoktu.',
          sonraki: KAPANIS,
        },
        ...cetvelSecenekleri({ tanidik: { ogretmen: 2 } }),
      ],
    },

    /* ------------------------------------------------------------ Kapanışlar (ilk uyan) */
    {
      id: 'lise.kapanis_golge',
      kosul: { bayrak: ['lise.zarf_acildi'] },
      ruh: 'yorgun',
      sayfalar: [
        'Sonuçlar açıklanır. Zarftaki üç sorunun üçü de sınavda çıkmıştır; birinin cevabı yanlıştır.',
        'Hasan hangisi olduğunu sınavdan sonra, cevap anahtarında öğrenir. Ankara\'ya giden otobüste düşündüğü o soru değil, zarfın kendisidir.',
      ],
      cikis: true,
    },
    {
      id: 'lise.kapanis_derece',
      kosul: { kademe: { sinav: 'lise.sinav', kademe: ['parlak'] } },
      kisi: 'anne',
      ruh: 'gururlu',
      sayfalar: [
        'Gazetedeki küçük fotoğraf annesinin makasıyla kesilir. Fotoğraf bez torbaya girer; her şeyi bez torbada saklar.',
        'Torbada artık eski karneler, bir burs yazısı ve bir gazete küpürü vardır. Hasan Ankara\'ya bu torbanın varlığını bilerek gitti.',
      ],
      cikis: true,
    },
    {
      id: 'lise.kapanis_dershane',
      kosul: { bayrak: ['lise.ikinci_sinav'] },
      ruh: 'yorgun',
      sayfalar: [
        'Otogarda Ankara otobüsü bir yıl gecikmeyle kalkar. Defterde "İkinci ölçüm" başlıklı sayfa kapanır.',
        'Bir yıl geç. Hasan bunu bir gecikme değil, bir ölçüm tekrarı olarak kaydetti.',
      ],
      cikis: true,
    },
    {
      id: 'lise.kapanis_disiplin',
      kosul: { iz: { disiplin: 3 } },
      ruh: 'gururlu',
      sayfalar: [
        'Duvardaki program tablosu sökülmeden önce son kez okunur. Her satırın yanındaki kutu işaretlidir, biri hariç: en alttaki.',
        'Hasan son kutuyu Ankara\'ya gitmeden önce işaretledi. Tabloyu katlayıp defterin arasına koydu; bir sonraki program için örnek olacaktı.',
      ],
      cikis: true,
    },
    {
      id: 'lise.kapanis_cevre',
      kosul: { iz: { cevre: 3 } },
      ruh: 'mutlu',
      sayfalar: [
        'Otogarda kalabalık vardır: sınıftan iki arkadaş, mahalleden birkaç tanıdık yüz, kahvenin sahibi ve bir torba kuru yemiş.',
        'Mahalle Hasan\'ı Ankara otobüsüne bindirir. Kahvenin sahibi, maç saatlerinin Ankara\'da da aynı olduğunu hatırlatır.',
      ],
      cikis: true,
    },
    {
      id: 'lise.kapanis_varsayilan',
      sayfalar: [
        'Lise biter. Test kitapları bir kutuya, optik formun kopyası defterin arasına girer.',
        'Sonuçlar açıklandı. Hasan, yazı tura atmadan bir bölüm seçti: Metalurji.',
      ],
      cikis: true,
    },
  ],
};
