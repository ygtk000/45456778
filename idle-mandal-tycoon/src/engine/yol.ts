/**
 * Üç yol (Aşama 7, katman 4): kuruluş, yol seçimi, Nişan ağacı, yol projeleri, finaller ve sonsuz mod.
 */
import {
  BILIM_ARGE_ESIK, GOLGE_KARA_ESIK, GOLGE_VITRIN_ESIK, GOLGE_VICDAN_ESIK, PROJE_BEDEL_US, PROJE_SAYISI, PROJE_SURE_ARTIS, PROJE_SURE_SAAT,
  SONSUZ_BEDEL, SONSUZ_BUYUME, SONSUZ_SAAT, ULUSLARARASI_STAT_ESIK, YOLLAR, YOL_AGAC, YOL_ESIK, YOL_IDLERI, YOL_PROJELERI,
  YolDef, YolDugumDef, YolDugumId, YolId,
} from '../data/yol';
import { yolEtkisi, yolSv } from './bonus';
import { isRector } from './game';
import { hisseKazanci, holdingEngeli } from './holding';
import { tlHarca } from './isletme';
import { sahneEkle, sonuKaydet } from './koleksiyon';
import { mirasKazanci } from './miras';
import { addNotice } from './rektor';
import { GameState, HoldingState, MirasState, YolState, yeniHolding, yeniVakif } from './state';
import { emekliyeAyir, katmanSifirla, vakifKazanci } from './vakif';

function yolGuncelle(state: GameState, fn: (y: YolState) => YolState): GameState {
  return { ...state, yol: fn(state.yol) };
}

export function yolDef(id: YolId): YolDef {
  return YOLLAR.find((y) => y.id === id)!;
}

/* ---------------------------------------------------------------- Kuruluş */

/** Şimdi holding kurulsa kazanılacak Hisse (holding kurulamıyorsa 0). */
function bekleyenHisse(state: GameState): number {
  return holdingEngeli(state) ? 0 : hisseKazanci(state);
}

/** Bu dönemin Hissesi: son yoldan beri kazanılan + şimdi kazanılabilecek. */
export function donemHisse(state: GameState): number {
  return state.holding.donem + bekleyenHisse(state);
}

export function nisanKazanci(state: GameState): number {
  return Math.floor(Math.sqrt(donemHisse(state)));
}

export type YolEngeli = 'holding' | 'rektor' | 'puan' | null;

export function yolEngeli(state: GameState): YolEngeli {
  if (state.holding.sayi === 0 && state.yol.sayi === 0) return 'holding';
  if (!isRector(state)) return 'rektor';
  if (donemHisse(state) < YOL_ESIK) return 'puan';
  return null;
}

function bitenArge(state: GameState): number {
  return Object.values(state.isletme.arge).filter(Boolean).length;
}

/** Yolun şartı şu an sağlanıyor mu (kalıcı açıklık ayrı). */
export function yolSartiSaglaniyor(state: GameState, id: YolId): boolean {
  switch (id) {
    case 'uluslararasi':
      return (state.stats.sevilirlik + state.stats.sayginlik) / 2 >= ULUSLARARASI_STAT_ESIK && state.hayat.vicdan >= 0;
    case 'bilim':
      return bitenArge(state) >= BILIM_ARGE_ESIK;
    case 'golge':
      return (
        state.stats.sayginlik >= GOLGE_VITRIN_ESIK &&
        (state.hayat.vicdan <= GOLGE_VICDAN_ESIK || state.miras.karaToplam >= GOLGE_KARA_ESIK)
      );
  }
}

/** Yol seçilebilir mi: şartı bir kez sağlanmış ya da şimdi sağlanıyor. */
export function yolSecilebilir(state: GameState, id: YolId): boolean {
  return !!state.yol.acik[id] || yolSartiSaglaniyor(state, id);
}

/**
 * Yolu kurar: holding ve altı sıfırlanır; emekli gücü, toplamlar, koleksiyon ve yol ilerlemesi kalır.
 * Nişan kazanılır, seçilen yol etkin olur; şartı sağlanan bütün yollar kalıcı olarak açılır.
 */
export function yolKur(state: GameState, id: YolId, now: number): GameState {
  if (yolEngeli(state) || !yolSecilebilir(state, id)) return state;
  const nisan = nisanKazanci(state);
  const acik = { ...state.yol.acik };
  for (const y of YOL_IDLERI) if (yolSartiSaglaniyor(state, y)) acik[y] = true;
  acik[id] = true;

  const kapanmis = sonuKaydet(state);
  const { emekli } = emekliyeAyir(kapanmis, 0);
  const miras: MirasState = {
    ...kapanmis.miras,
    puan: 0,
    toplam: kapanmis.miras.toplam + mirasKazanci(kapanmis),
    hayat: 1,
    agac: {},
    hayaletler: [],
    gorev: {},
    donem: 0,
  };
  const v = kapanmis.vakif;
  const vakif = { ...yeniVakif(), toplam: v.toplam + vakifKazanci(kapanmis), emekli: v.emekli + emekli };
  const h = kapanmis.holding;
  const holding: HoldingState = { ...yeniHolding(), toplam: h.toplam + bekleyenHisse(kapanmis) };
  const yol: YolState = {
    ...kapanmis.yol,
    sayi: kapanmis.yol.sayi + 1,
    nisan: kapanmis.yol.nisan + nisan,
    toplam: kapanmis.yol.toplam + nisan,
    secili: id,
    acik,
  };
  const sifir = katmanSifirla(kapanmis, now, miras, vakif, holding);
  return { ...sifir, yol };
}

