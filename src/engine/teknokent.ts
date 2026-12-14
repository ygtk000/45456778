/**
 * Teknokent ve girişim fabrikası (Aşama 6): girişimler aşama aşama büyür ya da batar; çıkışta
 * yatırım katlanarak döner, bazen patent kalır. Mühendisler başarıyı ve hızı artırır.
 */
import {
  ASAMA_ADI, ASAMA_SURE_BUYUME, ASAMA_YATIRIM_BUYUME, BASARI_TAVAN, GIRISIM_ADLARI, GIRISIM_EN_AZ_YATIRIM, GIRISIM_YER,
  GIRISIM_YER_EN_FAZLA, HIZLANDIRICI, KULUCKA_YER, MELEK, MENTORLUK_ORAN, MENTORLUK_SANIYE, MUHENDIS_BASARI, MUHENDIS_BEDEL,
  MUHENDIS_BUYUME, MUHENDIS_HIZ, PATENT_OFISI, PATENT_TELIF, SEKTORLER, SektorDef, SektorId,
} from '../data/isletme2';
import { BIRLESME_ETKI, birlesmeEtkisi, tlCarpani } from './bonus';
import { temizGelir } from './gelir';
import { acikMi, argeVar, tlEkle, tlHarca } from './isletme';
import { addNotice } from './rektor';
import { makeRng } from './rng';
import type { GameState, Girisim, TeknokentState } from './state';

/** Ekrandaki günlükte tutulan en fazla satır. */
export const GUNLUK_EN_FAZLA = 6;

function tkGuncelle(state: GameState, fn: (t: TeknokentState) => TeknokentState): GameState {
  return { ...state, isletme: { ...state.isletme, teknokent: fn(state.isletme.teknokent) } };
}

function gunlukEkle(t: TeknokentState, at: number, text: string, iyi: boolean): TeknokentState {
  return { ...t, gunluk: [{ at, text, iyi }, ...t.gunluk].slice(0, GUNLUK_EN_FAZLA) };
}

export function sektor(id: SektorId): SektorDef {
  return SEKTORLER.find((s) => s.id === id)!;
}

export function yerSayisi(state: GameState): number {
  return Math.min(GIRISIM_YER_EN_FAZLA, GIRISIM_YER + (argeVar(state, 'kulucka') ? KULUCKA_YER : 0));
}

/** Girişimlere atanmamış mühendis. */
export function bostaMuhendis(state: GameState): number {
  const t = state.isletme.teknokent;
  return t.muhendis - t.girisimler.reduce((s, g) => s + g.muhendis, 0);
}

/** Bir aşamanın yatırımı (TL). */
export function asamaYatirimi(state: GameState, id: SektorId, asama: number, now: number): number {
  // Teknokentin kendi geliri sayılmaz: yatırım kendi tahminini büyütüp kendini beslemesin.
  const taban = Math.max(GIRISIM_EN_AZ_YATIRIM, temizGelir(state, now, 'teknokent') * sektor(id).yatirimSaniye);
  return Math.round(taban * ASAMA_YATIRIM_BUYUME ** asama * (argeVar(state, 'melek') ? MELEK : 1));
}

/** Bir aşamanın süresi (ms). */
export function asamaSuresi(state: GameState, id: SektorId, asama: number, muhendis: number): number {
  return (
    (sektor(id).dakika * ASAMA_SURE_BUYUME ** asama * 60_000) / (1 + MUHENDIS_HIZ * muhendis) *
    (argeVar(state, 'hizlandirici') ? HIZLANDIRICI : 1)
  );
}

export function basariOlasiligi(g: Girisim): number {
  return Math.min(BASARI_TAVAN, sektor(g.sektor).basari + MUHENDIS_BASARI * g.muhendis);
}

export function patentOlasiligi(state: GameState, id: SektorId): number {
  return Math.min(
    1,
    sektor(id).patent * (1 + (argeVar(state, 'patent-ofisi') ? PATENT_OFISI : 0)) + birlesmeEtkisi(state, 'arge-kumesi', BIRLESME_ETKI.patent),
  );
}

