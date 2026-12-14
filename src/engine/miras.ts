/**
 * Yeni hayat (Aşama 4): Miras Puanı, hayatın sıfırlanması, hayat kararları, ağaç ve hayalet görevleri.
 */
import Decimal from 'break_infinity.js';
import type { Mekan } from '../data/isletme';
import {
  AGAC, AGAC_ETKI, DugumDef, DugumId, GOREV_SURESI_SAAT, GOREV_YERLERI, KART_ETKI, KART_HAYALET, KART_TURLERI, KartTur, MP_BILGI_ESIK,
  MP_CESITLILIK, MP_TL_ESIK, MP_YENI_ESIK, MP_YENI_SON,
} from '../data/miras';
import { CHAPTERS } from '../data/prolog';
import { MEZUN_ETKI, MUTEVELLI_ETKI } from '../data/vakif';
import { agacSv, cevrimdisiLimit, gorevKapasitesi, meydanTamam, mezunSayisi, mutevelliSv, yolEtkisi } from './bonus';
import { MEYDAN_ODUL, MeydanId } from '../data/koleksiyon';
import { hayatSonu, meydanAcik, sonuKaydet } from './koleksiyon';
import { advanceChapter, isChapterComplete, isRector } from './game';
import { herhangiAcik } from './isletme';
import { clampStat } from './rektor';
import { GameState, Hayalet, START_STAT, newGame } from './state';

/** log10; 0 ve altı için -Infinity. */
function log10(x: Decimal): number {
  return x.gt(0) ? x.log10() : -Infinity;
}

function parca(x: Decimal, esik: number): number {
  const d = log10(x) - esik;
  return d > 0 ? Math.floor(d * d) : 0;
}

/** Bu hayat şimdi bitse kazanılacak Miras Puanı. */
export function mirasKazanci(state: GameState): number {
  const ham = parca(state.hayat.bilgi, MP_BILGI_ESIK) + parca(state.hayat.tl, MP_TL_ESIK);
  const taban = Math.floor(
    ham * cesitlilikCarpani(state) * (1 + MUTEVELLI_ETKI.miras * mutevelliSv(state, 'miras')) * (1 + yolEtkisi(state, 'mp')),
  );
  return taban >= 1 ? taban + kesifBonusu(state) : taban;
}

/** Bu hayatta açık farklı işletme sayısı. */
export function acikIsletmeSayisi(state: GameState): number {
  return Object.values(state.isletme.acik).filter(Boolean).length;
}

export function cesitlilikCarpani(state: GameState): number {
  return MP_CESITLILIK[Math.min(MP_CESITLILIK.length - 1, acikIsletmeSayisi(state))];
}

/** Keşif bonusu: ilk kez görülecek hikâye sonu ve bu hayatta ilk kez aşılan eşikler. */
export function kesifBonusu(state: GameState): number {
  const yeniSon = state.hayat.yeniSon || (isRector(state) && !(state.koleksiyon.son[hayatSonu(state)] ?? 0)) ? MP_YENI_SON : 0;
  return yeniSon + MP_YENI_ESIK * state.hayat.yeniEsik.length;
}

/** Bir sonraki MP için gereken Bilgi (yalnızca Bilgi tarafı; TL de katkı verir). */
export function sonrakiMpBilgisi(state: GameState): Decimal {
  const simdi = parca(state.hayat.bilgi, MP_BILGI_ESIK);
  return Decimal.pow(10, MP_BILGI_ESIK + Math.sqrt(simdi + 1));
}

export function sonrakiMpTl(state: GameState): Decimal {
  const simdi = parca(state.hayat.tl, MP_TL_ESIK);
  return Decimal.pow(10, MP_TL_ESIK + Math.sqrt(simdi + 1));
}

export type YeniHayatEngeli = 'rektor' | 'isletme' | 'gorev' | 'puan' | null;

/** Görev süresinin dolmasına kalan süre (ms; 0: doldu). Rektörlük başlangıcı bilinmiyorsa (eski kayıt) 0. */
export function gorevKalan(state: GameState, now: number = state.lastSeen): number {
  const bas = state.hayat.rektorBas;
  if (!isRector(state) || bas === undefined) return 0;
  return Math.max(0, bas + GOREV_SURESI_SAAT * 3600_000 - now);
}

