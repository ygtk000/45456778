/**
 * Ankara, ODTÜ, 1980'ler: laboratuvar, fırın, sabır; Kemal; ilk bildiri; ödev ortaklığı; Newcastle'a başvuru.
 * Harita: hikâye defteri 5.3; bayraklar 3.3 (okunanlar 3.1, 3.2); iz kapıları 4.2; sınav 4.4; Bilgi 7.3.
 *
 * Yapı (her yol 12 sahne, giriş ve kapanış dahil):
 *   giris -> ilk_lab (K1, Kemal tanışma) -> mektup_nevzat (Nevzat Bey dönüşü) -> bolum_baskani (K2)
 *   -> para -> gece_mesaji | gece_mesaji.tekrar (önizleme, `ani: 'odtu-dm'`) -> donem_projesi (KK)
 *   -> hazirlik (K3) -> isil_islem (sıcaklık) -> isil_parlak | isil_yeterli | isil_zayif -> ingilizce
 *   -> kapanış (ilk uyan).
 *
 * Defterdeki iskelet her yolda 12 sahne tutar (doğrulayıcının üst sınırı). Motorda varyant grubu yoktur ve
 * her seçimli sahnede koşulsuz bir seçenek bulunmalıdır; bu yüzden bir konumda duruma göre ayrı sahne
 * gösterilemez (koşulsuz seçenek her zaman tabana gider) ve ek bir yönlendirme sahnesine de yer yoktur.
 * Defterin konum varyantları şöyle yazıldı:
 * - `giris.erken` / `giris.dershane` ve girişin sayfa varyantları (`lise.kutuphane`, `lise.tercih_bos`):
 *   girişte tek bir koşullu seçenek yuvası (öncelik: erken > dershane > kütüphane > tercih_bos), defter
 *   1.11'deki `giris.tekrar` kuralıyla aynı biçimde.
 * - `mektup_nevzat.sicak` / `.notr` / taban: tek sahne; sayfa yalnız posta gözünü anlatır, sıcak / nötr /
 *   soğuk hal birbirini dışlayan koşullu seçeneklerdir. Koşulsuz seçenek ("kısa bir mektup yaz") her halde
 *   anlamlıdır (defterde sıcak halin "Kısa bir teşekkür yaz" seçeneği, T+0).
 * - `para.burs` / `.burs2` / taban: tek sahne; burs seçenekleri `lise.sinav` / `lise.sinav2` parlak kademeye,
 *   kantin işi parlak olmayan kademelere bağlı; özel ders her halde açıktır.
 * - `gece_mesaji.tekrar` ayrı sahnedir: girişteki ikinci hayat seçeneği `odtu.yerel_tekrar` kurar, paradaki
 *   koşullu seçenekler bu bayrağa göre iki kopyadır (biri `.tekrar`a gider).
 * - Sahne içi sayfa varyantları (ilk_lab, bolum_baskani, donem_projesi, hazirlik ve sınavın ilk sayfası),
 *   aynı seçeneğin birbirini dışlayan iki kopyasıyla sonuç cümlesine taşındı; oyuncu her zaman tek kopyayı görür.
 *
 * Bilgi (defter 7.4): sahne taşı, sınav ve kapanış ödülünü motor öder (`BILGI_ODUL.odtu`).
 * Seçeneklerde yalnız iz kapısı ($S) ve karanlık seçenek ($D) Bilgi taşır.
 */
import { BILGI_ODUL } from './bilgiOdul';
import type { BolumHikaye, Etki, Kosul, Secenek } from './tipler';

const S = BILGI_ODUL.odtu.iz;
const D = BILGI_ODUL.odtu.karanlik;

const KAPANIS = 'odtu.kapanis_golge';
const TEKRAR = 'odtu.yerel_tekrar';

/** Önizleme seçenekleri (`src/data/onizleme.ts` odtu-dm): metinler ve sonuçlar Anılar'la aynı kalır. */
const geceSecenekleri: Secenek[] = [
  {
    id: 'ac',
    metin: 'Sabah yedide ben açarım, numuneyi getir.',
    etki: { tanidik: { labArkadasi: 1 }, bayrak: ['odtu.firin_paylasim'] },
    sonuc: 'Kemal: "Sen adamsın." Sabah yedide fırın da Hasan da sıcaktı.',
    sonraki: 'odtu.donem_projesi',
  },
  {
    id: 'defter',
    metin: 'Fırın defterine bak, boş saat yaz.',
    sonuc: 'Kemal deftere baktı, boş saat buldu. Düzen işe yaradı, ama biraz soğuk kaldı.',
    sonraki: 'odtu.donem_projesi',
  },
  {
    id: 'hoca',
    metin: 'Bilmiyorum, hocaya sor.',
    etki: { tanidik: { labArkadasi: -1 }, bayrak: ['odtu.hocaya_sor'] },
    sonuc: "Kemal hocaya sordu. Hoca da Hasan'a sordu. Döngü tamamlandı.",
    sonraki: 'odtu.donem_projesi',
  },
];

