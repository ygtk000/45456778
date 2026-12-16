/**
 * Newcastle, 1980'lerin sonu: yağmur, çay, seramik, Whitfield ve Pike; veri temizliği ve tez savunması.
 * Harita: hikâye defteri 5.4; bayraklar 3.4; iz kapıları 4.2; sınavlar 4.4; Bilgi 7.3.
 *
 * Yapı (bir oyunda 11–12 sahne, kapanış dahil):
 *   giris -> whitfield | whitfield.baskan | whitfield.nevzat (K1, tanışma)
 *   -> atesleme (küçük sıcaklık sınavı, önizleme `newcastle-firin`) -> lovely | atesleme_catlak (posta)
 *   -> luletasi | mektup_kemal(.odev|.sicak) | mektup_nevzat(.sicak|.notr) (tanıdık dönüşleri)
 *   -> kol (K2: konferans seçenekleri danisman ≥1, laboratuvar seçenekleri danisman ≤0) -> [sanayi]
 *   -> veri | veri.yalniz (KK) -> hazirlik (K3) -> savunma (savunma sınavı)
 *   -> savunma_parlak | savunma_yeterli | savunma_zayif (veda) -> kapanış (ilk uyan).
 *
 * Defter haritasındaki sahneler bir yolda 15–16 sahne ediyordu (sınır 12); bu yüzden (karar R13 kalıbı):
 * - `atesleme_giris` sınav sahnesinin kendisidir (`newcastle.atesleme`, `ani` burada).
 * - Eskişehir yankısı ve iki mektup tek bir "posta" adımıdır: fırın sonucu sahnesindeki seçenekler,
 *   ilişkiye göre açılan mektup sahnesine ya da yağmur sahnesine (`luletasi`) gider; oyuncu birini okur.
 *   `luletasi.tas` ayrı sahne değil, `luletasi`'nde `eskisehir.luletasi` ile açılan iki seçenektir.
 * - `kol` ile `kol.konferans` tek sahnedir; seçenek takımı Whitfield ilişkisine göre açılır (önceki
 *   sahneler seçeneksiz olduğu için koşullu yönlendirme bu biçimde yapılır).
 * - `veda_whitfield` varyantları savunma kademe sahnelerindeki seçeneklerdir; veda kademeye değil ilişkiye
 *   bağlıdır: danisman ≥2 ise üç kademede de kadran seçeneği açılır (zayıfta veri temizliği yoksa).
 * - `savunma_zayif`: `newcastle.veri_temizligi` varsa bütün seçenekler danisman −1 taşır (`*_veri` ikizleri ve
 *   koşulsuz `sessiz`). Doğrulayıcı koşulsuz bir seçenek istediği için bu seçenek herkese açıktır ve −1 taşır.
 *
 * Bilgi (defter 7.4): sahne taşı, sınav ve kapanış ödülünü motor öder (`BILGI_ODUL.newcastle`; ilk ateşleme
 * küçük ek sınavdır). Seçeneklerde yalnız iz kapısı ($S) ve karanlık seçenek ($D) Bilgi taşır.
 */
import { BILGI_ODUL } from './bilgiOdul';
import type { BolumHikaye, Secenek } from './tipler';

const S = BILGI_ODUL.newcastle.iz;
const D = BILGI_ODUL.newcastle.karanlik;

const KAPANIS = 'newcastle.kapanis_golge';

/** K1: Whitfield tanışması. `ek`: referans mektubunun ilişkiye kattığı (Bölüm Başkanı'nın mektubu +1). */
function whitfieldSecenekleri(ek: number): Secenek[] {
  return [
    {
      id: 'kendi',
      metin: 'Kendi konunu öner',
      kosul: { bayrakYok: ['odtu.catlak_merak'] },
      etki: { iz: { merak: 1 }, tanidik: { danisman: 1 + ek }, bayrak: ['newcastle.kendi_konusu'], bilgi: S },
      sonuc: 'Whitfield boş dosyayı açtı, ilk sayfaya bir soru işareti koydu. Kabul, onun dilinde buydu.',
      sonraki: 'newcastle.atesleme',
    },
    {
      id: 'catlak',
      metin: 'Çatlakları tez konusu olarak öner',
      kosul: { bayrak: ['odtu.catlak_merak'] },
      etki: { iz: { merak: 1 }, tanidik: { danisman: 1 + ek }, bayrak: ['newcastle.kendi_konusu'], bilgi: S },
      sonuc: 'Konu çatlaklar oldu. Hasan onları kişisel algılamamaya karar verdi; ODTÜ\'deki mikroskop bunu öğretmişti.',
      sonraki: 'newcastle.atesleme',
    },
    {
      id: 'cay',
      metin: 'Çayı kabul et, sohbeti uzat',
      kosul: { bayrakYok: ['odtu.ilk_yayin'] },
      etki: { iz: { cevre: 1 }, tanidik: { danisman: 1 + ek }, bilgi: S },
      sonuc: 'Çay ikinci fincana, sohbet Eskişehir\'e uzandı. Whitfield haritada Porsuk\'u aradı, buldu.',
      sonraki: 'newcastle.atesleme',
    },
    {
      id: 'bildiri',
      metin: 'Bildirini çay eşliğinde anlat',
      kosul: { bayrak: ['odtu.ilk_yayin'] },
      etki: { iz: { cevre: 1 }, tanidik: { danisman: 1 + ek }, bilgi: S },
      sonuc: 'Whitfield bildiriyi çoktan okumuş, kenarına notlar düşmüştü. Notların hepsi soruydu.',
      sonraki: 'newcastle.atesleme',
    },
    {
      id: 'not',
      metin: 'Önerilen konuyu not al',
      etki: { tanidik: { danisman: ek }, bayrak: ['newcastle.verilen_konu'] },
      sonuc: 'Önerilen konu deftere geçti. Whitfield "Sensible." dedi; iltifata en yakın sözcüğü buydu.',
      sonraki: 'newcastle.atesleme',
    },
  ];
}

