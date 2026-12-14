import {
  DOKUNUS_SERVIS_ORANI, ISTASYONLAR, ISTASYON_ESIKLERI, IstasyonDef, IstasyonId, KUYRUK_SEVIYE, KUYRUK_TABAN,
  MENU_EN_FAZLA, MENU_TABAN, MUSTERI_TABAN, SUBE_BEDEL, SUBE_BUYUME, SUBE_CARPAN, TARIFLER, TEDARIK_INDIRIM, TEDARIK_POPULERLIK,
  TarifDef, UrunId, kantinDalgasi,
} from '../data/isletme';
import { BIRLESME_ETKI, birlesmeEtkisi, birlesmeVar, fiyatCarpani, salonCarpani, tlCarpani } from './bonus';
import { acikMi, argeVar, tlEkle, tlHarca } from './isletme';
import type { GameState, KantinState } from './state';
import { saatDakika } from './zaman';

export function tarif(id: string): TarifDef | undefined {
  return TARIFLER.find((t) => t.id === id);
}

/** Seviyenin kapasitesi: seviye × taban, her eşikte iki kat. */
export function istasyonKapasite(def: IstasyonDef, seviye: number): number {
  const kat = ISTASYON_ESIKLERI.filter((e) => seviye >= e).length;
  return def.kapasite * seviye * 2 ** kat;
}

export function istasyonBedel(def: IstasyonDef, seviye: number): number {
  return Math.floor(def.bedel * def.buyume ** seviye);
}

/** Bir sonraki iki kat eşiği (yoksa undefined). */
export function sonrakiEsik(seviye: number): number | undefined {
  return ISTASYON_ESIKLERI.find((e) => e > seviye);
}

export function subeCarpani(k: KantinState): number {
  return SUBE_CARPAN ** k.sube;
}

/** Kantinin saniyelik porsiyon hızı ve darboğaz istasyonu. */
export function kantinHizi(k: KantinState): { hiz: number; darbogaz: IstasyonId } {
  let enAz = Infinity;
  let darbogaz: IstasyonId = 'malzeme';
  for (const d of ISTASYONLAR) {
    const c = istasyonKapasite(d, k.istasyon[d.id]);
    if (c < enAz) {
      enAz = c;
      darbogaz = d.id;
    }
  }
  return { hiz: enAz * subeCarpani(k), darbogaz };
}

/** Kuyruk kapasitesi; carpan Geniş salon düğümünden gelir (bkz. kuyrukSiniri). */
export function kuyrukKapasitesi(k: KantinState, carpan = 1): number {
  return (KUYRUK_TABAN + KUYRUK_SEVIYE * k.istasyon.servis) * subeCarpani(k) * carpan;
}

export function kuyrukSiniri(state: GameState): number {
  return kuyrukKapasitesi(state.isletme.kantin, salonCarpani(state));
}

export function menuKapasitesi(state: GameState): number {
  let n = MENU_TABAN;
  for (const id of ['menu-3', 'menu-4', 'menu-5']) if (argeVar(state, id)) n++;
  return Math.min(n, MENU_EN_FAZLA);
}

export function tarifAcik(state: GameState, t: TarifDef): boolean {
  return t.arge === 0 || argeVar(state, `tarif-${t.id}`);
}

function menuTarifleri(k: KantinState): TarifDef[] {
  return k.menu.map(tarif).filter((t): t is TarifDef => !!t);
}

/** Porsiyon başına ortalama kâr (TL) ve ortalama popülerlik; tedarik oranları hesaba katılır. */
export function porsiyon(k: KantinState, indirim = TEDARIK_INDIRIM): { kar: number; populerlik: number; fiyat: number } {
  const list = menuTarifleri(k);
  if (!list.length) return { kar: 0, populerlik: 0, fiyat: 0 };
  let kar = 0;
  let pop = 0;
  let fiyat = 0;
  for (const t of list) {
    const oran = k.tedarikOrani[t.id] ?? 0;
    kar += t.fiyat - t.maliyet * (1 - indirim * oran);
    pop += t.populerlik * (1 + TEDARIK_POPULERLIK * oran);
    fiyat += t.fiyat;
  }
  return { kar: kar / list.length, populerlik: pop / list.length, fiyat: fiyat / list.length };
}

