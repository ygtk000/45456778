/**
 * Vakıf (Aşama 6, katman 2): Vakıf Puanı, emekli hayaletler, burs fonu, bursiyerler, mezunlar,
 * kampanyalar ve mütevelli heyeti.
 */
import { vicdanKampanyaCarpani } from '../data/golge';
import {
  ALANLAR, AlanId, BURSIYER_ADLARI, BURSIYER_MEMLEKET, BURS_FON_SAAT, BURS_SAAT, BURS_UZAMA, KAMPANYALAR, KAMPANYA_TABAN,
  KampanyaDef, KONTENJAN, MUTEVELLI, MUTEVELLI_ETKI, MutevelliDef, MutevelliId, VAKIF_BAGIS_BUYUME, VAKIF_BAGIS_SANIYE,
  VAKIF_BAGIS_TABAN, VAKIF_BILDIRIM, VAKIF_ESIK, VP_BOLEN,
} from '../data/vakif';
import { YONETIM_ETKI } from '../data/holding';
import { cevrimdisiLimit, mutevelliSv, yolEtkisi, yonetimSv } from './bonus';
import { isRector } from './game';
import { temizGelir } from './gelir';
import { herhangiAcik, tlHarca } from './isletme';
import { baslangicStatlari, gorevKalan, mirasKazanci, yeniHayalet } from './miras';
import { addNotice } from './rektor';
import { sonuKaydet } from './koleksiyon';
import { makeRng } from './rng';
import { Bursiyer, GameState, Hayalet, MirasState, VakifState, newGame } from './state';

function vakifGuncelle(state: GameState, fn: (v: VakifState) => VakifState): GameState {
  return { ...state, vakif: fn(state.vakif) };
}

export function vakifAcik(state: GameState): boolean {
  return state.vakif.sayi > 0;
}

/** Şimdi vakıf kurulsa döneme sayılacak MP (önceki hayatlar + bu hayat). */
export function donemMp(state: GameState): number {
  return state.miras.donem + mirasKazanci(state);
}

export function vpCarpani(state: GameState): number {
  return (1 + YONETIM_ETKI.vakif * yonetimSv(state, 'vakif')) * (1 + yolEtkisi(state, 'vp'));
}

/** Şimdi vakıf kurulsa kazanılacak VP. */
export function vakifKazanci(state: GameState): number {
  return Math.floor(Math.sqrt(donemMp(state) / VP_BOLEN) * vpCarpani(state));
}

export type VakifEngeli = 'rektor' | 'isletme' | 'gorev' | 'puan' | null;

export function vakifEngeli(state: GameState): VakifEngeli {
  if (!isRector(state)) return 'rektor';
  if (!herhangiAcik(state)) return 'isletme';
  if (gorevKalan(state) > 0) return 'gorev';
  if (donemMp(state) < VAKIF_ESIK) return 'puan';
  return null;
}

/** Vakıf ya da holding kurulurken hayaletler emekli olur; Hayalet hafızası en güçlüleri tutar. */
export function emekliyeAyir(state: GameState, hafiza: number): { emekli: number; kalan: Hayalet[] } {
  const hepsi = [...state.miras.hayaletler, yeniHayalet(state)].sort((a, b) => b.seviye - a.seviye);
  const kalan = hepsi.slice(0, hafiza);
  const emekli = hepsi.slice(hafiza).reduce((t, h) => t + h.seviye, 0);
  return { emekli, kalan };
}

/** Hayat ve Miras katmanını sıfırlar (görülmüş sahneler, toplamlar ve üst katmanlar kalır). */
export function katmanSifirla(state: GameState, now: number, miras: MirasState, vakif: VakifState, holding = state.holding): GameState {
  const base = newGame(now, state.seed);
  const next: GameState = {
    ...base, seenScenes: state.seenScenes, nextUid: state.nextUid, miras, vakif, holding, yol: state.yol, koleksiyon: state.koleksiyon,
  };
  return { ...next, stats: baslangicStatlari(next), offlineCapSeconds: cevrimdisiLimit(next) };
}

