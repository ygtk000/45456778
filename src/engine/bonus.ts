/**
 * Kalıcı ağacın, hayat kararlarının ve görevdeki hayaletlerin çarpanları.
 * Saf yardımcılar: yalnızca durumu okur, oyun motorunun geri kalanına bağlı değildir.
 */
import { SUNUCU_ETKI, sesBonusuVar } from './cevrimici';
import type { IsletmeId } from '../data/isletme';
import { ETKINLIKLER } from '../data/kampus';
import { DONUM_KAMPUS } from '../data/koleksiyon';
import {
  AGAC_ETKI, DugumId, HAYALET_BEKLEME_TAVAN, HAYALET_DOKUNUS, HAYALET_PENCERE_TAVAN, HAYALET_TIPLERI, KART_ETKI, KartTur,
  PROLOG_KISALMA, PROLOG_TABAN,
} from '../data/miras';
import type { Mekan } from '../data/isletme';
import { BASKIN } from '../data/golge';
import { BASE_OFFLINE_CAP_SECONDS, GameState, Hayalet } from './state';
import { EMEKLI_KATKI, MEZUN_ETKI, MUTEVELLI_ETKI, MutevelliId } from '../data/vakif';
import {
  BIRLESMELER, BIRLESME_ETKI, BIRLESME_GELIR, KURUL_ETKI, KurulKartId, YONETIM_ETKI, YonetimId,
} from '../data/holding';
import { HOLDING_ISLETMELERI } from '../data/isletme';
import { YOLLAR, YOL_AGAC, YolDugumId, YolEtki, YolId } from '../data/yol';
import { MEYDANLAR, MEYDAN_ODUL, MeydanId, ROZET_ETKI } from '../data/koleksiyon';
import { CHAPTERS } from '../data/prolog';

/* ---------------------------------------------------------------- Üç yol ve koleksiyon */

export function yolSv(state: GameState, id: YolDugumId): number {
  return state.yol.agac[id] ?? 0;
}

/** Nişan ağacındaki bir etki türünün toplamı (oran, stat puanı ya da saniye). */
export function yolEtkisi(state: GameState, etki: YolEtki): number {
  let t = 0;
  for (const d of YOL_AGAC) if (d.etki === etki) t += d.deger * yolSv(state, d.id);
  return t;
}

/** Yolun seviyesi: bitmiş projeler + sonsuz projeler. */
export function yolSeviyesi(state: GameState, yol: YolId): number {
  return (state.yol.proje[yol] ?? 0) + (state.yol.sonsuz[yol] ?? 0);
}

/** Seçili yolun pasifi. */
export function yolPasifi(state: GameState): { bilgi: number; tl: number } {
  const y = state.yol.secili;
  if (!y) return { bilgi: 1, tl: 1 };
  const d = YOLLAR.find((x) => x.id === y)!;
  const sv = yolSeviyesi(state, y);
  return { bilgi: 1 + d.pasif.bilgi * sv, tl: 1 + d.pasif.tl * sv };
}

export function rozetSayisi(state: GameState): number {
  return Object.keys(state.koleksiyon.rozet).length;
}

export function meydanTamam(state: GameState, id: MeydanId): boolean {
  return !!state.koleksiyon.meydan[id];
}

/** Bu hayatın süren (bozulmamış) meydan okuması. */
export function aktifMeydan(state: GameState): MeydanId | null {
  return state.hayat.meydan && !state.hayat.meydanBozuk ? state.hayat.meydan : null;
}

/** Rozetler, tamamlanan meydanlar ve Nişan ağacı: kalıcı Bilgi çarpanı. Süren meydanın kuralı da burada. */
export function koleksiyonBilgiCarpani(state: GameState): number {
  let c = (1 + ROZET_ETKI * rozetSayisi(state)) * (1 + yolEtkisi(state, 'bilgi')) * yolPasifi(state).bilgi;
  if (meydanTamam(state, 'temiz-el')) c *= 1 + MEYDAN_ODUL.temizBilgi;
  if (meydanTamam(state, 'evil')) c *= 1 + MEYDAN_ODUL.evil;
  if (sesBonusuVar(state)) c *= 1 + SUNUCU_ETKI.bilgi;
  const m = aktifMeydan(state);
  if (m && state.chapter >= CHAPTERS.length) c *= MEYDANLAR.find((x) => x.id === m)!.bilgi;
  return c;
}