export function yeniHayatEngeli(state: GameState): YeniHayatEngeli {
  if (!isRector(state)) return 'rektor';
  if (!herhangiAcik(state)) return 'isletme';
  if (gorevKalan(state) > 0) return 'gorev';
  if (mirasKazanci(state) < 1) return 'puan';
  return null;
}

export function yeniHayatAcik(state: GameState): boolean {
  return yeniHayatEngeli(state) === null;
}

/** Bu hayattan doğacak hayaletin tipi: en çok seçilen kart türü (eşitlikte sıradaki ilk), yoksa Öncü. */
export function hayaletTipi(state: GameState): Hayalet['tip'] {
  let en: KartTur | null = null;
  let say = 0;
  for (const t of KART_TURLERI) {
    const n = Object.values(state.hayat.kartlar).filter((k) => k === t).length;
    if (n > say) {
      en = t;
      say = n;
    }
  }
  return en ? KART_HAYALET[en] : 'oncu';
}

export function hayaletSeviyesi(state: GameState): number {
  const b = log10(state.hayat.bilgi);
  const t = log10(state.hayat.tl);
  const sv = (Number.isFinite(b) ? Math.floor(b) - 10 : 0) + (Number.isFinite(t) ? Math.floor(t / 3) : 0);
  return Math.max(1, sv);
}

/** Bu hayattan doğacak hayalet (önizleme). */
export function yeniHayalet(state: GameState): Hayalet {
  const id = state.miras.hayaletler.reduce((m, h) => Math.max(m, h.id), 0) + 1;
  const b = log10(state.hayat.bilgi);
  const t = log10(state.hayat.tl);
  return {
    id,
    hayat: state.miras.hayat,
    tip: hayaletTipi(state),
    seviye: hayaletSeviyesi(state),
    bilgiLog: Number.isFinite(b) ? b : 0,
    tlLog: Number.isFinite(t) ? t : 0,
  };
}

/**
 * Hayatı bitirir: MP ve hayalet eklenir, oyun Eskişehir'den yeniden başlar.
 * Ağaç, hayaletler, görevler, görülmüş sahneler ve kimlik sayaçları kalır.
 */
export function yeniHayat(onceki: GameState, now: number, meydan: MeydanId | null = null): GameState {
  if (!yeniHayatAcik(onceki)) return onceki;
  const state = sonuKaydet(onceki);
  const kazanc = mirasKazanci(state);
  const hayalet = yeniHayalet(state);
  const miras = {
    ...state.miras,
    puan: state.miras.puan + kazanc,
    toplam: state.miras.toplam + kazanc,
    donem: state.miras.donem + kazanc,
    hayat: state.miras.hayat + 1,
    hayaletler: [...state.miras.hayaletler, hayalet],
    gorev: { ...state.miras.gorev },
  };
  // İlk hayalet boşta kalmasın: hiç görev yoksa rektörlüğe gider.
  if (!Object.keys(miras.gorev).length) miras.gorev.rektorluk = hayalet.id;
  const base = newGame(now, state.seed);
  const next: GameState = {
    ...base, seenScenes: state.seenScenes, nextUid: state.nextUid, miras, vakif: { ...state.vakif, bagis: 0 }, holding: state.holding,
    yol: state.yol, koleksiyon: state.koleksiyon,
    hayat: { ...base.hayat, meydan: meydan && meydanAcik(state) ? meydan : null },
  };
  return {
    ...next,
    stats: baslangicStatlari(next),
    offlineCapSeconds: cevrimdisiLimit(next),
  };
}

export function baslangicStatlari(state: GameState): GameState['stats'] {
  const sosyal = Math.min(MEZUN_ETKI.sosyalTavan, MEZUN_ETKI.sosyal * mezunSayisi(state, 'sosyal'));
  const akr = yolEtkisi(state, 'stat');
  const pop = meydanTamam(state, 'populist') ? MEYDAN_ODUL.populistSev : 0;
  return {
    sevilirlik: clampStat(START_STAT + sosyal + akr + pop + AGAC_ETKI.halkla * agacSv(state, 'halkla')),
    sayginlik: clampStat(START_STAT + sosyal + akr + AGAC_ETKI.kursu * agacSv(state, 'kursu')),
  };
}

/* ---------------------------------------------------------------- Hayat kararları */

