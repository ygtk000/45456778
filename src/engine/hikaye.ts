/**
 * Hikâyeli prolog motoru: sahne zinciri, seçimler, sınav kademeleri, bölüm ve prolog sonu,
 * kariyer birikimi ve önceki hayatın yolundan geçme.
 *
 * Bütün fonksiyonlar saftır. `bolum` / `bolumler` parametreleri verilmezse kayıtlı sahneler
 * (`BOLUM_SAHNELERI`) kullanılır; testler kendi küçük bölümlerini verir.
 */
import Decimal from 'break_infinity.js';
import { BOLUM_SAHNELERI } from '../data/hikaye';
import {
  BolumHikaye, Etki, IzId, Kademe, Kosul, PROLOG_TABAN_HEDEF, Sahne, Secenek, TanidikId, YolKaydi,
} from '../data/hikaye/tipler';
import { AGAC_ETKI } from '../data/miras';
import { CHAPTERS } from '../data/prolog';
import { MUTEVELLI_ETKI } from '../data/vakif';
import { agacSv, mutevelliSv } from './bonus';
import { earn, isRector } from './game';
import { clampStat } from './sayi';
import { kapanisOdulu, sahneOdulu, sinavOdulu } from './hikayeOdul';
import { BILGI_ODUL } from '../data/hikaye/bilgiOdul';
import { TANIDIKLAR } from '../data/hikaye/tanidiklar';
import type { GameState } from './state';

/** Ortalama bir yolla `bolumSayisi` bölüm bitirmiş birinin kariyer birikimi (sekiz bölümde ölçülmüş tabana eşit). */
export function ortalamaBirikim(bolumSayisi: number): { bilgiSn: number; tik: number } {
  const oran = bolumSayisi / 8;
  return { bilgiSn: PROLOG_TABAN_HEDEF.bilgiSn * oran, tik: PROLOG_TABAN_HEDEF.tik * oran };
}

/** Sınav kademesinin kariyer birikimine çarpanı. */
export const KADEME_CARPANI: Record<Kademe, number> = { parlak: 1.35, yeterli: 1, zayif: 0.7 };
/** İz puanı başına birikim artışı ve sayılan en yüksek iz. */
export const IZ_ETKI = 0.02;
export const IZ_TAVAN = 10;
/** Kariyer birikimi ortalama yolun bu aralığında kalır. */
export const BIRIKIM_ARALIK = { min: 0.5, maks: 2 } as const;
/** Tanıdık ilişki değerinin aralığı. */
export const TANIDIK_ARALIK = { min: -2, maks: 3 } as const;

/** Prolog bölümünün kayıtlı hikâyesi (rektörlükte undefined). */
function aktifBolum(state: GameState, bolumler: Record<string, BolumHikaye> = BOLUM_SAHNELERI): BolumHikaye | undefined {
  const c = CHAPTERS[state.chapter];
  return c ? bolumler[c.id] : undefined;
}

function sahneBul(bolum: BolumHikaye, id: string): Sahne | undefined {
  return bolum.sahneler.find((s) => s.id === id);
}

/* ---------------------------------------------------------------- Koşullar */

/** Koşulun bütün alanları sağlanıyor mu (koşulsuz: her zaman). */
export function kosulTutar(state: GameState, k?: Kosul): boolean {
  if (!k) return true;
  const h = state.hikaye;
  for (const [iz, v] of Object.entries(k.iz ?? {}) as [IzId, number][]) if (h.iz[iz] < v) return false;
  for (const [iz, v] of Object.entries(k.izEnCok ?? {}) as [IzId, number][]) if (h.iz[iz] > v) return false;
  if (k.bayrak?.some((b) => !h.bayrak.includes(b))) return false;
  if (k.bayrakYok?.some((b) => h.bayrak.includes(b))) return false;
  for (const [t, v] of Object.entries(k.tanidik ?? {}) as [TanidikId, number][]) if ((h.tanidik[t] ?? 0) < v) return false;
  for (const [t, v] of Object.entries(k.tanidikEnCok ?? {}) as [TanidikId, number][]) if ((h.tanidik[t] ?? 0) > v) return false;
  if (k.kademe) {
    const kayit = h.yol.kademe[k.kademe.sinav];
    if (!kayit || !k.kademe.kademe.includes(kayit)) return false;
  }
  if (k.vicdanEnAz !== undefined && state.hayat.vicdan < k.vicdanEnAz) return false;
  if (k.vicdanEnCok !== undefined && state.hayat.vicdan > k.vicdanEnCok) return false;
  if (k.hayatEnAz !== undefined && state.miras.hayat < k.hayatEnAz) return false;
  return true;
}