/** Çıkışta dönecek tutar (TL). */
export function cikisDegeri(state: GameState, g: Girisim): number {
  return g.yatirim * sektor(g.sektor).carpan * tlCarpani(state, 'teknokent');
}

export function telifSaniye(state: GameState): number {
  if (!acikMi(state, 'teknokent')) return 0;
  return state.isletme.teknokent.patentler.reduce((t, p) => t + p.telif, 0) * tlCarpani(state, 'teknokent');
}

/**
 * Saniyelik gelir tahmini: telif ve süren girişimlerin beklenen net kârı, girişimin toplam süresine yayılmış
 * (çıkış × kalan aşamaların başarı olasılığı − yatırım). Eskiden yatırımın sabit bir oranıydı ve 10 kat şişiyordu.
 */
export function teknokentGelirSaniye(state: GameState): number {
  if (!acikMi(state, 'teknokent')) return 0;
  const akis = state.isletme.teknokent.girisimler.reduce((t, g) => {
    const kalan = ASAMA_ADI.length - g.asama;
    const beklenen = g.yatirim * sektor(g.sektor).carpan * basariOlasiligi(g) ** kalan;
    const sure = (ASAMA_ADI.reduce((x, _, k) => x + asamaSuresi(state, g.sektor, k, g.muhendis), 0)) / 1000;
    return t + Math.max(0, beklenen - g.yatirim) / sure;
  }, 0);
  return telifSaniye(state) + akis * tlCarpani(state, 'teknokent');
}

export function girisimKurulabilir(state: GameState): boolean {
  return acikMi(state, 'teknokent') && state.isletme.teknokent.girisimler.length < yerSayisi(state);
}

/** Yeni girişim: tohum yatırımı yapılır, aşama başlar. */
export function girisimKur(state: GameState, id: SektorId, now: number): GameState {
  if (!girisimKurulabilir(state)) return state;
  const yatirim = asamaYatirimi(state, id, 0, now);
  const odendi = tlHarca(state, yatirim);
  if (!odendi) return state;
  const rng = makeRng(state.seed);
  const kullanilan = new Set(state.isletme.teknokent.girisimler.map((g) => g.ad));
  const adlar = GIRISIM_ADLARI[id].filter((a) => !kullanilan.has(a));
  const ad = adlar.length ? rng.pick(adlar) : `${rng.pick(GIRISIM_ADLARI[id])} ${rng.int(2, 9)}`;
  const sure = asamaSuresi(state, id, 0, 0);
  const g: Girisim = { uid: state.nextUid, sektor: id, ad, asama: 0, yatirim, bitis: now + sure, sure, muhendis: 0 };
  return tkGuncelle({ ...odendi, seed: rng.seed, nextUid: state.nextUid + 1 }, (t) => ({ ...t, girisimler: [...t.girisimler, g] }));
}

/** Bekleyen girişimin bir sonraki aşamasına yatırım. */
export function asamaYatir(state: GameState, uid: number, now: number): GameState {
  const g = state.isletme.teknokent.girisimler.find((x) => x.uid === uid);
  if (!g || g.bitis > 0) return state;
  const yatirim = asamaYatirimi(state, g.sektor, g.asama, now);
  const odendi = tlHarca(state, yatirim);
  if (!odendi) return state;
  const sure = asamaSuresi(state, g.sektor, g.asama, g.muhendis);
  return tkGuncelle(odendi, (t) => ({
    ...t,
    girisimler: t.girisimler.map((x) => (x.uid === uid ? { ...x, yatirim: x.yatirim + yatirim, bitis: now + sure, sure } : x)),
  }));
}

/** Bekleyen girişimden vazgeç (yatırım geri gelmez, mühendisler boşa çıkar). */
export function girisimKapat(state: GameState, uid: number): GameState {
  return tkGuncelle(state, (t) => ({ ...t, girisimler: t.girisimler.filter((x) => x.uid !== uid) }));
}

export function muhendisBedeli(state: GameState): number {
  return Math.round(MUHENDIS_BEDEL * MUHENDIS_BUYUME ** state.isletme.teknokent.muhendis);
}