/** Vakfı kurar: MP, ağaç ve hayaletler sıfırlanır; hayaletler emekli olur; VP kazanılır. */
export function vakifKur(onceki: GameState, now: number): GameState {
  if (vakifEngeli(onceki)) return onceki;
  const state = sonuKaydet(onceki);
  const vp = vakifKazanci(state);
  const mp = mirasKazanci(state);
  const { emekli, kalan } = emekliyeAyir(state, mutevelliSv(state, 'hafiza'));
  const gorev: MirasState['gorev'] = {};
  if (kalan.length) gorev.rektorluk = kalan[0].id;
  const miras: MirasState = {
    ...state.miras,
    puan: 0,
    toplam: state.miras.toplam + mp,
    hayat: 1,
    agac: {},
    hayaletler: kalan,
    gorev,
    donem: 0,
  };
  const v = state.vakif;
  const vakif: VakifState = {
    ...v,
    sayi: v.sayi + 1,
    puan: v.puan + vp,
    toplam: v.toplam + vp,
    donem: v.donem + vp,
    emekli: v.emekli + emekli,
    bagis: 0,
  };
  return katmanSifirla(state, now, miras, vakif);
}

/* ---------------------------------------------------------------- Bursiyerler */

export function kontenjan(state: GameState): number {
  return KONTENJAN + mutevelliSv(state, 'kontenjan');
}

/** Bir alanın mezuniyet süresi (saniye). */
export function mezuniyetSuresi(state: GameState, alan: AlanId): number {
  return BURS_SAAT * 3600 * (1 + BURS_UZAMA * (state.vakif.mezun[alan] ?? 0)) * (1 - MUTEVELLI_ETKI.hizli * mutevelliSv(state, 'hizli'));
}

function yeniBursiyer(state: GameState, alan: AlanId): { state: GameState; b: Bursiyer } {
  const rng = makeRng(state.seed);
  const b: Bursiyer = { uid: state.nextUid, ad: rng.pick(BURSIYER_ADLARI), memleket: rng.pick(BURSIYER_MEMLEKET), alan, okunan: 0 };
  return { state: { ...state, seed: rng.seed, nextUid: state.nextUid + 1 }, b };
}

export function bursiyerYerlestir(state: GameState, alan: AlanId): GameState {
  if (!vakifAcik(state) || state.vakif.bursiyerler.length >= kontenjan(state)) return state;
  const { state: s, b } = yeniBursiyer(state, alan);
  return vakifGuncelle(s, (v) => ({ ...v, bursiyerler: [...v.bursiyerler, b] }));
}

/** Bursiyerin alanını değiştirir (okuduğu süre sıfırlanır). */
export function bursiyerAlan(state: GameState, uid: number, alan: AlanId): GameState {
  return vakifGuncelle(state, (v) => ({ ...v, bursiyerler: v.bursiyerler.map((b) => (b.uid === uid ? { ...b, alan, okunan: 0 } : b)) }));
}

/** Fonun bursları kaç saat daha döndüreceği. */
export function fonSaati(state: GameState): number {
  const n = state.vakif.bursiyerler.length;
  return n ? state.vakif.fon / (n * BURS_FON_SAAT) : Infinity;
}

export function fonEkle(state: GameState, miktar: number): GameState {
  return miktar > 0 ? vakifGuncelle(state, (v) => ({ ...v, fon: v.fon + miktar, fonUyari: false })) : state;
}

/* ---------------------------------------------------------------- Fon kaynakları */

export function vakifBagisBedeli(state: GameState, now: number): number {
  return Math.round(Math.max(VAKIF_BAGIS_TABAN, temizGelir(state, now) * VAKIF_BAGIS_SANIYE) * VAKIF_BAGIS_BUYUME ** state.vakif.bagis);
}

/** Temiz TL'den fona bağış: +1 Fon. */
export function vakifBagis(state: GameState, now: number): GameState {
  if (!vakifAcik(state)) return state;
  const odendi = tlHarca(state, vakifBagisBedeli(state, now));
  if (!odendi) return state;
  return fonEkle(vakifGuncelle(odendi, (v) => ({ ...v, bagis: v.bagis + 1 })), 1);
}

export function kampanya(id: string): KampanyaDef | undefined {
  return KAMPANYALAR.find((k) => k.id === id);
}

export function kampanyaBedeli(state: GameState, d: KampanyaDef, now: number): number {
  return Math.round(Math.max(KAMPANYA_TABAN, temizGelir(state, now) * d.bedelSaniye));
}

export function kampanyaSarti(state: GameState, d: KampanyaDef): boolean {
  return d.stat.every((s) => state.stats[s] >= d.min);
}