/** Tedarik indirimi: Tedarik zinciri birleşmesiyle tam. */
export function tedarikIndirimi(state: GameState): number {
  return birlesmeVar(state, 'tedarik') ? 1 : TEDARIK_INDIRIM;
}

/** Porsiyon kârının çarpanı: Pazarlıkçı × Ticaret odası × görevdeki hayalet. */
export function karCarpani(state: GameState): number {
  return fiyatCarpani(state) * tlCarpani(state, 'kantin');
}

/** Çarpanlarla birlikte porsiyon başı kâr (TL). */
export function porsiyonKari(state: GameState, k: KantinState = state.isletme.kantin): number {
  return porsiyon(k, tedarikIndirimi(state)).kar * karCarpani(state);
}

/** Saniyelik müşteri gelişi: taban × dalga × sevilirlik × popülerlik × şube. */
export function musteriGelisi(state: GameState, now: number): number {
  const k = state.isletme.kantin;
  const [s, d] = saatDakika(now);
  return MUSTERI_TABAN * kantinDalgasi(s, d).carpan * (0.5 + state.stats.sevilirlik / 100) * porsiyon(k).populerlik * subeCarpani(k) *
    (1 + birlesmeEtkisi(state, 'yemekhane', BIRLESME_ETKI.yemekhane));
}

/** Şu anki saniyelik kâr tahmini (servis = hız ve gelişin küçüğü). */
export function kantinKarSaniye(state: GameState, now: number): number {
  if (!acikMi(state, 'kantin')) return 0;
  const k = state.isletme.kantin;
  return Math.min(kantinHizi(k).hiz, musteriGelisi(state, now)) * porsiyonKari(state);
}

/**
 * Çiftlikten tedarik: servis edilen porsiyonların ürününü silodan alır.
 * Tarif başına karşılanan oranı ve yeni siloyu döndürür.
 */
function tedarikEt(state: GameState, porsiyonSayisi: number): { oranlar: Record<string, number>; silo: GameState['isletme']['ciftlik']['silo'] } {
  const k = state.isletme.kantin;
  const silo = { ...state.isletme.ciftlik.silo };
  const oranlar: Record<string, number> = {};
  const list = menuTarifleri(k);
  if (!list.length || porsiyonSayisi <= 0) return { oranlar: k.tedarikOrani, silo };
  const pay = porsiyonSayisi / list.length;
  for (const t of list) {
    if (!t.urunler.length) {
      oranlar[t.id] = 0;
      continue;
    }
    let toplam = 0;
    for (const u of t.urunler as UrunId[]) {
      const var_ = silo[u] ?? 0;
      const al = Math.min(var_, pay);
      silo[u] = var_ - al;
      toplam += al / pay;
    }
    oranlar[t.id] = toplam / t.urunler.length;
  }
  return { oranlar, silo };
}

/** Kantini dt saniye ilerletir (now: adımın sonu). */
export function kantinAdim(state: GameState, now: number, dt: number): GameState {
  if (!acikMi(state, 'kantin') || dt <= 0) return state;
  const k = state.isletme.kantin;
  const gelen = musteriGelisi(state, now) * dt;
  const kapasite = kantinHizi(k).hiz * dt;
  const servis = Math.min(kapasite, k.kuyruk + gelen);
  let kuyruk = k.kuyruk + gelen - servis;
  const cap = kuyrukSiniri(state);
  const kayip = Math.max(0, kuyruk - cap);
  kuyruk = Math.min(kuyruk, cap);

  let next = state;
  let tedarikOrani = k.tedarikOrani;
  if (k.tedarik && acikMi(state, 'ciftlik')) {
    const t = tedarikEt(state, servis);
    tedarikOrani = t.oranlar;
    next = { ...next, isletme: { ...next.isletme, ciftlik: { ...next.isletme.ciftlik, silo: t.silo } } };
  } else if (Object.keys(tedarikOrani).length) {
    tedarikOrani = {};
  }
  const yeniK: KantinState = { ...k, kuyruk, tedarikOrani, servis: k.servis + servis, kayip: k.kayip + kayip };
  next = { ...next, isletme: { ...next.isletme, kantin: yeniK } };
  return tlEkle(next, servis * porsiyonKari(next, yeniK));
}

