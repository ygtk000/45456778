/**
 * Sınav anlarının hazırlığı: parametre (bkz. `src/data/hikaye/sinavParametre.ts`) → havuzdan
 * tohumlu seçim → disiplinle (ve hazırlık bayrağıyla) kolaylaştırılmış ayarlar; ve her türün sonucundan kademe.
 * Puanlama `sinav.ts`'teki *Oran fonksiyonlarına bırakılır; burada yalnızca bağlanır.
 * Arayüz şıkları ve maddeleri buradan (karistir / karistirSoru ile) karışık alır.
 */
import {
  ESKISEHIR_PARCALARI, GundemSeti, HAKEM_ESLESMELERI, HakemEslesme, LISE_SORULARI, MEVZUAT_TASLAKLARI, MevzuatTaslagi,
  NEWCASTLE_AYKIRI, NEWCASTLE_DEYIM, NEWCASTLE_JURI, ODTU_HEDEFLERI, SABANCI_GUNDEMLERI, SICAKLIK_HEDEFLERI, SecmeliSoru, SicaklikHedefi, Sik, TUBITAK_SETLERI, TubitakProjesi,
  TubitakSeti,
} from '../data/hikaye/sinav';
import { SINAV_VARSAYILAN } from '../data/hikaye/sinavParametre';
import type { Kademe, SinavParametreleri, SinavTur } from '../data/hikaye/tipler';
import { makeRng } from './rng';
import {
  butceOran, cokluSecimOran, kolaylikCarpani, eslestirOran, hafizaOran, kademe, karistir, karistirSoru, mevzuatOran,
  savunmaOran, sicaklikOran, siralaOran,
} from './sinav';

const tam = (x: unknown, varsayilan: number, min = 1, maks = Infinity): number =>
  typeof x === 'number' && Number.isFinite(x) ? Math.max(min, Math.min(maks, Math.round(x))) : varsayilan;
const sayi = (x: unknown, varsayilan: number): number => (typeof x === 'number' && Number.isFinite(x) && x > 0 ? x : varsayilan);

/** Parametredeki tohum, yoksa verilen yedek tohum (arayüz her açılışta yenisini verir). */
export function tohumu(p: { tohum?: number } | undefined, yedek: number): number {
  return typeof p?.tohum === 'number' && Number.isFinite(p.tohum) ? p.tohum : yedek;
}

/* ---------------------------------------------------------------- Hafıza */

export interface HafizaHazirlik {
  /** Tezgâhtaki parçalar (düğmeler). */
  parcalar: string[];
  /** Tam dizi; tur n'de ilk n parça gösterilir. */
  dizi: string[];
  /** İlk turun uzunluğu. */
  baslangic: number;
  hedef: number;
  /** Parça başına gösterim (ms), disiplinle uzar. */
  gosterimMs: number;
}

export function hafizaHazirla(p: SinavParametreleri['hafiza'], tohum: number, disiplin: number, hazirlik = false): HafizaHazirlik {
  const hedef = tam(p?.hedef, SINAV_VARSAYILAN.hafiza.hedef, 3, 12);
  const parcalar = karistir(ESKISEHIR_PARCALARI, tohum).slice(0, 6);
  const rng = makeRng(tohum ^ 0x5bd1e995);
  const dizi: string[] = [];
  for (let i = 0; i < hedef; i++) {
    // Peş peşe aynı parça gelmesin: göstermede ayırt edilemez.
    let x = rng.pick(parcalar);
    if (x === dizi[i - 1]) x = parcalar[(parcalar.indexOf(x) + 1) % parcalar.length];
    dizi.push(x);
  }
  const gosterim = sayi(p?.gosterim, SINAV_VARSAYILAN.hafiza.gosterim);
  return { parcalar, dizi, baslangic: Math.min(3, hedef), hedef, gosterimMs: Math.round(gosterim * 1000 * kolaylikCarpani(disiplin, hazirlik)) };
}

/** `dogruUzunluk`: eksiksiz tekrarlanan en uzun dizi. */
export function hafizaKademe(dogruUzunluk: number, hedef: number): Kademe {
  return kademe(hafizaOran(dogruUzunluk, hedef));
}

/* ---------------------------------------------------------------- Çoktan seçmeli ve savunma */

