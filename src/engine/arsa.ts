import { sayacEkle } from './sayac';
import {
  BINALAR, BINA_SATIS_ORANI, BinaDef, BinaId, GELISIM_BEDEL, GELISIM_BUYUME, GELISIM_DEGER, GELISIM_KIRA,
  KAMPUS_KIRA, KASA_SANIYE, KIRA_ORANI, MAHALLELER, MahalleDef, MahalleId, PARSEL_SAYISI,
} from '../data/isletme';
import { salonCarpani, tlCarpani } from './bonus';
import { acikMi, argeVar, tlEkle, tlHarca } from './isletme';
import { clampStat } from './rektor';
import type { ArsaState, GameState, Parsel } from './state';
import { piyasa } from './zaman';

export function mahalle(id: MahalleId): MahalleDef {
  return MAHALLELER.find((m) => m.id === id)!;
}

export function bina(id: BinaId): BinaDef {
  return BINALAR.find((b) => b.id === id)!;
}

function arsaGuncelle(state: GameState, fn: (a: ArsaState) => ArsaState): GameState {
  return { ...state, isletme: { ...state.isletme, arsa: fn(state.isletme.arsa) } };
}

export function gelisimSeviyesi(state: GameState, id: MahalleId): number {
  return state.isletme.arsa.gelisim[id] ?? 0;
}

/** Boş parselin şu anki piyasa değeri. */
export function parselDegeri(state: GameState, id: MahalleId, now: number): number {
  const m = mahalle(id);
  return m.deger * piyasa(m, now) * (1 + GELISIM_DEGER * gelisimSeviyesi(state, id));
}

export function binaBedeli(b: BinaDef, m: MahalleDef): number {
  return m.deger * b.bedel;
}

export function insaatSuresi(b: BinaDef, m: MahalleDef): number {
  return b.dakika * m.sure * 60_000;
}

export function parselBul(state: GameState, id: MahalleId, slot: number): Parsel | undefined {
  return state.isletme.arsa.parseller.find((p) => p.mahalle === id && p.slot === slot);
}

/** Tamamlanmış binanın saniyelik kirası. */
export function parselKira(state: GameState, p: Parsel, now: number): number {
  if (!p.bina || p.insaatBitis !== undefined) return 0;
  const m = mahalle(p.mahalle);
  const b = bina(p.bina);
  const stat = b.stat ? 0.5 + state.stats[b.stat] / 100 : 1;
  return (
    m.deger * KIRA_ORANI * m.getiri * b.kira * stat * (m.kampus ? KAMPUS_KIRA : 1) * Math.sqrt(piyasa(m, now)) * (1 + GELISIM_KIRA * gelisimSeviyesi(state, p.mahalle))
  );
}

export function arsaKiraSaniye(state: GameState, now: number): number {
  if (!acikMi(state, 'arsa')) return 0;
  return state.isletme.arsa.parseller.reduce((t, p) => t + parselKira(state, p, now), 0) * tlCarpani(state, 'arsa');
}

/** Kasa dolunca kira durur; Geniş salon kasayı büyütür. */
export function kasaKapasitesi(state: GameState, now: number): number {
  return arsaKiraSaniye(state, now) * KASA_SANIYE * salonCarpani(state);
}

/** Biten inşaatları kapatır; kampüs çevresindeki binaların stat etkisini bir kez uygular. */
function insaatlariBitir(state: GameState, now: number): GameState {
  const biten = state.isletme.arsa.parseller.filter((p) => p.insaatBitis !== undefined && p.insaatBitis <= now);
  if (!biten.length) return state;
  const stats = { ...state.stats };
  for (const p of biten) {
    const e = p.bina && bina(p.bina).kampusEtkisi;
    if (e && mahalle(p.mahalle).kampus) stats[e.stat] = clampStat(stats[e.stat] + e.deger);
  }
  return arsaGuncelle({ ...state, stats }, (a) => ({
    ...a,
    parseller: a.parseller.map((p) => {
      if (!biten.includes(p)) return p;
      const { insaatBitis: _, ...kalan } = p;
      return kalan;
    }),
  }));
}