/** Kampanyanın getireceği Fon: ilgili stat ve Kampanya ağı. */
export function kampanyaKazanci(state: GameState, d: KampanyaDef): number {
  const stat = d.stat.reduce((t, s) => t + state.stats[s], 0) / d.stat.length;
  return (
    Math.round(
      d.fon * (0.7 + (0.6 * stat) / 100) * (1 + MUTEVELLI_ETKI.kampanya * mutevelliSv(state, 'kampanya')) *
        vicdanKampanyaCarpani(state.hayat.vicdan) * 10,
    ) / 10
  );
}

export function kampanyaBaslat(state: GameState, id: string, now: number): GameState {
  const d = kampanya(id);
  if (!d || !vakifAcik(state) || state.vakif.kampanya || !kampanyaSarti(state, d)) return state;
  const odendi = tlHarca(state, kampanyaBedeli(state, d, now));
  if (!odendi) return state;
  return vakifGuncelle(odendi, (v) => ({ ...v, kampanya: { id, bitis: now + d.saat * 3_600_000, fon: kampanyaKazanci(state, d) } }));
}

/* ---------------------------------------------------------------- Mütevelli */

export function mutevelliDef(id: MutevelliId): MutevelliDef {
  return MUTEVELLI.find((m) => m.id === id)!;
}

export function mutevelliBedeli(state: GameState, id: MutevelliId): number {
  const d = mutevelliDef(id);
  return Math.ceil(d.bedel * d.buyume ** mutevelliSv(state, id));
}

export function mutevelliAlinabilir(state: GameState, id: MutevelliId): boolean {
  return mutevelliSv(state, id) < mutevelliDef(id).maks && state.vakif.puan >= mutevelliBedeli(state, id);
}

export function mutevelliAl(state: GameState, id: MutevelliId): GameState {
  if (!mutevelliAlinabilir(state, id)) return state;
  const bedel = mutevelliBedeli(state, id);
  return vakifGuncelle(state, (v) => ({ ...v, puan: v.puan - bedel, agac: { ...v.agac, [id]: mutevelliSv(state, id) + 1 } }));
}

/* ---------------------------------------------------------------- Adım */

/** Vakfı dt saniye ilerletir: bursiyerler okur (fon harcar), mezun olur; kampanya biter. */
export function vakifAdim(state: GameState, now: number, dt: number): GameState {
  if (!vakifAcik(state)) return state;
  let next = state;
  const k = next.vakif.kampanya;
  if (k && k.bitis <= now) {
    const ad = kampanya(k.id)?.ad ?? 'Kampanya';
    next = fonEkle(vakifGuncelle(next, (v) => ({ ...v, kampanya: null })), k.fon);
    next = addNotice(next, now, VAKIF_BILDIRIM.kampanyaBitti(ad, k.fon));
  }
  const n = next.vakif.bursiyerler.length;
  if (dt <= 0 || !n) return next;

  const gerek = (n * BURS_FON_SAAT * dt) / 3600;
  const oran = Math.min(1, next.vakif.fon / gerek);
  if (oran <= 0) {
    if (!next.vakif.fonUyari) next = addNotice(vakifGuncelle(next, (v) => ({ ...v, fonUyari: true })), now, VAKIF_BILDIRIM.fonBitti);
    return next;
  }
  next = vakifGuncelle(next, (v) => ({ ...v, fon: Math.max(0, v.fon - gerek * oran) }));
  const ilerleme = dt * oran;
  const bursiyerler: Bursiyer[] = [];
  const mezunlar: Bursiyer[] = [];
  for (const b of next.vakif.bursiyerler) {
    const okunan = b.okunan + ilerleme;
    if (okunan >= mezuniyetSuresi(next, b.alan)) mezunlar.push(b);
    else bursiyerler.push({ ...b, okunan });
  }
  next = vakifGuncelle(next, (v) => ({ ...v, bursiyerler }));
  for (const m of mezunlar) {
    const alanAd = ALANLAR.find((a) => a.id === m.alan)!.ad;
    next = vakifGuncelle(next, (v) => ({ ...v, mezun: { ...v.mezun, [m.alan]: (v.mezun[m.alan] ?? 0) + 1 } }));
    next = addNotice(next, now, VAKIF_BILDIRIM.mezun(m.ad, alanAd));
    const y = yeniBursiyer(next, m.alan);
    next = vakifGuncelle(y.state, (v) => ({ ...v, bursiyerler: [...v.bursiyerler, y.b] }));
  }
  if (next.vakif.fon <= 0 && !next.vakif.fonUyari) {
    next = addNotice(vakifGuncelle(next, (v) => ({ ...v, fonUyari: true })), now, VAKIF_BILDIRIM.fonBitti);
  }
  return next;
}
