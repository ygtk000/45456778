/**
 * Rektörlük verisi: rektör "bölümü", görev kanalları ve olay kartları.
 * Metinler resmi dil + ironi; öğrenci DM'leri öğrenci ağzıyla.
 */
import type { ChapterDef, StatKey } from './prolog';
import type { IzId, Kosul } from './hikaye/tipler';

export const ASISTAN = 'Özel Kalem Müdürü Nurten Hanım';

/** Nurten Hanım'ın giriş sayfasının değişmeyen başı ve varsayılan son cümlesi (bkz. `NURTEN_CUMLELERI`). */
export const NURTEN_BAS = `${ASISTAN} kapıyı çalar: "Hoş geldiniz efendim. Gelen kutunuz, telefonunuz ve takviminiz hazır.`;
export const NURTEN_VARSAYILAN = 'Üçü de dolmaya meyilli.';

export const RECTOR_CHAPTER: ChapterDef = {
  id: 'rektor',
  title: 'İTÜ Rektörlüğü',
  stage: 8,
  clickLabel: 'İmza at',
  goal: 0,
  endless: true,
  intro: [
    'Ayazağa Yerleşkesi, Rektörlük binası. Masa geniş, evrak yığını daha geniş.',
    `${NURTEN_BAS} ${NURTEN_VARSAYILAN}"`,
  ],
  outro: [],
  upgrades: [
    { id: 'islak-imza', name: 'Islak imza seti', desc: 'Dolma kalem, yedek kartuş.', kind: 'click', amount: 5e9, baseCost: 1e12, growth: 1.45 },
    { id: 'ozel-kalem', name: 'Özel kalem ekibi', desc: 'Evrak sizden önce okunur.', kind: 'auto', amount: 3e10, baseCost: 2e12, growth: 1.5 },
    {
      id: 'e-imza', name: 'E-imza altyapısı', desc: 'Evrak artık dosya değil, bildirim.', kind: 'auto', amount: 2e11, baseCost: 1.5e13, growth: 1.55,
      requires: { stat: 'sayginlik', min: 60 },
    },
    {
      id: 'ogrenci-konseyi', name: 'Öğrenci konseyi buluşmaları', desc: 'Her ay, çay ve simit eşliğinde.', kind: 'auto', amount: 2e11, baseCost: 1.5e13, growth: 1.55,
      requires: { stat: 'sevilirlik', min: 60 },
    },
  ],
  ready: true,
};

/**
 * Nurten Hanım'ın giriş cümlesi (hikâye defteri 6.2): rektörlük girişinin ikinci sayfasının başı aynı
 * kalır, son cümlesi yaşanan yola göre değişir. İlk uyan seçilir; hiçbiri uymazsa `NURTEN_VARSAYILAN`.
 */

export interface NurtenCumlesi {
  id: string;
  /** Bütün alanları sağlanmalı. */
  kosul?: Kosul;
  /**
   * "Ya da" koşulları: verilmişse en az biri tutmalı. `enYuksekIz`, eşitlikte merak, çevre, hırs,
   * disiplin sırasıyla en yüksek pozitif izdir; `bayrak` listesindeki bayraklardan biri de yeter.
   */
  veya?: { enYuksekIz?: IzId; bayrak?: string[] };
  cumle: string;
  /** Bayrak varsa cümleye eklenen ikinci cümle. */
  ek?: { bayrak: string; metin: string };
}

