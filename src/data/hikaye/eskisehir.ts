/**
 * Eskişehir, 1970'ler: soru soran çocuk, defter ve metalle ilk karşılaşma.
 * Harita: hikâye defteri 5.1; bayraklar 3.1; iz kapıları 4.2; sınav 4.4; Bilgi 7.3.
 *
 * Yapı (bir oyunda 10–12 sahne):
 *   giris -> mahalle (K1, Cevdet tanışma) -> porsuk | kutuphane | usta_tezgah
 *   -> ansiklopedi (K2) -> karne (KK) -> [piyango] -> radyo_bozuldu | radyo_bozuldu.yeni (K3 hazırlık)
 *   -> radyo_sinav (hafıza) -> radyo_parlak | radyo_yeterli | radyo_zayif -> [tamirci]
 *   -> vedalasma | vedalasma.sicak -> kapanış (ilk uyan varyant).
 *
 * Varyantlar (defterdeki `<id>.<ek>`) ayrı sahnedir ve koşullu seçeneklerle açılır (karar R13):
 * - `radyo_bozuldu.yeni`: piyangoda "Yeni bir radyo alınsın de" seçeneği doğrudan oraya gider.
 * - `vedalasma.sicak`: sınav sonrası sahnelerde Cevdet'le ilişki ≥2 ise açılan seçenek oraya gider.
 * - `giris.tekrar` ayrı sahne yerine girişte `hayatEnAz: 2` seçeneğidir: ayrı sahne en uzun yolu
 *   13 sahneye çıkarırdı (sınır 12).
 *
 * Bilgi: motor sahne, sınav ve kapanış ödülü vermez; defterin 7.2 dağılımı seçeneklere katlanır.
 * Her yolda görülen dört seçimli sahnenin (mahalle, ansiklopedi, karne, radyo_bozuldu) her seçeneği
 * SAHNE taşır (sahne taşlarının karşılığı); iz veren seçenek ayrıca S, karanlık seçenek ayrıca D alır.
 * Sınav ve kapanış ödülü, kademe sahnelerinin (radyo_parlak / radyo_yeterli / radyo_zayif) bütün
 * seçeneklerinde SINAV_ODUL[kademe] olarak durur. İz seçen yol: yeterli 120, parlak 180, zayıf 74.
 */
import type { BolumHikaye, Kademe, Secenek } from './tipler';

const SAHNE = 12;
const S = 6;
const D = 24;
/** Ana sınav (0,80 / 0,30 / 0) + kapanış (0,15 / 0,15 / 0,05) G; zayıf hafifçe yuvarlandı. */
export const SINAV_ODUL: Record<Kademe, number> = { parlak: 114, yeterli: 54, zayif: 8 };

const KAPANIS = 'eskisehir.kapanis_golge';

/** Hazırlık kapısı: iki radyo sahnesinde aynı seçenekler. */
const radyoSecenekleri: Secenek[] = [
  {
    id: 'ciz',
    metin: 'Sökmeden önce parçaları deftere çiz',
    etki: { iz: { disiplin: 1 }, bayrak: ['eskisehir.hazirlik'], bilgi: SAHNE + S },
    sonuc: 'Her parça yeriyle birlikte deftere çizildi. Maç beklemedi, çizim tamamlandı.',
    sonraki: 'eskisehir.radyo_sinav',
  },
  {
    id: 'sok',
    metin: 'Hemen sök, bakarsın',
    etki: { iz: { hirs: 1 }, bilgi: SAHNE + S },
    sonuc: 'Arka kapak üç dakikada açıldı. Vidalar halıya dağıldı; halı onları hemen sahiplendi.',
    sonraki: 'eskisehir.radyo_sinav',
  },
  {
    id: 'usta',
    metin: "Usta Rıza'yı çağır",
    etki: { tanidik: { cocukluk: 1 }, bayrak: ['eskisehir.usta_radyo'], bilgi: SAHNE },
    sonuc: 'Usta Rıza geldi, kapağı açtı, elleri arkasında izledi. "Sen sök, ben bakarım," dedi.',
    sonraki: 'eskisehir.radyo_sinav',
  },
];

