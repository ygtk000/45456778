import { sayacEkle } from './sayac';
import { GECE_PENCERE_RISK, MINIGAMES, MinigameDef, PENCERE_CARPANI, Pencere, SERI_ARTIS, SERI_TAVAN } from '../data/isletme';
import { beklemeCarpani, pencereUzatma, yolEtkisi } from './bonus';
import { earn, isRector, rates } from './game';
import { acikMi, tlEkle } from './isletme';
import { BAGIS_OYUN_FON, PARSEL_IHALE } from '../data/isletme';
import { nobetUygula, seramikGelirSaniye } from './seramik';
import { clampStat } from './rektor';
import { kantinKarSaniye } from './kantin';
import { temizGelir } from './gelir';
import { fonEkle } from './vakif';
import type { GameState } from './state';
import { gunDakikasi } from './zaman';

/** Yol oyunlarının ödül çarpanı (Zirve hazırlığı, Hakem ağı, Gece mesaisi). */
export function yolOyunCarpani(state: GameState): number {
  return 1 + yolEtkisi(state, 'oyun');
}

export function minigame(id: MinigameDef['id']): MinigameDef {
  return MINIGAMES.find((m) => m.id === id)!;
}

/** Görevdeki hayaletle değişmiş tanım: bekleme kısalır, pencereler uzar (gün sonunu aşmaz). */
export function etkinMinigame(state: GameState, def: MinigameDef): MinigameDef {
  const uz = pencereUzatma(state, def.mekan);
  const bc = beklemeCarpani(state, def.mekan);
  if (!uz && bc === 1) return def;
  return {
    ...def,
    bekleme: Math.round(def.bekleme * bc),
    pencereler: def.pencereler.map((p) => ({ ...p, bit: Math.min(24 * 60, p.bit + uz) })),
  };
}

export type MinigameDurum =
  | {
      acik: true;
      /** İçinde olunan çarpan penceresi (yoksa standart ödül). */
      pencere?: Pencere;
      pencereBitis?: number;
      /** Pencere dışındaysa bir sonraki pencere. */
      sonraki?: { at: number; pencere: Pencere };
    }
  | { acik: false; neden: 'kapali' | 'bekleme'; acilis: number };

/** Vakıf ya da holding oyunlarında katman kurulmuş mu. */
export function katmanAcik(state: GameState, def: MinigameDef): boolean {
  if (def.katman === 'vakif') return state.vakif.sayi > 0;
  if (def.katman === 'holding') return state.holding.sayi > 0;
  if (def.katman === 'yol') return state.yol.secili === def.yol;
  return true;
}

/** Şu an içinde olunan pencere. */
export function aktifPencere(def: MinigameDef, now: number): Pencere | undefined {
  const d = gunDakikasi(now);
  return def.pencereler.find((p) => d >= p.bas && d < p.bit);
}

/** Verilen dakikanın bugünkü (gerekirse yarınki) zaman damgası. */
function dakikaZamani(now: number, dakika: number, yarin: boolean): number {
  const t = new Date(now);
  t.setHours(0, 0, 0, 0);
  if (yarin) t.setDate(t.getDate() + 1);
  t.setMinutes(dakika);
  return t.getTime();
}

/** Bir sonraki pencerenin başlangıcı (ms) ve kendisi. */
export function sonrakiPencere(def: MinigameDef, now: number): { at: number; pencere: Pencere } {
  const d = gunDakikasi(now);
  const sirali = [...def.pencereler].sort((a, b) => a.bas - b.bas);
  const bugun = sirali.find((p) => p.bas > d);
  if (bugun) return { at: dakikaZamani(now, bugun.bas, false), pencere: bugun };
  return { at: dakikaZamani(now, sirali[0].bas, true), pencere: sirali[0] };
}

/** Minigame oynanabilir mi; değilse neden ve ne zaman açılacağı. Pencere artık kilit değil. */
export function minigameDurumu(state: GameState, ham: MinigameDef, now: number): MinigameDurum {
  const def = etkinMinigame(state, ham);
  const mekanAcik = def.mekan === 'rektorluk' ? isRector(state) : acikMi(state, def.mekan);
  if (!mekanAcik || !katmanAcik(state, def)) return { acik: false, neden: 'kapali', acilis: 0 };
  const beklemeBitis = (state.minigame[def.id] ?? 0) + def.bekleme * 1000;
  if (beklemeBitis > now) return { acik: false, neden: 'bekleme', acilis: beklemeBitis };
  const pencere = aktifPencere(def, now);
  if (pencere) return { acik: true, pencere, pencereBitis: dakikaZamani(now, pencere.bit, false) };
  return { acik: true, sonraki: sonrakiPencere(def, now) };
}