/** Eşitlikte öncelik sırası (hayalet tipi ve Nurten Hanım'ın cümlesi aynı sırayı kullanır). */
export const IZ_SIRASI: IzId[] = ['merak', 'cevre', 'hirs', 'disiplin'];

/** En yüksek pozitif iz (eşitlikte `IZ_SIRASI`); hiçbiri pozitif değilse null. */
export function enYuksekIz(state: GameState): IzId | null {
  let en: IzId | null = null;
  for (const k of IZ_SIRASI) if (state.hikaye.iz[k] > 0 && (en === null || state.hikaye.iz[k] > state.hikaye.iz[en])) en = k;
  return en;
}

/* ---------------------------------------------------------------- Sahne zinciri */

/** Gösterilen sahne; bölüm başlamadıysa (ya da kayıtlı sahne artık yoksa) null. */
export function aktifSahne(state: GameState, bolum: BolumHikaye | undefined = aktifBolum(state)): Sahne | null {
  const id = state.hikaye.sahne;
  if (!bolum || id === null) return null;
  return sahneBul(bolum, id) ?? null;
}

/** Bölümü giriş sahnesinden başlatır. Süren bir sahne varsa bir şey yapmaz (etkiler iki kez alınmasın). */
export function hikayeBaslat(state: GameState, bolum: BolumHikaye | undefined = aktifBolum(state)): GameState {
  if (!bolum || isRector(state) || aktifSahne(state, bolum)) return state;
  const next = { ...state, hikaye: { ...state.hikaye, sahne: bolum.giris, bolumBilgi: 0 } };
  return bilgiOde(next, girisOdulu(next, bolum, bolum.giris));
}

export function acikSecenekler(state: GameState, s: Sahne): Secenek[] {
  return (s.secenekler ?? []).filter((x) => kosulTutar(state, x.kosul));
}

/** Kapanış sahnelerinden birine gidilirken koşulu tutan ilk varyant seçilir (hiçbiri tutmazsa sonuncusu). */
function hedefCoz(state: GameState, bolum: BolumHikaye, hedef: string): string {
  if (!bolum.kapanis.includes(hedef)) return hedef;
  const uyan = bolum.kapanis.find((id) => kosulTutar(state, sahneBul(bolum, id)?.kosul));
  return uyan ?? bolum.kapanis[bolum.kapanis.length - 1];
}

/** Sahne bitince "görüldü" olarak işaretlenir (prolog geçilirken işaretlenmez). */
function goruldu(state: GameState, id: string): GameState {
  const k = state.koleksiyon.hikaye;
  if (state.hikaye.geciliyor || k.gorulen[id]) return state;
  return { ...state, koleksiyon: { ...state.koleksiyon, hikaye: { ...k, gorulen: { ...k.gorulen, [id]: true } } } };
}

/**
 * Hikâye Bilgisi öder: Bilgi, bölüm sayacı (`bolumBilgi`) ve kazanç sayaçları aynı yoldan
 * (`etki.bilgi` gibi). Negatif miktar Bilgiyi ve sayacı 0'ın altına indirmez.
 */
function bilgiOde(state: GameState, miktar: number): GameState {
  if (!miktar) return state;
  const h = state.hikaye;
  const next = { ...state, hikaye: { ...h, bolumBilgi: Math.max(0, h.bolumBilgi + miktar) } };
  if (miktar > 0) return earn(next, new Decimal(miktar));
  return { ...next, bilgi: next.bilgi.add(miktar).max(0) };
}

