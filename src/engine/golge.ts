/**
 * Gölge hat (Aşama 5): Tüccar ve teklifleri, riskli seçenekler, kara kasa, aklama, denetim,
 * baskın ve vicdan. Kara para TL değildir: harcanamaz, yalnızca aklanınca kasaya girer.
 */
import { sayacEkle } from './sayac';
import {
  AKLAMA_DENETIM, AKLAMA_KAPASITE_SANIYE, AKLAMA_KOMISYON, AKLAMA_PENCERE, AKLAMA_TABAN, AKLAMA_YOLLARI, AklamaYoluDef,
  BAGIS_BUYUME, BAGIS_SANIYE, BASKIN, INCELEME_SURE, DENETIM_SOGUMA, DENETIM_SOGUMA_RISKLI, DENETIM_UYARI, GOLGE_BILDIRIM, RISKLI, RiskliDef,
  TEKLIFLER, TEKLIF_ARALIK, TEKLIF_KAPASITE, TEKLIF_OMUR, TeklifDef, VICDAN_EN_AZ, VICDAN_EN_COK,
} from '../data/golge';
import type { IsletmeId } from '../data/isletme';
import {
  aklamaKapasiteCarpani, aklamaKomisyonCarpani, denetimCarpani, hayaletBul, riskliGetiriCarpani,
} from './bonus';
import { isletmeGeliri, temizGelir } from './gelir';
import { isRector } from './game';
import { acikMi, herhangiAcik, tlEkle, tlHarca } from './isletme';
import { addNotice, clampStat } from './rektor';
import { makeRng } from './rng';
import { makePost, pushPost } from './sosyal';
import type { GameState, GolgeState } from './state';

/** Tüccar'ın ilk ziyaret sahnesinin anahtarı (seenScenes). */
export const TANISMA_ANAHTARI = 'tuccar:tanisma';

function golgeGuncelle(state: GameState, fn: (g: GolgeState) => GolgeState): GameState {
  return { ...state, golge: fn(state.golge) };
}

export function riskliDef(id: IsletmeId): RiskliDef | undefined {
  return RISKLI.find((r) => r.isletme === id);
}

export function teklifDef(id: string): TeklifDef | undefined {
  return TEKLIFLER.find((t) => t.id === id);
}

export { isletmeGeliri, temizGelir };

/** Tüccar gelebilir mi: rektör ve en az bir işletme açık. */
export function tuccarGelebilir(state: GameState): boolean {
  return isRector(state) && herhangiAcik(state);
}

/** Tüccar'la tanışıldı mı (bu hayatta teklifler başlar). */
export function tanisildi(state: GameState): boolean {
  return state.golge.sonrakiTeklif > 0;
}

export function vicdanEkle(state: GameState, d: number): GameState {
  const v = Math.max(VICDAN_EN_AZ, Math.min(VICDAN_EN_COK, state.hayat.vicdan + d));
  return { ...state, hayat: { ...state.hayat, vicdan: v } };
}

function denetimEkle(state: GameState, d: number): GameState {
  return golgeGuncelle(state, (g) => ({ ...g, denetim: Math.max(0, Math.min(100, g.denetim + d)) }));
}

/** Gölge hat ilk kez kullanıldı: Gölge dalı (kalıcı) açılır. */
function golgeyiAc(state: GameState): GameState {
  return state.miras.golgeAcik ? state : { ...state, miras: { ...state.miras, golgeAcik: true } };
}

/** Tanışma sahnesinden sonra: teklifler başlar, ilki hemen gelir. */
export function tanis(state: GameState, now: number): GameState {
  if (!tuccarGelebilir(state) || tanisildi(state)) return state;
  return teklifUret(golgeGuncelle(state, (g) => ({ ...g, sonrakiTeklif: now })), now);
}

/* ---------------------------------------------------------------- Teklifler */