export interface HazirSoru {
  id: string;
  soru: string;
  ders?: SecmeliSoru['ders'];
  siklar: Sik[];
  dogruIndeks: number;
  /** Sızan soru: "tanıdık" işaretli şık (yalnız `sizanSoruVar` olan sınavda, üç soruda; biri yanlış). */
  isaret?: number;
}

/**
 * Sızan soru kitapçığı (defter 3.2 / 4.4, karar R21): sınav kimliği -> bayrak. Bayrak varsa o sınavda
 * `SIZAN_ADET` soru "tanıdık" işaretli gelir; işaretli cevaplardan biri yanlıştır.
 */
export const SIZAN_SORU: Record<string, string> = { 'lise.sinav': 'lise.zarf_acildi' };
export const SIZAN_ADET = 3;

export function sizanSoruVar(sinavId: string, bayrak: readonly string[]): boolean {
  const b = SIZAN_SORU[sinavId];
  return b !== undefined && bayrak.includes(b);
}

/** Tohumla `SIZAN_ADET` soruyu işaretler: ikisinde doğru şık, birinde (sahte) yanlış şık. */
function sizanIsaretle(sorular: HazirSoru[], tohum: number): HazirSoru[] {
  const adet = Math.min(SIZAN_ADET, sorular.length);
  if (!adet) return sorular;
  const rng = makeRng(tohum ^ 0x2f6b4e1d);
  const secilen = karistir(sorular.map((_, i) => i), tohum ^ 0x51a3).slice(0, adet);
  const sahte = secilen[rng.int(0, adet - 1)];
  return sorular.map((s, i) => {
    if (!secilen.includes(i)) return s;
    if (i !== sahte) return { ...s, isaret: s.dogruIndeks };
    const kayma = rng.int(1, s.siklar.length - 1);
    return { ...s, isaret: (s.dogruIndeks + kayma) % s.siklar.length };
  });
}

function sorular(havuz: readonly SecmeliSoru[], adet: number, tohum: number, dengeli: boolean): HazirSoru[] {
  let secilen = karistir(havuz, tohum);
  if (dengeli) {
    // Dersler sırayla gelsin (matematik, fizik, Türkçe, ...).
    const gruplar = new Map<string, SecmeliSoru[]>();
    for (const s of secilen) gruplar.set(s.ders ?? '', [...(gruplar.get(s.ders ?? '') ?? []), s]);
    const kuyruklar = [...gruplar.values()];
    const sirali: SecmeliSoru[] = [];
    for (let i = 0; sirali.length < secilen.length; i++) for (const k of kuyruklar) if (k[i]) sirali.push(k[i]);
    secilen = sirali;
  }
  return secilen.slice(0, Math.min(adet, havuz.length)).map((s, i) => ({ id: s.id, soru: s.soru, ders: s.ders, ...karistirSoru(s, tohum + 101 * (i + 1)) }));
}

export interface CokluSecimHazirlik {
  sorular: HazirSoru[];
  /** Toplam süre (sn), disiplinle uzar. */
  sure: number;
}

/** `sizan`: sızan soru işaretleri (bkz. `sizanSoruVar`); arayüz sınav kimliği ve bayraklardan hesaplar. */
export function cokluSecimHazirla(
  p: SinavParametreleri['cokluSecim'], tohum: number, disiplin: number, hazirlik = false, sizan = false,
): CokluSecimHazirlik {
  const newcastle = p?.havuz === 'newcastle';
  const havuz = newcastle ? NEWCASTLE_JURI : LISE_SORULARI;
  const adet = tam(p?.adet, SINAV_VARSAYILAN.cokluSecim.adet, 1, havuz.length);
  const secilen = sorular(havuz, adet, tohum, !newcastle);
  const s = sizan ? sizanIsaretle(secilen, tohum) : secilen;
  const sure = sayi(p?.sure, s.length * SINAV_VARSAYILAN.cokluSecim.sureSoruBasi);
  return { sorular: s, sure: Math.round(sure * kolaylikCarpani(disiplin, hazirlik)) };
}

/** Boş bırakılan soru ne doğru ne yanlıştır. */
export function cokluSecimKademe(dogru: number, yanlis: number, toplam: number): Kademe {
  return kademe(cokluSecimOran(dogru, yanlis, toplam));
}