/** Arsayı dt saniye ilerletir: inşaatlar biter, kira kasaya (dolarsa durur) ya da e-tahsilatla TL'ye akar. */
export function arsaAdim(state: GameState, now: number, dt: number): GameState {
  if (!acikMi(state, 'arsa')) return state;
  let next = insaatlariBitir(state, now);
  if (dt <= 0) return next;
  const kira = arsaKiraSaniye(next, now) * dt;
  if (argeVar(next, 'e-tahsilat')) {
    const kasa = next.isletme.arsa.kasa;
    return tlEkle(arsaGuncelle(next, (a) => ({ ...a, kasa: 0 })), kasa + kira);
  }
  const cap = kasaKapasitesi(next, now);
  next = arsaGuncelle(next, (a) => ({ ...a, kasa: Math.min(a.kasa + kira, Math.max(cap, a.kasa)) }));
  return next;
}

/** Ana eylem: kira kasasını TL'ye aktarır. */
export function kiraTopla(state: GameState): { state: GameState; kazanc: number } {
  const kasa = state.isletme.arsa.kasa;
  if (!acikMi(state, 'arsa') || kasa <= 0) return { state, kazanc: 0 };
  return { state: tlEkle(arsaGuncelle(state, (a) => ({ ...a, kasa: 0 })), kasa), kazanc: kasa };
}

export function parselAl(state: GameState, id: MahalleId, slot: number, now: number): GameState {
  if (!acikMi(state, 'arsa') || slot < 0 || slot >= PARSEL_SAYISI || parselBul(state, id, slot)) return state;
  const bedel = parselDegeri(state, id, now);
  const odendi = tlHarca(state, bedel);
  if (!odendi) return state;
  return arsaGuncelle(odendi, (a) => ({ ...a, parseller: [...a.parseller, { mahalle: id, slot, alis: bedel }] }));
}

export function binaYap(state: GameState, id: MahalleId, slot: number, b: BinaId, now: number): GameState {
  const p = parselBul(state, id, slot);
  if (!p || p.bina) return state;
  const m = mahalle(id);
  const d = bina(b);
  const odendi = tlHarca(state, binaBedeli(d, m));
  if (!odendi) return state;
  return arsaGuncelle(odendi, (a) => ({
    ...a,
    parseller: a.parseller.map((x) =>
      x === p ? { ...x, bina: b, insaatBitis: now + insaatSuresi(d, m), ...(x.alis !== undefined ? { alis: x.alis + binaBedeli(d, m) } : {}) } : x,
    ),
  }));
}

/** Parsel (ve varsa binası) satılırsa eline geçecek TL. */
export function satisDegeri(state: GameState, p: Parsel, now: number): number {
  const m = mahalle(p.mahalle);
  return parselDegeri(state, p.mahalle, now) + (p.bina ? binaBedeli(bina(p.bina), m) * BINA_SATIS_ORANI : 0);
}

/** Satış kârlı mı (dönem puanına sayılır mı): binalı ve ödenenden pahalı. Ödenen bilinmiyorsa (eski kayıt) sayılır. */
export function parselKarli(state: GameState, p: Parsel, now: number): boolean {
  return !!p.bina && p.insaatBitis === undefined && (p.alis === undefined || satisDegeri(state, p, now) > p.alis);
}

export function parselSat(state: GameState, id: MahalleId, slot: number, now: number): GameState {
  const p = parselBul(state, id, slot);
  if (!p) return state;
  const deger = satisDegeri(state, p, now);
  const satildi = tlEkle(arsaGuncelle(state, (a) => ({ ...a, parseller: a.parseller.filter((x) => x !== p) })), deger);
  // Kampüs Ekonomisi dönemi yalnızca kârlı satışı sayar: binalı parsel, ödenenin üstünde satılırsa.
  return parselKarli(state, p, now) ? sayacEkle(satildi, 'arsaSatis') : satildi;
}

export function gelisimBedeli(state: GameState, id: MahalleId): number {
  return mahalle(id).deger * GELISIM_BEDEL * GELISIM_BUYUME ** gelisimSeviyesi(state, id);
}

/** Mahalleye yatırım: kira ve değer artar; kampüs çevresinde statlar da artar. */
export function mahalleGelistir(state: GameState, id: MahalleId): GameState {
  if (!acikMi(state, 'arsa')) return state;
  const odendi = tlHarca(state, gelisimBedeli(state, id));
  if (!odendi) return state;
  let next = arsaGuncelle(odendi, (a) => ({ ...a, gelisim: { ...a.gelisim, [id]: gelisimSeviyesi(state, id) + 1 } }));
  if (mahalle(id).kampus) {
    next = { ...next, stats: { sevilirlik: clampStat(next.stats.sevilirlik + 1), sayginlik: clampStat(next.stats.sayginlik + 1) } };
  }
  return next;
}
