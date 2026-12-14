import { OLCEK, YURT_FIYAT_EN_AZ } from '../data/isletme2';
import Decimal from 'break_infinity.js';
import type { HikayeKalici, HikayeState, IzId, Kademe, YolKaydi } from '../data/hikaye/tipler';
import type { KartTur } from '../data/miras';
import { CHAPTERS } from '../data/prolog';
import { ortalamaBirikim } from './hikaye';
import {
  GameState, GolgeState, HayatState, HoldingState, IsletmeState, KoleksiyonState, MirasState, SAVE_VERSION, VakifState, YolState,
  newGame, yeniGolge, yeniHayatSayaci, yeniHikaye, yeniHikayeKalici, yeniHolding, yeniIsletme, yeniKoleksiyon, yeniMiras, yeniVakif,
  yeniYol,
} from './state';

const KEY = 'idle-mandal-tycoon/save';

/** Kayıtta Decimal alanlar metin olarak tutulur; geri kalanı olduğu gibi. */
type RawHayat = Omit<HayatState, 'bilgi' | 'tl'> & { bilgi: string; tl: string };
type RawSave = Omit<GameState, 'bilgi' | 'chapterEarned' | 'tl' | 'hayat'> & {
  bilgi: string;
  chapterEarned: string;
  tl: string;
  hayat: RawHayat;
};

/** Miras (sürüm 5 öncesinde yoktur: birinci hayat). */
function mirasBirlestir(raw: Partial<MirasState> | undefined): MirasState {
  const v = yeniMiras();
  if (!raw || typeof raw !== 'object') return v;
  return {
    puan: typeof raw.puan === 'number' ? raw.puan : v.puan,
    toplam: typeof raw.toplam === 'number' ? raw.toplam : v.toplam,
    hayat: typeof raw.hayat === 'number' ? raw.hayat : v.hayat,
    agac: raw.agac ?? v.agac,
    hayaletler: Array.isArray(raw.hayaletler) ? raw.hayaletler : v.hayaletler,
    gorev: raw.gorev ?? v.gorev,
    golgeAcik: raw.golgeAcik ?? v.golgeAcik,
    karaToplam: typeof raw.karaToplam === 'number' ? raw.karaToplam : v.karaToplam,
    donem: typeof raw.donem === 'number' ? raw.donem : (raw.toplam ?? 0),
  };
}

/** Vakıf (sürüm 7 öncesinde yoktur). */
function vakifBirlestir(raw: Partial<VakifState> | undefined): VakifState {
  const v = yeniVakif();
  if (!raw || typeof raw !== 'object') return v;
  return {
    ...v,
    ...raw,
    agac: raw.agac ?? v.agac,
    bursiyerler: Array.isArray(raw.bursiyerler) ? raw.bursiyerler : v.bursiyerler,
    mezun: raw.mezun ?? v.mezun,
  };
}

/** Holding (sürüm 7 öncesinde yoktur). */
function holdingBirlestir(raw: Partial<HoldingState> | undefined): HoldingState {
  const v = yeniHolding();
  if (!raw || typeof raw !== 'object') return v;
  return {
    ...v,
    ...raw,
    agac: raw.agac ?? v.agac,
    kartlar: Array.isArray(raw.kartlar) ? raw.kartlar : v.kartlar,
    etkiler: Array.isArray(raw.etkiler) ? raw.etkiler : v.etkiler,
    // Sürüm 8 öncesinde dönem yoktur: bütün Hisse bu döneme sayılır.
    donem: typeof raw.donem === 'number' ? raw.donem : (raw.toplam ?? 0),
  };
}

/** Üç yol (sürüm 8 öncesinde yoktur). */
function yolBirlestir(raw: Partial<YolState> | undefined): YolState {
  const v = yeniYol();
  if (!raw || typeof raw !== 'object') return v;
  return {
    ...v,
    ...raw,
    acik: raw.acik ?? v.acik,
    agac: raw.agac ?? v.agac,
    proje: raw.proje ?? v.proje,
    sonsuz: raw.sonsuz ?? v.sonsuz,
    final: raw.final ?? v.final,
    suren: raw.suren ?? null,
  };
}