export const NURTEN_CUMLELERI: NurtenCumlesi[] = [
  { id: 'N1', kosul: { vicdanEnCok: -4 }, cumle: 'Gelen kutunuzda imzasız bir zarf var; açmadım. Siz de açmayın derim.' },
  {
    id: 'N3', kosul: { bayrak: ['eskisehir.ansiklopedi_iade_yok'], bayrakYok: ['lise.cilt_iade', 'docentlik.cilt_iade'] },
    cumle: "Bir de kargo geldi: bir ansiklopedi takımı, MA–ME cildi hariç. Notta 'takımı tamamlayın' yazıyor.",
    ek: { bayrak: 'lise.tercih_cilt', metin: 'Hangi cildin eksik olduğunu sizin bileceğiniz söylendi.' },
  },
  {
    id: 'N12', veya: { bayrak: ['yok.liste_gundem', 'yok.yonetmelik_duzeltildi'] },
    cumle: 'Mevzuat birimimiz size bir teşekkür yazısı hazırlamış; yazıda tek bir çelişki yok, gurur duyuyorlar.',
  },
  {
    id: 'N13', kosul: { bayrak: ['tubitak.butun_dosyalar'] }, veya: { enYuksekIz: 'merak' },
    cumle: 'Rektörlüğün bütün bekleyen dosyalarını masanıza koydum; istediğinizi duydum. Masa da duydu.',
  },
  { id: 'N14', kosul: { bayrak: ['tubitak.bakanlik_cayi'] }, cumle: 'Bakanlıktan aradılar, çayınızı nasıl içtiğinizi sordular. Ben de bilmiyorum dedim; doğruydu.' },
  { id: 'N15', kosul: { bayrak: ['tubitak.hata_aciklandi'] }, cumle: 'Basın biriminiz, hata kabul eden ilk açıklamanızı çerçeveletmiş. Yerini siz seçecekmişsiniz.' },
  {
    id: 'N8', veya: { bayrak: ['odtu.kantin_isi', 'sabanci.kantin_oturumu'] },
    cumle: 'Kantin işletmecisi bir tost bırakmış; zam talebinden önce olduğunu özellikle belirtti.',
  },
  { id: 'N9', kosul: { bayrak: ['newcastle.pike_dostlugu'] }, cumle: 'Çayınız hazır; sütlü. Neden sütlü istediğinizi sormayacağım.' },
  {
    id: 'N5', kosul: { bayrak: ['eskisehir.luletasi'] },
    cumle: 'Masanıza bir lületaşı parçası koydum; eşyalarınızın arasından çıktı.',
    ek: { bayrak: 'newcastle.sepiyolit', metin: "Etiketinde 'sepiyolit' yazıyor; ne demek olduğunu sizden öğreneceğim." },
  },
  { id: 'N10', kosul: { bayrak: ['docentlik.ogrenci_adlari'] }, cumle: 'Kapıda eski öğrencileriniz var. Hepsi adlarını sizin hatırlayacağınızdan emin.' },
  { id: 'N11', kosul: { bayrak: ['yok.mevzuat_ustasi'] }, cumle: "Mevzuat klasörleriniz yerleştirildi; 2547'yi en üste koydum, bildiğinizi biliyorum." },
  { id: 'N7', kosul: { bayrak: ['sabanci.bagis_burs'] }, cumle: 'Burs komisyonu ilk toplantısını sizinle yapmak istiyor; gündemde yalnız bir madde var: daha çok burs.' },
  { id: 'N2', veya: { enYuksekIz: 'merak' }, cumle: 'Kütüphane size bir okuma salonu anahtarı göndermiş; gece de geçerliymiş.' },
  { id: 'N4c', veya: { enYuksekIz: 'cevre' }, cumle: 'Kapıda sizi tebrike gelen bir kuyruk var. Bir kısmını ben tanıyorum, büyük kısmını siz.' },
  { id: 'N4', veya: { enYuksekIz: 'hirs', bayrak: ['tubitak.basin'] }, cumle: 'Basın bülteniniz hazır efendim. Henüz bir şey yapmadınız ama bülten hazır.' },
  { id: 'N4d', veya: { enYuksekIz: 'disiplin' }, cumle: 'Takviminizi on beş dakikalık dilimlere böldüm; eski bir alışkanlığınız olduğunu duydum.' },
  { id: 'N6', kosul: { bayrak: ['lise.derece'] }, cumle: 'Odanızda eski bir gazete kupürü buldum; bez torbanın içindeydi.' },
];

export type Channel = 'inbox' | 'dm' | 'takvim';

export interface ChannelConfig {
  label: string;
  /** Kanal dolunca özel kalem müdürünün söylediği cümle. */
  fullNotice: string;
  /** Yeni olay aralığı (saniye). Küçük bir rastgele sapma eklenir. */
  intervalSeconds: number;
  /** Kuyruk kapasitesi: dolunca yeni olay gelmez (dolan depo). */
  cap: number;
  /** Takvim gibi süreli kanallarda olayın ömrü (saniye). */
  lifetimeSeconds?: number;
}

export const CHANNELS: Record<Channel, ChannelConfig> = {
  inbox: { label: 'Gelen kutusu', fullNotice: 'Efendim, gelen kutunuz doldu. Yeni yazılar kapıda bekliyor.', intervalSeconds: 240, cap: 6 },
  dm: { label: 'Öğrenci DM', fullNotice: 'Efendim, öğrencilerden okunmamış çok mesaj var. Yenileri sıraya giriyor.', intervalSeconds: 180, cap: 6 },
  takvim: { label: 'Takvim', fullNotice: 'Efendim, takviminiz doldu. Yeni görüşme talepleri bekletiliyor.', intervalSeconds: 1200, cap: 3, lifetimeSeconds: 7200 },
};

