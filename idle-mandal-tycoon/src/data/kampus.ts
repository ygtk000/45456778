/**
 * Haftalık kampüs etkinlikleri ve özel akış tetikleri (Bölüm 2.6).
 * Her takvim haftası (pazartesi–pazar) bir etkinlik sürer; Kayıt Haftası ile TEKNOFEST Haftası dönüşümlüdür.
 * Hedefler etkinliğe ilk girişte o anki hızdan ölçeklenir; tamamlayan kalıcı bir eşya ve küçük bir pasif alır.
 */
import type { IsletmeId } from './isletme';

export type EtkinlikId = 'kayit' | 'teknofest';
export type EtkinlikHedefId = 'kantin-servis' | 'yurt-ogrenci' | 'seramik-kalkan' | 'teknokent-patent' | 'uzay-firlatma';

export interface EtkinlikHedefDef {
  id: EtkinlikHedefId;
  isletme: IsletmeId;
  ad: string;
  birim: string;
  /** En az hedef. */
  taban: number;
  /** Hıza göre hedef: o anki saniyelik hız × bu kadar saniye. 0 ise taban sabit kalır. */
  saniye: number;
}

export interface EtkinlikDef {
  id: EtkinlikId;
  ad: string;
  aciklama: string;
  hedefler: EtkinlikHedefDef[];
  esya: { ad: string; metin: string };
  /** Pasif: bu işletmelerin TL geliri tamamlanma başına artar. */
  pasif: { isletmeler: IsletmeId[]; oran: number; tavan: number };
  basla: string;
  bitti: string;
}

export const ETKINLIKLER: EtkinlikDef[] = [
  {
    id: 'kayit',
    ad: 'Kayıt Haftası',
    aciklama: 'Yeni dönem başlıyor. Kantin kuyruğu kapıya, yurt başvuruları kapının dışına taşıyor.',
    hedefler: [
      { id: 'kantin-servis', isletme: 'kantin', ad: 'Kantinde servis', birim: 'porsiyon', taban: 400, saniye: 4 * 3600 },
      { id: 'yurt-ogrenci', isletme: 'yurt', ad: 'Yurtta ağırlanan', birim: 'öğrenci-gece', taban: 120, saniye: 24 * 3600 },
    ],
    esya: { ad: 'Kayıt masası zili', metin: 'Pirinç, biraz ezik. Her basışta bir öğrenci kaydını tamamlar.' },
    pasif: { isletmeler: ['kantin', 'yurt'], oran: 0.03, tavan: 5 },
    basla: 'Efendim, Kayıt Haftası başladı. Kantin ve yurt için bu hafta bir hedefimiz var.',
    bitti: 'Efendim, Kayıt Haftası hedefleri tamam. Kayıt masasının zilini hatıra olarak odanıza koydum.',
  },
  {
    id: 'teknofest',
    ad: 'TEKNOFEST Haftası',
    aciklama: 'Stantlar kuruluyor. Isı kalkanı, patent ve bir fırlatma: kampüsün en gösterişli haftası.',
    hedefler: [
      { id: 'seramik-kalkan', isletme: 'seramik', ad: 'Isı kalkanı karosu', birim: 'karo', taban: 60, saniye: 3 * 3600 },
      { id: 'teknokent-patent', isletme: 'teknokent', ad: 'Teknokent patenti', birim: 'patent', taban: 2, saniye: 0 },
      { id: 'uzay-firlatma', isletme: 'uzay', ad: 'Başarılı fırlatma', birim: 'fırlatma', taban: 1, saniye: 0 },
    ],
    esya: { ad: 'TEKNOFEST maketi', metin: 'Masaüstü boyunda bir roket maketi. Gövdesinde İTÜ arması.' },
    pasif: { isletmeler: ['seramik', 'teknokent', 'uzay'], oran: 0.03, tavan: 5 },
    basla: 'Efendim, TEKNOFEST Haftası başladı. Stantlarımız kalkan, patent ve fırlatma bekliyor.',
    bitti: 'Efendim, TEKNOFEST hedefleri tamam. Roket maketini kitaplığın üstüne yerleştirdim.',
  },
];

/** Özel akış tetikleri. */
export const AKIS_TETIK = {
  /** 02:30–03:30 arası rektörlükte: gece ışığı gönderisi (günde bir kez). */
  geceIsigi: {
    bas: 2 * 60 + 30,
    bit: 3 * 60 + 30,
    name: 'Gece Kütüphanecisi',
    handle: '@ayazaga_gece',
    text: 'Rektörlüğün ışığı hâlâ yanıyor, hoca gerçekten uyumuyor mu?',
  },
  /** Kışın çiftlik açıkken kantin menüsünde mercimek çorbası yoksa (mevsimde bir kez). */
  sogukSandvic: {
    name: 'Üşüyen Öğrenci',
    handle: '@kantin_kuyrugu',
    text: 'Hava buz gibi, kantinde hâlâ sadece soğuk sandviç var, yönetime duyurulur.',
  },
} as const;