/** Koleksiyon (sürüm 8 öncesinde yoktur). */
function koleksiyonBirlestir(raw: Partial<KoleksiyonState> | undefined): KoleksiyonState {
  const v = yeniKoleksiyon();
  if (!raw || typeof raw !== 'object') return v;
  return {
    rozet: raw.rozet ?? v.rozet,
    son: raw.son ?? v.son,
    meydan: raw.meydan ?? v.meydan,
    // Önizlemeler artık kuyrukla gösterilmez: eski kayıtta kalanlar düşer (Anılar kaydı seenScenes'te kalır).
    bekleyen: Array.isArray(raw.bekleyen) ? raw.bekleyen.filter((k) => !(typeof k === 'string' && k.startsWith('onizleme:'))) : v.bekleyen,
    esik: raw.esik ?? v.esik,
    etkinlik: raw.etkinlik ?? v.etkinlik,
    tetik: raw.tetik ?? v.tetik,
    sayac: raw.sayac ?? v.sayac,
    sayacSon: raw.sayacSon ?? v.sayacSon,
    gecis: raw.gecis ?? v.gecis,
    hiz: raw.hiz ?? v.hiz,
    golgeRekor: typeof raw.golgeRekor === 'number' ? raw.golgeRekor : v.golgeRekor,
    sunucu: { ...v.sunucu, ...(raw.sunucu ?? {}) },
    hikaye: hikayeKaliciBirlestir(raw.hikaye),
    ...(raw.haftalik && typeof raw.haftalik === 'object' ? { haftalik: raw.haftalik } : {}),
  };
}

function duzObje(x: unknown): x is Record<string, unknown> {
  return !!x && typeof x === 'object' && !Array.isArray(x);
}

/** Düz nesnenin yalnızca `gecerli` değerli girdileri (nesne değilse boş). */
function suz<T>(x: unknown, gecerli: (v: unknown) => v is T): Record<string, T> {
  if (!duzObje(x)) return {};
  return Object.fromEntries(Object.entries(x).filter(([, v]) => gecerli(v))) as Record<string, T>;
}

const sonluSayi = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const dogru = (v: unknown): v is true => v === true;
const metin = (v: unknown): v is string => typeof v === 'string';
const KADEMELER: Kademe[] = ['parlak', 'yeterli', 'zayif'];
const kademeMi = (v: unknown): v is Kademe => KADEMELER.includes(v as Kademe);

/** Bilinen anahtarların sonlu sayı olanları kayıttan, diğerleri varsayılandan. */
function sayilar<T extends Record<string, number>>(x: unknown, v: T): T {
  const raw = duzObje(x) ? x : {};
  const out = { ...v };
  for (const k of Object.keys(v) as (keyof T)[]) if (sonluSayi(raw[k as string])) out[k] = raw[k as string] as T[keyof T];
  return out;
}

function yolKaydiBirlestir(x: unknown): YolKaydi {
  const raw = duzObje(x) ? x : {};
  return { secim: suz(raw.secim, metin), kademe: suz(raw.kademe, kademeMi) };
}

/** Hikâyenin kalıcı kaydı (sürüm 10 öncesinde yoktur). */
function hikayeKaliciBirlestir(raw: unknown): HikayeKalici {
  const v = yeniHikayeKalici();
  if (!duzObje(raw)) return v;
  const y = raw.sonYol;
  return {
    gorulen: suz(raw.gorulen, dogru),
    kapanis: suz(raw.kapanis, dogru),
    tanidik: suz(raw.tanidik, dogru),
    sonYol: duzObje(y) && duzObje(y.secim) && duzObje(y.kademe) ? yolKaydiBirlestir(y) : null,
  };
}

/** Bu hayatın hikâye durumu (sürüm 10 ve sonrası). */
function hikayeBirlestir(raw: unknown): HikayeState {
  const v = yeniHikaye();
  if (!duzObje(raw)) return v;
  return {
    sahne: typeof raw.sahne === 'string' ? raw.sahne : null,
    iz: sayilar(raw.iz, v.iz),
    bayrak: Array.isArray(raw.bayrak) ? raw.bayrak.filter(metin) : v.bayrak,
    tanidik: suz(raw.tanidik, sonluSayi),
    yol: yolKaydiBirlestir(raw.yol),
    bolumBilgi: sonluSayi(raw.bolumBilgi) ? raw.bolumBilgi : v.bolumBilgi,
    birikim: sayilar(raw.birikim, v.birikim),
    geciliyor: raw.geciliyor === true,
  };
}

