/**
 * Hikâyeli prolog tipleri: sahneler, seçenekler, koşullar, etkiler ve hikâye durumu.
 */

export type Kademe = 'parlak' | 'yeterli' | 'zayif';
export type SinavTur = 'hafiza' | 'cokluSecim' | 'sicaklik' | 'savunma' | 'eslestir' | 'sirala' | 'mevzuat' | 'butce';

/**
 * Sınav anı parametre sözleşmesi (tür başına). Ayrıntı ve disiplin etkisi: `sinavParametre.ts`.
 * Her biçimde isteğe bağlı `tohum` seçimi ve karıştırmayı sabitler; `sure` saniyedir.
 */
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

/** Kişilik izleri (vicdan ayrı tutulur: `hayat.vicdan`). */
export type IzId = 'merak' | 'disiplin' | 'cevre' | 'hirs';

/** Prologda tanışılan, sonradan geri dönen kişiler. */
export type TanidikId = 'cocukluk' | 'ogretmen' | 'labArkadasi' | 'danisman' | 'rakip' | 'mutevelli' | 'burokrat' | 'gencArastirmaci';

/** Bir sahnenin ya da seçeneğin açılma koşulu. Bütün alanlar birlikte sağlanmalı. */
export interface Kosul {
  /** İz en az bu değerde. */
  iz?: Partial<Record<IzId, number>>;
  /** İz en çok bu değerde. */
  izEnCok?: Partial<Record<IzId, number>>;
  /** Bu bayrakların hepsi var. */
  bayrak?: string[];
  /** Bu bayrakların hiçbiri yok. */
  bayrakYok?: string[];
  /** Tanıdık ilişkisi en az bu değerde. */
  tanidik?: Partial<Record<TanidikId, number>>;
  /** Tanıdık ilişkisi en çok bu değerde (tanışılmamış kişi 0 sayılır). */
  tanidikEnCok?: Partial<Record<TanidikId, number>>;
  /** Sınav anının kademesi bunlardan biri. */
  kademe?: { sinav: string; kademe: Kademe[] };
  vicdanEnAz?: number;
  vicdanEnCok?: number;
  /** Hayat sırası en az bu değerde. */
  hayatEnAz?: number;
}

/** Bir seçeneğin etkileri (izler, bayraklar, tanıdıklar, vicdan ve kaynaklar). */
export interface Etki {
  iz?: Partial<Record<IzId, number>>;
  bayrak?: string[];
  tanidik?: Partial<Record<TanidikId, number>>;
  vicdan?: number;
  bilgi?: number;
  sevilirlik?: number;
  sayginlik?: number;
  tl?: number;
}

export interface Secenek {
  id: string;
  metin: string;
  /** Sağlanmazsa seçenek gri ve kilitli görünür. */
  kosul?: Kosul;
  etki?: Etki;
  /** Seçimden sonra gösterilen kısa sonuç cümlesi. */
  sonuc?: string;
  sonraki: string;
}

/** Sahnenin sınav anı: `parametre` tipi `tur`a göre belirlenir. */
export type SahneSinav = {
  [T in SinavTur]: { id: string; tur: T; parametre: SinavParametreleri[T]; sonraki: Record<Kademe, string> };
}[SinavTur];

/**
 * Bir sahne. `secenekler`, `sinav` ya da `sonraki`'den tam olarak birini taşır
 * (`cikis: true` olanlar `sonraki`siz olabilir).
 */
export interface Sahne {
  /** Bütün hayatlarda sabit kimlik ("görüldü" kaydı ve koleksiyon bunu kullanır). */
  id: string;
  kisi?: TanidikId | 'hasan' | string;
  ruh?: 'mutlu' | 'gururlu' | 'saskin' | 'yorgun';
  sayfalar: string[];
  kosul?: Kosul;
  secenekler?: Secenek[];
  sinav?: SahneSinav;
  sonraki?: string;
  /** Bölümün çıkış sahnesi. */
  cikis?: boolean;
  /** Anılar'a yazılacak anahtar. */
  ani?: string;
}

export interface BolumHikaye {
  bolum: string;
  /** Giriş sahnesinin id'si. */
  giris: string;
  sahneler: Sahne[];
  /** kapanış sahnesi id'leri, koşula göre ilk uyan seçilir */
  kapanis: string[];
}

/** Bir hayatta izlenen yol: sahne -> seçilen seçenek, sınav -> kademe. */
export interface YolKaydi {
  secim: Record<string, string>;
  kademe: Record<string, Kademe>;
}

/** Bu hayatın hikâye durumu (yeni hayatta sıfırlanır). */
export interface HikayeState {
  /** Gösterilen sahne; null: bölümün girişinden başlanacak. */
  sahne: string | null;
  iz: Record<IzId, number>;
  bayrak: string[];
  /** Tanıdık ilişki değerleri (−2…+3). */
  tanidik: Partial<Record<TanidikId, number>>;
  yol: YolKaydi;
  /** Aktif bölümde hikâyeden kazanılan Bilgi. */
  bolumBilgi: number;
  /** Kariyer birikimi: rektörlüğün Bilgi/sn ve tık gücü tabanı. */
  birikim: { bilgiSn: number; tik: number };
  /** Hızlı geçiş sürüyor mu. */
  geciliyor: boolean;
}

/** Bütün hayatlar boyunca kalan hikâye kaydı. */
export interface HikayeKalici {
  /** Görülmüş sahne id'leri. */
  gorulen: Record<string, true>;
  /** Görülmüş kapanış sahneleri. */
  kapanis: Record<string, true>;
  /** Tanışılmış kişiler. */
  tanidik: Partial<Record<TanidikId, true>>;
  /** Önceki hayatın yolu. */
  sonYol: YolKaydi | null;
}

/**
 * Bugünkü tıklamalı prolog sonunun ölçülmüş medyanı: 'ortalama' arketip, 1. hayat
 * (design/balance/2026-12-14-prolog-taban.md). Kariyer birikimi buna göre ayarlanır.
 * `tik`, rates() içindeki taban 1'i de içerir.
 */
export const PROLOG_TABAN_HEDEF = { bilgiSn: 21455237688, tik: 787633219, bilgi: 2218795949084 } as const;
