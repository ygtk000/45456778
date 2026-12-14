/**
 * Sınav anı parametre sözleşmesi: bir sahnenin `sinav.parametre` alanı, `sinav.tur`una göre
 * aşağıdaki biçimlerden birini taşır. İçerik yazarları bu tiplere göre yazar; arayüz
 * (`src/ui/SinavAni.tsx`) ve hazırlık/puanlama (`src/engine/sinavAni.ts`) bunları okur.
 *
 * Ortak alanlar:
 * - `tohum`: havuzdan seçimi ve şık/madde karıştırmasını sabitler. Verilmezse arayüz her
 *   açılışta yeni bir tohum kullanır (havuzun tamamından seçer).
 * - `sure`: saniye. Disiplin izi süreyi `disiplinCarpani(disiplin)` ile uzatır (en çok ×1,6).
 *
 * Disiplinin her türdeki etkisi:
 * - hafiza: her parçanın gösterilme süresi uzar (cevap için süre sınırı yok).
 * - cokluSecim, eslestir, sirala, mevzuat, butce: toplam süre uzar.
 * - savunma: soru başına süre sınırı uzar.
 * - sicaklik: tolerans (±°C) genişler; fırının hızı değişmez.
 */
import type { SinavTur } from './tipler';

export interface SinavParametreleri {
  /** Eskişehir radyosu: `ESKISEHIR_PARCALARI`ndan büyüyen hafıza dizisi. 3'ten başlar, `hedef` uzunluğa kadar büyür. */
  hafiza: { havuz?: 'eskisehir'; hedef?: number; /** Parça başına gösterim (sn). */ gosterim?: number; tohum?: number };
  /** Zamanlı çoktan seçmeli: lise (`LISE_SORULARI`) ya da Newcastle jürisi (`NEWCASTLE_JURI`). Yanlış dörtte bir götürür. */
  cokluSecim: { havuz: 'lise' | 'newcastle'; adet?: number; sure?: number; tohum?: number };
  /** ODTÜ fırını: `ODTU_HEDEFLERI`nden `adet` hedef (ya da `hedefler` id'leri); fırını doğru anda söndür. */
  sicaklik: { adet?: number; hedefler?: string[]; /** Bir turun en uzun süresi (sn). */ sure?: number; tohum?: number };
  /** Tez savunması: `NEWCASTLE_JURI`nden `adet` soru, soru başına `sure` sn (süre aşımı yarım puan). */
  savunma: { adet?: number; sure?: number; tohum?: number };
  /** Hakem raporu: `HAKEM_ESLESMELERI`nden `adet` eleştiri–düzeltme çifti. */
  eslestir: { adet?: number; sure?: number; tohum?: number };
  /** Kriz masası: `SABANCI_GUNDEMLERI`nden bir set (`set` id'si ya da tohumla). */
  sirala: { set?: string; sure?: number; tohum?: number };
  /** Mevzuat incelemesi: `MEVZUAT_TASLAKLARI`ndan bir taslak; çelişen madde çiftleri işaretlenir. */
  mevzuat: { taslak?: string; sure?: number; tohum?: number };
  /** TÜBİTAK paneli: `TUBITAK_SETLERI`nden bir set; 10 birim bütçe projelere dağıtılır. */
  butce: { set?: string; sure?: number; tohum?: number };
}

export type SinavParametre<T extends SinavTur = SinavTur> = SinavParametreleri[T];

/** Varsayılanlar (parametrede verilmeyen alanlar). */
export const SINAV_VARSAYILAN = {
  hafiza: { hedef: 8, gosterim: 0.9 },
  cokluSecim: { adet: 6, sureSoruBasi: 10 },
  sicaklik: { adet: 3, sure: 14 },
  savunma: { adet: 3, sure: 12 },
  eslestir: { adet: 5, sure: 60 },
  sirala: { sure: 45 },
  mevzuat: { sure: 75 },
  butce: { sure: 80 },
} as const;

/** Sınav anının oyuncuya gösterilen adı. */
export const SINAV_ADI: Record<SinavTur, string> = {
  hafiza: 'Radyoyu sök, geri tak',
  cokluSecim: 'Sınav',
  sicaklik: 'Isıl işlem',
  savunma: 'Tez savunması',
  eslestir: 'Hakem raporu',
  sirala: 'Kriz toplantısı',
  mevzuat: 'Mevzuat incelemesi',
  butce: 'Proje değerlendirme',
};