/**
 * Posta adımı (fırın sonucunun iki sahnesinde aynı): yağmur sahnesi her zaman açık; Kemal ve Nevzat Bey için
 * ilişkiye göre en çok birer seçenek açılır (koşullar birbirini dışlar, görünen seçenek en çok üç).
 */
const postaSecenekleri: Secenek[] = [
  {
    id: 'bavul',
    metin: 'Postayı sonraya bırak, bavulu boşalt',
    sonuc: 'Zarflar masada kaldı. Bavul boşaldıkça oda biraz daha Eskişehir\'e benzedi.',
    sonraki: 'newcastle.luletasi',
  },
  {
    id: 'kemal_odev',
    metin: "Kemal'in mektubunu aç",
    kosul: { bayrak: ['odtu.odev_ortakligi'], tanidik: { labArkadasi: 0 } },
    sonuc: 'Zarfın üstünde Kemal\'in dağınık ama doğru el yazısı vardı. Mektup kısaydı.',
    sonraki: 'newcastle.mektup_kemal.odev',
  },
  {
    id: 'kemal_sicak',
    metin: "Karabük'ten gelen kalın zarfı aç",
    kosul: { tanidik: { labArkadasi: 2 }, bayrakYok: ['odtu.odev_ortakligi', 'odtu.firin_paylasim'] },
    sonuc: 'Zarftan iki sayfa ve bir fabrika kartpostalı çıktı. Kartpostalda da bir fırın vardı.',
    sonraki: 'newcastle.mektup_kemal.sicak',
  },
  {
    // B:odtu.firin_paylasim hatırlatması (defter 5.4 #9): sabah yedide açılan fırın.
    id: 'kemal_firin',
    metin: "Karabük'ten gelen kalın zarfı aç",
    kosul: { tanidik: { labArkadasi: 2 }, bayrak: ['odtu.firin_paylasim'], bayrakYok: ['odtu.odev_ortakligi'] },
    sonuc: 'Kartpostalda bir fabrika fırını vardı. Arkasında tek satır: "Fırın hâlâ sabah yedide açılıyor."',
    sonraki: 'newcastle.mektup_kemal.sicak',
  },
  {
    id: 'kemal_yok',
    metin: "Karabük'ten mektup var mı, bak",
    kosul: { tanidikEnCok: { labArkadasi: 1 }, bayrakYok: ['odtu.odev_ortakligi'] },
    sonuc: 'Zarflar tek tek çevrildi. Karabük damgası hiçbirinde yoktu.',
    sonraki: 'newcastle.mektup_kemal',
  },
  {
    id: 'nevzat_sicak',
    metin: "Nevzat Bey'in mektubunu aç",
    kosul: { tanidik: { ogretmen: 2 }, bayrak: ['lise.mektup_sozu'] },
    sonuc: 'Zarf el yazısıydı, adres hesap cetveliyle çizilmiş gibi düzgündü.',
    sonraki: 'newcastle.mektup_nevzat.sicak',
  },
  {
    id: 'nevzat_kart',
    metin: "Eskişehir'den gelen kartı aç",
    kosul: { tanidik: { ogretmen: 0 }, tanidikEnCok: { ogretmen: 1 } },
    sonuc: 'Kart Porsuk Çayı\'nın fotoğrafıyla açıldı. Newcastle\'da bir an güneş çıktı gibi oldu.',
    sonraki: 'newcastle.mektup_nevzat.notr',
  },
  {
    id: 'nevzat_kart2',
    metin: "Eskişehir'den gelen kartı aç",
    kosul: { tanidik: { ogretmen: 2 }, bayrakYok: ['lise.mektup_sozu'] },
    sonuc: 'Kart Porsuk Çayı\'nın fotoğrafıyla açıldı. Newcastle\'da bir an güneş çıktı gibi oldu.',
    sonraki: 'newcastle.mektup_nevzat.notr',
  },
  {
    id: 'nevzat_yok',
    metin: 'Eskişehir postasını ara',
    kosul: { tanidikEnCok: { ogretmen: -1 } },
    sonuc: 'Zarflar tek tek çevrildi. Eskişehir damgası hiçbirinde yoktu.',
    sonraki: 'newcastle.mektup_nevzat',
  },
];