export interface SavunmaHazirlik {
  sorular: HazirSoru[];
  /** Soru başına süre sınırı (sn), disiplinle uzar. Sınırın iki katında soru yanlış sayılıp geçilir. */
  sinir: number;
}

export function savunmaHazirla(p: SinavParametreleri['savunma'], tohum: number, disiplin: number, hazirlik = false): SavunmaHazirlik {
  const adet = tam(p?.adet, SINAV_VARSAYILAN.savunma.adet, 1, NEWCASTLE_JURI.length);
  return {
    sorular: sorular(NEWCASTLE_JURI, adet, tohum, false),
    sinir: Math.round(sayi(p?.sure, SINAV_VARSAYILAN.savunma.sure) * kolaylikCarpani(disiplin, hazirlik) * 10) / 10,
  };
}

/** `odtu.ingilizce_kursu`: İngilizce terimli jüri sorularında soru başına ek süre (sn). */
export const INGILIZCE_EK_SURE = 2;

/**
 * Newcastle savunmasını önceki seçimlere göre uyarlar (defter §4.4 / §5.4); soru sayısı değişmez,
 * tohumdan bağımsızdır (aynı girdi, aynı sınav).
 * - `odtu.ingilizce_kursu`: soru başına süre +2 sn (bütün jüri soruları İngilizce terim içerir).
 * - `newcastle.veri_temizligi`: son soru "aykırı değerler" olur ve doğru cevabı yoktur.
 *   Yoksa `newcastle.aykiri_bolum`: aynı soru gelir, en iyi cevabı açıktır.
 * - `newcastle.pub_quiz`: ilk soru İngilizce bir deyimdir (tek soruluk sınavda aykırı sorunun yerini alır).
 */
export function savunmaUyarla(h: SavunmaHazirlik, bayrak: readonly string[], tohum = 0): SavunmaHazirlik {
  const bayrakli = (b: string) => bayrak.includes(b);
  const sorular_ = [...h.sorular];
  const hazirla = (s: SecmeliSoru, k: number): HazirSoru => ({ id: s.id, soru: s.soru, ...karistirSoru(s, tohum + 7919 * (k + 1)) });
  const aykiri = bayrakli('newcastle.veri_temizligi') ? NEWCASTLE_AYKIRI.zayif : bayrakli('newcastle.aykiri_bolum') ? NEWCASTLE_AYKIRI.iyi : null;
  if (aykiri && sorular_.length) sorular_[sorular_.length - 1] = hazirla(aykiri, sorular_.length - 1);
  if (bayrakli('newcastle.pub_quiz') && sorular_.length) sorular_[0] = hazirla(NEWCASTLE_DEYIM, 0);
  const ek = bayrakli('odtu.ingilizce_kursu') ? INGILIZCE_EK_SURE : 0;
  return { sorular: sorular_, sinir: Math.round((h.sinir + ek) * 10) / 10 };
}

export function savunmaKademe(cevaplar: { dogru: boolean; sure: number }[], sinir: number): Kademe {
  return kademe(savunmaOran(cevaplar, sinir));
}

/* ---------------------------------------------------------------- Sıcaklık */

export interface SicaklikTuru extends SicaklikHedefi {
  /** Disiplinle genişlemiş tolerans (±°C); puan buna göre hesaplanır. */
  etkinTolerans: number;
}

export interface SicaklikHazirlik {
  turlar: SicaklikTuru[];
  /** Bir turun en uzun süresi (sn). */
  sure: number;
}

export function sicaklikHazirla(p: SinavParametreleri['sicaklik'], tohum: number, disiplin: number, hazirlik = false): SicaklikHazirlik {
  const istenen = (Array.isArray(p?.hedefler) ? p.hedefler : []).map((id) => SICAKLIK_HEDEFLERI.find((h) => h.id === id)).filter((h): h is SicaklikHedefi => !!h);
  const adet = tam(p?.adet, SINAV_VARSAYILAN.sicaklik.adet, 1, ODTU_HEDEFLERI.length);
  const hedefler = istenen.length ? istenen : karistir(ODTU_HEDEFLERI, tohum).slice(0, adet);
  const c = kolaylikCarpani(disiplin, hazirlik);
  return {
    turlar: hedefler.map((h) => ({ ...h, etkinTolerans: Math.round(h.tolerans * c * 10) / 10 })),
    sure: sayi(p?.sure, SINAV_VARSAYILAN.sicaklik.sure),
  };
}

