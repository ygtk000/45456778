/**
 * Kalıcı ağacın, hayat kararlarının ve görevdeki hayaletlerin çarpanları.
 * Saf yardımcılar: yalnızca durumu okur, oyun motorunun geri kalanına bağlı değildir.
 */
import {
  AGAC_ETKI, DugumId, HAYALET_BEKLEME_TAVAN, HAYALET_DOKUNUS, HAYALET_PENCERE_TAVAN, HAYALET_TIPLERI, KART_ETKI, KartTur,
  PROLOG_KISALMA, PROLOG_TABAN,
} from '../data/miras';
import type { Mekan } from '../data/isletme';
import { BASKIN } from '../data/golge';
import { BASE_OFFLINE_CAP_SECONDS, GameState, Hayalet } from './state';

export function agacSv(state: GameState, id: DugumId): number {
  return state.miras.agac[id] ?? 0;
}

export function kartSayisi(state: GameState, tur: KartTur): number {
  return Object.values(state.hayat.kartlar).filter((k) => k === tur).length;
}

/** Bilgi üretim çarpanı: Hızlı okuma × (Eğitim ve Karanlık kartları). */
export function bilgiCarpani(state: GameState): number {
  const kart = 1 + KART_ETKI.egitimBilgi * kartSayisi(state, 'egitim') + KART_ETKI.karanlikBilgi * kartSayisi(state, 'karanlik');
  return (1 + AGAC_ETKI.hizliOkuma * agacSv(state, 'hizli-okuma')) * kart;
}

/** Tık çarpanı: Kalem gücü × Mentor kartları. */
export function tikCarpani(state: GameState): number {
  return (1 + AGAC_ETKI.kalem * agacSv(state, 'kalem')) * (1 + KART_ETKI.mentorTik * kartSayisi(state, 'mentor'));
}

/** Saygınlığın Bilgi çarpanındaki ağırlığı. */
export function sayginlikAgirligi(state: GameState): number {
  return 1 + AGAC_ETKI.fenomen * agacSv(state, 'fenomen');
}

/** Prolog hedeflerinin çarpanı: her hayatta kısalır, Kestirme yol ayrıca kısaltır. */
export function prologCarpani(state: GameState): number {
  const k = PROLOG_KISALMA ** (state.miras.hayat - 1) * (1 - AGAC_ETKI.kestirme * agacSv(state, 'kestirme'));
  return Math.max(PROLOG_TABAN, k);
}

export function cevrimdisiLimit(state: GameState): number {
  return BASE_OFFLINE_CAP_SECONDS + AGAC_ETKI.uzunNobet * agacSv(state, 'uzun-nobet');
}

export function argeCarpani(state: GameState): number {
  return 1 - AGAC_ETKI.arastirma * agacSv(state, 'arastirma');
}

export function ihaleCarpani(state: GameState): number {
  return 1 - AGAC_ETKI.komisyon * agacSv(state, 'komisyon');
}

export function sermayeCarpani(state: GameState): number {
  return 1 + AGAC_ETKI.sermaye * agacSv(state, 'sermaye');
}

export function fiyatCarpani(state: GameState): number {
  return 1 + AGAC_ETKI.pazarlik * agacSv(state, 'pazarlik');
}

export function salonCarpani(state: GameState): number {
  return 1 + AGAC_ETKI.salon * agacSv(state, 'salon');
}

/* ---------------------------------------------------------------- Hayaletler */

export function hayaletBul(state: GameState, id: number | undefined): Hayalet | undefined {
  return id === undefined ? undefined : state.miras.hayaletler.find((h) => h.id === id);
}

/** Baskından sonra bir süre çalışamayan hayalet mi. */
export function hayaletKilitli(state: GameState, id: number): boolean {
  return (state.golge.hayaletKilit[id] ?? 0) > 0;
}

/** O yerde görevli ve çalışabilen hayalet. */
export function gorevdeki(state: GameState, yer: Mekan): Hayalet | undefined {
  const h = hayaletBul(state, state.miras.gorev[yer]);
  return h && !hayaletKilitli(state, h.id) ? h : undefined;
}

export function gorevKapasitesi(state: GameState): number {
  return 1 + agacSv(state, 'ofis');
}

/** Hayalet eğitimi: bütün hayalet etkilerinin çarpanı. */
export function hayaletGucu(state: GameState): number {
  return 1 + AGAC_ETKI.egitim * agacSv(state, 'egitim');
}

/** Görevdeki hayaletin gelir çarpanı (yoksa 1). */
export function hayaletGelir(state: GameState, yer: Mekan): number {
  const h = gorevdeki(state, yer);
  return h ? 1 + HAYALET_TIPLERI[h.tip].gelir * h.seviye * hayaletGucu(state) : 1;
}

/** Görevdeki hayaletin saniyedeki dokunuşu (yoksa 0). */
export function hayaletHizi(state: GameState, yer: Mekan): number {
  const h = gorevdeki(state, yer);
  return h ? HAYALET_DOKUNUS * h.seviye * HAYALET_TIPLERI[h.tip].hiz * hayaletGucu(state) : 0;
}

/** Minigame bekleme çarpanı (1: indirim yok). */
export function beklemeCarpani(state: GameState, yer: Mekan): number {
  const h = gorevdeki(state, yer);
  if (!h) return 1;
  return 1 - Math.min(HAYALET_BEKLEME_TAVAN, HAYALET_TIPLERI[h.tip].bekleme * h.seviye * hayaletGucu(state));
}

/** Minigame penceresi uzatması (dakika). */
export function pencereUzatma(state: GameState, yer: Mekan): number {
  const h = gorevdeki(state, yer);
  if (!h) return 0;
  return Math.min(HAYALET_PENCERE_TAVAN, Math.floor(HAYALET_TIPLERI[h.tip].pencere * h.seviye * hayaletGucu(state)));
}

/** Baskın sonrası itibar cezası (ceza yoksa 1). Süresi gölge adımında temizlenir. */
export function itibarCarpani(state: GameState): number {
  return state.golge.itibarBitis > 0 ? BASKIN.itibar : 1;
}

/** Bir işletmenin TL geliri çarpanı: Ticaret odası × görevdeki hayalet × itibar. */
export function tlCarpani(state: GameState, yer: Mekan): number {
  return (1 + AGAC_ETKI.ticaret * agacSv(state, 'ticaret')) * hayaletGelir(state, yer) * itibarCarpani(state);
}

/* ---------------------------------------------------------------- Gölge dalı */

export function aklamaKomisyonCarpani(state: GameState): number {
  return 1 - AGAC_ETKI.kayitDisiKomisyon * agacSv(state, 'kayit-disi');
}

export function aklamaKapasiteCarpani(state: GameState): number {
  return 1 + AGAC_ETKI.kayitDisiKapasite * agacSv(state, 'kayit-disi');
}

export function denetimCarpani(state: GameState): number {
  return Math.max(0.3, 1 - AGAC_ETKI.denetim * agacSv(state, 'denetim'));
}

export function riskliGetiriCarpani(state: GameState): number {
  return 1 + AGAC_ETKI.tuccar * agacSv(state, 'tuccar');
}