/** Bir sahneye girişin ödülü: kapanışta kapanış ödülü, öteki sahnelerde kilometre taşı. */
function girisOdulu(state: GameState, bolum: BolumHikaye, id: string): number {
  return sahneBul(bolum, id)?.cikis ? kapanisOdulu(bolum.bolum, state.hikaye.yol.kademe) : sahneOdulu(bolum.bolum);
}

/** Aktif sahneden `hedef`e geçer ve girilen sahnenin ödülünü öder. */
function gec(state: GameState, bolum: BolumHikaye, eski: Sahne, hedef: string): GameState {
  const next = goruldu(state, eski.id);
  const id = hedefCoz(next, bolum, hedef);
  const girildi = { ...next, hikaye: { ...next.hikaye, sahne: id } };
  return bilgiOde(girildi, girisOdulu(girildi, bolum, id));
}

/** Bir seçeneğin etkilerini uygular (prolog seçimleri karar sayacına sayılmaz). */
function etkiUygula(state: GameState, e: Etki | undefined): GameState {
  if (!e) return state;
  let next = state;
  const h = next.hikaye;
  const iz = { ...h.iz };
  for (const [k, v] of Object.entries(e.iz ?? {}) as [IzId, number][]) iz[k] += v;
  const bayrak = [...h.bayrak, ...(e.bayrak ?? []).filter((b, i, a) => !h.bayrak.includes(b) && a.indexOf(b) === i)];
  const tanidik = { ...h.tanidik };
  const kalici = { ...next.koleksiyon.hikaye.tanidik };
  for (const [t, v] of Object.entries(e.tanidik ?? {}) as [TanidikId, number][]) {
    tanidik[t] = Math.max(TANIDIK_ARALIK.min, Math.min(TANIDIK_ARALIK.maks, (tanidik[t] ?? 0) + v));
    if (!h.geciliyor) kalici[t] = true;
  }
  next = {
    ...next,
    hikaye: { ...h, iz, bayrak, tanidik },
    koleksiyon: { ...next.koleksiyon, hikaye: { ...next.koleksiyon.hikaye, tanidik: kalici } },
  };
  if (e.vicdan) next = { ...next, hayat: { ...next.hayat, vicdan: next.hayat.vicdan + e.vicdan } };
  next = bilgiOde(next, e.bilgi ?? 0);
  if (e.sevilirlik || e.sayginlik) {
    next = {
      ...next,
      stats: {
        sevilirlik: clampStat(next.stats.sevilirlik + (e.sevilirlik ?? 0)),
        sayginlik: clampStat(next.stats.sayginlik + (e.sayginlik ?? 0)),
      },
    };
  }
  if (e.tl && e.tl > 0) next = { ...next, tl: next.tl.add(e.tl), hayat: { ...next.hayat, tl: next.hayat.tl.add(e.tl) } };
  else if (e.tl && e.tl < 0) next = { ...next, tl: next.tl.add(e.tl).max(0) };
  return next;
}

/** Aktif sahnede açık bir seçeneği seçer. Kilitli ya da bilinmeyen seçenekte state aynen döner. */
export function secimYap(state: GameState, secenekId: string, bolum: BolumHikaye | undefined = aktifBolum(state)): GameState {
  const s = aktifSahne(state, bolum);
  if (!bolum || !s) return state;
  const sec = acikSecenekler(state, s).find((x) => x.id === secenekId);
  if (!sec) return state;
  let next = etkiUygula(state, sec.etki);
  const yol = { ...next.hikaye.yol, secim: { ...next.hikaye.yol.secim, [s.id]: sec.id } };
  next = { ...next, hikaye: { ...next.hikaye, yol } };
  return gec(next, bolum, s, sec.sonraki);
}

/** Seçeneksiz ve sınavsız sahneden sonrakine geçer. */
export function devam(state: GameState, bolum: BolumHikaye | undefined = aktifBolum(state)): GameState {
  const s = aktifSahne(state, bolum);
  if (!bolum || !s || s.secenekler?.length || s.sinav || !s.sonraki) return state;
  return gec(state, bolum, s, s.sonraki);
}