/** Dokunuşla servis edilecek porsiyon. */
export function dokunusPorsiyon(k: KantinState): number {
  return (1 + Math.floor(k.istasyon.servis * DOKUNUS_SERVIS_ORANI)) * subeCarpani(k);
}

/** n porsiyon servis eder (kuyruk n'den azsa kuyruk sıfırlanır, kazanç yine n porsiyondur). */
export function servisYap(state: GameState, n: number): { state: GameState; kazanc: number } {
  const k = state.isletme.kantin;
  const kazanc = n * porsiyonKari(state);
  const yeniK = { ...k, kuyruk: Math.max(0, k.kuyruk - n), servis: k.servis + n };
  return { state: tlEkle({ ...state, isletme: { ...state.isletme, kantin: yeniK } }, kazanc), kazanc };
}

/** Ana eylem: kuyruktan porsiyon servis eder; kuyruk boşsa ayaküstü bir müşteriye. */
export function servisEt(state: GameState): { state: GameState; kazanc: number } {
  if (!acikMi(state, 'kantin')) return { state, kazanc: 0 };
  const k = state.isletme.kantin;
  return servisYap(state, Math.max(1, Math.min(dokunusPorsiyon(k), Math.floor(k.kuyruk))));
}

export function istasyonYukselt(state: GameState, id: IstasyonId): GameState {
  const d = ISTASYONLAR.find((i) => i.id === id)!;
  const k = state.isletme.kantin;
  const odendi = tlHarca(state, istasyonBedel(d, k.istasyon[id]));
  if (!odendi) return state;
  return { ...odendi, isletme: { ...odendi.isletme, kantin: { ...k, istasyon: { ...k.istasyon, [id]: k.istasyon[id] + 1 } } } };
}

export function subeBedeli(k: KantinState): number {
  return SUBE_BEDEL * SUBE_BUYUME ** k.sube;
}

/** Yeni şube için gereken ticari bina sayısı (ilk şube arsasız açılır). */
export function subeIcinTicari(k: KantinState): number {
  return k.sube;
}

export function tamamlanmisTicari(state: GameState): number {
  return state.isletme.arsa.parseller.filter((p) => p.bina === 'ticari' && p.insaatBitis === undefined).length;
}

export function subeAcilabilir(state: GameState): boolean {
  const k = state.isletme.kantin;
  return tamamlanmisTicari(state) >= subeIcinTicari(k) && state.tl.gte(subeBedeli(k));
}

export function subeAc(state: GameState): GameState {
  if (!subeAcilabilir(state)) return state;
  const k = state.isletme.kantin;
  const odendi = tlHarca(state, subeBedeli(k))!;
  return { ...odendi, isletme: { ...odendi.isletme, kantin: { ...k, sube: k.sube + 1 } } };
}

/** Tarifi menüye ekler ya da çıkarır (menü en az bir yemek tutar, kapasiteyi aşmaz). */
export function menuDegistir(state: GameState, id: string): GameState {
  const t = tarif(id);
  if (!t || !tarifAcik(state, t)) return state;
  const k = state.isletme.kantin;
  let menu: string[];
  if (k.menu.includes(id)) {
    if (k.menu.length <= 1) return state;
    menu = k.menu.filter((m) => m !== id);
  } else {
    if (k.menu.length >= menuKapasitesi(state)) return state;
    menu = [...k.menu, id];
  }
  return { ...state, isletme: { ...state.isletme, kantin: { ...k, menu } } };
}

export function tedarikDegistir(state: GameState): GameState {
  const k = state.isletme.kantin;
  return { ...state, isletme: { ...state.isletme, kantin: { ...k, tedarik: !k.tedarik } } };
}