/** Sürüm 10 öncesi tıklamalı prologun yükseltme id'leri (artık prolog yükseltmesi yoktur). */
const ESKI_PROLOG_YUKSELTMELERI = [
  'defter', 'kutuphane', 'ansiklopedi', 'soru-bankasi', 'etut', 'deneme', 'lab-onlugu', 'asistan-notu', 'gece-lab',
  'firin-ayari', 'danisman', 'makale-taslagi', 'yuksek-lisans', 'proje-butcesi', 'patent', 'gundem', 'komisyon', 'sanayi',
  'genelge', 'rektorler', 'istatistik', 'hakem', 'cagri', 'ar-ge',
];

/**
 * Eski hayat kartı -> kişilik izi. Karanlık kartın vicdan etkisi zaten uygulanmıştır.
 * Uç durum: eskiden hayalet tipi en çok seçilen karttan gelirdi (karanlık -> Gölge). Artık Gölge
 * vicdan −4 ve altını ister; karanlık kart ize çevrilmediği için, en çok karanlık seçmiş ama
 * vicdanı −3'te ya da üstünde kalan eski bir hayatın hayaleti kalan kartların en yükseğinden
 * (ör. şans -> Talihli), hiç kalmadıysa Öncü olur.
 */
const KART_IZ: Record<KartTur, IzId | null> = { egitim: 'merak', mentor: 'cevre', sans: 'hirs', karanlik: null };

/**
 * Tıklamalı prologun eski kaydı. Hayat kartları her durumda ize çevrilir (hayalet tipi izlerden
 * gelir). Prolog ortasındaysa ayrıca prolog yükseltmeleri silinir, Bilgi kalır, bölüm girişinden
 * başlanır ve biten bölümler için ortalama kariyer birikimi yazılır. Rektörlükteki ya da ilerideki
 * kayıtta başka hiçbir şey değişmez.
 */
function eskiPrologTasi(
  chapter: number, owned: Record<string, number>, kartlar: Record<string, KartTur>,
): { owned: Record<string, number>; hikaye: HikayeState } {
  const hikaye = yeniHikaye();
  for (const kart of Object.values(kartlar)) {
    const iz = KART_IZ[kart];
    if (iz) hikaye.iz[iz] += 1;
  }
  if (chapter >= CHAPTERS.length) return { owned, hikaye };
  const kalan = { ...owned };
  for (const id of ESKI_PROLOG_YUKSELTMELERI) delete kalan[id];
  hikaye.birikim = ortalamaBirikim(chapter);
  return { owned: kalan, hikaye };
}

/** Gölge hat (sürüm 6 öncesinde yoktur). */
function golgeBirlestir(raw: Partial<GolgeState> | undefined): GolgeState {
  const v = yeniGolge();
  if (!raw || typeof raw !== 'object') return v;
  return { ...v, ...raw, riskli: raw.riskli ?? v.riskli, hayaletKilit: raw.hayaletKilit ?? v.hayaletKilit };
}

/** Bu hayatın sayaçları. Eski kayıtta yoksa mevcut Bilgi ve TL'den başlar (hiçbir şey kaybolmaz). */
function hayatBirlestir(raw: Partial<RawHayat> | undefined, bilgi: Decimal, tl: Decimal): HayatState {
  const v = yeniHayatSayaci();
  if (!raw || typeof raw !== 'object') return { ...v, bilgi, tl };
  return {
    bilgi: new Decimal(raw.bilgi ?? 0),
    tl: new Decimal(raw.tl ?? 0),
    kartlar: raw.kartlar ?? v.kartlar,
    vicdan: typeof raw.vicdan === 'number' ? raw.vicdan : v.vicdan,
    birikim: raw.birikim ?? v.birikim,
    meydan: raw.meydan ?? null,
    meydanBozuk: !!raw.meydanBozuk,
    yeniEsik: Array.isArray(raw.yeniEsik) ? raw.yeniEsik : [],
    ...(typeof raw.rektorBas === 'number' ? { rektorBas: raw.rektorBas } : {}),
  };
}

/** Merdiven ölçeğinden önceki kayıtlarda yurt ücreti eski birimdedir (200–20.000 TL): yeni birime taşınır. */
function yurtBirlestir(y: IsletmeState['yurt']): IsletmeState['yurt'] {
  return typeof y.fiyat === 'number' && y.fiyat < YURT_FIYAT_EN_AZ ? { ...y, fiyat: y.fiyat * OLCEK.yurt } : y;
}

