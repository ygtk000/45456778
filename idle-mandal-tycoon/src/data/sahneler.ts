import type { IsletmeId } from './isletme';
/**
 * Ana ekran sahneleri: Hasan masasının arkasında. Bütün sahneler 1000x1000 kare bir çerçevede kurulur;
 * konumlar bu çerçevenin yüzdesidir.
 *
 * Katmanlı sahne (Gemini brifi, GEMINI-BRIEF.md): görseller src/assets/katman/<evre>/ altında.
 *   hasan-<ruh hâli>.webp  Hasan, masasız, çerçeveyle aynı boyda (ruh hâline göre değişir)
 *   hasan-eylem.webp       ana eylemde kısa bir an gösterilen poz
 *   masa.webp              üstü boş masa, Hasan'ın önünde
 *   <nesne>.webp           masadaki her eşya ayrı; konumu ve davranışı aşağıda
 * Katmanlı sahnesi olmayan evrede chibi Hasan, CSS ile çizilen dönem masasının arkasında durur.
 */

/** Sahnede bir şeye dokununca ne olur. */
export type HotspotAction =
  | 'tikla' // bölümün ana eylemi (İmza at, Merak et...)
  | 'inbox'
  | 'telefon'
  | 'takvim'
  | 'portfoy' // işletme portföyü (dizüstü bilgisayar)
  | 'lamba'
  | 'tepki'; // yalnızca Hasan'ın kısa bir cümlesi