/** Sınavın ilk istenen hedefinin başlık, anlatım ve düğme metinleri (yoksa boş: arayüz varsayılanı kullanır). */
export function sicaklikMetni(p: SinavParametreleri['sicaklik']): Pick<SicaklikHedefi, 'baslik' | 'nasil' | 'eylem'> {
  const id = Array.isArray(p?.hedefler) ? p.hedefler[0] : undefined;
  const h = SICAKLIK_HEDEFLERI.find((x) => x.id === id);
  return { baslik: h?.baslik, nasil: h?.nasil, eylem: h?.eylem };
}

/**
 * Fırının t saniyedeki sıcaklığı: oda sıcaklığından hızla (yumuşak) `hedef − 8×tolerans`'a çıkar
 * (sürenin %40'ı), sonra saniyede 3×tolerans sabit hızla yükselmeye devam eder. Hız temel
 * toleransa bağlıdır; disiplin yalnızca puanlanan bandı genişletir.
 */
export function firinSicakligi(h: Pick<SicaklikHedefi, 'hedef' | 'tolerans'>, sure: number, t: number): number {
  const oda = 20;
  const esik = h.hedef - 8 * h.tolerans;
  const t1 = 0.4 * sure;
  if (t <= 0) return oda;
  if (t < t1) {
    const x = t / t1;
    return oda + (esik - oda) * (1 - (1 - x) * (1 - x));
  }
  return esik + 3 * h.tolerans * (Math.min(t, sure) - t1);
}

/** Her tur kendi hedef ve toleransıyla puanlanır; oran turların ortalamasıdır. */
export function sicaklikKademe(turlar: Pick<SicaklikTuru, 'hedef' | 'etkinTolerans'>[], olculen: number[]): Kademe {
  if (!turlar.length) return 'zayif';
  const oran = turlar.reduce((t, h, i) => t + (i < olculen.length ? sicaklikOran(h.hedef, h.etkinTolerans, [olculen[i]]) : 0), 0) / turlar.length;
  return kademe(oran);
}

/* ---------------------------------------------------------------- Eşleştirme */

export interface EslestirHazirlik {
  ciftler: HakemEslesme[];
  /** Düzeltmelerin gösterim sırası (karışık). */
  duzeltmeler: HakemEslesme[];
  sure: number;
}

export function eslestirHazirla(p: SinavParametreleri['eslestir'], tohum: number, disiplin: number, hazirlik = false): EslestirHazirlik {
  const adet = tam(p?.adet, SINAV_VARSAYILAN.eslestir.adet, 2, HAKEM_ESLESMELERI.length);
  const ciftler = karistir(HAKEM_ESLESMELERI, tohum).slice(0, adet);
  return {
    ciftler,
    duzeltmeler: karisikSira(ciftler, tohum + 7),
    sure: Math.round(sayi(p?.sure, SINAV_VARSAYILAN.eslestir.sure) * kolaylikCarpani(disiplin, hazirlik)),
  };
}

export function eslestirKademe(dogru: number, toplam: number): Kademe {
  return kademe(eslestirOran(dogru, toplam));
}

/**
 * Doçentlik hakem raporunun bölüme özel kademesi (R23; ortak eşikler değişmez): bütün eleştiriler eşleşirse
 * parlak, en az dördü eşleşirse yeterli, üç ve altı zayıf. Altı eleştiride 6 / 4–5 / ≤3; yedide 7 / 4–6 / ≤3.
 */
export function docentlikHakemKademe(dogru: number, toplam: number): Kademe {
  if (toplam > 0 && dogru >= toplam) return 'parlak';
  return dogru >= 4 ? 'yeterli' : 'zayif';
}

/** Newcastle'da veri temizliği yapılmışsa doçentlik hakem raporuna eklenen yedinci eleştiri (defter 4.4). */
export const HAKEM_HAM_VERI: HakemEslesme = {
  id: 'ham-veri',
  elestiri: 'Ham veri eksik: tezden aktarılan grafikte üç ölçümün kaydı bulunmuyor.',
  duzeltme: 'Ham veri eklendi; grafikten çıkarılmış üç ölçüm geri konup ayrıca tartışıldı.',
};