/** Karanlık kapı: iki veri sahnesinde aynı seçenekler. */
const veriSecenekleri: Secenek[] = [
  {
    id: 'cikar',
    metin: 'Üç ölçümü grafikten çıkar',
    kosul: { bayrakYok: ['eskisehir.karne_duzeltme'] },
    etki: { iz: { hirs: 1 }, vicdan: -1, bayrak: ['newcastle.veri_temizligi'], bilgi: D },
    sonuc: 'Üç nokta silindi, eğri temizlendi. Kimse fark etmedi. Hasan fark etti.',
    sonraki: 'newcastle.hazirlik',
  },
  {
    id: 'cikar_karne',
    metin: 'Üç ölçümü grafikten çıkar',
    kosul: { bayrak: ['eskisehir.karne_duzeltme'] },
    etki: { iz: { hirs: 1 }, vicdan: -1, bayrak: ['newcastle.veri_temizligi'], bilgi: D },
    sonuc: 'Üç nokta silindi. Kalem bu işi biliyordu; bir zamanlar bir karnede 4\'ü 9 yapmıştı.',
    sonraki: 'newcastle.hazirlik',
  },
  {
    id: 'tekrar',
    metin: 'Ölçümleri tekrarla',
    etki: { bayrak: ['newcastle.olcum_tekrar'] },
    sonuc: 'Üç ölçüm iki kez daha alındı. Yine uymadılar; ama artık üçer kez uymuyorlardı.',
    sonraki: 'newcastle.hazirlik',
  },
  {
    id: 'tartis',
    metin: 'Üç noktayı tezde ayrı tartış',
    kosul: { iz: { merak: 3 } },
    etki: { bayrak: ['newcastle.aykiri_bolum'] },
    sonuc: 'Tezde "Aykırı değerler" başlıklı yeni bir bölüm açıldı. Bölüm kısaydı; soruları uzundu.',
    sonraki: 'newcastle.hazirlik',
  },
];

/** Whitfield'in eski fırın kadranı: Whitfield'le ilişki ≥2 ise savunma sonrası vedada açılır. */
const kadranSecenegi: Secenek = {
  id: 'kadran',
  metin: "Whitfield'in kadranını al, yazacağına söz ver",
  kosul: { tanidik: { danisman: 2 } },
  etki: { bayrak: ['newcastle.whitfield_soz'] },
  sonuc: 'Whitfield eski fırının kadranını kâğıda sarmıştı. Hasan yazacağına söz verdi; söz deftere geçti.',
  sonraki: KAPANIS,
};

/** Zayıf savunmada da sıcak veda: ilişki ≥2 ise kadran yine verilir (ham veri saklanmadıysa). */
const kadranZayifSecenegi: Secenek = {
  ...kadranSecenegi,
  kosul: { tanidik: { danisman: 2 }, bayrakYok: ['newcastle.veri_temizligi'] },
  etki: { bayrak: ['newcastle.whitfield_soz', 'newcastle.major_duzeltme'] },
  sonuc: 'Düzeltme listesinin yanında kâğıda sarılı eski fırın kadranı vardı. Hasan yazacağına söz verdi.',
};

/** Ham veri saklanmış ama ilişki çok güçlüyse (≥3) kadran yine verilir; bedeli danisman −1. */
const kadranVeriSecenegi: Secenek = {
  ...kadranSecenegi,
  id: 'kadran_veri',
  kosul: { tanidik: { danisman: 3 }, bayrak: ['newcastle.veri_temizligi'] },
  etki: { tanidik: { danisman: -1 }, bayrak: ['newcastle.whitfield_soz', 'newcastle.major_duzeltme'] },
  sonuc: 'Kadran listenin yanındaydı. Whitfield ham veriyi bir daha sormadı; kadranı yine de verdi.',
};