export function koleksiyonTlCarpani(state: GameState): number {
  let c = (1 + ROZET_ETKI * rozetSayisi(state)) * (1 + yolEtkisi(state, 'tl')) * yolPasifi(state).tl;
  if (meydanTamam(state, 'sadece-isletme')) c *= 1 + MEYDAN_ODUL.isletmeTl;
  if (meydanTamam(state, 'evil')) c *= 1 + MEYDAN_ODUL.evil;
  return c;
}

/* ---------------------------------------------------------------- Vakıf ve holding */

export function mutevelliSv(state: GameState, id: MutevelliId): number {
  return state.vakif.agac[id] ?? 0;
}

export function yonetimSv(state: GameState, id: YonetimId): number {
  return state.holding.agac[id] ?? 0;
}

/** Süren kurul kartı etkisi (süresi bitenler holding adımında temizlenir). */
export function kurulEtkisi(state: GameState, id: KurulKartId): boolean {
  return state.holding.etkiler.some((e) => e.id === id);
}

export function mezunSayisi(state: GameState, alan: keyof typeof MEZUN_ETKI): number {
  return (state.vakif.mezun as Record<string, number>)[alan] ?? 0;
}

/** Emekli hayaletlerin bütün gelire katkısı. */
export function emekliCarpani(state: GameState): number {
  return 1 + EMEKLI_KATKI * state.vakif.emekli * (1 + MUTEVELLI_ETKI.emekli * mutevelliSv(state, 'emekli'));
}

/** Katmanların Bilgi çarpanı: emekliler, mühendis mezunlar, Akademi, Ar-Ge bütçesi kartı. */
export function katmanBilgiCarpani(state: GameState): number {
  return (
    emekliCarpani(state) *
    (1 + MEZUN_ETKI.muhendislik * mezunSayisi(state, 'muhendislik')) *
    (1 + YONETIM_ETKI.akademi * yonetimSv(state, 'akademi')) *
    (kurulEtkisi(state, 'arge-butcesi') ? KURUL_ETKI.argeBilgi : 1) *
    koleksiyonBilgiCarpani(state)
  );
}

/** Birleşmenin özel etki çarpanı (Birleşme uzmanı artırır). */
export function birlesmeGucu(state: GameState): number {
  return 1 + YONETIM_ETKI.birlesme * yonetimSv(state, 'birlesme');
}

export function birlesmeVar(state: GameState, id: string): boolean {
  return !!state.isletme.birlesme[id];
}

/** Katmanların TL çarpanı (yer: işletme). */
export function katmanTlCarpani(state: GameState, yer: Mekan): number {
  let c = emekliCarpani(state) * (1 + MEZUN_ETKI.isletme * mezunSayisi(state, 'isletme')) * (1 + YONETIM_ETKI.sermaye * yonetimSv(state, 'sermaye'));
  for (const b of BIRLESMELER) {
    if (birlesmeVar(state, b.id) && (b.ortaklar as Mekan[]).includes(yer)) c *= 1 + BIRLESME_GELIR * birlesmeGucu(state);
  }
  if (kurulEtkisi(state, 'buyume')) c *= KURUL_ETKI.buyumeTl;
  if (kurulEtkisi(state, 'temettu')) c *= KURUL_ETKI.temettuTl;
  if (kurulEtkisi(state, 'kucultme')) c *= KURUL_ETKI.kucultmeTl;
  if (kurulEtkisi(state, 'yeni-pazar') && (HOLDING_ISLETMELERI as Mekan[]).includes(yer)) c *= KURUL_ETKI.yeniPazar;
  return c * koleksiyonTlCarpani(state);
}

/** Birleşmenin özel etkisinin büyüklüğü (birleşme yoksa 0). */
export function birlesmeEtkisi(state: GameState, id: string, deger: number): number {
  return birlesmeVar(state, id) ? deger * birlesmeGucu(state) : 0;
}

export { BIRLESME_ETKI };

export function agacSv(state: GameState, id: DugumId): number {
  return state.miras.agac[id] ?? 0;
}

export function kartSayisi(state: GameState, tur: KartTur): number {
  return Object.values(state.hayat.kartlar).filter((k) => k === tur).length;
}