/** Çerçevenin yüzdesi olarak bir dikdörtgen: sol, sağ, üst, alt. */
export interface Alan {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

export interface Hotspot {
  id: string;
  label: string;
  action: HotspotAction;
  /** Yüzde: sol, üst, genişlik, yükseklik. */
  x: number;
  y: number;
  w: number;
  h: number;
  lines?: string[];
}

/** Nesnenin görselini seçerken bakılan anlık durum. */
export interface NesneDurum {
  lambaAcik: boolean;
  /** Kanal başına bekleyen iş sayısı. */
  bekleyen: { inbox: number; telefon: number; takvim: number };
}

export interface Nesne {
  id: string;
  label: string;
  /** Görsel adı (uzantısız) ya da duruma göre seçen işlev. */
  gorsel: string | ((d: NesneDurum) => string);
  /** Yatay merkez, tabanın dikey konumu ve genişlik (yüzde). Yükseklik görselin oranından gelir. */
  x: number;
  alt: number;
  w: number;
  action: HotspotAction;
  /** action 'tepki' için Hasan'ın cümleleri (sırayla döner). */
  lines?: string[];
  /** Yalnızca bu yükseltme alındıysa masada görünür. */
  yukseltme?: string;
  /** Üstüne yazılan metin (isimlik). */
  yazi?: string;
}

export interface SceneDef {
  /**
   * Ekranda her zaman görünmesi gereken bölge. Sahne bu bölgeyi ekrana sığdıracak kadar büyür,
   * dışında kalan kısım dar ekranda kırpılabilir. Alt kenarı ekranın altına oturur.
   */
  alan: Alan;
  /** Nesnelerin arkasında kalan tıklama bölgeleri (Hasan, masa). */
  hotspots: Hotspot[];
  /** Katmanlı sahnede masadaki nesneler; arkadan öne (alt değerine göre) çizilir. */
  nesneler?: Nesne[];
}

const tepsi = (d: NesneDurum) => (d.bekleyen.inbox >= 3 ? 'tepsi-dolu' : d.bekleyen.inbox > 0 ? 'tepsi-yari' : 'tepsi-bos');

export const SCENES: Record<number, SceneDef> = {
  8: {
    alan: { x0: 14, x1: 86, y0: 5, y1: 89 },
    hotspots: [
      { id: 'hasan', label: 'Hasan', action: 'tikla', x: 24, y: 4, w: 52, h: 56 },
      { id: 'masa', label: 'Masa', action: 'tikla', x: 8, y: 66, w: 84, h: 22 },
    ],
    nesneler: [
      { id: 'lamba', label: 'Masa lambası', gorsel: (d) => (d.lambaAcik ? 'lamba-acik' : 'lamba-kapali'), x: 19, alt: 65, w: 11, action: 'lamba' },
      {
        id: 'kitaplar',
        label: 'Kitaplar',
        gorsel: 'kitaplar',
        x: 82,
        alt: 64.5,
        w: 10,
        action: 'tepki',
        lines: ['Bunların hepsini okudum. Çoğunu.', 'Metalurji el kitabı. Hâlâ en iyi uyku ilacı.', 'Bir gün emekli olunca tekrar okuyacağım.'],
      },
      {
        id: 'ari',
        label: 'Arı biblosu',
        gorsel: 'ari',
        x: 22,
        alt: 64.5,
        w: 5,
        action: 'tepki',
        lines: ['Vızzz. Arı da İTÜ’lü, çalışkan.', 'Bal yapmıyor ama moral yapıyor.', 'Mezunlardan hediye.'],
      },
      {
        id: 'flama',
        label: 'Öğrenci konseyi hediyesi',
        gorsel: 'flama',
        x: 77,
        alt: 64.5,
        w: 8,
        action: 'tepki',
        yukseltme: 'ogrenci-konseyi',
        lines: ['Konseyin hediyesi. Kupayı neden verdiler, hâlâ bilmiyorum.', 'Simitler de güzeldi.'],
      },
      { id: 'takvim', label: 'Takvim', gorsel: 'takvim', x: 68, alt: 67.5, w: 7, action: 'takvim' },
      { id: 'laptop', label: 'Portföy (dizüstü bilgisayar)', gorsel: 'laptop', x: 32, alt: 66, w: 10, action: 'portfoy' },
      {
        id: 'cay',
        label: 'Çay',
        gorsel: 'cay',
        x: 28,
        alt: 70,
        w: 5.5,
        action: 'tepki',
        lines: ['Nurten Hanım’ın çayı. Tavşan kanı.', 'Üçüncü çay. Belki dördüncü.', 'Çay soğumuş. Toplantı uzamış demek.'],
      },
      {
        id: 'zil',
        label: 'Masa zili',
        gorsel: 'zil',
        x: 21,
        alt: 72.5,
        w: 7,
        action: 'tepki',
        yukseltme: 'ozel-kalem',
        lines: ['Dıın! Nurten Hanım geliyor.', 'Özel kalem hazır, efendim.'],
      },
      {
        id: 'hokka',
        label: 'Islak imza seti',
        gorsel: 'hokka',
        x: 33.5,
        alt: 71,
        w: 5.5,
        action: 'tepki',
        yukseltme: 'islak-imza',
        lines: ['Islak imza, kuru imzadan iyidir.', 'Mürekkep lacivert. Mavi değil, lacivert.'],
      },
      { id: 'telefon', label: 'Telefon', gorsel: (d) => (d.bekleyen.telefon > 0 ? 'telefon-yanik' : 'telefon-sonuk'), x: 39, alt: 72.5, w: 6.5, action: 'telefon' },
      { id: 'sumen', label: 'İmza bekleyen evrak', gorsel: 'sumen', x: 50, alt: 71, w: 18, action: 'tikla' },
      {
        id: 'e-imza',
        label: 'E-imza okuyucu',
        gorsel: 'e-imza',
        x: 62,
        alt: 71.5,
        w: 6.5,
        action: 'tepki',
        yukseltme: 'e-imza',
        lines: ['E-imza: imza atmanın en az romantik hâli.', 'PIN’i Nurten Hanım biliyor. Ben bilmiyorum.'],
      },
      { id: 'tepsi', label: 'Gelen evrak', gorsel: tepsi, x: 79, alt: 71, w: 11, action: 'inbox' },
      {
        id: 'isimlik',
        label: 'İsimlik',
        gorsel: 'isimlik',
        x: 50,
        alt: 76.5,
        w: 15,
        action: 'tepki',
        yazi: 'Prof. Dr. Hasan Mandal',
        lines: ['Unvanlar uzun, isimlik kısa.', 'Rektör. Hâlâ alışamadım.'],
      },
    ],
  },
};

export const YEDEK_SAHNE: SceneDef = {
  alan: { x0: 14, x1: 86, y0: 4, y1: 97 },
  hotspots: [
    { id: 'hasan', label: 'Hasan', action: 'tikla', x: 22, y: 6, w: 56, h: 56 },
    { id: 'masa', label: 'Masa', action: 'tikla', x: 6, y: 58, w: 88, h: 36 },
  ],
};

/**
 * Prolog evrelerinin oda sahneleri (evre 0–7): her evrede iki görsel var.
 *   oda.webp   oda ve masası, masadaki eşyalarla tek resim (9:16 dikey)
 *   hasan.webp Hasan, magenta arka planı silinmiş kare görsel
 * Hasan, odanın önüne konur ve masanın arka kenarının altı gizlenir; böylece masanın arkasında durur.
 * Eşyalar resmin parçasıdır; üstlerinde görünmez tıklama bölgeleri vardır.
 */
export interface OdaNesne {
  id: string;
  label: string;
  /** Oda görselinin yüzdesi: sol, üst, genişlik, yükseklik. */
  x: number;
  y: number;
  w: number;
  h: number;
  lines: string[];
  /** İşletme odalarında: dokununca açılan panel (yoksa Hasan'ın cümlesi). */
  panel?: string;
}

export interface OdaSahnesi {
  /** Masa üstünün arka kenarı: oda görselinin yüksekliğinin oranı. */
  masa: number;
  /** Masa üstünün ön kenarı (oran); ana eylem bölgesi buraya kadar uzanır. */
  masaOn: number;
  /** Hasan karesinde masanın arka kenarına oturan çizgi (oran); altı gizlenir. */
  kes: number;
  /** Hasan karesinde başın tepesi (oran); kafa üst göstergelerin altında kalsın diye. */
  bas: number;
  /** Hasan karesinin oda genişliğine oranı (varsayılan 0.92); çocuk daha küçük durur. */
  olcek?: number;
  nesneler: OdaNesne[];
}

export const ODA_SAHNELERI: Record<number, OdaSahnesi> = {
  0: {
    masa: 0.6,
    masaOn: 0.665,
    kes: 0.72,
    bas: 0.14,
    olcek: 0.78,
    nesneler: [
      { id: 'radyo', label: 'Radyo', x: 18, y: 52, w: 22, h: 10, lines: ['Radyoda haberler: yine bilim insanları bir şey bulmuş.', 'Bu radyonun içini bir açsam, nasıl konuşuyor anlarım.', 'Ajans saati! Herkes sussun.'] },
      { id: 'cay', label: 'Çay', x: 10, y: 57, w: 13, h: 8, lines: ['Annemin çayı, demi tam kıvamında.', 'Çay içmeden merak etmek olmaz.'] },
      { id: 'bilye', label: 'Bilyeler', x: 72, y: 59, w: 15, h: 6.5, lines: ['Camın içindeki renkler oraya nasıl girmiş?', 'Bilyeler neden hep yokuş aşağı kaçar?', 'Mahallenin en iyi bilyecisi benim.'] },
    ],
  },
  1: {
    masa: 0.649,
    masaOn: 0.73,
    kes: 0.7,
    bas: 0.09,
    nesneler: [
      { id: 'saat', label: 'Çalar saat', x: 15, y: 59, w: 13, h: 9, lines: ['Sınava kaç gün kaldı? Sayma, çöz.', 'Bu saat her sabah beşte çalıyor.', 'Beş dakika daha… Hayır, soru çözülecek.'] },
      { id: 'kalemlik', label: 'Kalem kutusu', x: 21, y: 67, w: 17, h: 6.5, lines: ['Üç kalem, iki silgi. Yedekli gidiyoruz.', 'Kalemin ucu bitti, moral bitmedi.'] },
      { id: 'optik', label: 'Optik form', x: 66, y: 65.5, w: 24, h: 8, lines: ['Kodlamayı kurşun kalemle yap, tükenmezle değil!', 'Bu daireleri rüyamda görüyorum.', 'Boş bırakmak da bir cevaptır. Ama kötü bir cevap.'] },
    ],
  },
  2: {
    masa: 0.619,
    masaOn: 0.7,
    kes: 0.68,
    bas: 0.13,
    nesneler: [
      { id: 'mikroskop', label: 'Mikroskop', x: 12, y: 51.5, w: 24, h: 16.5, lines: ['Tane sınırları hiç bu kadar güzel görünmemişti.', 'Bir bakayım: çelik mi, şans mı?'] },
      { id: 'pota', label: 'Pota', x: 65, y: 57.5, w: 13, h: 7.5, lines: ['Bin iki yüz derece. Dokunma!', 'Metal eriyince her şey mümkün.'] },
      { id: 'numuneler', label: 'Numuneler', x: 70, y: 64.5, w: 22, h: 5.5, lines: ['Bu numuneyi ben döktüm, ben parlattım.', 'Hepsi etiketli, hiçbiri karışmayacak.'] },
    ],
  },
  3: {
    masa: 0.633,
    masaOn: 0.7,
    kes: 0.7,
    bas: 0.02,
    nesneler: [
      { id: 'bilgisayar', label: 'Bilgisayar', x: 15, y: 54.5, w: 24, h: 14.5, lines: ['Hesap bitince sabaha bakarız.', 'Disket doldu, tezin yarısı içinde.', 'Yeşil yazılar gözüme kazındı.'] },
      { id: 'kupa', label: 'Çay kupası', x: 8, y: 63, w: 11, h: 6.5, lines: ['İngilizler çaya süt koyuyor. Alışıyorum…', 'Bu kupa ince belli bardağın yerini tutmaz.'] },
      { id: 'seramik', label: 'Seramik numuneler', x: 68, y: 62.5, w: 23, h: 7, lines: ['Seramik kırılgandır ama sabırlı ellerde değil.', 'Fırından çıkınca ne olduğuna bakacağız.', 'Danışmanım bunu görünce çok sevinecek.'] },
    ],
  },
  4: {
    masa: 0.659,
    masaOn: 0.7,
    kes: 0.7,
    bas: 0.02,
    nesneler: [
      { id: 'tepegoz', label: 'Tepegöz', x: 11, y: 54, w: 22, h: 16.5, lines: ['Asetat ters dönmüş, kimse söylemedi mi?', 'Tepegöz ısınınca ders de ısınır.'] },
      { id: 'tebesir', label: 'Tebeşir kutusu', x: 61, y: 65, w: 12, h: 5.5, lines: ['Tebeşir tozu, hocalığın parfümüdür.', 'Bir kutu daha bitti, bir dönem daha geçti.'] },
      { id: 'kagitlar', label: 'Sınav kâğıtları', x: 73, y: 65, w: 17, h: 6.5, lines: ['Kırk kâğıt daha. Kırmızı kalem, dayan.', 'Bu cevabı kim kimden kopyaladı acaba?', 'Not itirazı olan kapıya sıra olsun.'] },
    ],
  },
  5: {
    masa: 0.616,
    masaOn: 0.69,
    kes: 0.7,
    bas: 0.02,
    nesneler: [
      { id: 'laptop', label: 'Dizüstü bilgisayar', x: 15, y: 56, w: 23, h: 8.5, lines: ['Toplantı davetleri yağıyor.', 'E-posta kutusu yine taştı.'] },
      { id: 'telefon', label: 'Masa telefonu', x: 7, y: 62, w: 16, h: 8.5, lines: ['Dekanlık hatta, rektörlük beklemede.', 'Bir toplantı daha mı? Tabii, gelirim.'] },
      { id: 'bitki', label: 'Saksı bitkisi', x: 76, y: 58, w: 12, h: 8.5, lines: ['Bu bitki ofisin en sakin üyesi.', 'Ben sulamayı unutsam da sekreterim unutmuyor.'] },
    ],
  },
  6: {
    masa: 0.618,
    masaOn: 0.67,
    kes: 0.72,
    bas: 0.03,
    nesneler: [
      { id: 'bayrak', label: 'Masa bayrağı', x: 10, y: 54.5, w: 11, h: 12, lines: ['Devlet ciddiyeti masadan başlar.', 'Bayrak dimdik, mevzuat yerli yerinde.'] },
      { id: 'cay', label: 'Çay', x: 21, y: 59.5, w: 9, h: 6, lines: ['Ankara\'nın çayı da güzelmiş.', 'Bir çay daha, bir yönetmelik daha.'] },
      { id: 'muhur', label: 'Istampa ve mühür', x: 70, y: 60, w: 17, h: 6.5, lines: ['Mühürsüz evrak, evrak değildir.', 'Bir mühür, yüz üniversite.', 'Pat! Bir genelge daha yürürlükte.'] },
    ],
  },
  7: {
    masa: 0.653,
    masaOn: 0.7,
    kes: 0.72,
    bas: 0.03,
    nesneler: [
      { id: 'tablet', label: 'Tablet', x: 12, y: 61, w: 14, h: 7.5, lines: ['Grafikler yukarı gidiyor, ben memnunum.', 'Bu çeyrekte proje sayısı rekor.'] },
      { id: 'kahve', label: 'Kahve', x: 25, y: 65, w: 10, h: 5, lines: ['Kahve çay kadar olmasa da idare eder.', 'Kahve bitti, proje bitmedi.'] },
      { id: 'uydu', label: 'Uydu maketi', x: 70, y: 57, w: 22, h: 10.5, lines: ['Bir gün bunun gerçeğini fırlatacağız.', 'Uzayın yolu Ankara\'dan geçer.'] },
    ],
  },
};

/**
 * İşletme odaları (Aşama 3): src/assets/katman/<işletme>/oda.webp ve hasan.webp.
 * Hasan ayakta, iş kıyafetiyle tezgâhının arkasında; eşyaların bir kısmı paneli açar.
 */
export const ISLETME_ODALARI: Partial<Record<IsletmeId, OdaSahnesi>> = {
  kantin: {
    masa: 0.637,
    masaOn: 0.703,
    kes: 0.66,
    bas: 0.02,
    nesneler: [
      { id: 'mutfak', label: 'Mutfak', x: 12, y: 12, w: 58, h: 18, panel: 'mutfak', lines: [] },
      { id: 'tahta', label: 'Menü tahtası', x: 83, y: 11, w: 17, h: 31, panel: 'menu', lines: [] },
      { id: 'vitrin', label: 'Vitrin', x: 0, y: 36, w: 22, h: 24, lines: ['Simitler sabah altıda geldi. Hâlâ sıcak.', 'Poğaça mı simit mi? İkisi de.', 'Vitrin dolu, gönül rahat.'] },
      { id: 'kasa', label: 'Yazar kasa', x: 6, y: 58, w: 20, h: 11, panel: 'sube', lines: [] },
      { id: 'semaver', label: 'Semaver', x: 76, y: 50, w: 18, h: 19, lines: ['Semaver kaynıyor. Kantinin kalbi burada atar.', 'Çay tavşan kanı, bardak ince belli.', 'Bu semaver rektörlükten daha eski.'] },
      { id: 'bardaklar', label: 'Çay bardakları', x: 64, y: 64, w: 13, h: 6, lines: ['Bir çay da bana, hesaba yaz.', 'Tabaklar hazır, kaşıklar şıngırdıyor.'] },
    ],
  },
  arsa: {
    masa: 0.675,
    masaOn: 0.737,
    kes: 0.66,
    bas: 0.04,
    nesneler: [
      { id: 'harita', label: 'İstanbul haritası', x: 0, y: 13, w: 17, h: 27, panel: 'harita', lines: [] },
      { id: 'pencere', label: 'Pencere', x: 72, y: 12, w: 28, h: 42, lines: ['Boğaz manzarası. Kira artırmak için iyi bir sebep.', 'Şu vinçlerin yarısı bizim olacak.', 'Köprüye bakınca aklıma yeni bir parsel geliyor.'] },
      { id: 'raf', label: 'Planlar ve vinç maketi', x: 0, y: 40, w: 20, h: 12, panel: 'arsa-arge', lines: [] },
      { id: 'saksi', label: 'Saksı', x: 18, y: 43, w: 13, h: 22, lines: ['Bu bitki de kira ödese ne güzel olurdu.', 'Ofise yeşil, cebe yeşil.'] },
      { id: 'kitaplar', label: 'Tapu defterleri', x: 11, y: 65, w: 20, h: 8, lines: ['Tapu defterleri. Her sayfa bir parsel.', 'İmar kanunu. Okudum, anladım, uyguladım.'] },
      { id: 'maket', label: 'Bina maketi', x: 69, y: 63, w: 20, h: 9, panel: 'harita', lines: [] },
    ],
  },
  ciftlik: {
    masa: 0.678,
    masaOn: 0.765,
    kes: 0.72,
    bas: 0.03,
    nesneler: [
      { id: 'mevsim', label: 'Mevsim levhası', x: 17, y: 27, w: 14, h: 10, panel: 'tarla', lines: [] },
      { id: 'kapi', label: 'Tarlalar', x: 65, y: 26, w: 25, h: 27, panel: 'tarla', lines: [] },
      { id: 'aletler', label: 'Tırmık ve kürek', x: 0, y: 25, w: 9, h: 18, lines: ['Bu kürek akademik kariyerimden daha ağır.', 'Toprak sabırlıdır. Ben de öyle olmaya çalışıyorum.'] },
      { id: 'tavuklar', label: 'Tavuklar', x: 2, y: 53, w: 24, h: 9, panel: 'hayvan', lines: [] },
      { id: 'sepet', label: 'Sepet', x: 9, y: 61, w: 24, h: 11, panel: 'silo', lines: [] },
      { id: 'guguk', label: 'Süt güğümü', x: 70, y: 61, w: 11, h: 10, panel: 'hayvan', lines: [] },
      { id: 'cuval', label: 'Tahıl çuvalı', x: 79, y: 65, w: 13, h: 9, panel: 'silo', lines: [] },
    ],
  },
  yurt: {
    masa: 0.615,
    masaOn: 0.68,
    kes: 0.72,
    bas: 0.06,
    nesneler: [
      { id: 'pencere', label: 'Pencere', x: 10, y: 7.5, w: 35, h: 24, lines: ['Avluda öğrenciler. Biri yine anahtarını unutmuş.', 'Bahar geldi, kira da geldi.', 'Kampüse beş dakika. İlanda öyle yazıyor.'] },
      { id: 'posta', label: 'Posta gözleri', x: 8, y: 34, w: 33, h: 16.5, lines: ['Anneden koli geldi. İçinde kesin sarma var.', 'Yine bir sürü kargo. Hepsi indirimden.', 'Posta gözü 214: üç aydır kimse almıyor.'] },
      { id: 'pano', label: 'İlan panosu', x: 60, y: 34, w: 15, h: 12, panel: 'yurt-hizmet', lines: [] },
      { id: 'takvim', label: 'Akademik takvim', x: 86.5, y: 33.5, w: 13.5, h: 14, lines: ['Vize haftası: yurt sessiz, çay ocağı dolu.', 'Kayıt dönemi yaklaşıyor, odalar kapışılır.', 'Yaz okulu da bir dönemdir. Kira da öyle.'] },
      { id: 'maket', label: 'Yurt maketi', x: 8, y: 57.5, w: 26, h: 9.5, panel: 'yurt-oda', lines: [] },
      { id: 'kutu', label: 'Şikâyet kutusu', x: 74, y: 57, w: 12, h: 7.5, panel: 'yurt-hizmet', lines: [] },
      { id: 'zil', label: 'Resepsiyon zili', x: 83, y: 62.5, w: 8, h: 4.5, lines: ['Ding! Buyurun, oda mı bakmıştınız?', 'Ding! Sıcak su yine mi gitti?'] },
    ],
  },
  seramik: {
    masa: 0.665,
    masaOn: 0.72,
    kes: 0.76,
    bas: 0.06,
    nesneler: [
      { id: 'gosterge', label: 'Sıcaklık göstergesi', x: 12, y: 17, w: 21, h: 11.5, panel: 'firin', lines: [] },
      { id: 'firin', label: 'Fırın', x: 0, y: 32, w: 27, h: 30, panel: 'firin', lines: [] },
      { id: 'raf', label: 'Raflar', x: 75, y: 20, w: 25, h: 45, panel: 'seramik-arge', lines: [] },
      { id: 'cark', label: 'Çömlek çarkı', x: 20, y: 60.5, w: 15, h: 9.5, lines: ['Malzeme bilimi otuz yıl, çömlek çarkı ilk gün.', 'Biraz yamuk oldu. Buna el yapımı denir.', 'Kil sabırlıdır. Fırın değil.'] },
      { id: 'cini', label: 'Çini yığını', x: 10, y: 68.5, w: 17, h: 5, lines: ['Lale deseni. Dört yüz yıldır modası geçmedi.', 'Kobalt mavisi doğru tutmuş.'] },
      { id: 'pano', label: 'Sipariş panosu', x: 69, y: 59.5, w: 15, h: 10, panel: 'siparis', lines: [] },
    ],
  },
  teknokent: {
    masa: 0.623,
    masaOn: 0.685,
    kes: 0.75,
    bas: 0.06,
    nesneler: [
      { id: 'beyaz-tahta', label: 'Toplantı odası', x: 0, y: 34, w: 30, h: 24, lines: ['Tahtada bir iş modeli. Oklar her yere gidiyor.', 'Bu odada her hafta bir unicorn doğuyor. Sonra ölüyor.', 'Toplantı uzadı. Pivot ediyorlar.'] },
      { id: 'ekran', label: 'Demo day ekranı', x: 74.5, y: 35, w: 25.5, h: 15.5, panel: 'girisim', lines: [] },
      { id: 'bitki', label: 'Sarmaşık', x: 8, y: 0, w: 22, h: 15, lines: ['Ofisteki tek organik büyüme.', 'Bunu da biri sulasa.'] },
      { id: 'laptoplar', label: 'Girişim masası', x: 9, y: 59, w: 30, h: 8.5, panel: 'girisim', lines: [] },
      { id: 'kupa', label: 'Kupa', x: 80, y: 58.5, w: 10, h: 6.5, panel: 'teknokent-arge', lines: [] },
      { id: 'patent', label: 'Patent dosyası', x: 69, y: 64, w: 15, h: 4, panel: 'patent', lines: [] },
    ],
  },
  uzay: {
    masa: 0.625,
    masaOn: 0.76,
    kes: 0.7,
    bas: 0.06,
    nesneler: [
      { id: 'ekran', label: 'Fırlatma ekranı', x: 29, y: 13, w: 42, h: 10, panel: 'firlatma', lines: [] },
      { id: 'temiz-oda', label: 'Temiz oda', x: 0, y: 23.5, w: 26, h: 35, panel: 'uzay-arge', lines: [] },
      { id: 'rampa', label: 'Roket', x: 74, y: 12, w: 26, h: 44, lines: ['Yüz metre boy, yüz milyon parça. Biri gevşek olmasın.', 'Isı kalkanı bizim fabrikadan. İçim rahat.', 'Bir gün buradan Ay\'a çay gönderilecek.'] },
      { id: 'parcalar', label: 'Parça rafı', x: 9, y: 64.5, w: 25, h: 10.5, panel: 'hat', lines: [] },
      { id: 'maket', label: 'Roket maketi', x: 70, y: 56.5, w: 18, h: 18.5, panel: 'firlatma', lines: [] },
    ],
  },
};
