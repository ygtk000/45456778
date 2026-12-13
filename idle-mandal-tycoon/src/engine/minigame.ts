import { MINIGAMES, MinigameDef, Pencere, SERI_ARTIS, SERI_TAVAN } from '../data/isletme';
import { beklemeCarpani, pencereUzatma, yolEtkisi } from './bonus';
import { earn, isRector, rates } from './game';
import { acikMi, tlEkle } from './isletme';
import { BAGIS_OYUN_FON } from '../data/isletme';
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
  | { acik: true; pencere: Pencere; pencereBitis: number }
  | { acik: false; neden: 'kapali' | 'bekleme' | 'pencere'; acilis: number; pencere?: Pencere };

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

/** Minigame oynanabilir mi; değilse neden ve ne zaman açılacağı. */
export function minigameDurumu(state: GameState, ham: MinigameDef, now: number): MinigameDurum {
  const def = etkinMinigame(state, ham);
  const mekanAcik = def.mekan === 'rektorluk' ? isRector(state) : acikMi(state, def.mekan);
  if (!mekanAcik || !katmanAcik(state, def)) return { acik: false, neden: 'kapali', acilis: 0 };
  const beklemeBitis = (state.minigame[def.id] ?? 0) + def.bekleme * 1000;
  const pencere = aktifPencere(def, now);
  if (beklemeBitis > now) {
    // Bekleme bittiğinde pencere hâlâ açık mı? Değilse sonraki pencereyi söyle.
    const sonra = aktifPencere(def, beklemeBitis);
    if (sonra) return { acik: false, neden: 'bekleme', acilis: beklemeBitis, pencere: sonra };
    const s = sonrakiPencere(def, beklemeBitis);
    return { acik: false, neden: 'bekleme', acilis: s.at, pencere: s.pencere };
  }
  if (!pencere) {
    const s = sonrakiPencere(def, now);
    return { acik: false, neden: 'pencere', acilis: s.at, pencere: s.pencere };
  }
  return { acik: true, pencere, pencereBitis: dakikaZamani(now, pencere.bit, false) };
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
  if (id === 'pazarlik') return Math.max(1, temizGelir(state, now)) * def.odulSaniye;
  if (def.mekan === 'rektorluk') return rates(state).perSecond.toNumber() * def.odulSaniye;
  return Math.max(1, kantinKarSaniye(state, now)) * def.odulSaniye;
}

/** Oyunu bitirir ve ödülü verir (evrak: Bilgi, servis: TL). */
export function minigameBitir(state: GameState, id: MinigameDef['id'], puan: number, now: number): { state: GameState; odul: number } {
  if (!(puan > 0)) return { state, odul: 0 };
  const def = minigame(id);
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