/** Zamanı gelen teklifleri ekler, süresi geçenleri düşürür. */
function teklifUret(state: GameState, now: number): GameState {
  const g = state.golge;
  if (!g.sonrakiTeklif) return state;
  let teklifler = g.teklifler.filter((t) => now - t.gelis < TEKLIF_OMUR * 1000);
  let sonraki = g.sonrakiTeklif;
  let next = state;
  if (sonraki > now) return teklifler.length === g.teklifler.length ? state : golgeGuncelle(state, (x) => ({ ...x, teklifler }));
  const rng = makeRng(state.seed);
  let yeni = 0;
  while (sonraki <= now) {
    if (teklifler.length < TEKLIF_KAPASITE && now - sonraki < TEKLIF_OMUR * 1000) {
      const bekleyen = new Set([...teklifler.map((t) => t.id), ...g.isler.map((i) => i.id)]);
      const havuz = TEKLIFLER.filter((t) => !bekleyen.has(t.id));
      if (havuz.length) {
        const d = rng.pick(havuz);
        const yatirim = Math.max(200, Math.round(temizGelir(next, now) * d.yatirimSaniye));
        teklifler = [...teklifler, { uid: next.nextUid, id: d.id, yatirim, gelis: sonraki }];
        next = { ...next, nextUid: next.nextUid + 1 };
        yeni++;
      }
    }
    sonraki += TEKLIF_ARALIK * 1000 * (0.8 + rng.next() * 0.4);
  }
  next = { ...next, seed: rng.seed, golge: { ...next.golge, teklifler, sonrakiTeklif: sonraki } };
  // İlk teklif tanışmanın kendisidir; sonrakileri özel kalem haber verir.
  if (yeni && g.teklifler.length + g.isler.length > 0) next = addNotice(next, now, GOLGE_BILDIRIM.teklif);
  return next;
}

/** Teklifi kabul eder: temiz TL yatırılır, iş başlar. Batıp batmayacağı burada belirlenir. */
export function teklifKabul(state: GameState, uid: number, now: number): GameState {
  const t = state.golge.teklifler.find((x) => x.uid === uid);
  const d = t && teklifDef(t.id);
  if (!t || !d) return state;
  const odendi = tlHarca(state, t.yatirim);
  if (!odendi) return state;
  const rng = makeRng(state.seed);
  const batar = rng.next() < d.risk;
  let next: GameState = { ...odendi, seed: rng.seed };
  next = golgeGuncelle(next, (g) => ({
    ...g,
    teklifler: g.teklifler.filter((x) => x.uid !== uid),
    isler: [...g.isler, {
      uid: t.uid, id: t.id, yatirim: t.yatirim, batar,
      getiri: t.yatirim * d.getiri * riskliGetiriCarpani(state), bitis: now + d.dakika * 60_000,
    }],
  }));
  next = denetimEkle(next, d.denetim * denetimCarpani(state));
  return golgeyiAc(vicdanEkle(next, -d.vicdan));
}

export function teklifReddet(state: GameState, uid: number): GameState {
  return golgeGuncelle(state, (g) => ({ ...g, teklifler: g.teklifler.filter((x) => x.uid !== uid) }));
}

/** Biten işleri kapatır: kara kasaya getiri ya da (batan işte) ek denetim. */
function isleriBitir(state: GameState, now: number): GameState {
  const biten = state.golge.isler.filter((i) => i.bitis <= now);
  if (!biten.length) return state;
  let next = golgeGuncelle(state, (g) => ({ ...g, isler: g.isler.filter((i) => i.bitis > now) }));
  for (const i of biten) {
    if (i.batar) {
      next = denetimEkle(next, (teklifDef(i.id)?.denetim ?? 0) * denetimCarpani(next));
      next = addNotice(next, now, GOLGE_BILDIRIM.isBatti);
    } else {
      next = sayacEkle(golgeGuncelle(next, (g) => ({ ...g, kara: g.kara + i.getiri })), 'tuccar');
      next = addNotice(next, now, GOLGE_BILDIRIM.isBitti);
    }
  }
  return next;
}

/* ---------------------------------------------------------------- Riskli seçenekler */

export function riskliAcik(state: GameState, id: IsletmeId): boolean {
  return !!state.golge.riskli[id] && acikMi(state, id);
}

/** Müfettiş incelemesinin bitişi (ms); inceleme yoksa 0. */
export function incelemeBitis(state: GameState, id: IsletmeId, now: number): number {
  const t = state.golge.inceleme?.[id] ?? 0;
  return t > now ? t : 0;
}

/** Riskli seçeneği açar ya da kapatır. Her açılış vicdandan götürür. */
export function riskliDegistir(state: GameState, id: IsletmeId, now = Date.now()): GameState {
  const d = riskliDef(id);
  if (!d || !acikMi(state, id) || !tanisildi(state)) return state;
  const acik = !state.golge.riskli[id];
  if (acik && incelemeBitis(state, id, now)) return state;
  let next = golgeGuncelle(state, (g) => ({ ...g, riskli: { ...g.riskli, [id]: acik } }));
  if (acik) next = golgeyiAc(vicdanEkle(next, -d.vicdan));
  return next;
}

/** Görevdeki Gölge tipi hayalet, bulunduğu işletmenin riskli denetimini azaltır. */
function golgeHayaletIndirimi(state: GameState, id: IsletmeId): number {
  const h = hayaletBul(state, state.miras.gorev[id]);
  return h && h.tip === 'golge' && !(state.golge.hayaletKilit[h.id] > 0) ? 0.7 : 1;
}