export const NEWCASTLE: BolumHikaye = {
  bolum: 'newcastle',
  giris: 'newcastle.giris',
  kapanis: [
    'newcastle.kapanis_golge',
    'newcastle.kapanis_lovely',
    'newcastle.kapanis_zayif',
    'newcastle.kapanis_merak',
    'newcastle.kapanis_cevre',
    'newcastle.kapanis_varsayilan',
  ],
  sahneler: [
    /* ------------------------------------------------------------ Giriş */
    {
      id: 'newcastle.giris',
      sayfalar: [
        'İngiltere, Newcastle. Hava kapalı, çay sıcak, seramikler ısrarla çatlamaya meyilli. Tyne nehrinin üstündeki köprüleri Hasan ilk hafta yürüyerek sayar.',
        'Hasan "pardon" kelimesinin üç anlamını da ilk haftada öğrenir: özür, tekrar ve itiraz. Üniversitenin bodrum katında bir laboratuvar, laboratuvarda bir fırın onu beklemektedir.',
      ],
      secenekler: [
        {
          id: 'in',
          metin: 'Valizi bırak, bodrum katına in',
          sonuc: 'Merdiven otuz iki basamaktı; Hasan saydı. Aşağıda fırın ve çay kokusu vardı.',
          sonraki: 'newcastle.whitfield',
        },
        {
          id: 'kurs',
          metin: 'Kursun İngilizcesiyle yolu sor',
          kosul: { bayrak: ['odtu.ingilizce_kursu'] },
          sonuc: 'Soru kusursuzdu. Cevap yerel şiveyle geldi; kursta o ders yoktu. Yol yine de bulundu.',
          sonraki: 'newcastle.whitfield',
        },
        {
          id: 'baskan',
          metin: "Bölüm Başkanı'nın mektubunu çantadan çıkar",
          kosul: { bayrak: ['odtu.baskan_mektubu'] },
          sonuc: 'Zarf Ankara\'dan beri çantanın en düz yerinde durmuştu. Çıkınca da düz durdu.',
          sonraki: 'newcastle.whitfield.baskan',
        },
        {
          id: 'nevzat',
          metin: "Nevzat Bey'in referans mektubunu yanına al",
          kosul: { bayrak: ['odtu.nevzat_referans'] },
          sonuc: 'El yazısı zarf ceketin iç cebine girdi. Cep ağırlaştı; Hasan dikleşti.',
          sonraki: 'newcastle.whitfield.nevzat',
        },
        {
          id: 'tekrar',
          metin: 'Bodrum katının yolunu sormadan bul',
          kosul: { hayatEnAz: 2 },
          sonuc: 'Bir teknisyen çayını bırakıp Hasan\'ı süzdü: "You\'ve done this before, haven\'t you?" Cevap verilmedi.',
          sonraki: 'newcastle.whitfield',
        },
      ],
    },

    /* ------------------------------------------------------------ Beat 1: Whitfield (K1, tanışma) */
    {
      id: 'newcastle.whitfield',
      kisi: 'danisman',
      ruh: 'saskin',
      sayfalar: [
        'Prof. Margaret Whitfield\'in odası bodrumun bir kat üstündedir. Kısa beyaz saçlı, tüvit ceketlidir; boynunda okuma gözlüğü zinciri, elinde sütlü bir çay vardır.',
        'Çayına süt koyar ve bunu tartışmaz. Masada iki dosya durur: biri onun önerdiği tez konusu, öbürü boş. "Which one would you like?" Bir cümlesi belli ki üç anlama gelir.',
      ],
      secenekler: whitfieldSecenekleri(0),
    },
    {
      id: 'newcastle.whitfield.baskan',
      kisi: 'danisman',
      ruh: 'saskin',
      sayfalar: [
        'Prof. Margaret Whitfield\'in odası bodrumun bir kat üstündedir. Kısa beyaz saçlı, tüvit ceketlidir; boynunda okuma gözlüğü zinciri, elinde sütlü bir çay vardır.',
        'ODTÜ Bölüm Başkanı\'nın mektubunu okur: bölüm projesi, fırın saatleri, iki satır övgü. "Short. And heavy." Mektubu iki dosyanın arasına koyar; biri önerdiği konu, öbürü boş.',
      ],
      secenekler: whitfieldSecenekleri(1),
    },
    {
      id: 'newcastle.whitfield.nevzat',
      kisi: 'danisman',
      ruh: 'saskin',
      sayfalar: [
        'Prof. Margaret Whitfield\'in odası bodrumun bir kat üstündedir. Kısa beyaz saçlı, tüvit ceketlidir; boynunda okuma gözlüğü zinciri, elinde sütlü bir çay vardır.',
        'Nevzat Bey\'in el yazısı mektubunu iki kez okur. "A reference from a school teacher? Interesting." Masada iki dosya durur: biri onun önerdiği konu, öbürü boş.',
      ],
      secenekler: whitfieldSecenekleri(0),
    },

    /* ------------------------------------------------------------ Önizleme: ilk ateşleme (küçük sınav) */
    {
      id: 'newcastle.atesleme',
      kisi: 'pike',
      ani: 'newcastle-firin',
      sayfalar: [
        'Newcastle, bodrum katı laboratuvarı. Alümina numunesi hazır. Fırını tek seferde doğru sıcaklığa ayarla: 1450 °C.',
        'Bodrum katında bir fırın, elinde bir kadran. Teknisyen Mr. Pike çayını bırakır ve izler; değerlendirmesi, her zamanki gibi, tek kelime olacaktır.',
      ],
      sinav: {
        id: 'newcastle.atesleme',
        tur: 'sicaklik',
        parametre: { hedefler: ['newcastle-alumina'], sure: 15 },
        sonraki: { parlak: 'newcastle.lovely', yeterli: 'newcastle.atesleme_catlak', zayif: 'newcastle.atesleme_catlak' },
      },
    },
    {
      id: 'newcastle.lovely',
      kisi: 'pike',
      ruh: 'gururlu',
      sayfalar: [
        'Fırın soğur, kapak açılır: numune bütündür, tek bir çatlak yoktur. Mr. Pike çayını yeniden eline alır ve tek kelime söyler: "Lovely."',
        'Hasan bunu bir şerefiye olarak kaydeder. Akşam laboratuvar kapısının önünde haftanın postası durur; zarflardan biri yağmurdan ıslanmıştır.',
      ],
      secenekler: postaSecenekleri,
    },
    {
      id: 'newcastle.atesleme_catlak',
      kisi: 'pike',
      sayfalar: [
        'Fırın soğur, kapak açılır. Numunenin ortasından ince bir çatlak geçer; seramikler, ilk günden söylendiği gibi, çatlamaya meyillidir.',
        'Mr. Pike bir şey söylemez, bir fincan çay uzatır; bodrum katında bu teselli yerine geçer. Akşam laboratuvar kapısının önünde haftanın postası durur.',
      ],
      secenekler: postaSecenekleri,
    },

    /* ------------------------------------------------------------ Eskişehir yankısı (yağmur) */
    {
      id: 'newcastle.luletasi',
      sayfalar: [
        'Newcastle\'da hava kapalıdır; bu bir haber değildir. Yağmur bodrum penceresinin yarısına kadar iner, öbür yarısı kaldırımdır.',
        'Bavulun dibinden Eskişehir çıkar: eski defterler, bir bez torba, ağzı düğümlü. Hasan bunları bodrumdaki masaya dizer; kırınım cihazı o akşam boştur.',
      ],
      secenekler: [
        {
          id: 'izle',
          metin: 'Defterleri rafa diz, yağmuru izle',
          sonuc: 'Yağmur akşama kadar sürdü. Yeni defterin ilk sayfasına hava durumu değil, bir soru yazıldı.',
          sonraki: 'newcastle.kol',
        },
        {
          id: 'tas',
          metin: "Lületaşını kırınıma sok, sonucu deftere yaz",
          kosul: { bayrak: ['eskisehir.luletasi'] },
          etki: { bayrak: ['newcastle.sepiyolit'] },
          sonuc: 'Desen çıktı: sepiyolit. Defterde yeni bir satır açıldı: "Eskişehir: sepiyolit."',
          sonraki: 'newcastle.kol',
        },
        {
          id: 'pike',
          metin: "Lületaşını kırınıma sok, Pike'a göster",
          kosul: { bayrak: ['eskisehir.luletasi'] },
          etki: { bayrak: ['newcastle.sepiyolit', 'newcastle.pike_dostlugu'] },
          sonuc: 'Pike taşı avucunda tarttı, desene baktı: "Sepiolite. Lovely." Taşı geri verirken ilk kez gülümsedi.',
          sonraki: 'newcastle.kol',
        },
      ],
    },

    /* ------------------------------------------------------------ Tanıdık dönüşleri: mektuplar */
    {
      id: 'newcastle.mektup_kemal.odev',
      kisi: 'labArkadasi',
      ruh: 'saskin',
      sayfalar: [
        'Karabük\'ten Kemal yazar: fabrikayı, fırınları, yatakhanedeki soğuğu anlatır. Yazısı her zamanki gibi dağınık ama doğrudur.',
        'Son satır ötekilerden kısadır: "Bir şey soracağım: dönem projesi defterim sende kalmış olabilir mi? Bulamıyorum." Defter, Ankara\'dan gelen kutunun içindedir.',
      ],
      secenekler: [
        {
          id: 'itiraf',
          metin: 'Defteri geri yolla, olanı itiraf et',
          etki: { vicdan: 1, tanidik: { labArkadasi: 1 }, bayrak: ['newcastle.itiraf'] },
          sonuc: 'Mektup üç sayfa sürdü, itiraf tek cümle. Kemal\'in cevabı daha kısaydı: "Biliyordum. Sağ ol."',
          sonraki: 'newcastle.kol',
        },
        {
          id: 'gecistir',
          metin: 'Defteri görmediğini yaz, geçiştir',
          etki: { tanidik: { labArkadasi: -1 }, bayrak: ['newcastle.gecistirdi'] },
          sonuc: 'Cevap kısa ve kibar oldu. Defter kutuda kaldı; kutu biraz daha ağırlaştı.',
          sonraki: 'newcastle.kol',
        },
      ],
    },
    {
      id: 'newcastle.mektup_kemal.sicak',
      kisi: 'labArkadasi',
      ruh: 'mutlu',
      sayfalar: [
        'Karabük\'ten Kemal yazar: fabrikada fırınlar büyük, vardiyalar uzun, yemekhane çorbası her gün aynıdır. Ustabaşı ona "üniversiteli" der.',
        'Mektubun sonunda bir çizim vardır: bıyıklı bir mühendis, kulağında kalem. "İngiliz çayını öğren gel; burada çay ocağı var ama demlemesini bilen yok." Hasan mektubu iki kez okur.',
      ],
      sonraki: 'newcastle.kol',
    },
    {
      id: 'newcastle.mektup_kemal',
      sayfalar: [
        'Karabük\'ten mektup yoktur. Posta kutusunda yalnız bir fatura vardır: yurt odasının ısınma bedeli, İngiliz sterliniyle.',
        'Hasan faturayı deftere geçirir. Kemal\'in adresi defterin başka bir sayfasındadır; o sayfa bu akşam açılmaz.',
      ],
      sonraki: 'newcastle.kol',
    },
    {
      id: 'newcastle.mektup_nevzat.sicak',
      kisi: 'ogretmen',
      sayfalar: [
        'Eskişehir\'den el yazısıyla bir mektup gelir. Nevzat Bey selam yazar, havayı sorar ve tek satırda asıl işe geçer.',
        '"Seramik nedir, bir paragrafta anlat." Altında tam bir paragraf boyunda boşluk bırakılmıştır. Kenar çizgisi hesap cetveliyle çekilmiştir.',
      ],
      secenekler: [
        {
          id: 'paragraf',
          metin: 'Paragrafı yaz, gönder',
          etki: { tanidik: { ogretmen: 1 } },
          sonuc: 'Paragraf dört kez yazıldı, bir kez gönderildi. Cevap tek kelimeydi: "Doğru."',
          sonraki: 'newcastle.kol',
        },
        {
          id: 'tez',
          metin: 'Tez taslağını yolla',
          etki: { tanidik: { ogretmen: 0 }, bayrak: ['newcastle.yerel_tez_yollandi'] },
          sonuc: 'Paket iki yüz sayfaydı. Nevzat Bey ilk paragrafın altını çizip geri yolladı: "Bu yeterdi."',
          sonraki: 'newcastle.kol',
        },
      ],
    },
    {
      id: 'newcastle.mektup_nevzat.notr',
      kisi: 'ogretmen',
      sayfalar: [
        'Eskişehir\'den bir bayram kartı gelir. Önünde Porsuk Çayı\'nın renkli bir fotoğrafı, arkasında iki satır vardır.',
        '"İyi bayramlar. Çalışmaya devam." İmza: N. D. Hasan kartı fırının üstündeki rafa koyar; orası laboratuvarın en sıcak yeridir.',
      ],
      sonraki: 'newcastle.kol',
    },
    {
      id: 'newcastle.mektup_nevzat',
      sayfalar: [
        'Eskişehir\'den bu ay hiçbir şey gelmez. Posta kutusunda yağmurdan ıslanmış bir reklam broşürü vardır.',
        'Hasan bunu fark eder. Fark etmek bir şey değiştirmez, ama deftere yazılır: "Eskişehir: posta yok."',
      ],
      sonraki: 'newcastle.kol',
    },

    /* ------------------------------------------------------------ Beat 2: iki kol (K2) ve sanayi */
    {
      id: 'newcastle.kol',
      sayfalar: [
        'İlk kış gelir. Bodrum laboratuvarında veri azdır, gece uzundur; fırın her sabah yeniden ısıtılmak ister.',
        'Whitfield\'in panosunda Birmingham\'daki seramik konferansının programı asılıdır. Öğrencilerini konferansa götürür, salondaki herkesle tanıştırır; önce de kendi tanıdıklarıyla.',
      ],
      secenekler: [
        {
          id: 'sunum',
          metin: 'Konferansta sunumu sen yap',
          kosul: { tanidik: { danisman: 1 } },
          etki: { iz: { hirs: 1 }, tanidik: { danisman: 0 }, bayrak: ['newcastle.konferans_sunumu'], bilgi: S },
          sonuc: 'Sunum on iki dakika sürdü, alkış daha kısa. Teşekkür slaytında Whitfield\'in adı yoktu; o fark etti.',
          sonraki: 'newcastle.sanayi',
        },
        {
          id: 'tanis',
          metin: "Birmingham'da salondakilerle tanış",
          kosul: { tanidik: { danisman: 1 } },
          etki: { iz: { cevre: 1 }, bayrak: ['newcastle.konferans_ag'], bilgi: S },
          sonuc: 'Kahve arasında on bir kartvizit toplandı. Biri Tyneside Refractories\'tendi; köşesi kıvrılmıştı.',
          sonraki: 'newcastle.sanayi',
        },
        {
          id: 'pike',
          metin: "Pike'la çay iç, fırını öğren",
          kosul: { tanidikEnCok: { danisman: 0 } },
          etki: { iz: { cevre: 1 }, bayrak: ['newcastle.pike_dostlugu'], bilgi: S },
          sonuc: 'Pike fırının üç huyunu anlattı, dördüncüsünü göstermekle yetindi. Çay sütlüydü; tartışılmadı.',
          sonraki: 'newcastle.veri',
        },
        {
          id: 'tek',
          metin: 'Ölçümleri tek başına sürdür',
          kosul: { tanidikEnCok: { danisman: 0 } },
          etki: { iz: { hirs: 1 }, bayrak: ['newcastle.tek_basina'], bilgi: S },
          sonuc: 'Fırın sabah altıda açıldı, gece yarısı kapandı. Bodrum katında bunu gören olmadı.',
          sonraki: 'newcastle.veri.yalniz',
        },
        {
          id: 'literatur',
          metin: 'Literatürü baştan tara, soruları not al',
          etki: { iz: { merak: 1 }, bilgi: S },
          sonuc: 'Kütüphane yağmurdan korunaklıydı. Hasan oradan üç makale ve on yedi yeni soruyla çıktı.',
          sonraki: 'newcastle.veri',
        },
      ],
    },
    {
      id: 'newcastle.sanayi',
      ruh: 'saskin',
      sayfalar: [
        'Birmingham\'dan dönüşten bir hafta sonra bodrum kapısı çalınır. Tyneside Refractories Ltd. adına gelen adam ıslak şemsiyesini kapıya dayar ve bir zarf uzatır.',
        'Şirket tezi fonlamak ister: ölçüm cihazı, fırın zamanı ve aylık bir burs. Çek İngiliz sterlinidir. Karşılığında sonuçları önce şirket görecektir.',
      ],
      secenekler: [
        {
          id: 'kabul',
          metin: 'Fonu kabul et',
          etki: { bayrak: ['newcastle.sanayi_ortagi'] },
          sonuc: 'Çek bozduruldu, yeni bir termokupl geldi. Pike onu kutusundan çıkarırken "Posh." dedi.',
          sonraki: 'newcastle.veri',
        },
        {
          id: 'ret',
          metin: 'Teşekkür et, reddet',
          etki: { bayrak: ['newcastle.bagimsiz'] },
          sonuc: 'Adam şemsiyesini aldı, kartını bıraktı. Tez bağımsız kaldı; fırın da eskisi gibi.',
          sonraki: 'newcastle.veri',
        },
      ],
    },

    /* ------------------------------------------------------------ Beat 3: veri (KK) */
    {
      id: 'newcastle.veri',
      ruh: 'saskin',
      sayfalar: [
        'Aylar süren ölçümlerin grafiği sonunda çizilir. Noktalar eğrinin üstüne güzelce dizilir; üçü hariç.',
        'Üç ölçüm eğriye uymaz ve tezin en güzel şeklini bozar. Savunmaya az kalmıştır; jürinin o şekle bakacağı kesindir. Grafiği çizen kalem masadadır.',
      ],
      secenekler: veriSecenekleri,
    },
    {
      id: 'newcastle.veri.yalniz',
      ruh: 'yorgun',
      sayfalar: [
        'Aylar süren ölçümlerin grafiği sonunda çizilir; bodrum katında, yalnız. Noktalar eğrinin üstüne güzelce dizilir; üçü hariç.',
        'Tek başına çalışmanın bir bedeli vardır: kimse ne yapılacağını söylemez, ne yapılmayacağını da. Savunmaya az kalmıştır. Grafiği çizen kalem masadadır.',
      ],
      secenekler: veriSecenekleri,
    },

    /* ------------------------------------------------------------ Beat 4: hazırlık (K3) ve savunma */
    {
      id: 'newcastle.hazirlik',
      sayfalar: [
        'Savunmaya bir hafta kalır. Tez ciltlenmiş, jüri belli olmuştur; biri dışarıdan gelen, sert sorularıyla tanınan bir profesördür.',
        'Bodrum katında fırın soğumuş, çaydanlık kaynamaktadır. Whitfield\'in kapısı akşam yemeğine açıktır, pub\'ın kapısı quiz gecesine.',
      ],
      secenekler: [
        {
          id: 'prova',
          metin: "Pike'la savunma provası yap",
          etki: { iz: { disiplin: 1 }, bayrak: ['newcastle.hazirlik'], bilgi: S },
          sonuc: 'Pike jüri oldu, çay fincanı tokmak. Sekiz soru soruldu; dokuzuncusu "Lovely?" idi.',
          sonraki: 'newcastle.savunma',
        },
        {
          id: 'yemek',
          metin: "Whitfield'le son akşam yemeğine git",
          etki: { tanidik: { danisman: 1 } },
          sonuc: 'Yemekte tezden hiç söz edilmedi. Whitfield tatlıda tek bir soru sordu; en zoru oydu.',
          sonraki: 'newcastle.savunma',
        },
        {
          id: 'quiz',
          metin: 'Pub quiz gecesine git',
          etki: { bayrak: ['newcastle.pub_quiz'] },
          sonuc: 'Takım dördüncü oldu. Hasan seramik sorusunu bildi; futbol sorusunda Eskişehirspor dedi.',
          sonraki: 'newcastle.savunma',
        },
      ],
    },
    {
      id: 'newcastle.savunma',
      sayfalar: [
        'Savunma odası küçüktür, jüri üç kişidir, tebeşir yenidir. Prova yapıldıysa sorular tanıdık gelir; pub quiz\'e gidildiyse en azından deyimler.',
        'Sorular İngilizce gelir, terimleriyle birlikte: sinterleme, tokluk, termal şok. Ham veriyi soran bir jüri üyesi her zaman vardır; aykırı değerlerin yerini bilen ona cevap verir.',
      ],
      sinav: {
        id: 'newcastle.savunma',
        tur: 'savunma',
        parametre: { adet: 8, sure: 10 },
        sonraki: { parlak: 'newcastle.savunma_parlak', yeterli: 'newcastle.savunma_yeterli', zayif: 'newcastle.savunma_zayif' },
      },
    },

    /* ------------------------------------------------------------ Kademe dalları ve veda (Whitfield) */
    {
      id: 'newcastle.savunma_parlak',
      kisi: 'danisman',
      ruh: 'gururlu',
      sayfalar: [
        'Jüri ikna olur. Dışarıdan gelen profesör son sorusunu sormaz, kalemini kapatır; bu onun dilinde tebriktir.',
        'Koridorda Whitfield bekler. "One more summer?" Bir yaz daha kalınırsa tezden bir makale çıkar; iki isimli bir makale.',
      ],
      secenekler: [
        {
          id: 'kal',
          metin: 'Bir yaz daha kal, makaleyi bitir',
          etki: { tanidik: { danisman: 1 }, bayrak: ['newcastle.ortak_makale'] },
          sonuc: 'Yaz Newcastle\'da geçti, yağmur da. Makale ağustosta gönderildi; iki isimle.',
          sonraki: KAPANIS,
        },
        {
          id: 'don',
          metin: 'Teşekkür et, yurda dön',
          sonuc: 'Whitfield elini sıktı ve teklifini geri almadı. Teklifleri, onun dilinde, hep açık kalırdı.',
          sonraki: KAPANIS,
        },
        kadranSecenegi,
      ],
    },
    {
      id: 'newcastle.savunma_yeterli',
      kisi: 'danisman',
      sayfalar: [
        'Jüri kararını bildirir: "Minor corrections." Hasan bunu bir iltifat olarak çevirir; sözlük de aşağı yukarı öyle der.',
        'Düzeltmeler iki haftada biter. Whitfield\'in odasında son bir çay içilir; veda, bu binada, resmî bir işlemdir.',
      ],
      secenekler: [
        {
          id: 'tesekkur',
          metin: 'Resmî teşekkürü imzala, el sıkış',
          sonuc: 'Teşekkür yazısı iki nüsha imzalandı. El sıkışma tek nüsha oldu; yetti.',
          sonraki: KAPANIS,
        },
        kadranSecenegi,
        {
          id: 'pike',
          metin: "Whitfield'in kadranını Pike'a bırak",
          kosul: { tanidik: { danisman: 2 } },
          etki: { bayrak: ['newcastle.pike_dostlugu'] },
          sonuc: 'Kadran bodrum katında, Pike\'ın çay rafında kaldı. Pike onu hiç çevirmedi; tozunu her gün aldı.',
          sonraki: KAPANIS,
        },
      ],
    },
    {
      id: 'newcastle.savunma_zayif',
      ruh: 'yorgun',
      sayfalar: [
        'Jüri kararını bildirir: "Major corrections." Üç ay daha bodrum katı, üç ay daha yağmur. Sorulardan biri cevapsız kalmış, odada asılı durmaktadır.',
        'Düzeltme listesi ertesi sabah gelir; uzundur ve Whitfield\'in imzasını taşır. Mr. Pike bir şey söylemez, çaydanlığı yeniden doldurur.',
      ],
      secenekler: [
        {
          id: 'gece',
          metin: 'Düzeltmeleri gece gündüz yap',
          kosul: { bayrakYok: ['newcastle.veri_temizligi'], tanidikEnCok: { danisman: 1 } },
          etki: { bayrak: ['newcastle.major_duzeltme'] },
          sonuc: 'Üç ay doksan iki gün sürdü; Hasan saydı. Düzeltmeler de bitti.',
          sonraki: KAPANIS,
        },
        {
          id: 'pike',
          metin: "Pike'tan yardım iste",
          kosul: { bayrakYok: ['newcastle.veri_temizligi'] },
          etki: { bayrak: ['newcastle.major_duzeltme', 'newcastle.pike_dostlugu'] },
          sonuc: 'Pike fırını gece de açık tuttu, çayı hiç soğutmadı. Düzeltmeler bir hafta erken bitti.',
          sonraki: KAPANIS,
        },
        {
          id: 'pike_veri',
          metin: "Pike'tan yardım iste",
          kosul: { bayrak: ['newcastle.veri_temizligi'] },
          etki: { tanidik: { danisman: -1 }, bayrak: ['newcastle.major_duzeltme', 'newcastle.pike_dostlugu'] },
          sonuc: 'Pike fırını gece de açık tuttu. Ham veri sorusu listede kaldı; Whitfield onu bir daha sormadı, unutmadı da.',
          sonraki: KAPANIS,
        },
        {
          // Koşulsuz seçenek: veri temizliği olan oyuncuda gece_veri'nin yerini tutar (bkz. dosya başı).
          id: 'sessiz',
          metin: 'Düzeltmeleri tek başına bitir, kapıyı çalma',
          etki: { tanidik: { danisman: -1 }, bayrak: ['newcastle.major_duzeltme'] },
          sonuc: 'Düzeltmeler üç ayda bitti. Whitfield\'in kapısı çalınmadı; o da kimseyi sormadı.',
          sonraki: KAPANIS,
        },
        kadranZayifSecenegi,
        kadranVeriSecenegi,
      ],
    },

    /* ------------------------------------------------------------ Kapanışlar (ilk uyan) */
    {
      id: 'newcastle.kapanis_golge',
      kosul: { bayrak: ['newcastle.veri_temizligi'] },
      ruh: 'yorgun',
      sayfalar: [
        'Tez ciltlenir, kütüphaneye girer, rafta yerini alır. Kapağı temizdir; grafikleri de.',
        'Tez temiz göründü. Hasan ham veri dosyasını kimsenin açmadığı bir klasöre koydu.',
      ],
      cikis: true,
    },
    {
      id: 'newcastle.kapanis_lovely',
      kosul: { bayrak: ['newcastle.pike_dostlugu'], kademe: { sinav: 'newcastle.savunma', kademe: ['parlak'] } },
      kisi: 'pike',
      ruh: 'gururlu',
      sayfalar: [
        'Son gün bodrum katına inilir. Fırın soğuktur, çaydanlık sıcaktır; Mr. Pike iki fincan hazırlamıştır, ikisi de sütlü.',
        'Ciltli tez masaya bırakılır. Pike kapağı açar, bir sayfa okur, kapatır. Sonra bildiği en büyük övgüyü söyler: "Lovely."',
      ],
      cikis: true,
    },
    {
      id: 'newcastle.kapanis_zayif',
      kosul: { kademe: { sinav: 'newcastle.savunma', kademe: ['zayif'] } },
      ruh: 'yorgun',
      sayfalar: [
        'Düzeltmeler teslim edilir, jüri imzalar, kütüphane tezi kabul eder. Newcastle\'da yağmur bunu kutlamak için durmaz.',
        'Unvan üç ay geç geldi. Geldi.',
      ],
      cikis: true,
    },
    {
      id: 'newcastle.kapanis_merak',
      kosul: { iz: { merak: 4 } },
      ruh: 'mutlu',
      sayfalar: [
        'Laboratuvardan çıkmadan önce son bir numune ateşlenir; kimse istemediği halde. Numune çatlaksız çıkar.',
        'Hasan onu rafa koydu ve yanına bir etiket iliştirdi. Etikette yalnız bir soru işareti vardı. Tez bitmişti; soru bitmemişti.',
      ],
      cikis: true,
    },
    {
      id: 'newcastle.kapanis_cevre',
      kosul: { iz: { cevre: 4 } },
      ruh: 'mutlu',
      sayfalar: [
        'Veda pub\'da yapılır. Quiz gecesidir; takım her zamanki masasındadır ve bir sandalye Hasan\'a ayrılmıştır.',
        'Gece sonunda takımın adı tahtaya yeni haliyle yazıldı; sonuna bir sözcük eklenmişti: "Hasan". Takım yine dördüncü oldu.',
      ],
      cikis: true,
    },
    {
      id: 'newcastle.kapanis_varsayilan',
      sayfalar: [
        'Newcastle\'da son akşam. Hava kapalı, çay sıcak; fırın soğumuş, numuneler kutulara kaldırılmıştır.',
        'Tez savunuldu. Jüri ikna oldu, fırın da. Unvan artık Doktor.',
      ],
      cikis: true,
    },
  ],
};