/**
 * Para sahnesinin koşullu seçeneği, ikinci hayat izine göre iki kopya: `odtu.yerel_tekrar` varsa gece
 * mesajının `.tekrar` haline, yoksa olağan haline gider. Kopyalar birbirini dışlar; oyuncu birini görür.
 */
function paraSecenegi(id: string, metin: string, kosul: Kosul, etki: Etki, sonuc: string): Secenek[] {
  return [
    { id, metin, kosul: { ...kosul, bayrakYok: [TEKRAR] }, etki, sonuc, sonraki: 'odtu.gece_mesaji' },
    { id: `${id}_tekrar`, metin, kosul: { ...kosul, bayrak: [TEKRAR] }, etki, sonuc, sonraki: 'odtu.gece_mesaji.tekrar' },
  ];
}

/** Burs: lise sınavı (`para.burs`) ya da ikinci sınav (`para.burs2`) parlak. İki sınav aynı yolda parlak olamaz. */
const BURS: Kosul = { kademe: { sinav: 'lise.sinav', kademe: ['parlak'] } };
const BURS2: Kosul = { kademe: { sinav: 'lise.sinav2', kademe: ['parlak'] } };

export const ODTU: BolumHikaye = {
  bolum: 'odtu',
  giris: 'odtu.giris',
  kapanis: [
    'odtu.kapanis_golge',
    'odtu.kapanis_bildiri',
    'odtu.kapanis_catlak',
    'odtu.kapanis_merak',
    'odtu.kapanis_disiplin',
    'odtu.kapanis_varsayilan',
  ],
  sahneler: [
    /* ------------------------------------------------------------ Giriş */
    {
      id: 'odtu.giris',
      sayfalar: [
        'Ankara. Kampüs geniş, laboratuvar soğuk, fırın sıcak. Malzeme bilimi ilk bakışta sabır bilimi gibi görünür.',
        'Hocalar not verirken cömert değildir. Hasan bunu bir eksiklik değil, bir ölçüm hassasiyeti olarak kaydeder.',
        'Yurt odası iki kişiliktir, dolabı bir buçuk. Metalurji bölümünün kayıt kuyruğu binanın kapısından başlar ve Ankara ayazında yavaş ilerler.',
      ],
      secenekler: [
        {
          id: 'kayit',
          metin: 'Kayıt kuyruğuna gir',
          sonuc: 'Kuyruk iki saat sürdü. Hasan sırasını, öndekilerin sayısını ve rüzgârın yönünü deftere yazdı.',
          sonraki: 'odtu.ilk_lab',
        },
        {
          id: 'erken',
          metin: 'Yazdan bildiğin yoldan bölüme yürü',
          kosul: { bayrak: ['lise.erken_ankara'] },
          sonuc: 'Yaz boyunca kampüsü adım adım öğrenmişti. Kuyruğa herkesten önce girdi; ayaz da onu tanıdı.',
          sonraki: 'odtu.ilk_lab',
        },
        {
          id: 'dershane',
          metin: 'Bir yıl beklediğin kapıdan içeri gir',
          kosul: { bayrak: ['lise.ikinci_sinav'], bayrakYok: ['lise.erken_ankara'] },
          sonuc: 'Bir yıl geç geldi, ama tam vaktinde. Kayıt memuru tarihe baktı; Hasan kapıya baktı.',
          sonraki: 'odtu.ilk_lab',
        },
        {
          id: 'kutuphane',
          metin: 'Önce kütüphaneyi bul, bir masa seç',
          kosul: { bayrak: ['lise.kutuphane'], bayrakYok: ['lise.erken_ankara', 'lise.ikinci_sinav'] },
          sonuc: 'ODTÜ kütüphanesi tanıdık bir sessizlikle karşıladı. Yer değişmişti; sessizlik aynıydı.',
          sonraki: 'odtu.ilk_lab',
        },
        {
          id: 'liste',
          metin: 'Sınıf listesindeki adları say',
          kosul: { bayrak: ['lise.tercih_bos'], bayrakYok: ['lise.erken_ankara', 'lise.ikinci_sinav', 'lise.kutuphane'] },
          sonuc: 'Listede yalnız on iki ad vardı. Kimsenin seçmediğini seçenler, sonunda birbirini bulmuştu.',
          sonraki: 'odtu.ilk_lab',
        },
        {
          id: 'tekrar',
          metin: 'Kalabalıkta tanıdık bir yüz ara',
          kosul: { hayatEnAz: 2 },
          etki: { bayrak: [TEKRAR] },
          sonuc: 'Hasan kuyruktakilere tek tek baktı, birini arar gibi. Kimi aradığını kendisi de bilmiyordu.',
          sonraki: 'odtu.ilk_lab',
        },
      ],
    },

    /* ------------------------------------------------------------ Beat 1: ilk laboratuvar (K1, Kemal tanışma) */
    {
      id: 'odtu.ilk_lab',
      kisi: 'labArkadasi',
      ruh: 'saskin',
      sayfalar: [
        'Metalurji bölümünün ilk laboratuvar dersinde tek bir fırın, iki tezgâh ve kırk öğrenci vardır. Fırın sıcaktır; tezgâhlar kalabalıktır.',
        'Tezgâhın öbür ucunda uzun saçlı, kalemi kulağında bir öğrenci defterini açar. Defter dağınıktır ama sayılar doğrudur.',
        '"Kemal," der. "Tezgâh ikimize yeter, fırın kimseye yetmez." Hoca ilk deneyi tahtaya yazarken teknisyen fırının kapağını yağlamaktadır.',
      ],
      secenekler: [
        {
          id: 'paylas',
          metin: "Tezgâhı Kemal'le paylaş",
          kosul: { bayrakYok: ['lise.calisma_grubu'] },
          etki: { iz: { cevre: 1 }, tanidik: { labArkadasi: 1 }, bayrak: ['odtu.tezgah_ortak'], bilgi: S },
          sonuc: 'Tezgâh ikiye bölündü. Hasan sınırı tebeşirle çizdi; Kemal sınırı hiç görmedi.',
          sonraki: 'odtu.mektup_nevzat',
        },
        {
          id: 'paylas_grup',
          metin: "Tezgâhı Kemal'le paylaş",
          kosul: { bayrak: ['lise.calisma_grubu'] },
          etki: { iz: { cevre: 1 }, tanidik: { labArkadasi: 1 }, bayrak: ['odtu.tezgah_ortak'], bilgi: S },
          sonuc: 'Hasan grup kurmayı liseden biliyordu; tanışma iki dakika sürdü. Tezgâh ikiye, iş dörde bölündü.',
          sonraki: 'odtu.mektup_nevzat',
        },
        {
          id: 'defter',
          metin: 'Kendi defterini tut, her şeyi yaz',
          etki: { iz: { disiplin: 1 }, tanidik: { labArkadasi: 0 }, bilgi: S },
          sonuc: 'Her ölçüm, her saat, fırının her öksürüğü deftere girdi. Kemal eğilip baktı: "Vay."',
          sonraki: 'odtu.mektup_nevzat',
        },
        {
          id: 'teknisyen',
          metin: 'Teknisyene fırını sor',
          kosul: { bayrakYok: ['lise.ogretmen_kitaplari'] },
          etki: { iz: { merak: 1 }, tanidik: { labArkadasi: 0 }, bilgi: S },
          sonuc: 'Teknisyen fırını yirmi dakika anlattı; kimse ona bu kadar uzun soru sormamıştı. Kemal de dinledi.',
          sonraki: 'odtu.mektup_nevzat',
        },
        {
          id: 'teknisyen_kitap',
          metin: 'Teknisyene fırını sor',
          kosul: { bayrak: ['lise.ogretmen_kitaplari'] },
          etki: { iz: { merak: 1 }, tanidik: { labArkadasi: 0 }, bilgi: S },
          sonuc: "Teknisyen bir kitabın adını verdi: Nevzat Bey'in kitaplarından biri. Hasan onu çoktan okumuştu.",
          sonraki: 'odtu.mektup_nevzat',
        },
      ],
    },

    /* ------------------------------------------------------------ Tanıdık dönüşü: Nevzat Bey */
    {
      id: 'odtu.mektup_nevzat',
      kisi: 'ogretmen',
      sayfalar: [
        "Ankara'da ilk ay biter. Yurdun girişinde tahta posta gözleri sıralanır; Hasan'ınkinin anahtarı kayıt dosyasıyla birlikte verilmiştir.",
        "Eskişehir'den bir şey gelip gelmediği göz açılınca anlaşılır. Bazı gözlerde mektup olur, bazılarında kartpostal, çoğunda toz. Anahtar döner.",
      ],
      secenekler: [
        {
          id: 'bulmaca',
          metin: 'Bulmacayı çöz, cevabı yolla',
          kosul: { tanidik: { ogretmen: 2 }, bayrak: ['lise.mektup_sozu'], bayrakYok: ['lise.tercih_hoca'] },
          etki: { tanidik: { ogretmen: 1 }, bayrak: ['odtu.yerel_bulmaca'] },
          sonuc: 'Zarftan bir fizik bulmacası çıktı, altında "N. D." yazıyordu. Soru üç satırdı; cevap üç sayfa tuttu.',
          sonraki: 'odtu.bolum_baskani',
        },
        {
          id: 'bulmaca_hoca',
          metin: 'Bulmacayı çöz, cevabı yolla',
          kosul: { tanidik: { ogretmen: 2 }, bayrak: ['lise.mektup_sozu', 'lise.tercih_hoca'] },
          etki: { tanidik: { ogretmen: 1 }, bayrak: ['odtu.yerel_bulmaca'] },
          sonuc: 'Mektup "Doğru seçim." diye başlıyor, bir fizik bulmacasıyla bitiyordu. Soru üç satırdı; cevap üç sayfa.',
          sonraki: 'odtu.bolum_baskani',
        },
        {
          id: 'kartpostal',
          metin: 'Kartpostalı duvara as',
          kosul: { tanidik: { ogretmen: 0 }, tanidikEnCok: { ogretmen: 1 }, bayrakYok: ['lise.tercih_hoca'] },
          sonuc: 'Kartpostalda Eskişehir istasyonunda bekleyen bir tren vardı. Arkasında tek kelime: "Doğru."',
          sonraki: 'odtu.bolum_baskani',
        },
        {
          id: 'kartpostal_hoca_az',
          metin: 'Kartpostalı duvara as',
          kosul: { tanidik: { ogretmen: 0 }, tanidikEnCok: { ogretmen: 1 }, bayrak: ['lise.tercih_hoca'] },
          sonuc: 'Kartpostalda Eskişehir istasyonunda bekleyen bir tren vardı. Arkasında iki kelime: "Doğru seçim."',
          sonraki: 'odtu.bolum_baskani',
        },
        {
          id: 'kartpostal_b',
          metin: 'Kartpostalı duvara as',
          kosul: { tanidik: { ogretmen: 2 }, bayrakYok: ['lise.mektup_sozu', 'lise.tercih_hoca'] },
          sonuc: 'Kartpostalda Eskişehir istasyonunda bekleyen bir tren vardı. Arkasında tek kelime: "Doğru."',
          sonraki: 'odtu.bolum_baskani',
        },
        {
          id: 'kartpostal_hoca',
          metin: 'Kartpostalı duvara as',
          kosul: { tanidik: { ogretmen: 2 }, bayrak: ['lise.tercih_hoca'], bayrakYok: ['lise.mektup_sozu'] },
          sonuc: 'Kartpostalda Eskişehir istasyonunda bekleyen bir tren vardı. Arkasında iki kelime: "Doğru seçim."',
          sonraki: 'odtu.bolum_baskani',
        },
        {
          id: 'bos',
          metin: 'Boş göze bir kez daha bak',
          kosul: { tanidikEnCok: { ogretmen: -1 }, bayrakYok: ['lise.kitap_red'] },
          sonuc: "Göz boştu. Ankara'da posta gözleri genelde boştur; bu bilgi teselli olarak kayda geçti.",
          sonraki: 'odtu.bolum_baskani',
        },
        {
          id: 'bos_red',
          metin: 'Boş göze bir kez daha bak',
          kosul: { tanidikEnCok: { ogretmen: -1 }, bayrak: ['lise.kitap_red'] },
          sonuc: "Göz boştu. Nevzat Bey'in kitapları rafta, mektubu da kalemde kalmıştı.",
          sonraki: 'odtu.bolum_baskani',
        },
        {
          id: 'yaz',
          metin: "Nevzat Bey'e kısa bir mektup yaz",
          sonuc: 'Mektup üç satır tuttu, adres bir satır. Hasan zarfı kapatmadan önce bir kez daha okudu.',
          sonraki: 'odtu.bolum_baskani',
        },
      ],
    },

    /* ------------------------------------------------------------ Beat 2: Bölüm Başkanı (K2) */
    {
      id: 'odtu.bolum_baskani',
      kisi: 'bolum_baskani',
      sayfalar: [
        'Bölüm Başkanı not panosuna bir kâğıt iliştirir: bir araştırma projesi için öğrenci aranmaktadır. Ücret yoktur; akşamlar vardır.',
        'Kâğıdın önünde bir süre kimse durmaz. Bölüm Başkanı Hasan\'a döner: "Sen. Neden metalurji?" Az övgü, çok iş verir; soru, iş teklifinin ilk satırıdır.',
      ],
      secenekler: [
        {
          id: 'proje',
          metin: 'Projeye gir, akşamları kal',
          kosul: { bayrakYok: ['lise.tercih_metal'] },
          etki: { iz: { hirs: 1 }, bayrak: ['odtu.bolum_projesi'], bilgi: S },
          sonuc: 'Hasan\'ın adı panoya, akşamları laboratuvara yazıldı. Bölüm Başkanı "Yarın altıda," dedi; övgü buydu.',
          sonraki: 'odtu.para',
        },
        {
          id: 'proje_metal',
          metin: 'Projeye gir, akşamları kal',
          kosul: { bayrak: ['lise.tercih_metal'] },
          etki: { iz: { hirs: 1 }, bayrak: ['odtu.bolum_projesi'], bilgi: S },
          sonuc: 'Hasan metalin suda nasıl soğuduğunu anlattı. Bölüm Başkanı cevabı beğendi ve adı panoya kendisi yazdı.',
          sonraki: 'odtu.para',
        },
        {
          id: 'kitap',
          metin: 'Teşekkür et, ders kitabına dön',
          etki: { iz: { merak: 1 }, bilgi: S },
          sonuc: 'Hasan teşekkür edip kütüphaneye döndü. Ders kitabının ilk bölümü, projeden çok soru çıkardı.',
          sonraki: 'odtu.para',
        },
        {
          id: 'kemal',
          metin: "Kemal'i öner",
          kosul: { tanidik: { labArkadasi: 1 } },
          etki: { tanidik: { labArkadasi: 1 }, bayrak: ['odtu.kemal_onerildi'] },
          sonuc: "Hasan, Kemal'in adını verdi. Kemal projeye alındı ve Hasan'a bir çay borçlandı. Çay o dönem hiç ödenmedi.",
          sonraki: 'odtu.para',
        },
      ],
    },

    /* ------------------------------------------------------------ Para */
    {
      id: 'odtu.para',
      sayfalar: [
        'Dönem başında Hasan bir hesap tablosu çizer: yurt, yemek, kitap, otobüs. Gider sütunu uzundur; gelir sütunu babasının yolladığı zarfla başlar ve orada biter.',
        'Bazı öğrencilerin gelir sütununa bir vakfın adı yazılır, bazılarınınkine akşam saatleri. Kantinin camında bir ilan asılıdır; not panosunda da özel ders arayan veliler.',
      ],
      secenekler: [
        {
          id: 'ozel_ders',
          metin: 'Lise öğrencilerine özel ders ver',
          etki: { bayrak: ['odtu.ozel_ders'] },
          sonuc: 'Haftada üç akşam türev anlatıldı. Hasan anlatmayı öğrendi; öğrencilerden biri de türevi.',
          sonraki: 'odtu.gece_mesaji',
        },
        ...paraSecenegi(
          'kantin', 'Kantinde akşam işi bul', { kademe: { sinav: 'lise.sinav', kademe: ['yeterli'] } },
          { bayrak: ['odtu.kantin_isi'] },
          'Kantinde akşamları tost ve çay verildi. Hasan tost makinesinin ısınma eğrisini bir haftada çıkardı.',
        ),
        ...paraSecenegi(
          'kantin_b', 'Kantinde akşam işi bul', { kademe: { sinav: 'lise.sinav2', kademe: ['yeterli', 'zayif'] } },
          { bayrak: ['odtu.kantin_isi'] },
          'Kantinde akşamları tost ve çay verildi. Hasan tost makinesinin ısınma eğrisini bir haftada çıkardı.',
        ),
        ...paraSecenegi(
          'vakif_mektup', 'Vakfa teşekkür mektubu yaz', BURS, { bayrak: ['odtu.vakif_bursu'] },
          'Adı hiç duyulmamış Porsuk Eğitim Vakfı dört yıllık burs bağlamıştı. Teşekkür mektubu iki taslakta bitti.',
        ),
        ...paraSecenegi(
          'vakif_kitap', 'Bursla kitap al', BURS, { bayrak: ['odtu.vakif_bursu'] },
          'Porsuk Eğitim Vakfı dört yıllık burs bağlamıştı. İlk ödeme Kızılay\'daki kitapçıda bitti; raf doldu.',
        ),
        ...paraSecenegi(
          'vakif_mektup2', 'Vakfa teşekkür mektubu yaz', BURS2, { bayrak: ['odtu.vakif_bursu'] },
          'Porsuk Eğitim Vakfı, "geç gelen başarıya" burs bağlamıştı. Teşekkür mektubu iki taslakta bitti.',
        ),
        ...paraSecenegi(
          'vakif_kitap2', 'Bursla kitap al', BURS2, { bayrak: ['odtu.vakif_bursu'] },
          'Porsuk Eğitim Vakfı geç gelen başarıya burs bağlamıştı. Burs geç geldi; kitapçıda erken bitti.',
        ),
      ],
    },

    /* ------------------------------------------------------------ Önizleme: gece mesajı */
    {
      id: 'odtu.gece_mesaji',
      kisi: 'labArkadasi',
      ani: 'odtu-dm',
      sayfalar: [
        'Gece yarısı, yurt odası. Kapının altından katlanmış bir not kayar; Kemal yazmıştır, el yazısı her zamanki gibi dağınık ama okunaklıdır.',
        '"Hasan, yarın metalurji labında fırın boş mu? Numunem iki gündür bekliyor, hoca da soruyor." Not, sabaha kadar beklemeyecek gibidir.',
      ],
      secenekler: geceSecenekleri,
    },
    {
      id: 'odtu.gece_mesaji.tekrar',
      kisi: 'labArkadasi',
      ani: 'odtu-dm',
      sayfalar: [
        'Gece yarısı, yurt odası. Hasan bu mesajı bekliyor gibidir; kalem elinde, gözü kapının altındadır. Katlanmış bir not kayar.',
        '"Hasan, yarın metalurji labında fırın boş mu? Numunem iki gündür bekliyor, hoca da soruyor." Not, sabaha kadar beklemeyecek gibidir.',
      ],
      secenekler: geceSecenekleri,
    },

    /* ------------------------------------------------------------ Beat 3: dönem projesi (KK) */
    {
      id: 'odtu.donem_projesi',
      sayfalar: [
        "Dönem projesinin teslimine iki gün kalır. Konu, ısıl işlem görmüş çeliklerde sertliktir; Hasan'ın defterinde ölçümler vardır, sonuçlar yoktur.",
        "Kemal'in defteri masanın öbür ucunda açık durur. Onun projesi neredeyse bitmiştir: grafikler, tablolar, bir de sonuç paragrafı. Defterin sahibi kantindedir.",
      ],
      secenekler: [
        {
          id: 'esinlen',
          metin: "Kemal'in defterinden esinlen",
          kosul: { bayrakYok: ['odtu.tezgah_ortak'] },
          etki: { iz: { hirs: 1 }, vicdan: -1, bayrak: ['odtu.odev_ortakligi'], bilgi: D },
          sonuc: "Üç grafik ve bir paragraf, Hasan'ın el yazısıyla yeniden doğdu. Kemal fark etmedi. Hasan fark etti.",
          sonraki: 'odtu.hazirlik',
        },
        {
          id: 'esinlen_tezgah',
          metin: "Kemal'in defterinden esinlen",
          kosul: { bayrak: ['odtu.tezgah_ortak'] },
          etki: { iz: { hirs: 1 }, vicdan: -1, bayrak: ['odtu.odev_ortakligi'], bilgi: D },
          sonuc: 'Ortak tezgâhta Kemal\'in defteri hep açıktı. Üç grafik el değiştirdi. Kemal fark etmedi. Hasan fark etti.',
          sonraki: 'odtu.hazirlik',
        },
        {
          id: 'kendin',
          metin: 'Projeyi baştan kendin yaz',
          sonuc: 'İki gün, iki gece, bir daktilo şeridi. Proje bitti; sonuç paragrafı kısa ama Hasan\'ındı.',
          sonraki: 'odtu.hazirlik',
        },
        {
          id: 'ortak',
          metin: "Kemal'e ortak proje öner",
          etki: { tanidik: { labArkadasi: 1 }, bayrak: ['odtu.ortak_proje'] },
          sonuc: 'Kemal kantinden koşarak döndü. İki defter yan yana açıldı: biri düzenli, biri doğru. Proje ikisine de benzedi.',
          sonraki: 'odtu.hazirlik',
        },
      ],
    },

    /* ------------------------------------------------------------ Beat 4: hazırlık (K3) ve sınav */
    {
      id: 'odtu.hazirlik',
      sayfalar: [
        'Isıl işlem deneyi yarındır ve dönem notu bunun üstünden verilecektir. Her numune kendi sıcaklığına ısıtılacak, sonra doğru anda söndürülecektir.',
        'Doğru an, ders kitabında bir eğridir; laboratuvarda bir saniye. Gece uzundur. Kemal kapıda durur, elinde bir maşa ve iki yedek numune.',
      ],
      secenekler: [
        {
          id: 'egri',
          metin: 'Söndürme eğrilerini sabaha kadar çalış',
          kosul: { bayrakYok: ['eskisehir.torna_ustasi', 'lise.tezgah_hafta_sonu'] },
          etki: { iz: { disiplin: 1 }, bayrak: ['odtu.hazirlik'], bilgi: S },
          sonuc: 'Eğriler sabaha kadar deftere çizildi. Hasan uyumadan önce her birinin doğru anını işaretledi.',
          sonraki: 'odtu.isil_islem',
        },
        {
          id: 'egri_kova',
          metin: 'Söndürme eğrilerini sabaha kadar çalış',
          kosul: { bayrak: ['eskisehir.torna_ustasi'] },
          etki: { iz: { disiplin: 1 }, bayrak: ['odtu.hazirlik'], bilgi: S },
          sonuc: "Eğrilerin ortasında Usta Rıza'nın su kovası hatırlandı. Ders kitabı haklıydı; usta da haklıydı.",
          sonraki: 'odtu.isil_islem',
        },
        {
          id: 'egri_tezgah',
          metin: 'Söndürme eğrilerini sabaha kadar çalış',
          kosul: { bayrak: ['lise.tezgah_hafta_sonu'], bayrakYok: ['eskisehir.torna_ustasi'] },
          etki: { iz: { disiplin: 1 }, bayrak: ['odtu.hazirlik'], bilgi: S },
          sonuc: 'Eğriler sabaha kadar çalışıldı. Eller tezgâhı dershane yılından biliyordu; şimdi kafa da biliyordu.',
          sonraki: 'odtu.isil_islem',
        },
        {
          id: 'prova',
          metin: "Kemal'le prova yap",
          etki: { tanidik: { labArkadasi: 1 } },
          sonuc: 'Kemal maşayı tuttu, Hasan saati. İki numune suya girdi, biri çatladı. Prova bunun için yapılırdı.',
          sonraki: 'odtu.isil_islem',
        },
      ],
    },
    {
      id: 'odtu.isil_islem',
      sayfalar: [
        'Laboratuvar fırını sabah erkenden ısınır. Numune maşayla içeri girer, termometrenin ibresi yükselir; Bölüm Başkanı kapıda saatine bakar.',
        'Hedef sıcaklık tutturulmalı, numune tam o anda söndürülmelidir. Erken çıkan çelik yumuşak kalır, geç çıkan çatlar. Eğrileri çalışan göz, ibreyi biraz daha geniş görür.',
      ],
      sinav: {
        id: 'odtu.isil_islem',
        tur: 'sicaklik',
        parametre: { hedefler: ['1045-ost', '4140-ost', '1045-tem'] },
        sonraki: { parlak: 'odtu.isil_parlak', yeterli: 'odtu.isil_yeterli', zayif: 'odtu.isil_zayif' },
      },
    },
    {
      id: 'odtu.isil_parlak',
      kisi: 'bolum_baskani',
      ruh: 'gururlu',
      sayfalar: [
        'Sertlik ölçümü kusursuz çıkar; üç numunenin üçü de tablodaki değerin üstündedir. Bölüm Başkanı tabloyu iki kez okur.',
        '"Bu bir bildiri olur. Sonbahar kongresine yetişir. Kimin adıyla gideceğine sen karar ver." Kemal tezgâhın öbür ucunda numuneleri temizlemektedir.',
      ],
      secenekler: [
        {
          id: 'tek',
          metin: 'Bildiriyi tek isimle yaz',
          etki: { tanidik: { labArkadasi: -1 }, bayrak: ['odtu.ilk_yayin', 'odtu.tek_isim'] },
          sonuc: 'Bildiri tek isimle gönderildi. Kemal tebrik etti, sonra numuneleri biraz daha sert temizledi.',
          sonraki: 'odtu.ingilizce',
        },
        {
          id: 'ortak',
          metin: "Kemal'i ikinci yazar yap",
          etki: { tanidik: { labArkadasi: 1 }, bayrak: ['odtu.ilk_yayin', 'odtu.ortak_bildiri'] },
          sonuc: 'Bildiri iki isimle gönderildi. Kemal adını daktilo kâğıdında görünce kalemi kulağından indirdi.',
          sonraki: 'odtu.ingilizce',
        },
      ],
    },
    {
      id: 'odtu.isil_yeterli',
      sayfalar: [
        'Numune makul bir sertlik verir: ne övülecek, ne çizilecek kadar. Bölüm Başkanı tabloya küçük bir onay işareti koyar.',
        "Rapor daktiloyla yazılır, iki kopya. Biri bölüme gider, biri Hasan'ın dosyasına. Dosya incelir; defter kalınlaşır.",
      ],
      sonraki: 'odtu.ingilizce',
    },
    {
      id: 'odtu.isil_zayif',
      ruh: 'yorgun',
      sayfalar: [
        'Numune suya girer ve ince bir sesle çatlar. Çatlak yüzeyde bir saç teli kadar incedir; nottaki etkisi daha kalındır.',
        'Bölüm Başkanı numuneyi ışığa tutar ve bir şey söylemez. Hasan çatlağa bakar. Çatlak da, kayıtlara göre, Hasan\'a bakar.',
      ],
      secenekler: [
        {
          id: 'incele',
          metin: 'Çatlağı mikroskopta incele',
          etki: { bayrak: ['odtu.catlak_merak'] },
          sonuc: 'Mikroskopta çatlak bir harita gibi göründü. Hasan haritayı deftere çizdi; not düşüktü, soru yüksek.',
          sonraki: 'odtu.ingilizce',
        },
        {
          id: 'tekrar',
          metin: 'Deneyi tekrar talep et',
          etki: { bayrak: ['odtu.tekrar_deney'] },
          sonuc: 'Dilekçe yazıldı, onaylandı. İkinci numune çatlamadı; not yine de birinciye göre verildi.',
          sonraki: 'odtu.ingilizce',
        },
      ],
    },

    /* ------------------------------------------------------------ Beat 5: Newcastle'a başvuru */
    {
      id: 'odtu.ingilizce',
      sayfalar: [
        'Mezuniyet yaklaşır. Bölüm panosunda İngilizce bir ilan belirir: Newcastle Üniversitesi, seramik malzemeler üzerine doktora bursu.',
        'İlan iki sayfadır; Hasan ikinci sayfayı sözlükle okur. Başvuru için bir dil belgesi ve en az bir referans mektubu istenmektedir.',
      ],
      secenekler: [
        {
          id: 'kurs',
          metin: 'Akşam İngilizce kursuna yazıl',
          etki: { bayrak: ['odtu.ingilizce_kursu'] },
          sonuc: 'Kızılay\'da akşam kursu başladı. "Refractory" kelimesini sınıfta ilk doğru söyleyen Hasan oldu.',
          sonraki: KAPANIS,
        },
        {
          id: 'baskan',
          metin: 'Bölüm Başkanından mektup iste',
          kosul: { bayrak: ['odtu.bolum_projesi'] },
          etki: { bayrak: ['odtu.baskan_mektubu'] },
          sonuc: 'Bölüm Başkanı mektubu tek oturuşta yazdı. Mektup kısaydı; okuyan herkes ağır buldu.',
          sonraki: KAPANIS,
        },
        {
          id: 'nevzat',
          metin: "Nevzat Bey'den mektup iste",
          kosul: { tanidik: { ogretmen: 2 } },
          etki: { tanidik: { ogretmen: 1 }, bayrak: ['odtu.nevzat_referans'] },
          sonuc: "Eskişehir'den el yazısıyla bir mektup geldi. Bir paragrafı, Hasan'ın soru sormayı hiç bırakmadığı üzerineydi.",
          sonraki: KAPANIS,
        },
      ],
    },

    /* ------------------------------------------------------------ Kapanışlar (ilk uyan) */
    {
      id: 'odtu.kapanis_golge',
      kosul: { bayrak: ['odtu.odev_ortakligi'] },
      ruh: 'yorgun',
      sayfalar: [
        'Lisans biter, defterler kutulara girer. Not ortalaması yüksektir; transkripte bakan herkes bunu söyler.',
        "Kemal'in defteri hâlâ Hasan'ın çekmecesindedir. Kimse sormadı; defter de sormadı.",
      ],
      cikis: true,
    },
    {
      id: 'odtu.kapanis_bildiri',
      kosul: { bayrak: ['odtu.ortak_bildiri'] },
      kisi: 'labArkadasi',
      ruh: 'gururlu',
      sayfalar: [
        "Sonbahar kongresinin bildiri kitabı bölüme gelir. Hasan'ın adı bir sayfanın başındadır, Kemal'inki hemen yanında.",
        'İlk bildiri iki isimle basıldı. Kemal kopyasını yurt odasının duvarına astı.',
      ],
      cikis: true,
    },
    {
      id: 'odtu.kapanis_catlak',
      kosul: { bayrak: ['odtu.catlak_merak'] },
      ruh: 'mutlu',
      sayfalar: [
        "Lisans tamamlanır. Hasan'ın dosyasında aynı çatlağın on iki mikroskop çizimi vardır; hiçbiri not getirmemiştir.",
        'Çatlak bir numune, bir doktora konusundan daha ilham verici çıktı. Newcastle başvurusunun ilk cümlesi de bir çatlakla başladı.',
      ],
      cikis: true,
    },
    {
      id: 'odtu.kapanis_merak',
      kosul: { iz: { merak: 3 } },
      ruh: 'mutlu',
      sayfalar: [
        'Lisans tamamlanır. Laboratuvar defterinde cevabı bulunmuş sorular bir sütunda, bulunmamışlar öbüründe durur; ikinci sütun yine daha uzundur.',
        'Defterin son sayfasına iki şey yazıldı: "Devam." ve bir soru işareti.',
      ],
      cikis: true,
    },
    {
      id: 'odtu.kapanis_disiplin',
      kosul: { iz: { disiplin: 3 } },
      ruh: 'gururlu',
      sayfalar: [
        'Lisans tamamlanır. Laboratuvarın fırın defteri dört yılın kaydını tutar; her saat doludur, hepsi aynı el yazısıyla.',
        'Teknisyen defteri kapatırken el yazısını tanıdı. Laboratuvarın kurallarına yeni bir satır eklendi: "Fırın, Hasan\'a sorulur."',
      ],
      cikis: true,
    },
    {
      id: 'odtu.kapanis_varsayilan',
      sayfalar: [
        'Ankara ayazı son kez yurt penceresine vurur. Kampüs geniş, laboratuvar soğuk, fırın hâlâ sıcaktır.',
        'Lisans tamamlandı. Laboratuvar defterinin son sayfasına tek kelime düşüldü: Devam.',
      ],
      cikis: true,
    },
  ],
};
