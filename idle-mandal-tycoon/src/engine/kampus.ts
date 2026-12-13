/**
 * Kampüs yaşamı (Bölüm 2.6): haftalık etkinlikler, eşyaların pasifleri ve özel akış tetikleri.
 */
import { AKIS_TETIK, ETKINLIKLER, EtkinlikDef, EtkinlikHedefId, EtkinlikId } from '../data/kampus';
import { MEVSIM_SANIYE } from '../data/isletme';
import { isRector } from './game';
import { acikMi } from './isletme';
import { addNotice, clampStat } from './rektor';
import { pushPost } from './sosyal';
import { kantinHizi, musteriGelisi } from './kantin';
import { doluluk, odaSayisi } from './yurt';
import { uretimHizi } from './seramik';
import type { GameState, HaftalikEtkinlik } from './state';
import { gunDakikasi, mevsim } from './zaman';

const HAFTA_MS = 7 * 24 * 3600 * 1000;
const GUN_MS = 24 * 3600 * 1000;

/** Yerel saatle bu haftanın pazartesi gece yarısından türetilen hafta numarası. */
export function haftaNo(now: number): number {
  const d = new Date(now);
  const gun = (d.getDay() + 6) % 7;
  const pzt = new Date(d.getFullYear(), d.getMonth(), d.getDate() - gun).getTime();
  return Math.round(pzt / HAFTA_MS);
}

/** Bu haftanın bitişi (gelecek pazartesi gece yarısı, ms). */
export function haftaBitisi(now: number): number {
  const d = new Date(now);
  const gun = (d.getDay() + 6) % 7;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - gun + 7).getTime();
}

export function haftaninEtkinligi(hafta: number): EtkinlikId {
  return ((hafta % 2) + 2) % 2 === 0 ? 'kayit' : 'teknofest';
}

export function etkinlikDef(id: EtkinlikId): EtkinlikDef {
  return ETKINLIKLER.find((e) => e.id === id)!;
}

/** Yerel takvim günü numarası (gün başına bir kez çalışan tetikler için). */
function gunNo(now: number): number {
  const d = new Date(now);
  return Math.round(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / GUN_MS);
}

/** Hedefin ham sayacı (yurt dt ile birikir; burada yalnızca anlık sayaçlar). */
function sayac(state: GameState, id: EtkinlikHedefId): number {
  const i = state.isletme;
  switch (id) {
    case 'kantin-servis': return i.kantin.servis;
    case 'seramik-kalkan': return i.seramik.uretilen;
    case 'teknokent-patent': return i.teknokent.patentler.length;
    case 'uzay-firlatma': return i.uzay.firlatma;
    case 'yurt-ogrenci': return 0;
  }
}

/** İşletme açıldığında hedef: o anki saniyelik hız × süre, en az taban. */
function hedefHesapla(state: GameState, id: EtkinlikHedefId, now: number): number {
  const h = ETKINLIKLER.flatMap((e) => e.hedefler).find((x) => x.id === id)!;
  let hiz = 0;
  if (id === 'kantin-servis') hiz = Math.min(kantinHizi(state.isletme.kantin).hiz, musteriGelisi(state, now));
  if (id === 'yurt-ogrenci') hiz = (odaSayisi(state) * doluluk(state, now)) / (24 * 3600);
  if (id === 'seramik-kalkan') hiz = uretimHizi(state, 'kalkan');
  return Math.max(h.taban, Math.round(hiz * h.saniye));
}

function kolHaftalik(state: GameState, h: HaftalikEtkinlik): GameState {
  return { ...state, koleksiyon: { ...state.koleksiyon, haftalik: h } };
}

/** Etkinliğin tamamlanma durumu: açık işletmelerin hepsi hedefte mi. */
export function etkinlikTamamMi(h: HaftalikEtkinlik): boolean {
  const tanimli = Object.keys(h.hedef) as EtkinlikHedefId[];
  return tanimli.length > 0 && tanimli.every((k) => (h.ilerleme[k] ?? 0) >= (h.hedef[k] ?? Infinity));
}