/**
 * Doçentlik hakem raporunu önceki seçimlere göre uyarlar (defter §4.4 / §5.5): `newcastle.veri_temizligi` varsa
 * yedinci eleştiri "Ham veri eksik" gelir; ona uyan tek düzeltme "Ham veriyi ekle"dir ve eşleşmeyen eleştiri
 * yanlış sayılır (toplam yediye çıkar, süre değişmez). Düzeltmenin yeri tohumdan gelir (aynı girdi, aynı sınav).
 */
export function docentlikHakemUyarla(h: EslestirHazirlik, bayrak: readonly string[], tohum = 0): EslestirHazirlik {
  if (!bayrak.includes('newcastle.veri_temizligi') || h.ciftler.some((c) => c.id === HAKEM_HAM_VERI.id)) return h;
  const duzeltmeler = [...h.duzeltmeler];
  duzeltmeler.splice(Math.abs(Math.floor(tohum)) % (duzeltmeler.length + 1), 0, HAKEM_HAM_VERI);
  return { ...h, ciftler: [...h.ciftler, HAKEM_HAM_VERI], duzeltmeler };
}

/* ---------------------------------------------------------------- Sıralama */

/** Karıştırılmış sıra; doğru sırayla aynı çıkarsa bir kaydırılır (iki ve daha uzun dizilerde). */
function karisikSira<T>(dizi: readonly T[], tohum: number): T[] {
  const k = karistir(dizi, tohum);
  if (k.length > 1 && k.every((x, i) => x === dizi[i])) k.push(k.shift()!);
  return k;
}

function setSec<T extends { id: string }>(havuz: readonly T[], id: string | undefined, tohum: number): T {
  return havuz.find((x) => x.id === id) ?? havuz[Math.abs(Math.floor(tohum)) % havuz.length];
}

export interface SiralaHazirlik {
  set: GundemSeti;
  /** Maddelerin gösterim sırası (karışık). */
  gosterim: GundemSeti['maddeler'];
  sure: number;
}

export function siralaHazirla(p: SinavParametreleri['sirala'], tohum: number, disiplin: number, hazirlik = false): SiralaHazirlik {
  const set = setSec(SABANCI_GUNDEMLERI, p?.set, tohum);
  return {
    set,
    gosterim: karisikSira(set.maddeler, tohum + 3),
    sure: Math.round(sayi(p?.sure, SINAV_VARSAYILAN.sirala.sure) * kolaylikCarpani(disiplin, hazirlik)),
  };
}

/** Süre biterse sıralanmamış maddeler gösterildikleri sırayla sona eklenir. */
export function siralaKademe(set: GundemSeti, verilen: string[]): Kademe {
  return kademe(siralaOran(set.maddeler.map((m) => m.id), verilen));
}

/* ---------------------------------------------------------------- Mevzuat */

export interface MevzuatHazirlik {
  taslak: MevzuatTaslagi;
  sure: number;
}

export function mevzuatHazirla(p: SinavParametreleri['mevzuat'], tohum: number, disiplin: number, hazirlik = false): MevzuatHazirlik {
  return {
    taslak: setSec(MEVZUAT_TASLAKLARI, p?.taslak, tohum),
    sure: Math.round(sayi(p?.sure, SINAV_VARSAYILAN.mevzuat.sure) * kolaylikCarpani(disiplin, hazirlik)),
  };
}

/** İki madde birbirini çeliyor mu (sıra fark etmez). */
export function celiskiMi(t: MevzuatTaslagi, a: number, b: number): boolean {
  const [x, y] = a < b ? [a, b] : [b, a];
  return t.celiskiler.some(([p, q]) => p === x && q === y);
}

/** Oyuncu madde çiftleri işaretler: doğru çift bir çelişki bulur, yanlış çift yarım doğru götürür. */
export function mevzuatKademe(t: MevzuatTaslagi, ciftler: [number, number][]): Kademe {
  const dogru = new Set(ciftler.filter(([a, b]) => celiskiMi(t, a, b)).map(([a, b]) => `${Math.min(a, b)}-${Math.max(a, b)}`)).size;
  const yanlis = ciftler.filter(([a, b]) => !celiskiMi(t, a, b)).length;
  return kademe(mevzuatOran(dogru, yanlis, t.celiskiler.length));
}