/** Rektörlüğe geçince ilk olayların gelme gecikmesi (saniye). */
export const FIRST_EVENT_DELAY_SECONDS = 20;

/** Takvimde kaçırılan toplantının saygınlık bedeli. */
export const MISSED_MEETING_PENALTY = 2;

/** Sosyal medya gönderisi tetikleyici etiketi. */
/** skandal, yurt, holding: yalnızca olaylarla tetiklenir, rastgele gündemde çıkmaz. */
export type PostCategory = 'kantin' | 'ders' | 'kampus' | 'rektor' | 'skandal' | 'yurt' | 'holding';

export interface Effects {
  sevilirlik?: number;
  sayginlik?: number;
  /** Ödül: o anki saniyelik Bilgi kazancının bu kadar saniyesi. */
  gelirSaniye?: number;
  /** Bu seçim sosyal medyada bir öğrenci gönderisi doğurur. */
  post?: { category: PostCategory; tone: 'olumlu' | 'olumsuz' };
}

export interface Choice {
  label: string;
  effects: Effects;
}

export interface EventDef {
  id: string;
  channel: Channel;
  from: string;
  text: string;
  choices: Choice[];
  /** Bu olay yalnızca stat bu değerin üstündeyken gelir. */
  requires?: { stat: StatKey; min: number };
}