/**
 * Sınav anını bitirir: kademe kaydedilir, kademenin dalına geçilir. `sinavId` verilirse aktif
 * sahnenin sınavı o değilse (ör. aynı sonucun ikinci kez gelmesi) state aynen döner.
 */
export function sinavBitir(
  state: GameState, kademe: Kademe, bolum: BolumHikaye | undefined = aktifBolum(state), sinavId?: string,
): GameState {
  const s = aktifSahne(state, bolum);
  if (!bolum || !s?.sinav) return state;
  if (sinavId !== undefined && s.sinav.id !== sinavId) return state;
  const yol = { ...state.hikaye.yol, kademe: { ...state.hikaye.yol.kademe, [s.sinav.id]: kademe } };
  // Tekrar sınavı olan bölümde hazırlık bir kez kullanılır (R18); kullanım yerel bayrakla kaydedilir.
  const kullandi = !!BILGI_ODUL[bolum.bolum]?.tekrarSinav && hazirlikVar(state, bolum.bolum, s.sinav.id);
  const bayrak = kullandi ? [...state.hikaye.bayrak, hazirlikKullanildi(bolum.bolum)] : state.hikaye.bayrak;
  const odendi = bilgiOde({ ...state, hikaye: { ...state.hikaye, yol, bayrak } }, sinavOdulu(bolum.bolum, s.sinav.id, kademe));
  return gec(odendi, bolum, s, s.sinav.sonraki[kademe]);
}

/** Hazırlık bayrağının kullanıldığını kaydeden yerel bayrak (yalnız tekrar sınavı olan bölümlerde kurulur). */
export const hazirlikKullanildi = (bolum: string): string => `${bolum}.yerel_hazirlik_kullanildi`;

/**
 * Hazırlık bayrağı (`<bolum>.hazirlik`) kuruluysa bölümün ana sınavı bir kez ek kolaylık alır
 * (`HAZIRLIK_EK`, bkz. `kolaylikCarpani`). Tekrar sınavı olan bölümde (lise: `lise.sinav2`) bayrak,
 * kurulduktan sonra ilk kayda geçen ana ya da tekrar sınavında bir kez işler (karar R18): ana sınavdan önce
 * kurulduysa ana sınavı, dershane yılında kurulduysa tekrar sınavını kolaylaştırır.
 */
export function hazirlikVar(state: GameState, bolum: string, sinavId: string): boolean {
  const o = BILGI_ODUL[bolum];
  if (!o || (o.anaSinav !== sinavId && o.tekrarSinav !== sinavId)) return false;
  const b = state.hikaye.bayrak;
  return b.includes(`${bolum}.hazirlik`) && !b.includes(hazirlikKullanildi(bolum));
}

/**
 * Çıkış sahnesinde bölümü bitirir: çıkış sahnesi görülen ve kapanış olarak kaydedilir, sonraki
 * bölüme geçilir (sahne null: bölüm kapısı). Son bölümde prolog biter. Çıkış dışında state aynen döner.
 */
export function bolumBitir(
  state: GameState, bolum: BolumHikaye | undefined = aktifBolum(state), bolumler: Record<string, BolumHikaye> = BOLUM_SAHNELERI,
): GameState {
  const s = aktifSahne(state, bolum);
  if (!s?.cikis) return state;
  let next = goruldu(state, s.id);
  if (!next.hikaye.geciliyor) {
    const k = next.koleksiyon.hikaye;
    next = { ...next, koleksiyon: { ...next.koleksiyon, hikaye: { ...k, kapanis: { ...k.kapanis, [s.id]: true } } } };
  }
  if (next.chapter >= CHAPTERS.length - 1) return prologBitir(next, bolumler);
  return {
    ...next,
    chapter: next.chapter + 1,
    chapterEarned: new Decimal(0),
    hikaye: { ...next.hikaye, sahne: null, bolumBilgi: 0 },
  };
}

/* ---------------------------------------------------------------- Kariyer birikimi ve prolog sonu */

