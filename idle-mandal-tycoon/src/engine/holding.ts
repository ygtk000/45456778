/**
 * Holding (Aşama 6, katman 3): Hisse, yönetim ağacı, birleşmeler ve yönetim kurulu.
 */
import {
  BIRLESMELER, BIRLESME_ILK_DEGER, BIRLESME_ORAN, BirlesmeDef, HISSE_CARPAN, HOLDING_BILDIRIM, HOLDING_ESIK, KURUL_ARALIK,
  KURUL_ETKI, KURUL_KART, KURUL_KARTLARI, KURUL_SURE, KurulKartDef, KurulKartId, YONETIM, YonetimDef, YonetimId,
} from '../data/holding';
import type { IsletmeId } from '../data/isletme';
import { birlesmeVar, kurulEtkisi, yolEtkisi, yonetimSv } from './bonus';
import { vicdanEkle } from './golge';
import { temizGelir } from './gelir';
import { acikMi, isletmeDef, tlEkle, tlHarca } from './isletme';
import { mirasKazanci } from './miras';
import { addNotice, clampStat } from './rektor';
import { sonuKaydet } from './koleksiyon';
import { makeRng } from './rng';
import { GameState, HoldingState, MirasState, yeniVakif } from './state';
import { emekliyeAyir, fonEkle, katmanSifirla, vakifEngeli, vakifKazanci } from './vakif';

function holdingGuncelle(state: GameState, fn: (h: HoldingState) => HoldingState): GameState {
  return { ...state, holding: fn(state.holding) };
}

export function holdingAcik(state: GameState): boolean {
  return state.holding.sayi > 0;
}

/** Şimdi holding kurulsa döneme sayılacak VP. */
export function donemVp(state: GameState): number {
  return state.vakif.donem + vakifKazanci(state);
}

export function hisseKazanci(state: GameState): number {
  return Math.floor(Math.sqrt(HISSE_CARPAN * donemVp(state)) * (1 + yolEtkisi(state, 'hisse')));
}

export type HoldingEngeli = 'vakif' | 'puan' | null;

export function holdingEngeli(state: GameState): HoldingEngeli {
  if (vakifEngeli(state)) return 'vakif';
  if (donemVp(state) < HOLDING_ESIK) return 'puan';
  return null;
}

/** Holdingi kurar: vakıf katmanı ve altı sıfırlanır; emekli gücü ve toplamlar kalır; Hisse kazanılır. */
export function holdingKur(onceki: GameState, now: number): GameState {
  if (holdingEngeli(onceki)) return onceki;
  const state = sonuKaydet(onceki);
  const hisse = hisseKazanci(state);
  const vp = vakifKazanci(state);
  const { emekli } = emekliyeAyir(state, 0);
  const miras: MirasState = {
    ...state.miras,
    puan: 0,
    toplam: state.miras.toplam + mirasKazanci(state),
    hayat: 1,
    agac: {},
    hayaletler: [],
    gorev: {},
    donem: 0,
  };
  const vakif = { ...yeniVakif(), toplam: state.vakif.toplam + vp, emekli: state.vakif.emekli + emekli };
  const h = state.holding;
  const holding: HoldingState = {
    ...h,
    sayi: h.sayi + 1,
    hisse: h.hisse + hisse,
    toplam: h.toplam + hisse,
    donem: h.donem + hisse,
    // İlk holdingde kurul hemen toplanır; sonrakilerde takvimi korunur.
    sonrakiKurul: h.sonrakiKurul || now,
  };
  return katmanSifirla(state, now, miras, vakif, holding);
}

/* ---------------------------------------------------------------- Yönetim ağacı */

export function yonetimDef(id: YonetimId): YonetimDef {
  return YONETIM.find((y) => y.id === id)!;
}

export function yonetimBedeli(state: GameState, id: YonetimId): number {
  const d = yonetimDef(id);
  return Math.ceil(d.bedel * d.buyume ** yonetimSv(state, id));
}

export function yonetimAlinabilir(state: GameState, id: YonetimId): boolean {
  return yonetimSv(state, id) < yonetimDef(id).maks && state.holding.hisse >= yonetimBedeli(state, id);
}

export function yonetimAl(state: GameState, id: YonetimId): GameState {
  if (!yonetimAlinabilir(state, id)) return state;
  const bedel = yonetimBedeli(state, id);
  return holdingGuncelle(state, (h) => ({ ...h, hisse: h.hisse - bedel, agac: { ...h.agac, [id]: yonetimSv(state, id) + 1 } }));
}

/* ---------------------------------------------------------------- Birleşmeler */

export function birlesme(id: string): BirlesmeDef | undefined {
  return BIRLESMELER.find((b) => b.id === id);
}

function sirketDegeri(id: IsletmeId): number {
  const d = isletmeDef(id);
  return d.holding ? d.bedel : BIRLESME_ILK_DEGER;
}

export function birlesmeBedeli(state: GameState, b: BirlesmeDef): number {
  const toplam = sirketDegeri(b.ortaklar[0]) + sirketDegeri(b.ortaklar[1]);
  return Math.round(toplam * BIRLESME_ORAN * (kurulEtkisi(state, 'birlesme-firsati') ? KURUL_ETKI.birlesme : 1));
}

