import { sayacEkle } from './sayac';
import {
  AGILLAR, AgilDef, AgilId, DAMLA_HIZ, EKINLER, EkinDef, ISLAH_VERIM, MEVSIM_DISI_FIYAT, SILO_HASAT, SILO_TABAN, SOGUK_HAVA_SILO,
  TARLA_BASLANGIC, TARLA_BEDEL, TARLA_BUYUME, TARLA_EN_FAZLA, TARLA_SEVIYE_BEDEL, TARLA_SEVIYE_BUYUME, TARLA_SEVIYE_EN_FAZLA, TARLA_VERIM_BUYUME, URUNLER, UrunId,
  YEM_FABRIKASI, YEM_FIYATI, YEM_URUNLERI,
} from '../data/isletme';
import { fiyatCarpani, tlCarpani } from './bonus';
import { acikMi, argeVar, tlEkle, tlHarca } from './isletme';
import type { CiftlikState, GameState, Tarla } from './state';
import { mevsim } from './zaman';

export function ekin(id: UrunId): EkinDef | undefined {
  return EKINLER.find((e) => e.id === id);
}

function ciftlikGuncelle(state: GameState, fn: (c: CiftlikState) => CiftlikState): GameState {
  return { ...state, isletme: { ...state.isletme, ciftlik: fn(state.isletme.ciftlik) } };
}

export function mevsimindeMi(e: EkinDef, now: number): boolean {
  return e.mevsimler.includes(mevsim(now));
}

export function ekilebilir(state: GameState, e: EkinDef, now: number): boolean {
  return argeVar(state, 'sera') || mevsimindeMi(e, now);
}

export function buyumeSuresi(state: GameState, e: EkinDef): number {
  return e.dakika * 60_000 * (argeVar(state, 'damla') ? DAMLA_HIZ : 1);
}

export function hasatVerimi(state: GameState, e: EkinDef, t: Tarla): number {
  return Math.round(e.verim * verimCarpani(t.seviye) * (argeVar(state, 'islah') ? ISLAH_VERIM : 1));
}

/** Tarla seviyesinin verim çarpanı. */
export function verimCarpani(seviye: number): number {
  return TARLA_VERIM_BUYUME ** (seviye - 1);
}

export function siloKapasitesi(state: GameState): number {
  const c = state.isletme.ciftlik;
  const taban = SILO_TABAN * Math.max(1, c.tarlalar.length / 2);
  // Silo tarlalarla büyür: en verimli ekinle SILO_HASAT tam hasat sığar.
  const enVerim = Math.max(...EKINLER.map((e) => e.verim));
  const hasatlik = SILO_HASAT * c.tarlalar.reduce((t, x) => t + enVerim * verimCarpani(x.seviye), 0);
  return Math.max(taban, hasatlik) * (argeVar(state, 'soguk-hava') ? SOGUK_HAVA_SILO : 1);
}

export function siloDolu(state: GameState): number {
  return Object.values(state.isletme.ciftlik.silo).reduce((t, v) => t + (v ?? 0), 0);
}

/** Siloya koyar; yer yoksa artan kaybolur. Eklenen miktarı döndürür. */
function siloyaKoy(state: GameState, silo: CiftlikState['silo'], u: UrunId, miktar: number): number {
  const bos = Math.max(0, siloKapasitesi(state) - Object.values(silo).reduce((t, v) => t + (v ?? 0), 0));
  const giren = Math.min(bos, miktar);
  silo[u] = (silo[u] ?? 0) + giren;
  return giren;
}

export function ek(state: GameState, i: number, u: UrunId, now: number): GameState {
  const e = ekin(u);
  const t = state.isletme.ciftlik.tarlalar[i];
  if (!acikMi(state, 'ciftlik') || !e || !t || t.ekin || !ekilebilir(state, e, now)) return state;
  return ciftlikGuncelle(state, (c) => ({
    ...c,
    tarlalar: c.tarlalar.map((x, j) => (j === i ? { ...x, ekin: u, hazir: now + buyumeSuresi(state, e) } : x)),
  }));
}

export function tekrarDegistir(state: GameState, i: number): GameState {
  return ciftlikGuncelle(state, (c) => ({ ...c, tarlalar: c.tarlalar.map((x, j) => (j === i ? { ...x, tekrar: !x.tekrar } : x)) }));
}

/**
 * Olgun tarlaları hasat eder. Tekrar açıksa ve ekin mevsimindeyse, olgunlaştığı andan itibaren
 * yeniden ekilir; uzun yoklukta (hasat makinesiyle) birden çok tur dönebilir.
 */