/* ---------------------------------------------------------------- Nişan ağacı */

export function yolDugum(id: YolDugumId): YolDugumDef {
  return YOL_AGAC.find((d) => d.id === id)!;
}

export function yolDugumBedeli(state: GameState, id: YolDugumId): number {
  const d = yolDugum(id);
  return Math.ceil(d.bedel * d.buyume ** yolSv(state, id));
}

export function yolDugumAlinabilir(state: GameState, id: YolDugumId): boolean {
  return yolSv(state, id) < yolDugum(id).maks && state.yol.nisan >= yolDugumBedeli(state, id);
}

export function yolDugumAl(state: GameState, id: YolDugumId): GameState {
  if (!yolDugumAlinabilir(state, id)) return state;
  const bedel = yolDugumBedeli(state, id);
  return yolGuncelle(state, (y) => ({ ...y, nisan: y.nisan - bedel, agac: { ...y.agac, [id]: yolSv(state, id) + 1 } }));
}

/* ---------------------------------------------------------------- Projeler */

export function bitenProje(state: GameState, yol: YolId): number {
  return state.yol.proje[yol] ?? 0;
}

/** Sıradaki proje sonsuz mod projesi mi (8 proje bitmiş). */
export function sonsuzMu(state: GameState, yol: YolId): boolean {
  return bitenProje(state, yol) >= PROJE_SAYISI;
}

export function projeBedeli(state: GameState, yol: YolId): number {
  const i = bitenProje(state, yol);
  if (i < PROJE_SAYISI) return 10 ** (PROJE_BEDEL_US + i);
  return SONSUZ_BEDEL * SONSUZ_BUYUME ** (state.yol.sonsuz[yol] ?? 0);
}

/** Sıradaki projenin süresi (saniye); Hızlandırıcı kısaltır. */
export function projeSuresi(state: GameState, yol: YolId): number {
  const i = bitenProje(state, yol);
  const saat = i < PROJE_SAYISI ? PROJE_SURE_SAAT * PROJE_SURE_ARTIS ** i : SONSUZ_SAAT;
  return Math.round(saat * 3600 * (1 - Math.min(0.5, yolEtkisi(state, 'proje'))));
}

export type ProjeEngeli = 'yol' | 'rektor' | 'suruyor' | 'tl' | null;

export function projeEngeli(state: GameState): ProjeEngeli {
  const y = state.yol.secili;
  if (!y) return 'yol';
  if (state.yol.suren) return 'suruyor';
  if (!isRector(state)) return 'rektor';
  if (state.tl.lt(projeBedeli(state, y))) return 'tl';
  return null;
}

/** Seçili yolun sıradaki projesini başlatır. */
export function projeBaslat(state: GameState, now: number): GameState {
  if (projeEngeli(state)) return state;
  const yol = state.yol.secili!;
  const odendi = tlHarca(state, projeBedeli(state, yol));
  if (!odendi) return state;
  const sonsuz = sonsuzMu(state, yol);
  return yolGuncelle(odendi, (y) => ({ ...y, suren: { yol, bitis: now + projeSuresi(state, yol) * 1000, sonsuz } }));
}

/** Süren projeyi ilerletir; bitince seviye, eşya, anı ve (sekizincide) final verir. */
export function yolAdim(state: GameState, now: number): GameState {
  const s = state.yol.suren;
  if (!s || s.bitis > now) return state;
  const { yol } = s;
  let next = yolGuncelle(state, (y) => ({ ...y, suren: null }));
  if (s.sonsuz) {
    const n = (next.yol.sonsuz[yol] ?? 0) + 1;
    next = yolGuncelle(next, (y) => ({ ...y, sonsuz: { ...y.sonsuz, [yol]: n } }));
    return addNotice(next, now, `Sonsuz proje ${n} tamamlandı: ${yolDef(yol).kisa} yolu seviye ${bitenProje(next, yol) + n}.`);
  }
  const i = bitenProje(next, yol);
  const p = YOL_PROJELERI[yol][i];
  next = yolGuncelle(next, (y) => ({ ...y, proje: { ...y.proje, [yol]: i + 1 } }));
  next = addNotice(next, now, `Proje tamamlandı: ${p.ad}. Masaya yeni bir eşya: ${p.esya.ad}.`);
  next = sahneEkle(next, `proje:${yol}:${i}`);
  if (i + 1 === PROJE_SAYISI && !next.yol.final[yol]) {
    const surum = next.hayat.vicdan >= 0 ? 'iyi' : 'karanlik';
    next = yolGuncelle(next, (y) => ({ ...y, final: { ...y.final, [yol]: surum } }));
    next = sahneEkle(next, `final:${yol}:${surum}`);
  }
  return next;
}

/** Yolun bütün ofis eşyaları ve kazanılıp kazanılmadığı. */
export function yolEsyalari(state: GameState, yol: YolId): { ad: string; metin: string; proje: string; var: boolean }[] {
  const n = bitenProje(state, yol);
  return YOL_PROJELERI[yol].map((p, i) => ({ ad: p.esya.ad, metin: p.esya.metin, proje: p.ad, var: i < n }));
}