export function birlesmeYapilabilir(state: GameState, b: BirlesmeDef): boolean {
  return holdingAcik(state) && !birlesmeVar(state, b.id) && b.ortaklar.every((o) => acikMi(state, o));
}

export function birlesmeYap(state: GameState, id: string, now: number): GameState {
  const b = birlesme(id);
  if (!b || !birlesmeYapilabilir(state, b)) return state;
  const odendi = tlHarca(state, birlesmeBedeli(state, b));
  if (!odendi) return state;
  const next = { ...odendi, isletme: { ...odendi.isletme, birlesme: { ...odendi.isletme.birlesme, [id]: true } } };
  return addNotice(next, now, HOLDING_BILDIRIM.birlesme(b.ad));
}

/* ---------------------------------------------------------------- Yönetim kurulu */

export function kurulKarti(id: KurulKartId): KurulKartDef {
  return KURUL_KARTLARI.find((k) => k.id === id)!;
}

export function kurulKartSayisi(state: GameState): number {
  return KURUL_KART + yonetimSv(state, 'koltuk');
}

/** Ağırlıklı, tekrarsız kart çekimi. */
function kartCek(state: GameState, n: number): { state: GameState; kartlar: KurulKartId[] } {
  const rng = makeRng(state.seed);
  let havuz = [...KURUL_KARTLARI];
  const kartlar: KurulKartId[] = [];
  while (kartlar.length < n && havuz.length) {
    const toplam = havuz.reduce((t, k) => t + k.agirlik, 0);
    let r = rng.next() * toplam;
    const k = havuz.find((x) => (r -= x.agirlik) < 0) ?? havuz[havuz.length - 1];
    kartlar.push(k.id);
    havuz = havuz.filter((x) => x !== k);
  }
  return { state: { ...state, seed: rng.seed }, kartlar };
}

/** Kurul kararını uygular; yeni toplantı KURUL_ARALIK sonra. */
export function kurulKartSec(state: GameState, id: KurulKartId, now: number): GameState {
  if (!state.holding.kartlar.includes(id)) return state;
  const d = kurulKarti(id);
  let next = holdingGuncelle(state, (h) => ({
    ...h,
    kartlar: [],
    sonrakiKurul: now + KURUL_ARALIK * 1000,
    etkiler: d.sureli ? [...h.etkiler.filter((e) => e.id !== id), { id, bitis: now + KURUL_SURE * 1000 }] : h.etkiler,
  }));
  const s = { ...next.stats };
  switch (id) {
    case 'temettu':
      next = tlEkle(next, temizGelir(state, now) * KURUL_ETKI.temettuSaniye);
      break;
    case 'kucultme':
      s.sevilirlik = clampStat(s.sevilirlik - KURUL_ETKI.kucultmeStat);
      break;
    case 'sosyal-sorumluluk':
      s.sevilirlik = clampStat(s.sevilirlik + KURUL_ETKI.sosyalStat);
      next = fonEkle(vicdanEkle(next, 1), KURUL_ETKI.sosyalFon);
      break;
    case 'halka-arz':
      s.sayginlik = clampStat(s.sayginlik - KURUL_ETKI.halkaArzStat);
      next = holdingGuncelle(next, (h) => ({ ...h, hisse: h.hisse + 1, toplam: h.toplam + 1, donem: h.donem + 1 }));
      break;
    case 'lobi':
      next = { ...next, golge: { ...next.golge, denetim: Math.min(100, next.golge.denetim + KURUL_ETKI.lobiDenetim) } };
      break;
    case 'kriz':
      next = { ...next, golge: { ...next.golge, denetim: Math.max(0, next.golge.denetim - KURUL_ETKI.kriz), itibarBitis: 0 } };
      break;
  }
  return { ...next, stats: s };
}

/** Holdingi ilerletir: biten kart etkileri düşer, zamanı gelince kurul toplanır. */
export function holdingAdim(state: GameState, now: number): GameState {
  if (!holdingAcik(state)) return state;
  let next = state;
  if (next.holding.etkiler.some((e) => e.bitis <= now)) {
    next = holdingGuncelle(next, (h) => ({ ...h, etkiler: h.etkiler.filter((e) => e.bitis > now) }));
  }
  const h = next.holding;
  if (!h.kartlar.length && h.sonrakiKurul && h.sonrakiKurul <= now) {
    const c = kartCek(next, kurulKartSayisi(next));
    next = holdingGuncelle(c.state, (x) => ({ ...x, kartlar: c.kartlar }));
    next = addNotice(next, now, HOLDING_BILDIRIM.kurul);
  }
  return next;
}

/** Şirket satın alındı bildirimi (isletmeAc'tan sonra çağrılır). */
export function satinAlmaBildirimi(state: GameState, id: IsletmeId, now: number): GameState {
  return addNotice(state, now, HOLDING_BILDIRIM.satinAlma(isletmeDef(id).ad));
}