/** Riskli seçeneğin saniyelik kara para üretimi ve denetim artışı. */
export function riskliAkis(state: GameState, id: IsletmeId, now: number): { kara: number; denetim: number } {
  const d = riskliDef(id);
  if (!d || !riskliAcik(state, id)) return { kara: 0, denetim: 0 };
  return {
    kara: isletmeGeliri(state, id, now) * d.karaOrani * riskliGetiriCarpani(state),
    denetim: d.denetim * denetimCarpani(state) * golgeHayaletIndirimi(state, id),
  };
}

/* ---------------------------------------------------------------- Aklama */

export function aklamaKapasitesi(state: GameState, now: number): number {
  return Math.max(AKLAMA_TABAN, temizGelir(state, now) * AKLAMA_KAPASITE_SANIYE) * aklamaKapasiteCarpani(state);
}

/** Bu pencerede daha ne kadar aklanabilir. */
export function aklamaKalan(state: GameState, now: number): number {
  const g = state.golge;
  const aklanan = now - g.aklamaPencere < AKLAMA_PENCERE * 1000 ? g.aklanan : 0;
  return Math.max(0, aklamaKapasitesi(state, now) - aklanan);
}

/** Pencerenin yenilenmesine kalan süre (ms); pencere boşsa 0. */
export function aklamaYenilenme(state: GameState, now: number): number {
  const g = state.golge;
  if (!g.aklanan) return 0;
  return Math.max(0, g.aklamaPencere + AKLAMA_PENCERE * 1000 - now);
}

export function aklamaYolu(id: string): AklamaYoluDef | undefined {
  return AKLAMA_YOLLARI.find((y) => y.id === id);
}

export function aklamaKomisyonu(state: GameState, yol: AklamaYoluDef): number {
  return AKLAMA_KOMISYON * yol.komisyon * aklamaKomisyonCarpani(state);
}

/** Kara parayı bir işletmenin cirosu üzerinden aklar: komisyon düşülür, kalanı TL olur, denetim artar. */
export function akla(state: GameState, yolId: string, miktar: number, now: number): { state: GameState; net: number } {
  const yol = aklamaYolu(yolId);
  if (!yol || !acikMi(state, yol.isletme) || incelemeBitis(state, yol.isletme, now)) return { state, net: 0 };
  const kap = aklamaKapasitesi(state, now);
  const m = Math.min(miktar, state.golge.kara, aklamaKalan(state, now));
  if (!(m > 0)) return { state, net: 0 };
  const net = m * (1 - aklamaKomisyonu(state, yol));
  const yeniPencere = now - state.golge.aklamaPencere >= AKLAMA_PENCERE * 1000;
  let next = golgeGuncelle(state, (g) => ({
    ...g,
    kara: g.kara - m,
    aklamaPencere: yeniPencere ? now : g.aklamaPencere,
    aklanan: (yeniPencere ? 0 : g.aklanan) + m,
    sonAklama: yol.isletme,
  }));
  next = { ...next, miras: { ...next.miras, karaToplam: next.miras.karaToplam + m } };
  next = denetimEkle(next, AKLAMA_DENETIM * yol.denetim * (m / kap) * denetimCarpani(state));
  return { state: tlEkle(next, net), net };
}

/* ---------------------------------------------------------------- Baskın */

/** Denetim doldu: kara kasaya el konur, itibar düşer, bir hayalet kilitlenir, riskli işler kapanır. */
export function baskin(state: GameState, now: number): GameState {
  const g = state.golge;
  const elKonan = g.kara * BASKIN.elKoyma;
  const rng = makeRng(state.seed);
  const gorevde = Object.values(state.miras.gorev).filter((id): id is number => id !== undefined && !(g.hayaletKilit[id] > 0));
  const hayalet = gorevde.length ? rng.pick(gorevde) : undefined;
  // Müfettiş: son aklamanın yapıldığı işletme (yoksa riskli seçeneği açık ilk işletme) 12 saat incelemede.
  const inceleme = g.sonAklama ?? (Object.keys(g.riskli) as IsletmeId[]).find((id) => g.riskli[id]);
  let next: GameState = {
    ...state,
    seed: rng.seed,
    stats: { sevilirlik: clampStat(state.stats.sevilirlik - BASKIN.stat), sayginlik: clampStat(state.stats.sayginlik - BASKIN.stat) },
    golge: {
      ...g,
      kara: g.kara - elKonan,
      denetim: BASKIN.sonraDenetim,
      riskli: {},
      itibarBitis: now + BASKIN.itibarSure * 1000,
      hayaletKilit: hayalet === undefined ? g.hayaletKilit : { ...g.hayaletKilit, [hayalet]: now + BASKIN.hayaletSure * 1000 },
      baskinSayisi: g.baskinSayisi + 1,
      sonBaskin: { at: now, elKonan, hayalet, inceleme },
      inceleme: inceleme ? { ...g.inceleme, [inceleme]: now + INCELEME_SURE * 1000 } : g.inceleme,
      uyari: 0,
    },
  };
  next = vicdanEkle(next, -BASKIN.vicdan);
  next = addNotice(next, now, GOLGE_BILDIRIM.baskin);
  const r2 = makeRng(next.seed);
  for (let i = 0; i < 3; i++) next = pushPost(next, makePost(next, r2, now + i, 'skandal', i === 0 ? 'notr' : 'olumsuz'));
  return { ...next, seed: r2.seed };
}