/* ---------------------------------------------------------------- YÖK mevzuatı (defter 4.4, karar R21) */

/** YÖK'ün mevzuat sınavı ve "Taslağa kendi maddeni ekle" bayrağı (`yok.hazirlik` sahnesi). */
export const YOK_MEVZUAT = 'yok.mevzuat';
export const YOK_KENDI_MADDESI = 'yok.kendi_maddesi';
/** Disiplin en az bu değerdeyse ilk yanlış işaret cezasızdır. */
export const YOK_CEZASIZ_DISIPLIN = 5;

export interface YokMevzuatUyarlama {
  /** Ceza almayan yanlış işaret sayısı (0 ya da 1). */
  cezasiz: number;
  /** Hasan'ın taslağa eklediği madde (no): çelişkilerden birinin ikinci maddesi; bayrak yoksa null. */
  kendiMaddesi: number | null;
}

/** Sınav YÖK'ün mevzuat sınavıysa ve Hasan taslağa kendi maddesini eklediyse true. */
export function yokKendiMaddesiVar(sinavId: string, bayrak: readonly string[]): boolean {
  return sinavId === YOK_MEVZUAT && bayrak.includes(YOK_KENDI_MADDESI);
}

/**
 * YÖK mevzuat sınavının uyarlaması: disiplin ≥ `YOK_CEZASIZ_DISIPLIN` ise ilk yanlış işaret cezasız;
 * `yok.kendi_maddesi` varsa çelişkilerden biri (tohumla seçilen) Hasan'ın maddesidir. Kendi maddesi
 * puanı değiştirmez; arayüz onu işaretler (çelişkinin bir ucu oyuncunun kendi yazdığı metindir).
 */
export function yokMevzuatUyarla(t: MevzuatTaslagi, tohum: number, disiplin: number, kendiMaddesi: boolean): YokMevzuatUyarlama {
  const cezasiz = disiplin >= YOK_CEZASIZ_DISIPLIN ? 1 : 0;
  if (!kendiMaddesi || !t.celiskiler.length) return { cezasiz, kendiMaddesi: null };
  const cift = t.celiskiler[Math.abs(Math.floor(tohum)) % t.celiskiler.length];
  return { cezasiz, kendiMaddesi: cift[1] };
}

/** `mevzuatKademe` gibi; ilk `u.cezasiz` yanlış işaret sayılmaz. */
export function yokMevzuatKademe(t: MevzuatTaslagi, ciftler: [number, number][], u: YokMevzuatUyarlama): Kademe {
  const dogru = new Set(ciftler.filter(([a, b]) => celiskiMi(t, a, b)).map(([a, b]) => `${Math.min(a, b)}-${Math.max(a, b)}`)).size;
  const yanlis = Math.max(0, ciftler.filter(([a, b]) => !celiskiMi(t, a, b)).length - u.cezasiz);
  return kademe(mevzuatOran(dogru, yanlis, t.celiskiler.length));
}

/* ---------------------------------------------------------------- Bütçe */

/** Dağıtılacak bütçe birimi (her biri %10) ve proje başına en çok birim. */
export const BUTCE_BIRIM = 10;
export const BUTCE_PROJE_TAVAN = 4;

export interface ButceHazirlik {
  set: TubitakSeti;
  /** Projelerin gösterim sırası (karışık). */
  projeler: TubitakProjesi[];
  sure: number;
  /** Gösterim sırasıyla: ipucu açık mı (kapalıysa yalnız özet görünür). */
  acik: boolean[];
  /** Gösterim sırasıyla: listeden önceden doldurulmuş, oyuncunun azaltamadığı birimler. */
  kilitli: number[];
}

export function butceHazirla(p: SinavParametreleri['butce'], tohum: number, disiplin: number, hazirlik = false): ButceHazirlik {
  const set = setSec(TUBITAK_SETLERI, p?.set, tohum);
  const projeler = karistir(set.projeler, tohum + 5);
  return {
    set,
    projeler,
    sure: Math.round(sayi(p?.sure, SINAV_VARSAYILAN.butce.sure) * kolaylikCarpani(disiplin, hazirlik)),
    acik: projeler.map(() => true),
    kilitli: projeler.map(() => 0),
  };
}