export const EVENTS: EventDef[] = [
  // --- Gelen kutusu: resmi yazışmalar ---
  {
    id: 'butce-revizyonu', channel: 'inbox', from: 'Strateji Daire Başkanlığı',
    text: 'Bütçe revizyonu hakkında: ilgi (a) yazı ile ilgi (b) yazının birbirini tuttuğu görülmüş olup ilgi (c) yazı beklenmektedir.',
    choices: [
      { label: 'Onaylanmıştır', effects: { sayginlik: 3, gelirSaniye: 120 } },
      { label: 'İlgi (c) yazıyı bekleyin', effects: { sayginlik: -1, gelirSaniye: 30 } },
    ],
  },
  {
    id: 'kantin-zammi', channel: 'inbox', from: 'Sağlık Kültür ve Spor Daire Başkanlığı',
    text: 'Kantin işletmecisi tost fiyatına %40 zam talep etmektedir. Gerekçe: peynir.',
    choices: [
      { label: 'Zam reddedilsin', effects: { sevilirlik: 5, sayginlik: -2, post: { category: 'kantin', tone: 'olumlu' } } },
      { label: 'Uygun görülmüştür', effects: { sevilirlik: -6, gelirSaniye: 300, post: { category: 'kantin', tone: 'olumsuz' } } },
      { label: '%15 ile uzlaşılsın', effects: { sevilirlik: -1, sayginlik: 2, gelirSaniye: 100 } },
    ],
  },
  {
    id: 'akreditasyon', channel: 'inbox', from: 'Kalite Koordinatörlüğü',
    text: 'Akreditasyon ziyareti öncesi tüm birimlerin öz değerlendirme raporu istenmektedir. Rapor sayısı: 214.',
    choices: [
      { label: 'Hepsini okuyacağım', effects: { sayginlik: 5, sevilirlik: -1 } },
      { label: 'Özetleri yeterli', effects: { sayginlik: 1, gelirSaniye: 120 } },
    ],
  },
  {
    id: 'yemekhane-menu', channel: 'inbox', from: 'Yemekhane Müdürlüğü',
    text: 'Haftalık menü onayınıza sunulmuştur. Not: Pazartesi kuru fasulye, Salı da kuru fasulye.',
    choices: [
      { label: 'Salıya mantı konsun', effects: { sevilirlik: 4, gelirSaniye: -30, post: { category: 'kantin', tone: 'olumlu' } } },
      { label: 'Gelenek bozulmasın', effects: { sevilirlik: -2, sayginlik: 1 } },
    ],
  },
  {
    id: 'ring-seferi', channel: 'inbox', from: 'İdari ve Mali İşler',
    text: 'Ayazağa ring seferlerinin sabah 08.30\'da artırılması talep edilmektedir. Talep eden: 3.200 öğrenci.',
    choices: [
      { label: 'Sefer artırılsın', effects: { sevilirlik: 6, gelirSaniye: -60, post: { category: 'kampus', tone: 'olumlu' } } },
      { label: 'Bütçe uygun değil', effects: { sevilirlik: -4, sayginlik: 1, post: { category: 'kampus', tone: 'olumsuz' } } },
    ],
  },
  {
    id: 'senato', channel: 'inbox', from: 'Senato Sekreterliği',
    text: 'Senato toplantısı gündemi 37 maddeden oluşmaktadır. Madde 36: gündemin kısaltılması.',
    choices: [
      { label: 'Madde 36 öne alınsın', effects: { sayginlik: 4, gelirSaniye: 60 } },
      { label: 'Sırayla gidilsin', effects: { sayginlik: 2 } },
    ],
  },
  {
    id: 'kutuphane-saat', channel: 'inbox', from: 'Kütüphane ve Dokümantasyon',
    text: 'Final haftasında kütüphanenin 7/24 açık kalması önerilmektedir. Kahve makinesi için ayrıca bütçe istenmektedir.',
    choices: [
      { label: 'Açık kalsın, kahve de alınsın', effects: { sevilirlik: 6, gelirSaniye: -60, post: { category: 'ders', tone: 'olumlu' } } },
      { label: 'Sadece açık kalsın', effects: { sevilirlik: 3 } },
      { label: 'Normal mesai', effects: { sevilirlik: -4, sayginlik: 1, post: { category: 'ders', tone: 'olumsuz' } } },
    ],
  },
  {
    id: 'siralama', channel: 'inbox', from: 'Kurumsal İletişim',
    text: 'Uluslararası bir sıralamada üniversitemiz yükselmiştir. Basın bülteni taslağı ektedir.',
    choices: [
      { label: 'Bülten yayımlansın', effects: { sayginlik: 4, gelirSaniye: 180, post: { category: 'rektor', tone: 'olumlu' } } },
      { label: 'Mütevazı kalalım', effects: { sayginlik: 2, sevilirlik: 1 } },
    ],
  },

  // --- Öğrenci DM'leri ---
  {
    id: 'dm-burs', channel: 'dm', from: '@makine_ogrencisi',
    text: 'hocam merhaba 🙏 bursum bu ay yatmadı, kira günü geldi ne yapabilirim',
    choices: [
      { label: 'Burs ofisine yönlendir', effects: { sevilirlik: 2, sayginlik: 1 } },
      { label: 'Bizzat takip et', effects: { sevilirlik: 5, gelirSaniye: -30, post: { category: 'rektor', tone: 'olumlu' } } },
    ],
  },
  {
    id: 'dm-yurt', channel: 'dm', from: '@yurtta_kalan_kiz',
    text: 'hocam yurtta sıcak su yok 3 gündür, buz banyosu sporcu işi bizim değil',
    choices: [
      { label: 'Teknik ekibi gönder', effects: { sevilirlik: 5, gelirSaniye: -30, post: { category: 'kampus', tone: 'olumlu' } } },
      { label: 'Yurt müdürlüğüne iletildi', effects: { sevilirlik: -2, sayginlik: 1, post: { category: 'kampus', tone: 'olumsuz' } } },
    ],
  },
  {
    id: 'dm-itiraz', channel: 'dm', from: '@fizik1_kurbani',
    text: 'hocam fizik 1 finalinde 3. soru müfredatta yoktu itiraz etsek bi şey olur mu',
    choices: [
      { label: 'Bölüme itiraz dilekçesi verin', effects: { sayginlik: 2, sevilirlik: 1 } },
      { label: 'Soru tekrar incelensin', effects: { sevilirlik: 4, sayginlik: -2, post: { category: 'ders', tone: 'olumlu' } } },
    ],
  },
  {
    id: 'dm-kulup', channel: 'dm', from: '@robot_kulubu',
    text: 'hocam yarışmaya gidiyoruz ama bütçe 0 TL 🤖 sponsor bulamadık',
    choices: [
      { label: 'Rektörlük destek versin', effects: { sevilirlik: 4, sayginlik: 2, gelirSaniye: -90, post: { category: 'kampus', tone: 'olumlu' } } },
      { label: 'Sanayiden sponsor ayarla', effects: { sayginlik: 3, gelirSaniye: 60 } },
      { label: 'Gelecek yıla', effects: { sevilirlik: -3 } },
    ],
  },
  {
    id: 'dm-kantin', channel: 'dm', from: '@tostcu_mehmet_degil',
    text: 'hocam tost 90 tl oldu bu ne ya 😭',
    choices: [
      { label: 'Fiyatı inceletin', effects: { sevilirlik: 3, post: { category: 'kantin', tone: 'olumlu' } } },
      { label: 'Piyasa koşulları...', effects: { sevilirlik: -3, sayginlik: 1, post: { category: 'kantin', tone: 'olumsuz' } } },
    ],
  },
  {
    id: 'dm-mezuniyet', channel: 'dm', from: '@son_sinif_insaat',
    text: 'hocam mezuniyet töreni stadyumda mı olacak yoksa yine yağmurda mı ☔',
    choices: [
      { label: 'Kapalı salon ayarlansın', effects: { sevilirlik: 4, gelirSaniye: -60, post: { category: 'kampus', tone: 'olumlu' } } },
      { label: 'Gelenek gelenektir', effects: { sevilirlik: -1, sayginlik: 2 } },
    ],
  },
  {
    id: 'dm-wifi', channel: 'dm', from: '@eduroam_isyani',
    text: 'hocam merkez kütüphanede eduroam yine çöktü, bari 2G verin',
    choices: [
      { label: 'Bilgi işlem acil müdahale', effects: { sevilirlik: 4, gelirSaniye: -30, post: { category: 'ders', tone: 'olumlu' } } },
      { label: 'Kablo kullanın', effects: { sevilirlik: -3, post: { category: 'ders', tone: 'olumsuz' } } },
    ],
  },
  {
    id: 'dm-tesekkur', channel: 'dm', from: '@ogrenci_temsilcisi',
    text: 'hocam geçen haftaki konuşma için teşekkürler, öğrenciler çok memnun kaldı 🙌',
    choices: [
      { label: 'Biz teşekkür ederiz', effects: { sevilirlik: 3 } },
      { label: 'Görevimiz', effects: { sayginlik: 2 } },
    ],
    requires: { stat: 'sevilirlik', min: 55 },
  },

  // --- Takvim: süreli görüşmeler ---
  {
    id: 'tk-bakanlik', channel: 'takvim', from: 'Bakanlık',
    text: 'Ankara\'da yükseköğretim bütçesi toplantısı. Süre: 3 saat, söz hakkı: 4 dakika.',
    choices: [
      { label: 'Katıl', effects: { sayginlik: 6, gelirSaniye: 600 } },
      { label: 'Yardımcı gitsin', effects: { sayginlik: 1, gelirSaniye: 120 } },
    ],
  },
  {
    id: 'tk-sanayi', channel: 'takvim', from: 'Sanayi Odası',
    text: 'Üniversite-sanayi iş birliği protokolü imza töreni. Kurdele, makas ve kamera hazır.',
    choices: [
      { label: 'Katıl ve imzala', effects: { sayginlik: 5, gelirSaniye: 900, post: { category: 'rektor', tone: 'olumlu' } } },
      { label: 'Ertele', effects: { sayginlik: -2 } },
    ],
  },
  {
    id: 'tk-yabanci', channel: 'takvim', from: 'Dış İlişkiler',
    text: 'Avrupa\'dan bir teknik üniversite heyeti ziyareti. Değişim programı masada.',
    choices: [
      { label: 'Heyeti ağırla', effects: { sayginlik: 5, sevilirlik: 2, gelirSaniye: 300 } },
      { label: 'Kısa bir görüşme yeter', effects: { sayginlik: 2 } },
    ],
  },
  {
    id: 'tk-ogrenci', channel: 'takvim', from: 'Öğrenci Konseyi',
    text: 'Öğrenci temsilcileriyle açık oturum. Gündem: kantin, yurt, ring ve "neden her şey kuru fasulye".',
    choices: [
      { label: 'Katıl ve dinle', effects: { sevilirlik: 7, sayginlik: -1, post: { category: 'rektor', tone: 'olumlu' } } },
      { label: 'Yazılı cevap ver', effects: { sevilirlik: -2, sayginlik: 2 } },
    ],
  },
  {
    id: 'tk-konferans', channel: 'takvim', from: 'Malzeme Bilimi Kongresi',
    text: 'Seramik malzemeler oturumunda açılış konuşması daveti. Konu tanıdık.',
    choices: [
      { label: 'Konuşmayı yap', effects: { sayginlik: 6, gelirSaniye: 300 } },
      { label: 'Video mesaj gönder', effects: { sayginlik: 2 } },
    ],
  },
];
