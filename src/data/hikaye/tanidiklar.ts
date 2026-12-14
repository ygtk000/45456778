/**
 * Tanıdıklar: prologda tanışılan, rektörlükte geri dönen kişiler (hikâye defteri, bölüm 2).
 * Kartlar rektörlük olay kartı biçimindedir; `kosul` prologun bıraktığı durumu (ilişki, bayrak,
 * sınav kademesi) okur ve kart yalnız koşul tutarken olay havuzuna girer. Bir tanıdık kartı bir
 * hayatta bir kez cevaplanır. Aynı kartın bayrağa göre değişen metni ayrı kimlikle yazılır
 * (koşulları birbirini dışlar).
 */
import type { EventDef } from '../rektor';
import type { Kosul, TanidikId } from './tipler';

export type TanidikKart = EventDef & { kosul: Kosul };

export interface TanidikDef {
  /** Görünen ad (portre çerçevesinde ve konuşan satırında). */
  ad: string;
  unvan: string;
  /** Tanışılan bölüm. */
  bolum: string;
  /** Seçimden sonra çıkan etiket cümleleri (ilişki artınca / azalınca). */
  etiket: { arti: string; eksi: string };
  kartlar: TanidikKart[];
}

export const TANIDIKLAR: Record<TanidikId, TanidikDef> = {
  cocukluk: {
    ad: 'Cevdet Tokgöz',
    unvan: 'Çocukluk arkadaşı',
    bolum: 'eskisehir',
    etiket: { arti: 'Cevdet seni unutmayacak', eksi: 'Cevdet biraz kırıldı' },
    kartlar: [
      {
        id: 'tanidik-cevdet-burs', channel: 'dm', from: 'Emre Tokgöz (Metalurji, doktora)',
        kosul: { bayrak: ['eskisehir.ansiklopedi_iade_yok'], bayrakYok: ['lise.cilt_iade', 'docentlik.cilt_iade'] },
        text: "Hocam merhaba, doktora bursu başvurum ektedir. Babam selam söyledi. Bir de anneannem 'MA–ME cildi hâlâ onda mı' diye sordu.",
        choices: [
          { label: 'Başvuru komisyona iletilsin', effects: { sevilirlik: 3 } },
          { label: 'Cildi kargoyla gönderin', effects: { sevilirlik: 5, sayginlik: -1 } },
          { label: 'İkisi de yapılsın', effects: { sevilirlik: 6, gelirSaniye: -30 } },
        ],
      },
      {
        id: 'tanidik-cevdet-saat', channel: 'inbox', from: 'Tokgöz Hassas Torna',
        kosul: { tanidik: { cocukluk: 2 }, bayrakYok: ['sabanci.cevdet_atolye'] },
        text: "Rektörlük binasındaki duvar saatinin 1970'lerden beri durduğu duyulmuştur. Tamir bedeli: bir çay. Usta Rıza'nın aletleriyle.",
        choices: [
          { label: 'Teklif kabul edilmiştir', effects: { sevilirlik: 4, sayginlik: 1 } },
          { label: 'İhaleye çıkılsın', effects: { sayginlik: 2, sevilirlik: -1 } },
        ],
      },
      {
        id: 'tanidik-cevdet-saat-atolye', channel: 'inbox', from: 'Tokgöz Hassas Torna',
        kosul: { tanidik: { cocukluk: 2 }, bayrak: ['sabanci.cevdet_atolye'] },
        text: "Rektörlük binasındaki duvar saatinin 1970'lerden beri durduğu duyulmuştur. Tamir bedeli: bir çay. Usta Rıza'nın aletleriyle; incelik Tuzla'daki atölyede öğrenildi.",
        choices: [
          { label: 'Teklif kabul edilmiştir', effects: { sevilirlik: 4, sayginlik: 1 } },
          { label: 'İhaleye çıkılsın', effects: { sayginlik: 2, sevilirlik: -1 } },
        ],
      },
      {
        id: 'tanidik-cevdet-borc', channel: 'dm', from: 'Emre Tokgöz',
        kosul: { bayrak: ['yok.emre_torpil'] },
        text: 'Hocam, yıllar önceki yatay geçişimi yeni öğrendim. Babam size borçlu olduğumuzu söylüyor. Ben borçlu kalmak istemiyorum; başvurumu normal sıradan değerlendirir misiniz?',
        choices: [
          { label: 'Normal sıradan değerlendirilsin', effects: { sayginlik: 4 } },
          { label: 'Gerek yok, kabul edildi', effects: { sevilirlik: 2, sayginlik: -3, post: { category: 'rektor', tone: 'olumsuz' } } },
        ],
      },
    ],
  },

  ogretmen: {
    ad: 'Nevzat Durusoy',
    unvan: 'Fizik öğretmeni',
    bolum: 'lise',
    etiket: { arti: 'Nevzat Bey seni hatırlayacak', eksi: 'Nevzat Bey bunu not etti' },
    kartlar: [
      {
        id: 'tanidik-nevzat-mektup', channel: 'inbox', from: 'Özel (el yazısı)',
        kosul: { tanidik: { ogretmen: 2 }, bayrak: ['lise.hesap_cetveli'] },
        text: 'Rektörlüğünü gazeteden öğrendim. Tebrik ederim. Hesap cetvelim hâlâ sende mi? Lazım değil, merak ettim. N. D.',
        choices: [
          { label: 'Cevabı elle yazacağım', effects: { sevilirlik: 3, sayginlik: 1 } },
          { label: 'Özel kalem cevaplasın', effects: { sayginlik: 1 } },
        ],
      },
      {
        id: 'tanidik-nevzat-mektup-problem', channel: 'inbox', from: 'Özel (el yazısı)',
        kosul: { tanidik: { ogretmen: 2 }, bayrakYok: ['lise.hesap_cetveli'] },
        text: 'Rektörlüğünü gazeteden öğrendim. Tebrik ederim. Bir problemim var, çözersen sevinirim. N. D.',
        choices: [
          { label: 'Cevabı elle yazacağım', effects: { sevilirlik: 3, sayginlik: 1 } },
          { label: 'Özel kalem cevaplasın', effects: { sayginlik: 1 } },
        ],
      },
      {
        id: 'tanidik-nevzat-okul', channel: 'inbox', from: "Eskişehir'de bir lise müdürlüğü",
        kosul: { tanidik: { ogretmen: 1 }, bayrak: ['lise.mektup_sozu'] },
        text: "Emekli öğretmenimiz Nevzat Durusoy'un önerisiyle fizik laboratuvarımız için malzeme desteği rica olunur. Mevcut malzeme: bir sarkaç.",
        choices: [
          { label: 'İTÜ fizik bölümü ile görüşülsün', effects: { sevilirlik: 4, gelirSaniye: -60 } },
          { label: 'Bağış birimine yönlendirilsin', effects: { sayginlik: 1 } },
        ],
      },
      {
        id: 'tanidik-nevzat-zarf', channel: 'inbox', from: 'ÖSYM',
        kosul: { bayrak: ['lise.zarf_ihbar'] },
        text: "Sınav güvenliği üzerine bir panelde konuşmanız rica olunur. Davette, 1970'lerde bir zarfı öğretmenine teslim eden bir öğrenciden söz edilmektedir.",
        choices: [
          { label: 'Katılınacaktır', effects: { sayginlik: 4, post: { category: 'rektor', tone: 'olumlu' } } },
          { label: 'Bu öğrenci ben değilim', effects: { sevilirlik: 2 } },
        ],
      },
    ],
  },

  labArkadasi: {
    ad: 'Kemal Ertan',
    unvan: 'Laboratuvar arkadaşı',
    bolum: 'odtu',
    etiket: { arti: 'Kemal bunu unutmayacak', eksi: "Kemal'in yüzü düştü" },
    kartlar: [
      {
        id: 'tanidik-kemal-teknokent', channel: 'inbox', from: 'İTÜ ARI Teknokent',
        kosul: { tanidik: { labArkadasi: 2 }, bayrakYok: ['docentlik.kemal_makale'] },
        text: "Ertan Malzeme Ltd. teknokentte yer talep etmektedir. Başvuru formunun 'referans' kısmına 'Fırını sabah yedide açan kişi' yazılmıştır.",
        choices: [
          { label: 'Uygun görülmüştür', effects: { gelirSaniye: 240, sevilirlik: 2 } },
          { label: 'Komisyon değerlendirsin', effects: { sayginlik: 2 } },
        ],
      },
      {
        id: 'tanidik-kemal-teknokent-makale', channel: 'inbox', from: 'İTÜ ARI Teknokent',
        kosul: { tanidik: { labArkadasi: 2 }, bayrak: ['docentlik.kemal_makale'] },
        text: "Ertan Malzeme Ltd. teknokentte yer talep etmektedir. 'Referans' kısmına 'Fırını sabah yedide açan kişi' yazılmış, Kemal Ertan ile ortak makalenizin bir kopyası da eklenmiştir.",
        choices: [
          { label: 'Uygun görülmüştür', effects: { gelirSaniye: 240, sevilirlik: 2 } },
          { label: 'Komisyon değerlendirsin', effects: { sayginlik: 2 } },
        ],
      },
      {
        id: 'tanidik-kemal-defter', channel: 'inbox', from: 'Kemal Ertan',
        kosul: { bayrak: ['odtu.odev_ortakligi'], bayrakYok: ['newcastle.itiraf', 'docentlik.gec_itiraf'] },
        text: 'Emekli oldum, eşyaları topluyorum. Eski proje defterim çıktı. Sende kalsın; sen ondan benden çok yararlandın.',
        choices: [
          { label: 'Özür mektubu yazılsın', effects: { sayginlik: 1, sevilirlik: 2 } },
          { label: 'Teşekkür mektubu yazılsın', effects: { sayginlik: -2 } },
        ],
      },
      {
        id: 'tanidik-kemal-firin', channel: 'dm', from: 'Metalurji 3. sınıf öğrencisi',
        kosul: { bayrak: ['odtu.firin_paylasim'] },
        text: "Hocam laboratuvar fırını sabah yedide açılsın mı? Stajdaki şefim Kemal Bey, ODTÜ'de bunu sizin yaptığınızı söyledi.",
        choices: [
          { label: 'Açılsın, ben de gelirim', effects: { sevilirlik: 5, post: { category: 'ders', tone: 'olumlu' } } },
          { label: 'Laboratuvar sorumlusuna yazın', effects: { sayginlik: 1 } },
        ],
      },
    ],
  },

  danisman: {
    ad: 'Margaret Whitfield',
    unvan: 'Danışman profesör',
    bolum: 'newcastle',
    etiket: { arti: 'Prof. Whitfield bunu beğendi', eksi: "Prof. Whitfield 'Interesting' dedi" },
    kartlar: [
      {
        id: 'tanidik-whitfield-ders', channel: 'takvim', from: 'Newcastle University',
        kosul: { tanidik: { danisman: 2 } },
        text: "Emeritus Prof. Whitfield, öğrencisi olduğunuz yılların anısına İTÜ'de bir konuşma yapmayı önermektedir. Konu: 'Çatlaklar ve sabır'.",
        choices: [
          { label: 'Konferans salonu ayrılsın', effects: { sayginlik: 4, sevilirlik: 2 } },
          { label: 'Çevrimiçi yapılsın', effects: { sayginlik: 1 } },
        ],
      },
      {
        id: 'tanidik-whitfield-ogrenci', channel: 'inbox', from: 'Uluslararası İlişkiler Ofisi',
        kosul: { tanidik: { danisman: 1 }, bayrak: ['newcastle.ortak_makale'] },
        text: "Prof. Whitfield bir doktora öğrencisini değişim için önermektedir. Mektupta 'Hasan'ı bana hatırlatıyor; çok soru soruyor' denilmektedir.",
        choices: [
          { label: 'Kabul edilsin', effects: { sayginlik: 3 } },
          { label: 'Kontenjan dolu', effects: { sayginlik: -1 } },
        ],
      },
      {
        id: 'tanidik-whitfield-veri', channel: 'inbox', from: 'Newcastle University Library',
        kosul: { bayrak: ['newcastle.veri_temizligi'] },
        text: 'Eski tezler dijital arşive aktarılmaktadır. Tezinizin ham veri ekinde üç ölçümün eksik olduğu görülmüştür. Ekleme yapmak ister misiniz?',
        choices: [
          { label: 'Ham veri eklensin', effects: { sayginlik: 2, sevilirlik: -1 } },
          { label: 'Arşiv olduğu gibi kalsın', effects: { sayginlik: -2 } },
        ],
      },
    ],
  },

  rakip: {
    ad: 'Ferit Kalaycı',
    unvan: 'Rakip akademisyen',
    bolum: 'docentlik',
    etiket: { arti: 'Ferit Kalaycı seni ciddiye aldı', eksi: 'Ferit Kalaycı bunu unutmayacak' },
    kartlar: [
      {
        id: 'tanidik-ferit-ortak', channel: 'inbox', from: 'Rektör Prof. Dr. Ferit Kalaycı',
        kosul: { tanidik: { rakip: 2 }, bayrakYok: ['yok.ferit_ortak_onerge'] },
        text: 'Üniversitelerimiz arasında ortak bir malzeme doktora programı önerilir. Not: bu kez hakem siz olun.',
        choices: [
          { label: 'Protokol hazırlansın', effects: { sayginlik: 5 } },
          { label: 'Senatoya sunulsun', effects: { sayginlik: 2, gelirSaniye: 60 } },
        ],
      },
      {
        id: 'tanidik-ferit-ortak-onerge', channel: 'inbox', from: 'Rektör Prof. Dr. Ferit Kalaycı',
        kosul: { tanidik: { rakip: 2 }, bayrak: ['yok.ferit_ortak_onerge'] },
        text: 'Üniversitelerimiz arasında ortak bir malzeme doktora programı önerilir; ikinci ortak önergemiz olur. Not: bu kez hakem siz olun.',
        choices: [
          { label: 'Protokol hazırlansın', effects: { sayginlik: 5 } },
          { label: 'Senatoya sunulsun', effects: { sayginlik: 2, gelirSaniye: 60 } },
        ],
      },
      {
        id: 'tanidik-ferit-siralama', channel: 'inbox', from: 'Kurumsal İletişim',
        kosul: { tanidikEnCok: { rakip: -1 } },
        text: "Prof. Kalaycı'nın üniversitesi bir sıralamada bizi bir basamak geçmiştir. Prof. Kalaycı basın bültenini 'bilginize' notuyla tarafınıza da iletmiştir.",
        choices: [
          { label: 'Tebrik yazısı gönderilsin', effects: { sayginlik: 2, sevilirlik: 1 } },
          { label: 'Bizim bültenimiz de hazırlansın', effects: { sayginlik: 1, post: { category: 'rektor', tone: 'olumsuz' } } },
        ],
      },
      {
        id: 'tanidik-ferit-tez', channel: 'inbox', from: 'Prof. Ferit Kalaycı',
        kosul: { kademe: { sinav: 'docentlik.hakem', kademe: ['parlak'] } },
        text: 'Doktora öğrencimin tez jürisinde bulunmanızı rica ederim. Raporunuzun sert olmasını özellikle isterim.',
        choices: [
          { label: 'Jüriye girilecektir', effects: { sayginlik: 4, sevilirlik: -1 } },
          { label: 'Takvim uygun değil', effects: { sayginlik: -1 } },
        ],
      },
    ],
  },

  mutevelli: {
    ad: 'Tarık Demirsoy',
    unvan: 'Sanayici, mütevelli üyesi',
    bolum: 'sabanci',
    etiket: { arti: 'Tarık Bey bunu deftere yazdı', eksi: "Tarık Bey'in gülümsemesi kısaldı" },
    kartlar: [
      {
        id: 'tanidik-demirsoy-bagis', channel: 'inbox', from: 'Demirsoy Seramik ve Refrakter A.Ş.',
        kosul: { tanidik: { mutevelli: 2 }, bayrakYok: ['tubitak.panel_puani'] },
        text: "İTÜ Metalurji'ye bir fırın laboratuvarı bağışlanması teklif edilir. Laboratuvara şirketimizin adının verilmesi rica olunur; tabela ölçüleri ektedir.",
        choices: [
          { label: 'Kabul, ad verilsin', effects: { gelirSaniye: 300, sayginlik: -1 } },
          { label: 'Kabul, ad verilmesin', effects: { sayginlik: 3, gelirSaniye: 120 } },
          { label: 'Teşekkür, ret', effects: { sayginlik: 1 } },
        ],
      },
      {
        id: 'tanidik-demirsoy-bagis-panel', channel: 'inbox', from: 'Demirsoy Seramik ve Refrakter A.Ş.',
        kosul: { tanidik: { mutevelli: 2 }, bayrak: ['tubitak.panel_puani'] },
        text: "İTÜ Metalurji'ye bir fırın laboratuvarı bağışlanması teklif edilir; laboratuvara şirketimizin adı rica olunur. Bu kez sıra değil, panel puanı; bunu da hesaba kattık.",
        choices: [
          { label: 'Kabul, ad verilsin', effects: { gelirSaniye: 300, sayginlik: -1 } },
          { label: 'Kabul, ad verilmesin', effects: { sayginlik: 3, gelirSaniye: 120 } },
          { label: 'Teşekkür, ret', effects: { sayginlik: 1 } },
        ],
      },
      {
        id: 'tanidik-demirsoy-arsa', channel: 'takvim', from: 'Tarık Demirsoy',
        kosul: { bayrak: ['tubitak.destek_sirasi'] },
        text: "Görüşme talebi. Konu: teknokentteki boş parsel. Not: 'Sıramızı hatırlarsınız.'",
        choices: [
          { label: 'Görüşülecek', effects: { gelirSaniye: 400, sevilirlik: -3, post: { category: 'skandal', tone: 'olumsuz' } } },
          { label: 'Parsel ihaleye çıksın', effects: { sayginlik: 3 } },
        ],
      },
      {
        id: 'tanidik-demirsoy-kemal', channel: 'inbox', from: 'Demirsoy Ar-Ge',
        kosul: { bayrak: ['sabanci.kemal_proje'] },
        text: "Kemal Ertan'ın önerisiyle İTÜ ile ortak bir refrakter laboratuvarı kurulması teklif edilir. Kemal Bey ayrıca 'fırın sabah yedide açılır' şartını eklemiştir.",
        choices: [
          { label: 'Protokol imzalansın', effects: { gelirSaniye: 200, sayginlik: 2 } },
          { label: 'Hukuk incelesin', effects: { sayginlik: 1 } },
        ],
      },
    ],
  },

  burokrat: {
    ad: 'Selahattin Güvenç',
    unvan: 'Bakanlık bürokratı',
    bolum: 'yok',
    etiket: { arti: 'Selahattin Bey bir kapıyı aralık bıraktı', eksi: 'Selahattin Bey kapıyı nazikçe kapattı' },
    kartlar: [
      {
        id: 'tanidik-selahattin-yazi', channel: 'inbox', from: 'Bakanlık',
        kosul: { tanidik: { burokrat: 2 } },
        text: "İlgi (a): telefon görüşmemiz. İlgi (b): ilgi (a). Ek bütçe talebiniz, ilgi (a)'da konuşulduğu üzere değerlendirmeye alınmıştır.",
        choices: [
          { label: 'Teşekkür yazısı gönderilsin', effects: { gelirSaniye: 180, sayginlik: 2 } },
          { label: 'Resmî yoldan gelsin', effects: { sayginlik: 3 } },
        ],
      },
      {
        id: 'tanidik-selahattin-liste', channel: 'inbox', from: 'İmzasız',
        kosul: { bayrak: ['yok.torpil_listesi'] },
        text: 'Ekte bir liste vardır. Liste resmî değildir. Resmî olmadığı için iade adresi yoktur.',
        choices: [
          { label: 'Listeyi okumadan imha edin', effects: { sayginlik: 3 } },
          { label: 'Listeyi dosyalayın', effects: { gelirSaniye: 200, sevilirlik: -4, post: { category: 'skandal', tone: 'olumsuz' } } },
        ],
      },
      {
        id: 'tanidik-selahattin-ders', channel: 'inbox', from: 'Selahattin Güvenç (E. Daire Başkanı)',
        kosul: { tanidik: { burokrat: 1 } },
        text: "Emekli oldum. İTÜ'de seçmeli bir ders vermeyi düşünüyorum: 'Kapılar ve koridorlar: kamu yönetimine giriş'.",
        choices: [
          { label: 'Ders açılsın', effects: { sevilirlik: 2, sayginlik: 2 } },
          { label: 'Dekanlığa yönlendirilsin', effects: { sayginlik: 1 } },
        ],
      },
    ],
  },

  gencArastirmaci: {
    ad: 'Defne Yalın',
    unvan: 'Genç araştırmacı',
    bolum: 'tubitak',
    etiket: { arti: 'Dr. Yalın bunu hatırlayacak', eksi: 'Dr. Yalın başka kapılara bakıyor' },
    kartlar: [
      {
        id: 'tanidik-defne-donus', channel: 'inbox', from: 'Metalurji ve Malzeme Mühendisliği Bölümü',
        kosul: { bayrak: ['tubitak.defne_gitti'], bayrakYok: ['tubitak.defne_on'] },
        text: "Yurt dışından dönen Dr. Defne Yalın öğretim üyeliğine başvurmuştur. Ön yazısında 'kapı açık bırakılmıştı' ifadesi geçmektedir.",
        choices: [
          { label: 'Kadro açılsın', effects: { sayginlik: 4, gelirSaniye: 120 } },
          { label: 'İlan dönemini beklesin', effects: { sayginlik: 1 } },
        ],
      },
      {
        id: 'tanidik-defne-donus-fotograf', channel: 'inbox', from: 'Metalurji ve Malzeme Mühendisliği Bölümü',
        kosul: { bayrak: ['tubitak.defne_gitti', 'tubitak.defne_on'] },
        text: "Yurt dışından dönen Dr. Defne Yalın öğretim üyeliğine başvurmuştur. Ön yazıda 'kapı açık bırakılmıştı' denmiş, Avrupa fonu fotoğrafı da eklenmiştir.",
        choices: [
          { label: 'Kadro açılsın', effects: { sayginlik: 4, gelirSaniye: 120 } },
          { label: 'İlan dönemini beklesin', effects: { sayginlik: 1 } },
        ],
      },
      {
        id: 'tanidik-defne-lab', channel: 'dm', from: "Defne Hoca'nın öğrencileri",
        kosul: { bayrak: ['tubitak.defne_kaldi'], bayrakYok: ['tubitak.defne_on'], tanidik: { gencArastirmaci: 2 } },
        text: "Hocam, Defne Hoca'nın laboratuvarı iki oda, biz on dört kişiyiz. Kraker stokumuz yeterli, oda yetmiyor.",
        choices: [
          { label: 'Boş derslik laboratuvara verilsin', effects: { sevilirlik: 6, gelirSaniye: -30, post: { category: 'ders', tone: 'olumlu' } } },
          { label: 'Dekanlık baksın', effects: { sevilirlik: -2 } },
        ],
      },
      {
        id: 'tanidik-defne-lab-fotograf', channel: 'dm', from: "Defne Hoca'nın öğrencileri",
        kosul: { bayrak: ['tubitak.defne_kaldi', 'tubitak.defne_on'], tanidik: { gencArastirmaci: 2 } },
        text: "Hocam, Defne Hoca'nın laboratuvarı iki oda, biz on dört kişiyiz. Avrupa fonu fotoğrafı duvarda; kraker stokumuz yeterli, oda yetmiyor.",
        choices: [
          { label: 'Boş derslik laboratuvara verilsin', effects: { sevilirlik: 6, gelirSaniye: -30, post: { category: 'ders', tone: 'olumlu' } } },
          { label: 'Dekanlık baksın', effects: { sevilirlik: -2 } },
        ],
      },
      {
        id: 'tanidik-defne-bor', channel: 'takvim', from: 'Dr. Defne Yalın',
        kosul: { bayrak: ['tubitak.revizyon'] },
        text: 'Bor katkılı kaplamanın ilk üretim hattı açılıyor. Yüzde 300 değil, yüzde 140. Yine de açılışta sizi görmek isterim.',
        choices: [
          { label: 'Açılışa gidilecek', effects: { sayginlik: 3, sevilirlik: 3 } },
          { label: 'Tebrik çiçeği gönderilsin', effects: { sevilirlik: 1 } },
        ],
      },
    ],
  },
};

/** Bütün tanıdık kartları (rektörlük olay havuzuna eklenir). */
export const TANIDIK_KARTLARI: TanidikKart[] = Object.values(TANIDIKLAR).flatMap((t) => t.kartlar);

/** Seçilen tanıdık kartının bayrağı: kart bu hayatta bir daha gelmez. */
export const tanidikKartBayragi = (id: string) => `rektor.${id}`;