/** Bilgi üretim çarpanı: Hızlı okuma × (Eğitim ve Karanlık kartları). */
export function bilgiCarpani(state: GameState): number {
  const kart = 1 + KART_ETKI.egitimBilgi * kartSayisi(state, 'egitim') + KART_ETKI.karanlikBilgi * kartSayisi(state, 'karanlik');
  return (1 + AGAC_ETKI.hizliOkuma * agacSv(state, 'hizli-okuma')) * kart * katmanBilgiCarpani(state);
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
  const k =
    PROLOG_KISALMA ** (state.miras.hayat - 1) * (1 - AGAC_ETKI.kestirme * agacSv(state, 'kestirme')) *
    (1 - MUTEVELLI_ETKI.kisaYol * mutevelliSv(state, 'kisa-yol'));
  return Math.max(PROLOG_TABAN, k);
}

export function cevrimdisiLimit(state: GameState): number {
  return BASE_OFFLINE_CAP_SECONDS + AGAC_ETKI.uzunNobet * agacSv(state, 'uzun-nobet') + yolEtkisi(state, 'cevrimdisi');
}

export function argeCarpani(state: GameState): number {
  return (1 - AGAC_ETKI.arastirma * agacSv(state, 'arastirma')) * (kurulEtkisi(state, 'transfer') ? KURUL_ETKI.transfer : 1);
}

export function ihaleCarpani(state: GameState): number {
  return (
    (1 - AGAC_ETKI.komisyon * agacSv(state, 'komisyon')) * (1 - YONETIM_ETKI.ihale * yonetimSv(state, 'ihale')) *
    (kurulEtkisi(state, 'lobi') ? KURUL_ETKI.lobi : 1)
  );
}

/** Holding şirketlerinin satın alma bedeli çarpanı. */
export function satinAlmaCarpani(state: GameState): number {
  return (1 - YONETIM_ETKI.satinAlma * yonetimSv(state, 'satin-alma')) * (kurulEtkisi(state, 'lobi') ? KURUL_ETKI.lobi : 1);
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

/** Hayalet eğitimi: bütün hayalet etkilerinin çarpanı (Performans primi kartı da). */
export function hayaletGucu(state: GameState): number {
  return (1 + AGAC_ETKI.egitim * agacSv(state, 'egitim')) * (kurulEtkisi(state, 'prim') ? KURUL_ETKI.prim : 1);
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
  return (
    (1 + AGAC_ETKI.ticaret * agacSv(state, 'ticaret')) * hayaletGelir(state, yer) * itibarCarpani(state) *
    katmanTlCarpani(state, yer) * kampusCarpani(state, yer)
  );
}

/** Kampüs eşyalarının pasifi: haftalık etkinlik ödülleri ve dönüm eşyaları (kalıcı). */
export function kampusCarpani(state: GameState, yer: Mekan): number {
  let c = 1;
  const k = state.koleksiyon;
  for (const e of ETKINLIKLER) {
    if (!e.pasif.isletmeler.includes(yer as IsletmeId)) continue;
    c *= 1 + e.pasif.oran * Math.min(e.pasif.tavan, k.etkinlik?.[e.id] ?? 0);
  }
  if (state.seenScenes['donum:iki-kahve']) c *= 1 + DONUM_KAMPUS.esyaEtki;
  if (yer === 'kantin' && state.seenScenes['donum:gece-caycisi']) c *= 1 + DONUM_KAMPUS.esyaEtki;
  return c;
}

/* ---------------------------------------------------------------- Gölge dalı */

export function aklamaKomisyonCarpani(state: GameState): number {
  return 1 - AGAC_ETKI.kayitDisiKomisyon * agacSv(state, 'kayit-disi');
}

export function aklamaKapasiteCarpani(state: GameState): number {
  return 1 + AGAC_ETKI.kayitDisiKapasite * agacSv(state, 'kayit-disi');
}

/** Denetim artışı çarpanı: Gölge ağacı, hukuk mezunları (bölen) ve Agresif büyüme kartı. */
export function denetimCarpani(state: GameState): number {
  const agac = Math.max(0.3, 1 - AGAC_ETKI.denetim * agacSv(state, 'denetim'));
  return (agac / (1 + MEZUN_ETKI.hukuk * mezunSayisi(state, 'hukuk'))) * (kurulEtkisi(state, 'buyume') ? KURUL_ETKI.buyumeDenetim : 1);
}

export function riskliGetiriCarpani(state: GameState): number {
  return 1 + AGAC_ETKI.tuccar * agacSv(state, 'tuccar');
}