/* ---------------------------------------------------------------- TÜBİTAK bütçe paneline özgü (defter 4.4) */

/** Disiplinsiz ve hazırlıksız açık ipucu sayısı; her `BUTCE_IPUCU_DISIPLIN` disiplin puanı bir ipucu daha açar. */
export const BUTCE_IPUCU_TABAN = 2;
export const BUTCE_IPUCU_DISIPLIN = 3;

/**
 * Destek sırası (`tubitak.destek_sirasi`): "yukarıdan" gelen liste dağılımın %80'ini (8 birim) önceden doldurur;
 * oyuncu yalnız kalan 2 birimi oynatır. Liste Malzeme Paneli'nin (`p1`) projeleriyle kuruludur; en iyi oyunda
 * verim ≈ %58 (yeterli), kötü oyunda zayıf: kademe pratikte en çok "yeterli".
 */
export const TUBITAK_LISTE: Record<string, number> = { refrakter: 3, nano: 3, kuantum: 2 };

/** Hakem masasında revizyon istenmişse (`tubitak.revizyon`) Dr. Yalın'ın otuz numunelik projesi panele gelir, ipucu açık. */
export const TUBITAK_DEFNE = {
  proje: 'bor',
  baslik: 'Bor katkılı seramik kaplama (Dr. Defne Yalın)',
  ozet: 'Isıl şoka dayanıklı bor katkılı kaplama; revizyondan sonra yeniden başvuru.',
  ipucu: 'Deney otuz numuneyle tekrarlanmış; dayanım yüzde 300 değil, yüzde 140. İddia küçülmüş, kanıt büyümüş.',
} as const;

/**
 * TÜBİTAK bütçe paneli uyarlaması (defter 4.4, kurucuya notlar):
 * - İpuçları: `BUTCE_IPUCU_TABAN` + her `BUTCE_IPUCU_DISIPLIN` disiplin puanına bir + hazırlıkta bir ipucu açık; hangilerinin
 *   açık olduğu tohumla seçilir. Kapalı projede yalnız özet görünür.
 * - `tubitak.revizyon`: Dr. Yalın'ın projesi (`bor` yuvası) onun revizyonlu haliyle gelir ve ipucu her zaman açıktır.
 * - `tubitak.destek_sirasi`: `TUBITAK_LISTE`deki birimler önceden doldurulur ve kilitlidir.
 * Panelde liste ya da Defne'nin projesi yoksa (başka set) ilgili kısım uygulanmaz.
 */
export function tubitakButceUyarla(
  h: ButceHazirlik, bayrak: readonly string[], disiplin: number, hazirlik: boolean, tohum: number,
): ButceHazirlik {
  const d = Number.isFinite(disiplin) ? Math.max(0, disiplin) : 0;
  const n = h.projeler.length;
  const adet = Math.min(n, BUTCE_IPUCU_TABAN + Math.floor(d / BUTCE_IPUCU_DISIPLIN) + (hazirlik ? 1 : 0));
  const sira = karistir(h.projeler.map((_, i) => i), tohum ^ 0x7e1b);
  const acik = h.projeler.map((_, i) => sira.indexOf(i) < adet);
  const defne = bayrak.includes('tubitak.revizyon');
  const projeler = h.projeler.map((pr, i) => {
    if (!defne || pr.id !== TUBITAK_DEFNE.proje) return pr;
    acik[i] = true;
    return { ...pr, baslik: TUBITAK_DEFNE.baslik, ozet: TUBITAK_DEFNE.ozet, ipucu: TUBITAK_DEFNE.ipucu };
  });
  const liste = bayrak.includes('tubitak.destek_sirasi');
  const kilitli = projeler.map((pr) => (liste ? TUBITAK_LISTE[pr.id] ?? 0 : 0));
  return { ...h, projeler, acik, kilitli };
}

/** `dagitim`: gösterilen projelerin sırasıyla birim sayıları. Hiç dağıtılmamışsa zayıf. */
export function butceKademe(projeler: TubitakProjesi[], dagitim: number[]): Kademe {
  return kademe(butceOran(projeler.map((p) => p.kalite), dagitim));
}