/** Oyun başlatılırken pencere içinde miydi? (Başlangıç zamanı state.minigame'de durur.) */
export function pencerede(state: GameState, id: MinigameDef['id']): boolean {
  const bas = state.minigame[id];
  return bas !== undefined && !!aktifPencere(etkinMinigame(state, minigame(id)), bas);
}

/** Pencere ödül çarpanı (gece vardiyasında ödül değil risk değişir). */
export function pencereCarpani(state: GameState, id: MinigameDef['id']): number {
  return id !== 'gece' && pencerede(state, id) ? PENCERE_CARPANI : 1;
}

/** Gece vardiyasında kasa başına risk çarpanı. */
export function geceRiskCarpani(state: GameState): number {
  return pencerede(state, 'gece') ? GECE_PENCERE_RISK : 1;
}

/** Oyunu başlatır: bekleme süresi buradan sayılır (yarıda bırakmak bedava tekrar sağlamaz). */
export function minigameBaslat(state: GameState, id: MinigameDef['id'], now: number): GameState | null {
  const def = minigame(id);
  if (!minigameDurumu(state, def, now).acik) return null;
  return { ...state, minigame: { ...state.minigame, [id]: now } };
}

/** Seri bonuslu puan: serinin n'inci doğrusu 1 + (n−1)·artış değer (tavanla). */
export function seriPuani(seri: number): number {
  return Math.min(SERI_TAVAN, 1 + SERI_ARTIS * (seri - 1));
}

/** Bir puanın değeri: o anki saniyelik gelirin odulSaniye katı. */
export function puanDegeri(state: GameState, id: MinigameDef['id'], now: number): number {
  const def = minigame(id);
  if (id === 'bagis') return BAGIS_OYUN_FON;
  if (id === 'gece') return Math.max(1, temizGelir(state, now)) * def.odulSaniye * yolOyunCarpani(state);
  if (def.katman === 'yol') return rates(state).perSecond.toNumber() * def.odulSaniye * yolOyunCarpani(state);
  if (id === 'pazarlik' || id === 'parsel') return Math.max(1, temizGelir(state, now)) * def.odulSaniye;
  if (id === 'firin') return Math.max(1, seramikGelirSaniye(state)) * def.odulSaniye;
  if (def.mekan === 'rektorluk') return rates(state).perSecond.toNumber() * def.odulSaniye;
  return Math.max(1, kantinKarSaniye(state, now)) * def.odulSaniye;
}

/** Oyunu bitirir ve ödülü verir (evrak: Bilgi, servis: TL). */
export function minigameBitir(state: GameState, id: MinigameDef['id'], puan: number, now: number): { state: GameState; odul: number } {
  if (!(puan > 0)) return { state, odul: 0 };
  const def = minigame(id);
  const hamPuan = puan;
  state = sayacEkle(state, 'minigame');
  puan *= pencereCarpani(state, id);
  if (id === 'firin') {
    const odul = puanDegeri(state, id, now) * puan;
    return { state: nobetUygula(tlEkle(state, odul), hamPuan, now), odul };
  }
  if (id === 'parsel') {
    const odul = puanDegeri(state, id, now) * puan;
    const art = Math.min(PARSEL_IHALE.sayginlikTavan, Math.floor(hamPuan / PARSEL_IHALE.puanSayginlik));
    const next = tlEkle(state, odul);
    return { state: art > 0 ? { ...next, stats: { ...next.stats, sayginlik: clampStat(next.stats.sayginlik + art) } } : next, odul };
  }
  if (id === 'bagis') {
    const fon = BAGIS_OYUN_FON * puan;
    return { state: fonEkle(state, fon), odul: fon };
  }
  if (id === 'pazarlik') {
    const odul = puanDegeri(state, id, now) * puan;
    return { state: tlEkle(state, odul), odul };
  }
  if (id === 'gece') {
    const odul = puanDegeri(state, id, now) * puan;
    return { state: { ...state, golge: { ...state.golge, kara: state.golge.kara + odul } }, odul };
  }
  if (def.katman === 'yol') {
    const odul = rates(state).perSecond.mul(def.odulSaniye * puan * yolOyunCarpani(state));
    return { state: earn(state, odul), odul: odul.toNumber() };
  }
  if (def.mekan === 'rektorluk') {
    const odul = rates(state).perSecond.mul(def.odulSaniye * puan);
    return { state: earn(state, odul), odul: odul.toNumber() };
  }
  const odul = puanDegeri(state, id, now) * puan;
  return { state: tlEkle(state, odul), odul };
}