/** Bölümlerin sınav kademesi çarpanlarının geometrik ortalaması (kaydı olmayan bölüm "yeterli"). */
function kademeCarpani(yol: YolKaydi, bolumler: Record<string, BolumHikaye>): number {
  let log = 0;
  for (const c of CHAPTERS) {
    const sinavlar = (bolumler[c.id]?.sahneler ?? []).flatMap((s) => (s.sinav ? [s.sinav.id] : []));
    const kayitli = sinavlar.flatMap((id) => (yol.kademe[id] ? [KADEME_CARPANI[yol.kademe[id]]] : []));
    if (kayitli.length) log += kayitli.reduce((t, x) => t + Math.log(x), 0) / kayitli.length;
  }
  return Math.exp(log / CHAPTERS.length);
}

function izCarpani(v: number): number {
  return 1 + IZ_ETKI * Math.max(0, Math.min(IZ_TAVAN, v));
}

function aralikta(x: number): number {
  return Math.max(BIRIKIM_ARALIK.min, Math.min(BIRIKIM_ARALIK.maks, x));
}

/**
 * Prolog sonunda rektörlüğe taşınan birikim: Bilgi/sn tabanı, tık gücü (rates() içindeki taban 1
 * dahil, `PROLOG_TABAN_HEDEF.tik` gibi) ve başlangıç Bilgisi.
 * `taban × kademe × iz`, ortalama yolun 0,5–2 katına sıkıştırılır; sonra Kestirme yol ve Kısa yol eklenir.
 */
export function kariyerBirikimi(
  state: GameState, bolumler: Record<string, BolumHikaye> = BOLUM_SAHNELERI,
): { bilgiSn: number; tik: number; bilgi: number } {
  const k = kademeCarpani(state.hikaye.yol, bolumler);
  const merak = izCarpani(state.hikaye.iz.merak);
  const disiplin = izCarpani(state.hikaye.iz.disiplin);
  const agac = (1 + AGAC_ETKI.kestirme * agacSv(state, 'kestirme')) * (1 + MUTEVELLI_ETKI.kisaYol * mutevelliSv(state, 'kisa-yol'));
  return {
    bilgiSn: PROLOG_TABAN_HEDEF.bilgiSn * aralikta(k * merak) * agac,
    tik: PROLOG_TABAN_HEDEF.tik * aralikta(k * disiplin) * agac,
    bilgi: PROLOG_TABAN_HEDEF.bilgi * aralikta(k * Math.sqrt(merak * disiplin)) * agac,
  };
}

/**
 * Prologu bitirir ve rektörlüğü başlatır: kariyer birikimi kesinleşir, başlangıç Bilgisi eklenir,
 * Çevre sevilirliğe, Hırs saygınlığa (en çok +10) eklenir, bu hayatın yolu `sonYol` olur.
 * Rektörlüğün başlangıç anı (`hayat.rektorBas`) bugünkü kuralla dünyanın ilk adımında yazılır.
 */
export function prologBitir(state: GameState, bolumler: Record<string, BolumHikaye> = BOLUM_SAHNELERI): GameState {
  if (isRector(state)) return state;
  const b = kariyerBirikimi(state, bolumler);
  const iz = state.hikaye.iz;
  const ek = (v: number) => Math.max(0, Math.min(IZ_TAVAN, v));
  const yol: YolKaydi = { secim: { ...state.hikaye.yol.secim }, kademe: { ...state.hikaye.yol.kademe } };
  const next = earn(state, new Decimal(b.bilgi));
  return {
    ...next,
    chapter: CHAPTERS.length,
    chapterEarned: new Decimal(0),
    stats: {
      sevilirlik: clampStat(next.stats.sevilirlik + ek(iz.cevre)),
      sayginlik: clampStat(next.stats.sayginlik + ek(iz.hirs)),
    },
    hikaye: { ...next.hikaye, sahne: null, bolumBilgi: 0, birikim: { bilgiSn: b.bilgiSn, tik: b.tik } },
    koleksiyon: { ...next.koleksiyon, hikaye: { ...next.koleksiyon.hikaye, sonYol: yol } },
  };
}

/* ---------------------------------------------------------------- Prologu geçme */