function hasatEt(state: GameState, now: number, cokTur: boolean): { state: GameState; toplam: number } {
  const silo = { ...state.isletme.ciftlik.silo };
  let toplam = 0;
  const tarlalar = state.isletme.ciftlik.tarlalar.map((t) => {
    let x = t;
    let tur = 0;
    while (x.ekin && x.hazir !== undefined && x.hazir <= now && tur < 500) {
      const e = ekin(x.ekin)!;
      toplam += siloyaKoy(state, silo, e.id, hasatVerimi(state, e, x));
      const an = cokTur ? x.hazir : now;
      x = x.tekrar && ekilebilir(state, e, an) ? { ...x, hazir: an + buyumeSuresi(state, e) } : { seviye: x.seviye, tekrar: x.tekrar };
      tur++;
      if (!cokTur) break;
    }
    return x;
  });
  const next = ciftlikGuncelle(state, (c) => ({ ...c, tarlalar, silo }));
  return { state: toplam > 0 ? sayacEkle(next, 'hasat') : next, toplam };
}

export function olgunTarla(state: GameState, now: number): number {
  return state.isletme.ciftlik.tarlalar.filter((t) => t.ekin && t.hazir !== undefined && t.hazir <= now).length;
}

/** Ana eylem: olgun tarlaları hasat eder; yoksa büyüyen ekinleri bir saniye öne alır (çapa). */
export function hasat(state: GameState, now: number): { state: GameState; toplam: number } {
  if (!acikMi(state, 'ciftlik')) return { state, toplam: 0 };
  if (olgunTarla(state, now)) return hasatEt(state, now, false);
  return {
    state: ciftlikGuncelle(state, (c) => ({
      ...c,
      tarlalar: c.tarlalar.map((t) => (t.hazir !== undefined ? { ...t, hazir: t.hazir - 1000 } : t)),
    })),
    toplam: 0,
  };
}

export function agil(id: AgilId): AgilDef {
  return AGILLAR.find((a) => a.id === id)!;
}

export function agilKapasitesi(state: GameState, id: AgilId): number {
  return agil(id).kapasite * state.isletme.ciftlik.agil[id].seviye;
}

/** Hayvanları besler ve ürünlerini siloya koyar. Yem silodan, yoksa TL ile alınır. */
function hayvanAdim(state: GameState, dt: number): GameState {
  const c = state.isletme.ciftlik;
  const ihtiyac = AGILLAR.reduce((t, a) => t + c.agil[a.id].hayvan * a.yem * (dt / 60), 0) * (argeVar(state, 'yem-fabrikasi') ? YEM_FABRIKASI : 1);
  if (ihtiyac <= 0) return c.ac ? ciftlikGuncelle(state, (x) => ({ ...x, ac: false })) : state;
  const silo = { ...c.silo };
  let kalan = ihtiyac;
  for (const u of YEM_URUNLERI) {
    const al = Math.min(silo[u] ?? 0, kalan);
    silo[u] = (silo[u] ?? 0) - al;
    kalan -= al;
  }
  let next: GameState = state;
  if (kalan > 0) {
    const alinabilir = Math.min(kalan, next.tl.toNumber() / YEM_FIYATI);
    if (alinabilir > 0) {
      next = tlHarca(next, alinabilir * YEM_FIYATI) ?? next;
      kalan -= alinabilir;
    }
  }
  const beslenme = 1 - kalan / ihtiyac;
  const agilYeni = { ...c.agil };
  for (const a of AGILLAR) {
    const g = c.agil[a.id];
    const uretim = g.birikim + ((g.hayvan * dt) / a.saniye) * beslenme;
    const tam = Math.floor(uretim);
    if (tam > 0) siloyaKoy(next, silo, a.urun, tam);
    agilYeni[a.id] = { ...g, birikim: uretim - tam };
  }
  return ciftlikGuncelle(next, (x) => ({ ...x, silo, agil: agilYeni, ac: beslenme < 0.999 }));
}

/** Çiftliği dt saniye ilerletir. */
export function ciftlikAdim(state: GameState, now: number, dt: number): GameState {
  if (!acikMi(state, 'ciftlik')) return state;
  let next = state;
  if (argeVar(next, 'hasat-makinesi') && olgunTarla(next, now)) next = hasatEt(next, now, true).state;
  if (dt > 0) next = hayvanAdim(next, dt);
  return next;
}