/** Bölüm biterken kart seçimi gerekiyor mu (ikinci hayattan itibaren, her prolog bölümünde bir kez). */
export function kararGerekli(state: GameState): boolean {
  return state.miras.hayat >= 2 && !isRector(state) && isChapterComplete(state) && !state.hayat.kartlar[CHAPTERS[state.chapter].id];
}

/** Şans kartının bu bölümde verdiği TL. */
export function sansTl(chapter: number): number {
  return KART_ETKI.sansTl * KART_ETKI.sansBuyume ** chapter;
}

/** Kartı seçer, etkisini uygular ve bölümü bitirir. */
export function kartSec(state: GameState, tur: KartTur): GameState {
  if (!kararGerekli(state)) return state;
  const bolum = CHAPTERS[state.chapter].id;
  let next: GameState = { ...state, hayat: { ...state.hayat, kartlar: { ...state.hayat.kartlar, [bolum]: tur } } };
  const s = { ...next.stats };
  if (tur === 'mentor') s.sayginlik = clampStat(s.sayginlik + KART_ETKI.mentorSayginlik);
  if (tur === 'sans') {
    s.sevilirlik = clampStat(s.sevilirlik + KART_ETKI.sansSevilirlik);
    next = { ...next, tl: next.tl.add(sansTl(state.chapter)) };
  }
  if (tur === 'karanlik') {
    s.sevilirlik = clampStat(s.sevilirlik - KART_ETKI.karanlikSevilirlik);
    next = { ...next, hayat: { ...next.hayat, vicdan: next.hayat.vicdan - 1 } };
  }
  return advanceChapter({ ...next, stats: s });
}

/* ---------------------------------------------------------------- Ağaç */

export function dugum(id: DugumId): DugumDef {
  return AGAC.find((d) => d.id === id)!;
}

export function agacBedeli(state: GameState, id: DugumId): number {
  const d = dugum(id);
  return Math.ceil(d.bedel * d.buyume ** agacSv(state, id));
}

/** Düğüm açık mı: dalın ilk düğümü hep açık, diğerleri bir öncekinin en az 1 seviyesini ister. */
export function dugumAcik(state: GameState, id: DugumId): boolean {
  const d = dugum(id);
  if (d.golge && !state.miras.golgeAcik) return false;
  const dal = AGAC.filter((x) => x.dal === d.dal);
  const i = dal.indexOf(d);
  return i === 0 || agacSv(state, dal[i - 1].id) >= 1;
}

export function agacAlinabilir(state: GameState, id: DugumId): boolean {
  const d = dugum(id);
  return dugumAcik(state, id) && agacSv(state, id) < d.maks && state.miras.puan >= agacBedeli(state, id);
}

/** Düğümü bir seviye yükseltir; anında geçerli olan etkiler (çevrimdışı limit) uygulanır. */
export function agacAl(state: GameState, id: DugumId): GameState {
  if (!agacAlinabilir(state, id)) return state;
  const next: GameState = {
    ...state,
    miras: { ...state.miras, puan: state.miras.puan - agacBedeli(state, id), agac: { ...state.miras.agac, [id]: agacSv(state, id) + 1 } },
  };
  return { ...next, offlineCapSeconds: cevrimdisiLimit(next) };
}

/* ---------------------------------------------------------------- Görevler */

/** Hayaleti bir yere atar (başka yerdeyse taşınır). id undefined: yeri boşaltır. Kapasite aşılırsa değişmez. */
export function gorevVer(state: GameState, yer: Mekan, id: number | undefined): GameState {
  if (!GOREV_YERLERI.includes(yer)) return state;
  const gorev = { ...state.miras.gorev };
  if (id === undefined) {
    delete gorev[yer];
  } else {
    if (!state.miras.hayaletler.some((h) => h.id === id)) return state;
    for (const y of GOREV_YERLERI) if (gorev[y] === id) delete gorev[y];
    gorev[yer] = id;
    if (Object.keys(gorev).length > gorevKapasitesi(state)) return state;
  }
  return { ...state, miras: { ...state.miras, gorev } };
}

/** Hayaletin görev yeri (yoksa undefined). */
export function hayaletYeri(state: GameState, id: number): Mekan | undefined {
  return GOREV_YERLERI.find((y) => state.miras.gorev[y] === id);
}
