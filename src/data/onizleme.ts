/**
 * Prolog önizlemeleri (Bölüm 2.1): rektörlükte açılacak işlerin 15 saniyelik, bir kerelik tadımları.
 * Bölüm hedefinin yaklaşık %30'unda kendiliğinden açılır, sonucu Bilgi olarak öder ve Anılar'a yazılır.
 */

export type OnizlemeId = 'odtu-dm' | 'newcastle-firin' | 'tubitak-makale';

export interface OnizlemeSecenek {
  metin: string;
  /** 0–1 arası başarı. */
  skor: number;
  cevap: string;
}

export interface OnizlemeDef {
  id: OnizlemeId;
  /** Hangi prolog bölümünde açılır. */
  bolum: string;
  ad: string;
  /** Rektörlükte karşılığı olan iş (önizleme kartında gösterilir). */
  ileride: string;
  giris: string;
  sure: number;
  /** Açılış eşiği: bölüm hedefinin oranı. */
  esik: number;
  /** Tam başarıda bölüm hedefinin bu oranı kadar Bilgi. */
  odul: number;
  tur: 'secim' | 'sicaklik';
  /** Seçim türünde gelen mesaj ya da özet. */
  icerik?: { kimden: string; metin: string };
  secenekler?: OnizlemeSecenek[];
  /** Sıcaklık türünde hedef ve tolerans. */
  hedef?: number;
  tolerans?: number;
  /** Anılar'da yeniden okunan metin. */
  ani: string[];
}

export const ONIZLEME_SAHNE = 'onizleme';

export const ONIZLEMELER: OnizlemeDef[] = [
  {
    id: 'odtu-dm',
    bolum: 'odtu',
    ad: 'Laboratuvardan bir mesaj',
    ileride: 'Rektörlükte telefonun hiç susmayacak. Bu, ilk provası.',
    giris: 'Gece yarısı, yurt odası. Sıra arkadaşından not geldi. On beş saniyede cevap ver, yoksa sabah fırın başkasının.',
    sure: 15,
    esik: 0.3,
    odul: 0.08,
    tur: 'secim',
    icerik: {
      kimden: 'Sıra arkadaşı Kemal',
      metin: 'Hasan, yarın metalurji labında fırın boş mu? Numunem iki gündür bekliyor, hoca da soruyor.',
    },
    secenekler: [
      { metin: 'Sabah yedide ben açarım, numuneyi getir.', skor: 1, cevap: 'Kemal: "Sen adamsın." Sabah yedide fırın da Hasan da sıcaktı.' },
      { metin: 'Fırın defterine bak, boş saat yaz.', skor: 0.6, cevap: 'Kemal deftere baktı, boş saat buldu. Düzen işe yaradı, ama biraz soğuk kaldı.' },
      { metin: 'Bilmiyorum, hocaya sor.', skor: 0.2, cevap: 'Kemal hocaya sordu. Hoca da Hasan\'a sordu. Döngü tamamlandı.' },
    ],
    ani: [
      'Gece yarısı bir not: "Yarın fırın boş mu?"',
      'Hasan o gece öğrendi ki bir rektörün yarısı telefonda geçer, öbür yarısı fırının başında.',
    ],
  },
  {
    id: 'newcastle-firin',
    bolum: 'newcastle',
    ad: 'İlk ateşleme',
    ileride: 'Bir gün koca bir seramik fabrikası kuracaksın. Fırın ayarını unutma.',
    giris: 'Newcastle, bodrum katı laboratuvarı. Alümina numunesi hazır. Fırını tek seferde doğru sıcaklığa ayarla: 1450 °C.',
    sure: 15,
    esik: 0.3,
    odul: 0.08,
    tur: 'sicaklik',
    hedef: 1450,
    tolerans: 120,
    ani: [
      'Bodrum katında bir fırın, elinde bir kadran. İngiliz teknisyen çayını bıraktı, izledi.',
      'Numune çatlamadı. Teknisyen tek kelime söyledi: "Lovely." Hasan bunu bir şerefiye olarak kaydetti.',
    ],
  },
  {
    id: 'tubitak-makale',
    bolum: 'tubitak',
    ad: 'Hakem masası',
    ileride: 'Rektörlükte de hakemlik yapacaksın; bu kez kurumlara.',
    giris: 'TÜBİTAK, değerlendirme odası. Masada bir proje özeti. On beş saniyede kararını ver.',
    sure: 15,
    esik: 0.3,
    odul: 0.08,
    tur: 'secim',
    icerik: {
      kimden: 'Proje özeti',
      metin: 'Yeni bir bor katkılı seramik kaplama, ısıl şoka karşı yüzde 300 daha dayanıklıdır. Sonuç, üç numune üzerinde yapılan tek bir deneye dayanmaktadır.',
    },
    secenekler: [
      { metin: 'Revizyon: deney tekrarlansın, numune artırılsın.', skor: 1, cevap: 'Yazar deneyi otuz numuneyle tekrarladı. Sonuç yüzde 300 değil, yüzde 140 çıktı. Yine de çok iyi.' },
      { metin: 'Ret: iddia fazla büyük.', skor: 0.5, cevap: 'Proje reddedildi. İki yıl sonra başka bir ülkede yayımlandı. Hasan biraz düşündü.' },
      { metin: 'Kabul: bor bizim madenimiz.', skor: 0.2, cevap: 'Proje kabul edildi. Üçüncü numune sonradan çatladı. Komisyon bir sonraki toplantıda sessizdi.' },
    ],
    ani: [
      'Bir proje özeti: yüzde 300 iddia, üç numune.',
      'Hasan o gün iyi bir hakemin "hayır" değil "bir daha" dediğini öğrendi.',
    ],
  },
];