export function urunFiyati(u: UrunId, now: number): number {
  const e = ekin(u);
  return URUNLER[u].fiyat * (e && !mevsimindeMi(e, now) ? MEVSIM_DISI_FIYAT : 1);
}

/** Oyuncunun eline geçen satış fiyatı: pazar fiyatı × Pazarlıkçı × Ticaret odası × hayalet. */
export function satisFiyati(state: GameState, u: UrunId, now: number): number {
  return urunFiyati(u, now) * fiyatCarpani(state) * tlCarpani(state, 'ciftlik');
}

export function urunSat(state: GameState, u: UrunId, miktar: number, now: number): GameState {
  const var_ = state.isletme.ciftlik.silo[u] ?? 0;
  const m = Math.min(var_, Math.max(0, Math.floor(miktar)));
  if (m <= 0) return state;
  return tlEkle(ciftlikGuncelle(state, (c) => ({ ...c, silo: { ...c.silo, [u]: var_ - m } })), m * satisFiyati(state, u, now));
}

/** Hayvan ürünlerinin saniyelik pazar değeri (özet için). */
export function ciftlikDegerSaniye(state: GameState, now: number): number {
  if (!acikMi(state, 'ciftlik')) return 0;
  const c = state.isletme.ciftlik;
  let t = AGILLAR.reduce((s, a) => s + (c.agil[a.id].hayvan / a.saniye) * satisFiyati(state, a.urun, now), 0);
  for (const x of c.tarlalar) {
    if (!x.ekin) continue;
    const e = ekin(x.ekin)!;
    t += (hasatVerimi(state, e, x) * satisFiyati(state, e.id, now)) / (buyumeSuresi(state, e) / 1000);
  }
  return t;
}

export function tarlaBedeli(state: GameState): number {
  return TARLA_BEDEL * TARLA_BUYUME ** (state.isletme.ciftlik.tarlalar.length - TARLA_BASLANGIC);
}

export function tarlaAl(state: GameState): GameState {
  if (!acikMi(state, 'ciftlik') || state.isletme.ciftlik.tarlalar.length >= TARLA_EN_FAZLA) return state;
  const odendi = tlHarca(state, tarlaBedeli(state));
  if (!odendi) return state;
  return ciftlikGuncelle(odendi, (c) => ({ ...c, tarlalar: [...c.tarlalar, { seviye: 1, tekrar: true }] }));
}

export function tarlaSeviyeBedeli(t: Tarla): number {
  return Math.floor(TARLA_SEVIYE_BEDEL * TARLA_SEVIYE_BUYUME ** t.seviye);
}

export function tarlaYukselt(state: GameState, i: number): GameState {
  const t = state.isletme.ciftlik.tarlalar[i];
  if (!t || t.seviye >= TARLA_SEVIYE_EN_FAZLA) return state;
  const odendi = tlHarca(state, tarlaSeviyeBedeli(t));
  if (!odendi) return state;
  return ciftlikGuncelle(odendi, (c) => ({ ...c, tarlalar: c.tarlalar.map((x, j) => (j === i ? { ...x, seviye: x.seviye + 1 } : x)) }));
}

export function hayvanBedeli(state: GameState, id: AgilId): number {
  const a = agil(id);
  return Math.floor(a.bedel * a.buyume ** state.isletme.ciftlik.agil[id].hayvan);
}

export function hayvanAl(state: GameState, id: AgilId): GameState {
  const g = state.isletme.ciftlik.agil[id];
  if (!acikMi(state, 'ciftlik') || g.hayvan >= agilKapasitesi(state, id)) return state;
  const odendi = tlHarca(state, hayvanBedeli(state, id));
  if (!odendi) return state;
  return ciftlikGuncelle(odendi, (c) => ({ ...c, agil: { ...c.agil, [id]: { ...g, hayvan: g.hayvan + 1 } } }));
}

export function agilSeviyeBedeli(state: GameState, id: AgilId): number {
  const a = agil(id);
  return Math.floor(a.seviyeBedel * a.seviyeBuyume ** (state.isletme.ciftlik.agil[id].seviye - 1));
}

export function agilYukselt(state: GameState, id: AgilId): GameState {
  const g = state.isletme.ciftlik.agil[id];
  const odendi = tlHarca(state, agilSeviyeBedeli(state, id));
  if (!odendi) return state;
  return ciftlikGuncelle(odendi, (c) => ({ ...c, agil: { ...c.agil, [id]: { ...g, seviye: g.seviye + 1 } } }));
}