/** Eski ya da eksik işletme verisini varsayılanla birleştirir (sürüm 4 öncesinde hiç yoktur). */
function isletmeBirlestir(raw: Partial<IsletmeState> | undefined): IsletmeState {
  const v = yeniIsletme();
  if (!raw || typeof raw !== 'object') return v;
  return {
    acik: { ...v.acik, ...(raw.acik ?? {}) },
    kantin: { ...v.kantin, ...(raw.kantin ?? {}), istasyon: { ...v.kantin.istasyon, ...(raw.kantin?.istasyon ?? {}) } },
    arsa: { ...v.arsa, ...(raw.arsa ?? {}) },
    ciftlik: { ...v.ciftlik, ...(raw.ciftlik ?? {}) },
    yurt: yurtBirlestir({ ...v.yurt, ...(raw.yurt ?? {}) }),
    seramik: { ...v.seramik, ...(raw.seramik ?? {}) },
    teknokent: { ...v.teknokent, ...(raw.teknokent ?? {}) },
    uzay: {
      ...v.uzay, ...(raw.uzay ?? {}),
      hat: { ...v.uzay.hat, ...(raw.uzay?.hat ?? {}) },
      parca: { ...v.uzay.parca, ...(raw.uzay?.parca ?? {}) },
    },
    arge: raw.arge ?? v.arge,
    birlesme: raw.birlesme ?? v.birlesme,
  };
}

export function serialize(state: GameState): string {
  const raw: RawSave = {
    ...state,
    bilgi: state.bilgi.toString(),
    chapterEarned: state.chapterEarned.toString(),
    tl: state.tl.toString(),
    hayat: { ...state.hayat, bilgi: state.hayat.bilgi.toString(), tl: state.hayat.tl.toString() },
  };
  return JSON.stringify(raw);
}

/**
 * Geçersiz ya da bozuk veri için null döner; çağıran yeni oyun başlatır.
 * Eski sürümler (1: yalnızca Bilgi, 2: prolog) eksik alanları varsayılandan alır.
 */
export function deserialize(text: string): GameState | null {
  try {
    const raw = JSON.parse(text) as Partial<RawSave>;
    if (typeof raw.version !== 'number' || raw.version > SAVE_VERSION) return null;
    const base = newGame(typeof raw.lastSeen === 'number' ? raw.lastSeen : Date.now());
    const bilgi = new Decimal(raw.bilgi ?? 0);
    const tl = new Decimal(raw.tl ?? 0);
    const chapter = typeof raw.chapter === 'number' ? raw.chapter : base.chapter;
    const hayat = hayatBirlestir(raw.hayat, bilgi, tl);
    const { owned, hikaye } = raw.version < 10
      ? eskiPrologTasi(chapter, raw.owned ?? base.owned, hayat.kartlar)
      : { owned: raw.owned ?? base.owned, hikaye: hikayeBirlestir(raw.hikaye) };
    return {
      ...base,
      chapter,
      owned,
      seenScenes: raw.seenScenes ?? base.seenScenes,
      offlineCapSeconds: raw.offlineCapSeconds ?? base.offlineCapSeconds,
      stats: raw.stats ?? base.stats,
      events: raw.events ?? base.events,
      nextAt: raw.nextAt ?? base.nextAt,
      feed: raw.feed ?? base.feed,
      notices: raw.notices ?? base.notices,
      noticesRead: raw.noticesRead ?? base.noticesRead,
      seed: raw.seed ?? base.seed,
      nextUid: raw.nextUid ?? base.nextUid,
      version: SAVE_VERSION,
      bilgi,
      chapterEarned: new Decimal(raw.chapterEarned ?? 0),
      tl,
      isletme: isletmeBirlestir(raw.isletme),
      minigame: raw.minigame ?? base.minigame,
      mekan: raw.mekan ?? base.mekan,
      miras: mirasBirlestir(raw.miras),
      hayat,
      hikaye,
      golge: golgeBirlestir(raw.golge),
      vakif: vakifBirlestir(raw.vakif),
      holding: holdingBirlestir(raw.holding),
      yol: yolBirlestir(raw.yol),
      koleksiyon: koleksiyonBirlestir(raw.koleksiyon),
    };
  } catch {
    return null;
  }
}

export function saveToStorage(state: GameState): void {
  localStorage.setItem(KEY, serialize(state));
}

export function loadFromStorage(): GameState | null {
  const text = localStorage.getItem(KEY);
  return text ? deserialize(text) : null;
}

/** Yedek dosyası olarak indirmek için metin. */
export function exportSave(state: GameState): string {
  return serialize(state);
}

/** Yedek dosyasından içe aktarma; geçersizse null. */
export function importSave(text: string): GameState | null {
  return deserialize(text);
}