export function muhendisAl(state: GameState): GameState {
  if (!acikMi(state, 'teknokent')) return state;
  const odendi = tlHarca(state, muhendisBedeli(state));
  return odendi ? tkGuncelle(odendi, (t) => ({ ...t, muhendis: t.muhendis + 1 })) : state;
}

/** Girişime mühendis ata (+1) ya da geri al (−1). Süren aşama yeni hıza göre kısalır ya da uzar. */
export function muhendisAta(state: GameState, uid: number, d: 1 | -1, now: number): GameState {
  const g = state.isletme.teknokent.girisimler.find((x) => x.uid === uid);
  if (!g || (d > 0 && bostaMuhendis(state) < 1) || (d < 0 && g.muhendis < 1)) return state;
  const m = g.muhendis + d;
  let yeni: Girisim = { ...g, muhendis: m };
  if (g.bitis > now) {
    const oran = (1 + MUHENDIS_HIZ * g.muhendis) / (1 + MUHENDIS_HIZ * m);
    yeni = { ...yeni, bitis: now + (g.bitis - now) * oran, sure: g.sure * oran };
  }
  return tkGuncelle(state, (t) => ({ ...t, girisimler: t.girisimler.map((x) => (x.uid === uid ? yeni : x)) }));
}

/** Ana eylem: mentorluk, süren aşamaları kısaltır. */
export function mentorluk(state: GameState, now: number): GameState {
  if (!acikMi(state, 'teknokent')) return state;
  return tkGuncelle(state, (t) => ({
    ...t,
    girisimler: t.girisimler.map((g) =>
      g.bitis > now ? { ...g, bitis: Math.max(now, g.bitis - MENTORLUK_SANIYE * 1000 - (g.bitis - now) * MENTORLUK_ORAN) } : g,
    ),
  }));
}

/** Biten aşamalar: başarı zarı; son aşamada çıkış (ve belki patent). */
function asamalariBitir(state: GameState, now: number): GameState {
  const biten = state.isletme.teknokent.girisimler.filter((g) => g.bitis > 0 && g.bitis <= now);
  if (!biten.length) return state;
  const rng = makeRng(state.seed);
  let next = state;
  for (const g of biten) {
    const at = g.bitis;
    if (rng.next() >= basariOlasiligi(g)) {
      next = tkGuncelle(next, (t) =>
        gunlukEkle({ ...t, batan: t.batan + 1, girisimler: t.girisimler.filter((x) => x.uid !== g.uid) }, at, `${g.ad} ${ASAMA_ADI[g.asama]} aşamasında battı.`, false),
      );
      continue;
    }
    if (g.asama >= ASAMA_ADI.length - 1) {
      const deger = cikisDegeri(next, g);
      const patent = rng.next() < patentOlasiligi(next, g.sektor);
      next = tlEkle(next, deger);
      next = tkGuncelle(next, (t) => {
        let x: TeknokentState = { ...t, cikis: t.cikis + 1, girisimler: t.girisimler.filter((y) => y.uid !== g.uid) };
        if (patent) x = { ...x, patentler: [...x.patentler, { sektor: g.sektor, ad: g.ad, telif: (deger / tlCarpani(next, 'teknokent')) * PATENT_TELIF }] };
        return gunlukEkle(x, at, `${g.ad} satıldı${patent ? ', patenti bizde kaldı' : ''}.`, true);
      });
      next = addNotice(next, now, `Efendim, ${g.ad} büyük bir şirkete satıldı. Yatırımımız katlanarak döndü.`);
    } else {
      next = tkGuncelle(next, (t) =>
        gunlukEkle({ ...t, girisimler: t.girisimler.map((x) => (x.uid === g.uid ? { ...x, asama: x.asama + 1, bitis: 0 } : x)) }, at, `${g.ad} ${ASAMA_ADI[g.asama + 1]} turuna hazır.`, true),
      );
    }
  }
  return { ...next, seed: rng.seed };
}

/** Teknokenti dt saniye ilerletir: telif ve biten aşamalar. */
export function teknokentAdim(state: GameState, now: number, dt: number): GameState {
  if (!acikMi(state, 'teknokent')) return state;
  const next = dt > 0 ? tlEkle(state, telifSaniye(state) * dt) : state;
  return asamalariBitir(next, now);
}