export const ESKISEHIR: BolumHikaye = {
  bolum: 'eskisehir',
  giris: 'eskisehir.giris',
  kapanis: [
    'eskisehir.kapanis_golge',
    'eskisehir.kapanis_usta',
    'eskisehir.kapanis_merak',
    'eskisehir.kapanis_cevre',
    'eskisehir.kapanis_zayif',
    'eskisehir.kapanis_varsayilan',
  ],
  sahneler: [
    /* ------------------------------------------------------------ Giriş */
    {
      id: 'eskisehir.giris',
      sayfalar: [
        'Eskişehir. Küçük Hasan, her şeyin neden öyle olduğunu sorar. Cevap bulamayınca bir defter açar.',
        'Çevresi buna meraklı demez; çok soru soran çocuk derler. Defter ise şikâyet etmez.',
        'Defter alışkanlığı babadan gelir: babası demiryolu atölyesinde muhasebe memurudur ve evde ekmek dahil her şeyi deftere yazar. Mahallede yaz yeni başlamıştır.',
      ],
      secenekler: [
        {
          id: 'ac',
          metin: 'Defteri aç',
          sonuc: 'Defter açıldı. İlk sayfaya tek bir kelime yazıldı: "Neden?"',
          sonraki: 'eskisehir.mahalle',
        },
        {
          id: 'tekrar',
          metin: 'İlk sayfaya bildiğin soruyu yaz',
          kosul: { hayatEnAz: 2 },
          sonuc: 'İlk sayfa boştu, ama Hasan ne yazacağını biliyor gibiydi. Kalem bir kez bile duraksamadı.',
          sonraki: 'eskisehir.mahalle',
        },
      ],
    },

    /* ------------------------------------------------------------ Beat 1: mahalle (K1, tanışma) */
    {
      id: 'eskisehir.mahalle',
      kisi: 'cocukluk',
      ruh: 'saskin',
      sayfalar: [
        'Mahallenin tozlu sokağında bir top, küçük Hasan\'ın defterine çarpar. Topun peşinden kalın kaşlı, dizleri yamalı bir çocuk gelir: Cevdet.',
        '"Defter mi o? Yaz da okusunlar." Cevdet sorulara cevap vermez ama soru sorulmasını sever. Mahalleyi tanıtmaya hemen girişir.',
        'Üç yer sayar: Porsuk Çayı, Hayriye Hanım\'ın kütüphanesi ve sanayide babası Usta Rıza\'nın torna tezgâhı. "Hepsi aynı gün olmaz. Ben söyledim, sen seç."',
      ],
      secenekler: [
        {
          id: 'porsuk',
          metin: "Cevdet'le Porsuk'a kurbağa avına git",
          etki: { iz: { cevre: 1 }, tanidik: { cocukluk: 1 }, bayrak: ['eskisehir.porsuk'], bilgi: SAHNE + S },
          sonuc: 'İkisi çaya doğru koştu. Cevdet önde, defter arkada.',
          sonraki: 'eskisehir.porsuk',
        },
        {
          id: 'kutuphane',
          metin: 'Kütüphaneye git, kart çıkar',
          etki: { iz: { merak: 1 }, tanidik: { cocukluk: 0 }, bayrak: ['eskisehir.kutuphane_karti'], bilgi: SAHNE + S },
          sonuc: 'Cevdet omuz silkip topun peşine döndü. Hasan\'ın cebinde artık resmî bir kart vardı.',
          sonraki: 'eskisehir.kutuphane',
        },
        {
          id: 'usta',
          metin: "Usta Rıza'nın tezgâhını izle",
          etki: { tanidik: { cocukluk: 1 }, bayrak: ['eskisehir.torna_ustasi'], bilgi: SAHNE },
          sonuc: 'Cevdet babasının dükkânını gururla gösterdi. Dükkân da kendini gösterdi: talaş, yağ ve gürültü.',
          sonraki: 'eskisehir.usta_tezgah',
        },
      ],
    },
    {
      id: 'eskisehir.porsuk',
      kisi: 'cocukluk',
      ruh: 'mutlu',
      sayfalar: [
        'Porsuk Çayı yazın yavaş akar, kurbağalar ise hızlıdır. Cevdet iki kez suya düşer; kurbağalar bunu izler.',
        'Küçük Hasan bir kurbağa yakalayamaz, bir soru yakalar: su neden hep aynı yöne akar? Soru deftere girer. Kurbağa, kayıtlara göre, serbest bırakılmıştır.',
      ],
      sonraki: 'eskisehir.ansiklopedi',
    },
    {
      id: 'eskisehir.kutuphane',
      kisi: 'hayriye',
      sayfalar: [
        'Mahalle kütüphanesinin görevlisi Hayriye Hanım, küçük Hasan\'ın adını bir kez sorar ve bir daha hiç sormaz. Herkesin adını ve geciken her kitabı ezbere bilir.',
        'Kartı verirken duvardaki tabloyu gösterir: gecikme cezası, gün başına yirmi beş kuruş. Hasan tabloyu deftere geçirir. Hayriye Hanım, tabloyu okuyan ilk çocuğu görmektedir.',
      ],
      sonraki: 'eskisehir.ansiklopedi',
    },
    {
      id: 'eskisehir.usta_tezgah',
      kisi: 'usta_riza',
      sayfalar: [
        'Sanayi sitesinde Usta Rıza\'nın tezgâhı sabahtan akşama döner. Usta az konuşur, çok gösterir; bugün kızgın bir demir parçasını maşayla su kovasına daldırır.',
        'Su cızırdar, buhar tavana çıkar. Usta parçaya eğeyi sürter: "Sertleşti." Küçük Hasan deftere tek kelime yazar: "Neden?" Usta cevap vermez, bir parça daha ısıtır.',
      ],
      sonraki: 'eskisehir.ansiklopedi',
    },

    /* ------------------------------------------------------------ Beat 2: ansiklopedi (K2) */
    {
      id: 'eskisehir.ansiklopedi',
      kisi: 'saadet',
      sayfalar: [
        'Tokgöz ailesinin salonunda, camlı dolapta ciltli bir ansiklopedi takımı durur. Saadet Hanım onu taksitle almıştır; ciltlerin sırasını bozanı affetmez.',
        'Küçük Hasan MA–ME cildini ister, çünkü içinde "Metal" maddesi vardır. "Bir hafta," der Saadet Hanım. "Sırası belli, yeri belli."',
        'Bir hafta geçer. "Metal" maddesi okunmuş, deftere üç sayfa not düşülmüştür. Dolaptaki boşluk ise hâlâ yerindedir.',
      ],
      secenekler: [
        {
          id: 'iade',
          metin: 'Cildi zamanında iade et',
          etki: { iz: { cevre: 1 }, tanidik: { cocukluk: 1 }, bayrak: ['eskisehir.ansiklopedi_iade'], bilgi: SAHNE + S },
          sonuc: 'Cilt tam vaktinde yerine girdi. Saadet Hanım dolabı bir kez daha saydı, sonra gülümsedi.',
          sonraki: 'eskisehir.karne',
        },
        {
          id: 'tut',
          metin: 'Bir hafta daha tut',
          etki: { iz: { merak: 1 }, bayrak: ['eskisehir.ansiklopedi_iade_yok'], bilgi: SAHNE + S },
          sonuc: 'Bir hafta bir aya, bir ay bir yaza döndü. Dolapta MA–ME\'nin yeri boş kaldı.',
          sonraki: 'eskisehir.karne',
        },
        {
          id: 'ozet',
          metin: 'Özetini çıkar, cildi iade et',
          kosul: { iz: { merak: 1 } },
          etki: { tanidik: { cocukluk: 1 }, bayrak: ['eskisehir.ansiklopedi_ozet', 'eskisehir.ansiklopedi_iade'], bilgi: SAHNE },
          sonuc: 'Cilt yerine döndü, özeti defterde kaldı. Saadet Hanım ilk kez bir ödünç alanı takdir etti.',
          sonraki: 'eskisehir.karne',
        },
      ],
    },

    /* ------------------------------------------------------------ Beat 3: karne (KK) ve piyango */
    {
      id: 'eskisehir.karne',
      kisi: 'baba',
      ruh: 'yorgun',
      sayfalar: [
        'Karne günü gelir. Küçük Hasan\'ın karnesinde bütün notlar iyidir, biri hariç: matematikte 4.',
        'Babası akşam karneyi görmek isteyecektir; her şeyi deftere yazan bir adam notları da yazar. Masada bir kalem durur. Mürekkebi, karnenin mürekkebiyle aynı renktir.',
      ],
      secenekler: [
        {
          id: 'duzelt',
          metin: "Kalemle 4'ü 9 yap",
          etki: { iz: { hirs: 1 }, vicdan: -1, bayrak: ['eskisehir.karne_duzeltme'], bilgi: SAHNE + D },
          sonuc: '4, kalemle 9 oldu. Kimse fark etmedi. Hasan fark etti.',
          sonraki: 'eskisehir.radyo_bozuldu',
        },
        {
          id: 'durust',
          metin: 'Karneyi olduğu gibi göster',
          etki: { bayrak: ['eskisehir.karne_durust'], bilgi: SAHNE },
          sonuc: 'Babası karneye uzun uzun baktı, sonra defterini açtı. Bir plan yazılacaktı.',
          sonraki: 'eskisehir.piyango',
        },
        {
          id: 'ders',
          metin: "Cevdet'le çalışma sözü ver",
          etki: { tanidik: { cocukluk: 1 }, bayrak: ['eskisehir.ders_ortakligi'], bilgi: SAHNE },
          sonuc: 'Cevdet\'in karnesinde de bir 4 vardı. İki 4 bir söz verdi; söz deftere yazıldı.',
          sonraki: 'eskisehir.radyo_bozuldu',
        },
      ],
    },
    {
      id: 'eskisehir.piyango',
      kisi: 'baba',
      ruh: 'saskin',
      sayfalar: [
        'Babası karneyi deftere geçirir, altına bir plan yazar: her akşam yirmi dakika matematik. İşe giderken yolda bir çeyrek bilet alır; bilet de plana yazılır.',
        'Çekiliş akşamı radyonun başında beklenir. Bilet amorti çıkmaz. Gerçekten ikramiye çıkar.',
        'Babası rakamı deftere yazar ve iki kez kontrol eder. "Bu para plana dahil değildi," der. "Ne yapalım?"',
      ],
      secenekler: [
        {
          id: 'radyo',
          metin: 'Yeni bir radyo alınsın de',
          etki: { bayrak: ['eskisehir.ikramiye', 'eskisehir.ikramiye_radyo'] },
          sonuc: 'Eve yeni, cilalı bir radyo geldi. Eski radyo dolabın üstüne terfi etti.',
          sonraki: 'eskisehir.radyo_bozuldu.yeni',
        },
        {
          id: 'lokum',
          metin: 'Mahalleye lokum ısmarla',
          etki: { bayrak: ['eskisehir.ikramiye'], tanidik: { cocukluk: 1 } },
          sonuc: 'Mahallenin bütün çocukları lokum yedi. Cevdet iki kez sıraya girdi; kimse saymadı, Hasan saydı.',
          sonraki: 'eskisehir.radyo_bozuldu',
        },
        {
          id: 'kumbara',
          metin: 'Parayı kumbaraya koy',
          etki: { bayrak: ['eskisehir.ikramiye'] },
          sonuc: 'Para kumbaraya, kumbara dolaba girdi. Babası deftere "ileride" yazdı.',
          sonraki: 'eskisehir.radyo_bozuldu',
        },
      ],
    },

    /* ------------------------------------------------------------ Beat 4: hazırlık (K3) ve sınav */
    {
      id: 'eskisehir.radyo_bozuldu',
      ruh: 'saskin',
      sayfalar: [
        'Akşam radyoda Eskişehirspor maçı vardır. Lambalı radyo ısınır, cızırdar ve ilk yarının onuncu dakikasında susar.',
        'Babası radyoya bakar; radyo babasına bakmaz. Arka kapağın vidaları küçük Hasan\'ın göz hizasındadır, tornavida da çekmecededir.',
      ],
      secenekler: radyoSecenekleri,
    },
    {
      id: 'eskisehir.radyo_bozuldu.yeni',
      ruh: 'saskin',
      sayfalar: [
        'İkramiyeyle alınan yeni radyo, ilk ciddi sınavına bir Eskişehirspor maçında girer. On dakika dayanır, sonra susar.',
        'Yeni radyolar da bozulur; garanti belgesi bunu ayrıca belirtmez. Arka kapağın vidaları parlaktır ve küçük Hasan\'ın göz hizasındadır.',
      ],
      secenekler: radyoSecenekleri,
    },
    {
      id: 'eskisehir.radyo_sinav',
      sayfalar: [
        'Radyonun içi açılır: lambalar, trafolar, bobinler, bir de ince bir ip. Parçalar tek tek çıkar ve tezgâh bezine dizilir.',
        'Geri takarken aynı sırayla takmak gerekir. Çizim yapıldıysa defter yanındadır; yapılmadıysa yalnız akıl. Maçın ikinci yarısı beklemez.',
      ],
      sinav: {
        id: 'eskisehir.radyo',
        tur: 'hafiza',
        parametre: { havuz: 'eskisehir', hedef: 9, gosterim: 0.8 },
        sonraki: { parlak: 'eskisehir.radyo_parlak', yeterli: 'eskisehir.radyo_yeterli', zayif: 'eskisehir.radyo_zayif' },
      },
    },
    {
      id: 'eskisehir.radyo_parlak',
      ruh: 'gururlu',
      sayfalar: [
        'Radyo ısınır, cızırdar ve konuşur. Spiker ikinci yarının başladığını söyler; ses eskisinden de temizdir.',
        'Tezgâh bezinde bir vida artmıştır. Babası vidayı alır, deftere yapıştırır ve altına yazar: "Fazla parça. Radyo daha iyi çalışıyor."',
      ],
      secenekler: [
        {
          id: 'dinle',
          metin: 'Maçın kalanını dinle',
          etki: { bilgi: SINAV_ODUL.parlak },
          sonuc: 'Eskişehirspor bir gol attı. Hasan golü değil, sesin netliğini kutladı.',
          sonraki: 'eskisehir.vedalasma',
        },
        {
          id: 'cevdet',
          metin: "Cevdet'i maçı dinlemeye çağır",
          kosul: { tanidik: { cocukluk: 2 } },
          etki: { bilgi: SINAV_ODUL.parlak },
          sonuc: 'Cevdet koşarak geldi, radyonun önüne bağdaş kurdu. Gol olunca ikisi birden bağırdı.',
          sonraki: 'eskisehir.vedalasma.sicak',
        },
      ],
    },
    {
      id: 'eskisehir.radyo_yeterli',
      sayfalar: [
        'Radyo çalışır, ama hışırtıyla. Spiker sanki rüzgârlı bir tepeden anlatır; ikinci yarı yine de yetişir.',
        'Küçük Hasan hışırtının nereden geldiğini bilmez. Bunu da deftere yazar, soru işaretiyle.',
      ],
      secenekler: [
        {
          id: 'dinle',
          metin: 'Hışırtıyla birlikte maçı dinle',
          etki: { bilgi: SINAV_ODUL.yeterli },
          sonuc: 'Maç bitti, hışırtı kaldı. Defterde yeni bir soru vardı: hışırtı neden?',
          sonraki: 'eskisehir.vedalasma',
        },
        {
          id: 'cevdet',
          metin: "Cevdet'i maçı dinlemeye çağır",
          kosul: { tanidik: { cocukluk: 2 } },
          etki: { bilgi: SINAV_ODUL.yeterli },
          sonuc: 'Cevdet hışırtıya aldırmadı. "Stadyum da böyle ses çıkarır," dedi; belki doğruydu.',
          sonraki: 'eskisehir.vedalasma.sicak',
        },
      ],
    },
    {
      id: 'eskisehir.radyo_zayif',
      kisi: 'anne',
      ruh: 'yorgun',
      sayfalar: [
        'Radyo geri takılır, fişe takılır ve hiçbir şey olmaz. Tezgâh bezinde üç parça artmıştır; hangisinin nereye gittiğini kimse bilmez.',
        'Maçın sonucu ertesi gün bakkaldan öğrenilir. Annesi radyoyu bir bez torbaya koyar; her şeyi bez torbada saklar. Torba çarşıdaki tamirciye gider.',
      ],
      secenekler: [
        {
          id: 'izle',
          metin: 'Tamircinin ellerini izle',
          etki: { bayrak: ['eskisehir.yerel_tamirci'], bilgi: SINAV_ODUL.zayif },
          sonuc: 'Hasan tezgâhın kenarında durdu ve göz kırpmadı. Tamirci bundan biraz rahatsız oldu.',
          sonraki: 'eskisehir.tamirci',
        },
        {
          id: 'yaz',
          metin: 'Deftere "neden çalışmadı" yaz',
          etki: { bilgi: SINAV_ODUL.zayif },
          sonuc: 'Sayfanın başlığı "Neden çalışmadı" oldu. Sayfa uzun sürdü.',
          sonraki: 'eskisehir.tamirci',
        },
      ],
    },
    {
      id: 'eskisehir.tamirci',
      sayfalar: [
        'Çarşıdaki tamirci bez torbayı açar, radyoya bir kez bakar ve bir lambayı değiştirir. Radyo hemen konuşur.',
        'Tamirci artan üç parçayı torbaya geri koyar. Tamirci: "Söken çocuk iyi sökmüş. Takamamış."',
      ],
      secenekler: [
        {
          id: 'eve',
          metin: 'Radyoyu eve taşı',
          sonuc: 'Radyo eve döndü ve bir sonraki maçı kaçırmadı. Artan üç parça defterin cebinde kaldı.',
          sonraki: 'eskisehir.vedalasma',
        },
        {
          id: 'lamba',
          metin: 'Eski lambayı iste, deftere çiz',
          kosul: { bayrak: ['eskisehir.yerel_tamirci'] },
          sonuc: 'Tamirci eski lambayı verdi. Hasan onu, yenisinden daha dikkatli çizdi.',
          sonraki: 'eskisehir.vedalasma',
        },
        {
          id: 'cevdet',
          metin: "Radyoyu Cevdet'le eve taşı",
          kosul: { tanidik: { cocukluk: 2 } },
          sonuc: 'Cevdet radyoyu kucakladı, Hasan torbayı taşıdı. Yol, radyo konuşmadan da kısa sürdü.',
          sonraki: 'eskisehir.vedalasma.sicak',
        },
      ],
    },

    /* ------------------------------------------------------------ Veda (Cevdet dönüşü) */
    {
      id: 'eskisehir.vedalasma.sicak',
      kisi: 'cocukluk',
      ruh: 'mutlu',
      sayfalar: [
        'Yaz biter. Cevdet sanayi meslek lisesine yazılmıştır; babasının tezgâhına bir adım daha yaklaşır.',
        'Odunpazarı\'ndan dönerken cebinden beyaz, hafif bir taş çıkarır: lületaşı. "Al. Taş da malzemedir. Sen sorarsın, ben bilirim."',
      ],
      secenekler: [
        {
          id: 'tas',
          metin: 'Lületaşını defterin arasına koy',
          etki: { bayrak: ['eskisehir.luletasi'] },
          sonuc: 'Taş defterin arasına girdi. Defter o günden sonra hep biraz ağır kapandı.',
          sonraki: KAPANIS,
        },
        {
          id: 'sayfa',
          metin: "Cevdet'e defterden bir sayfa ver",
          etki: { tanidik: { cocukluk: 1 } },
          sonuc: 'Cevdet sayfayı katlayıp cebine koydu. Okumadı, ama attığı da görülmedi.',
          sonraki: KAPANIS,
        },
      ],
    },
    {
      id: 'eskisehir.vedalasma',
      kisi: 'cocukluk',
      sayfalar: [
        'Yaz biter. Cevdet sanayi meslek lisesine yazılmıştır; sabahları babasıyla birlikte sanayiye gider.',
        'Yollar ayrılır, mahalle aynı kalır. Cevdet köşeden el sallar; küçük Hasan defterini kaldırıp sallar.',
      ],
      sonraki: KAPANIS,
    },

    /* ------------------------------------------------------------ Kapanışlar (ilk uyan) */
    {
      id: 'eskisehir.kapanis_golge',
      kosul: { bayrak: ['eskisehir.karne_duzeltme'] },
      ruh: 'yorgun',
      sayfalar: [
        'Çocukluk biter, defterler bir kutuya kaldırılır. Kutunun en altındaki karnede bir 9 vardır; kalemle yazılmış bir 9.',
        'Defterin son sayfasında da bir 9 var. Hasan ona uzun süre bakar. Bu 9\'u kimse sormadı; yalnız Hasan sordu.',
      ],
      cikis: true,
    },
    {
      id: 'eskisehir.kapanis_usta',
      kosul: { bayrak: ['eskisehir.torna_ustasi'], kademe: { sinav: 'eskisehir.radyo', kademe: ['parlak'] } },
      kisi: 'usta_riza',
      ruh: 'gururlu',
      sayfalar: [
        'Yaz sonunda Usta Rıza, onarılan radyoyu dinlemeye gelir. Arka kapağı açar, bir süre bakar ve kapatır.',
        '"Bu çocuğun eli metale yatkın." Babası bunu deftere yazar, altını iki kez çizer. Çocukluk böylece resmî bir kayıtla kapandı.',
      ],
      cikis: true,
    },
    {
      id: 'eskisehir.kapanis_merak',
      kosul: { iz: { merak: 2 } },
      ruh: 'mutlu',
      sayfalar: [
        'Yaz biter. Defterde cevabı bulunmuş sorular bir yanda, bulunmamışlar öbür yanda durur. İkinci liste daha uzundur.',
        'Defter doldu, yenisi alındı. Merak, bu ailede ilk kez ciddi bir yatırım olarak kayda geçti.',
      ],
      cikis: true,
    },
    {
      id: 'eskisehir.kapanis_cevre',
      kosul: { iz: { cevre: 2 } },
      ruh: 'mutlu',
      sayfalar: [
        'Yaz biter ve mahalle küçük Hasan\'ı tanır olmuştur: Porsuk\'taki çocuklar, kütüphane, Tokgöz\'lerin salonu.',
        'Bakkal, veresiye defterine yeni bir satır açar: "Hasan: soru." Borç hanesi boş kaldı; soru hanesi doldu.',
      ],
      cikis: true,
    },
    {
      id: 'eskisehir.kapanis_zayif',
      kosul: { kademe: { sinav: 'eskisehir.radyo', kademe: ['zayif'] } },
      ruh: 'yorgun',
      sayfalar: [
        'Yaz biter. Radyo rafındaki yerine dönmüştür ve Eskişehirspor maçları yeniden evin içindedir.',
        'Radyo tamirden döndü. Hasan sökmeyi öğrenmişti; takmayı sonraya bıraktı.',
      ],
      cikis: true,
    },
    {
      id: 'eskisehir.kapanis_varsayilan',
      sayfalar: [
        'Çocukluk biter. Mahalle aynı kalır, Porsuk aynı yöne akar, radyo akşamları maçı anlatır.',
        'Küçük Hasan\'ın rafındaki defter sayısı ikiye çıkar. İkincisinin ilk sayfasına da aynı kelime yazıldı: "Neden?"',
      ],
      cikis: true,
    },
  ],
};