/** Haftalık etkinliği ilerletir. */
function etkinlikAdim(state: GameState, now: number, dt: number): GameState {
  const hafta = haftaNo(now);
  let h = state.koleksiyon.haftalik;
  let next = state;
  if (!h || h.hafta !== hafta) {
    h = { hafta, id: haftaninEtkinligi(hafta), hedef: {}, ilerleme: {}, son: {}, tamam: false };
    const def = etkinlikDef(h.id);
    if (def.hedefler.some((x) => acikMi(state, x.isletme))) next = addNotice(next, now, def.basla);
  }
  if (h.tamam) return next.koleksiyon.haftalik === h ? next : kolHaftalik(next, h);
  const def = etkinlikDef(h.id);
  const hedef = { ...h.hedef };
  const ilerleme = { ...h.ilerleme };
  const son = { ...h.son };
  for (const x of def.hedefler) {
    if (!acikMi(next, x.isletme)) continue;
    if (hedef[x.id] === undefined) {
      hedef[x.id] = hedefHesapla(next, x.id, now);
      son[x.id] = sayac(next, x.id);
      continue;
    }
    if (x.id === 'yurt-ogrenci') {
      ilerleme[x.id] = (ilerleme[x.id] ?? 0) + (odaSayisi(next) * doluluk(next, now) * Math.max(0, dt)) / (24 * 3600);
      continue;
    }
    if (x.id === 'seramik-kalkan' && next.isletme.seramik.urun !== 'kalkan') {
      son[x.id] = sayac(next, x.id);
      continue;
    }
    const c = sayac(next, x.id);
    const d = c - (son[x.id] ?? c);
    if (d > 0) ilerleme[x.id] = (ilerleme[x.id] ?? 0) + d;
    son[x.id] = c;
  }
  const yeni: HaftalikEtkinlik = { ...h, hedef, ilerleme, son };
  if (etkinlikTamamMi(yeni)) {
    yeni.tamam = true;
    next = { ...next, koleksiyon: { ...next.koleksiyon, etkinlik: { ...next.koleksiyon.etkinlik, [h.id]: (next.koleksiyon.etkinlik[h.id] ?? 0) + 1 } } };
    next = addNotice(next, now, def.bitti);
  }
  return kolHaftalik(next, yeni);
}

/** Özel akış gönderisi (rastgele gündemden bağımsız). */
function ozelGonderi(state: GameState, now: number, p: { name: string; handle: string; text: string }, category: 'rektor' | 'kantin', likes: number): GameState {
  return pushPost(state, { uid: 0, at: now, name: p.name, handle: p.handle, text: p.text, category, likes });
}

function tetikAdim(state: GameState, now: number): GameState {
  let next = state;
  const t = next.koleksiyon.tetik;
  const dk = gunDakikasi(now);
  const g = AKIS_TETIK.geceIsigi;
  if (dk >= g.bas && dk < g.bit && t['gece-isigi'] !== gunNo(now)) {
    next = ozelGonderi(next, now, g, 'rektor', 640);
    next = { ...next, koleksiyon: { ...next.koleksiyon, tetik: { ...next.koleksiyon.tetik, 'gece-isigi': gunNo(now) } } };
  }
  const donem = Math.floor(now / 1000 / MEVSIM_SANIYE);
  if (
    mevsim(now) === 'kis' && acikMi(next, 'ciftlik') && acikMi(next, 'kantin') &&
    !next.isletme.kantin.menu.includes('mercimek') && next.koleksiyon.tetik['soguk-sandvic'] !== donem
  ) {
    next = ozelGonderi(next, now, AKIS_TETIK.sogukSandvic, 'kantin', 410);
    next = {
      ...next,
      stats: { ...next.stats, sevilirlik: clampStat(next.stats.sevilirlik - 1) },
      koleksiyon: { ...next.koleksiyon, tetik: { ...next.koleksiyon.tetik, 'soguk-sandvic': donem } },
    };
  }
  return next;
}

/** Haftalık etkinlik adımı (işletme parçalarıyla birlikte, çevrimdışı da işler). Yalnızca rektörlükte. */
export function kampusAdim(state: GameState, now: number, dt: number): GameState {
  return isRector(state) ? etkinlikAdim(state, now, dt) : state;
}

/** Özel akış tetikleri: yalnızca canlı adımda (oyuncu o saatte oyundaysa). */
export function akisTetikAdim(state: GameState, now: number): GameState {
  return isRector(state) ? tetikAdim(state, now) : state;
}