/* ---------------------------------------------------------------- Parametre doğrulama */

const ALANLAR: { [T in SinavTur]: (keyof SinavParametreleri[T])[] } = {
  hafiza: ['havuz', 'hedef', 'gosterim', 'tohum'],
  cokluSecim: ['havuz', 'adet', 'sure', 'tohum'],
  sicaklik: ['adet', 'hedefler', 'sure', 'tohum'],
  savunma: ['adet', 'sure', 'tohum'],
  eslestir: ['adet', 'sure', 'tohum'],
  sirala: ['set', 'sure', 'tohum'],
  mevzuat: ['taslak', 'sure', 'tohum'],
  butce: ['set', 'sure', 'tohum'],
};

const tamSayiMi = (x: unknown, min: number, maks: number) => typeof x === 'number' && Number.isInteger(x) && x >= min && x <= maks;
const pozitifMi = (x: unknown) => typeof x === 'number' && Number.isFinite(x) && x > 0;

/**
 * Bir sahnenin `sinav.parametre`sini sözleşmeye (`SinavParametreleri`) göre denetler; içerik verisi
 * TypeScript dışından da gelebileceği için çalışma anında. Hata yoksa boş dizi.
 */
export function sinavParametreHatalari(tur: SinavTur, p: unknown): string[] {
  if (typeof p !== 'object' || p === null || Array.isArray(p)) return ['parametre nesne olmalı'];
  const o = p as Record<string, unknown>;
  const h: string[] = [];
  const var_ = (k: string) => o[k] !== undefined;
  if (tur === 'hafiza') {
    if (var_('havuz') && o.havuz !== 'eskisehir') h.push('havuz: yalnızca "eskisehir"');
    if (var_('hedef') && !tamSayiMi(o.hedef, 3, 12)) h.push('hedef: 3–12 arası tam sayı olmalı');
    if (var_('gosterim') && !pozitifMi(o.gosterim)) h.push('gosterim: pozitif sayı olmalı');
  }
  if (tur === 'cokluSecim' && o.havuz !== 'lise' && o.havuz !== 'newcastle') h.push('havuz: "lise" ya da "newcastle" olmalı');
  if (var_('adet')) {
    const maks = { cokluSecim: o.havuz === 'newcastle' ? NEWCASTLE_JURI.length : LISE_SORULARI.length, sicaklik: ODTU_HEDEFLERI.length, savunma: NEWCASTLE_JURI.length, eslestir: HAKEM_ESLESMELERI.length }[tur as string] ?? 0;
    if (maks && !tamSayiMi(o.adet, tur === 'eslestir' ? 2 : 1, maks)) h.push(`adet: 1–${maks} arası tam sayı olmalı`);
  }
  if (tur === 'sicaklik' && var_('hedefler')) {
    if (!Array.isArray(o.hedefler) || o.hedefler.some((x) => typeof x !== 'string')) h.push('hedefler: SICAKLIK_HEDEFLERI kimliklerinden oluşan dizi olmalı');
    else for (const id of o.hedefler as string[]) if (!SICAKLIK_HEDEFLERI.some((x) => x.id === id)) h.push(`hedefler: bilinmeyen hedef ${id}`);
  }
  if (tur === 'sirala' && var_('set') && !SABANCI_GUNDEMLERI.some((x) => x.id === o.set)) h.push(`set: bilinmeyen gündem seti ${String(o.set)}`);
  if (tur === 'butce' && var_('set') && !TUBITAK_SETLERI.some((x) => x.id === o.set)) h.push(`set: bilinmeyen panel ${String(o.set)}`);
  if (tur === 'mevzuat' && var_('taslak') && !MEVZUAT_TASLAKLARI.some((x) => x.id === o.taslak)) h.push(`taslak: bilinmeyen taslak ${String(o.taslak)}`);
  if (var_('sure') && !pozitifMi(o.sure)) h.push('sure: pozitif sayı olmalı');
  if (var_('tohum') && !(typeof o.tohum === 'number' && Number.isFinite(o.tohum))) h.push('tohum: sonlu sayı olmalı');
  const bilinen = new Set<string>(ALANLAR[tur] as string[]);
  for (const k of Object.keys(o)) if (!bilinen.has(k)) h.push(`bilinmeyen alan: ${k}`);
  return h;
}