export function baskinGoruldu(state: GameState): GameState {
  return state.golge.sonBaskin ? golgeGuncelle(state, (g) => ({ ...g, sonBaskin: null })) : state;
}

/* ---------------------------------------------------------------- Vicdan: burs bağışı */

export function bagisBedeli(state: GameState, now: number): number {
  return Math.round(Math.max(1000, temizGelir(state, now) * BAGIS_SANIYE) * BAGIS_BUYUME ** state.golge.bagis);
}

/** Temiz TL ile burs fonu: vicdan +1, sevilirlik +2. */
export function bagisYap(state: GameState, now: number): GameState {
  if (state.hayat.vicdan >= VICDAN_EN_COK) return state;
  const odendi = tlHarca(state, bagisBedeli(state, now));
  if (!odendi) return state;
  const next = golgeGuncelle(vicdanEkle(odendi, 1), (g) => ({ ...g, bagis: g.bagis + 1 }));
  return { ...next, stats: { ...next.stats, sevilirlik: clampStat(next.stats.sevilirlik + 2) } };
}

/* ---------------------------------------------------------------- Adım */

/** Gölge hattı dt saniye ilerletir (now: adımın sonu). */
export function golgeAdim(state: GameState, now: number, dt: number): GameState {
  const g0 = state.golge;
  if (!g0.sonrakiTeklif && !g0.denetim && !g0.itibarBitis && !Object.keys(g0.hayaletKilit).length) return state;
  let next = state;

  // Süresi biten cezalar.
  if (g0.itibarBitis && g0.itibarBitis <= now) next = golgeGuncelle(next, (g) => ({ ...g, itibarBitis: 0 }));
  const kilit = Object.entries(next.golge.hayaletKilit).filter(([, t]) => t > now);
  if (kilit.length !== Object.keys(next.golge.hayaletKilit).length) {
    next = golgeGuncelle(next, (g) => ({ ...g, hayaletKilit: Object.fromEntries(kilit) }));
  }

  if (dt > 0) {
    // Riskli seçenekler: kara para, denetim ve stat aşınması.
    let kara = 0;
    let artis = 0;
    const stats = { ...next.stats };
    for (const d of RISKLI) {
      if (!riskliAcik(next, d.isletme)) continue;
      const a = riskliAkis(next, d.isletme, now);
      kara += a.kara * dt;
      artis += a.denetim * dt;
      if (d.stat) stats[d.stat.ad] = clampStat(stats[d.stat.ad] - (d.stat.saatlik / 3600) * dt);
    }
    const soguma = (artis > 0 ? DENETIM_SOGUMA_RISKLI : DENETIM_SOGUMA) * dt;
    next = { ...next, stats };
    next = golgeGuncelle(next, (g) => ({ ...g, kara: g.kara + kara, denetim: Math.max(0, Math.min(100, g.denetim + artis - soguma)) }));
  }

  next = isleriBitir(next, now);
  next = teklifUret(next, now);

  // Özel kalem uyarıları (eşik başına bir kez; denetim düşünce sıfırlanır).
  const den = next.golge.denetim;
  const esik = [...DENETIM_UYARI].reverse().find((e) => den >= e) ?? 0;
  if (esik > next.golge.uyari) {
    next = addNotice(next, now, esik >= 80 ? GOLGE_BILDIRIM.uyari80 : GOLGE_BILDIRIM.uyari50);
    next = golgeGuncelle(next, (g) => ({ ...g, uyari: esik }));
  } else if (esik < next.golge.uyari) {
    next = golgeGuncelle(next, (g) => ({ ...g, uyari: esik }));
  }

  if (next.golge.denetim >= 100) next = baskin(next, now);
  return next;
}