/** Önceki bir prolog yolu kayıtlıysa ve prolog sürüyorsa geçilebilir (hayat sayısına bakılmaz). */
export function gecilebilir(state: GameState): boolean {
  return state.koleksiyon.hikaye.sonYol !== null && !isRector(state);
}

/**
 * Kalan bölümleri önceki hayatın yolundan yaşar: kayıtlı seçim açıksa o, değilse ilk açık seçenek;
 * kayıtlı kademe, yoksa "yeterli". Etkiler aynen uygulanır; hiçbir sahne görüldü sayılmaz.
 */
export function prologuGec(state: GameState, bolumler: Record<string, BolumHikaye> = BOLUM_SAHNELERI): GameState {
  if (!gecilebilir(state)) return state;
  const kayit = state.koleksiyon.hikaye.sonYol!;
  let s: GameState = { ...state, hikaye: { ...state.hikaye, geciliyor: true } };
  // Bozuk sahne verisine karşı adım sınırı.
  for (let adim = 0; adim < 10_000 && !isRector(s); adim++) {
    const bolum = aktifBolum(s, bolumler);
    if (!bolum) break;
    let sahne = aktifSahne(s, bolum);
    if (!sahne) {
      s = hikayeBaslat(s, bolum);
      sahne = aktifSahne(s, bolum);
      if (!sahne) break;
    }
    let sonraki: GameState;
    if (sahne.cikis) sonraki = bolumBitir(s, bolum, bolumler);
    else if (sahne.secenekler?.length) {
      const acik = acikSecenekler(s, sahne);
      const sec = acik.find((x) => x.id === kayit.secim[sahne!.id]) ?? acik[0];
      sonraki = sec ? secimYap(s, sec.id, bolum) : s;
    } else if (sahne.sinav) sonraki = sinavBitir(s, kayit.kademe[sahne.sinav.id] ?? 'yeterli', bolum);
    else sonraki = devam(s, bolum);
    if (sonraki === s) break;
    s = sonraki;
  }
  return { ...s, hikaye: { ...s.hikaye, geciliyor: false } };
}

/* ---------------------------------------------------------------- Hayat defteri */

/** Sahne bir hayatta görülmüş mü (bu hayatta bitirilenler dahil). */
export function gorulduMu(state: GameState, sahneId: string): boolean {
  return !!state.koleksiyon.hikaye.gorulen[sahneId];
}

/** Bölüm başına görülmüş sahne ve kapanış sayıları. */
export function hayatDefteri(
  state: GameState, bolumler: Record<string, BolumHikaye> = BOLUM_SAHNELERI,
): { bolum: string; gorulen: number; toplam: number; kapanis: number; kapanisToplam: number }[] {
  const k = state.koleksiyon.hikaye;
  return CHAPTERS.map((c) => {
    const b = bolumler[c.id];
    const sahneler = b?.sahneler ?? [];
    const kapanis = b?.kapanis ?? [];
    return {
      bolum: c.id,
      gorulen: sahneler.filter((s) => k.gorulen[s.id]).length,
      toplam: sahneler.length,
      kapanis: kapanis.filter((id) => k.kapanis[id]).length,
      kapanisToplam: kapanis.length,
    };
  });
}

/**
 * Hayat defterinin dolma oranı (0–1): görülen sahne, görülen kapanış varyantı ve tanınan kişi sayısının
 * toplama oranı. Koleksiyon yüzdesine (`koleksiyonYuzdesi`) ek olarak girer.
 */
export function hikayeOrani(state: GameState, bolumler: Record<string, BolumHikaye> = BOLUM_SAHNELERI): number {
  const d = hayatDefteri(state, bolumler);
  const kisi = Object.keys(TANIDIKLAR);
  const pay = d.reduce((a, x) => a + x.gorulen + x.kapanis, 0) + kisi.filter((t) => state.koleksiyon.hikaye.tanidik[t as TanidikId]).length;
  const payda = d.reduce((a, x) => a + x.toplam + x.kapanisToplam, 0) + kisi.length;
  return payda ? pay / payda : 0;
}
