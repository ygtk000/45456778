/**
 * Seramik ve malzeme fabrikası (Aşama 6): fırın sıcaklığı ve kalite, ürünler, yakıt, sözleşmeler.
 * Hasan Bey'in uzmanlık alanı: sıcaklığı doğru ayarlayan çok kazanır.
 */
import { sayacEkle } from './sayac';
import {
  FIRIN_BEDEL, FIRIN_BUYUME, FIRIN_EN_FAZLA, FIRIN_SEVIYE_ARTIS, FIRIN_SEVIYE_BEDEL, FIRIN_SEVIYE_BUYUME, FIRIN_SICAKLIK_ADIM,
  FIRIN_SICAKLIK_EN_AZ, FIRIN_SICAKLIK_EN_COK, FIRIN_TOLERANS, FIRIN_URETIM, FIRIN_YAKIT, FIRIN_YUKLE_SANIYE, PATENT_TOLERANS,
  PATENT_TOLERANS_TAVAN, SERAMIK_URUNLER, SINTERLEME, SIPARIS_AKTIF, SIPARIS_ARALIK, SIPARIS_CARPAN, SIPARIS_KALITE,
  SIPARIS_KAPASITE, SIPARIS_MUSTERI, SIPARIS_OMUR, SIPARIS_SANIYE, SIPARIS_SURE_SAAT, SeramikUrunDef, SeramikUrunId, TUNEL_FIRIN,
} from '../data/isletme2';
import { FIRIN_NOBET } from '../data/isletme';
import { BIRLESME_ETKI, birlesmeEtkisi, tlCarpani } from './bonus';
import { acikMi, argeVar, tlEkle, tlHarca } from './isletme';
import { addNotice, clampStat } from './rektor';
import { makeRng } from './rng';
import type { GameState, SeramikState, Siparis } from './state';

/** Uzay şirketi açıkken depoda tutulacak en fazla ısı kalkanı karosu (fazlası satılır). */
export const KALKAN_DEPO = 40;

function seramikGuncelle(state: GameState, fn: (s: SeramikState) => SeramikState): GameState {
  return { ...state, isletme: { ...state.isletme, seramik: fn(state.isletme.seramik) } };
}

export function seramikUrun(id: SeramikUrunId): SeramikUrunDef {
  return SERAMIK_URUNLER.find((u) => u.id === id)!;
}

export function urunAcik(state: GameState, u: SeramikUrunDef): boolean {
  return !u.arge || argeVar(state, u.arge);
}

/** Malzeme patentlerinin sayısı. */
export function patentSayisi(state: GameState, sektor: string): number {
  return state.isletme.teknokent.patentler.filter((p) => p.sektor === sektor).length;
}

/** Etkin fırın nöbeti oranı (0 = yok). Süresi geçen nöbet seramikAdim'de silinir. */
export function nobetOrani(state: GameState): number {
  return state.isletme.seramik.nobet?.oran ?? 0;
}

/** Kalite toleransı (°C): sinterleme, malzeme patentleri, Ar-Ge kümesi birleşmesi ve fırın nöbeti genişletir. */
export function tolerans(state: GameState): number {
  return (
    FIRIN_TOLERANS *
    (1 + FIRIN_NOBET.tolerans * nobetOrani(state)) *
    (argeVar(state, 'sinterleme') ? SINTERLEME : 1) *
    (1 + Math.min(PATENT_TOLERANS_TAVAN, PATENT_TOLERANS * patentSayisi(state, 'malzeme'))) *
    (1 + birlesmeEtkisi(state, 'arge-kumesi', BIRLESME_ETKI.tolerans))
  );
}

/** Kalite (0–1): 1 − ((T − ideal) ÷ tolerans)². */
export function kalite(state: GameState, urun: SeramikUrunId = state.isletme.seramik.urun, t = state.isletme.seramik.sicaklik): number {
  const d = (t - seramikUrun(urun).ideal) / tolerans(state);
  return Math.max(0, 1 - d * d);
}

/** Saniyelik üretim (birim). */
export function uretimHizi(state: GameState, urun: SeramikUrunId = state.isletme.seramik.urun): number {
  const s = state.isletme.seramik;
  return s.firin * FIRIN_URETIM * (1 + FIRIN_SEVIYE_ARTIS * (s.seviye - 1)) * seramikUrun(urun).hiz * (argeVar(state, 'tunel-firin') ? TUNEL_FIRIN : 1);
}

/** Piyasa birim fiyatı: kaliteyle düşer. */
export function birimFiyat(state: GameState): number {
  const s = state.isletme.seramik;
  return seramikUrun(s.urun).fiyat * (0.2 + 0.8 * kalite(state)) * tlCarpani(state, 'seramik');
}

/** Saniyelik yakıt gideri (TL). */
export function yakitGideri(state: GameState): number {
  const s = state.isletme.seramik;
  return s.firin * s.sicaklik * FIRIN_YAKIT * (1 - FIRIN_NOBET.yakit * nobetOrani(state));
}

/** Piyasaya satışın saniyelik net getirisi (sözleşmeler hariç). */
export function seramikGelirSaniye(state: GameState): number {
  if (!acikMi(state, 'seramik')) return 0;
  return uretimHizi(state) * birimFiyat(state) - yakitGideri(state);
}

/** Bir sözleşmenin teslimde ödeyeceği tutar. */
export function siparisDegeri(state: GameState, s: Siparis): number {
  return s.adet * seramikUrun(s.urun).fiyat * s.carpan * tlCarpani(state, 'seramik');
}

/**
 * n birim üretimi dağıtır: önce uyan sözleşmeler (kalite yetiyorsa), sonra kalkan deposu,
 * kalanı piyasaya satılır. Biten sözleşmeler ödenir.
 */
function uretimiDagit(state: GameState, n: number, now: number): GameState {
  if (!(n > 0)) return state;
  const s = state.isletme.seramik;
  const q = kalite(state);
  let kalan = n;
  let odeme = 0;
  const bitenler: Siparis[] = [];
  const aktif: Siparis[] = [];
  for (const sp of s.aktif) {
    if (sp.urun !== s.urun || q < sp.kalite || kalan <= 0) {
      aktif.push(sp);
      continue;
    }
    const al = Math.min(kalan, sp.adet - sp.teslim);
    kalan -= al;
    const yeni = { ...sp, teslim: sp.teslim + al };
    if (yeni.teslim >= yeni.adet - 1e-9) {
      bitenler.push(yeni);
      odeme += siparisDegeri(state, yeni);
    } else aktif.push(yeni);
  }
  let kalkan = s.kalkan;
  if (s.urun === 'kalkan' && acikMi(state, 'uzay') && kalan > 0) {
    const bos = Math.max(0, KALKAN_DEPO - kalkan);
    const verim = 1 + FIRIN_NOBET.kalkan * nobetOrani(state);
    const al = Math.min(kalan, bos / verim);
    kalkan += Math.min(bos, al * verim);
    kalan -= al;
  }
  let next = seramikGuncelle(state, (x) => ({ ...x, aktif, kalkan, uretilen: x.uretilen + n }));
  next = tlEkle(next, odeme + kalan * birimFiyat(state));
  for (const b of bitenler) next = addNotice(next, now, `Efendim, ${b.musteri} siparişi teslim edildi. Fatura kesildi.`);
  next = sayacEkle(next, 'sozlesme', bitenler.length);
  return next;
}

/** Yakıt kasadan düşer (kasa yetmezse sıfırda kalır). */
function yakitOde(state: GameState, miktar: number): GameState {
  return miktar > 0 ? { ...state, tl: state.tl.sub(miktar).max(0) } : state;
}

function rastgele(r: number, [a, b]: number[]): number {
  return a + (b - a) * r;
}

/** Zamanı gelen sözleşme tekliflerini üretir, eskiyenleri düşürür. */
function siparisUret(state: GameState, now: number): GameState {
  const s = state.isletme.seramik;
  let teklifler = s.teklifler.filter((t) => now - t.gelis < SIPARIS_OMUR * 1000);
  let sonraki = s.sonrakiSiparis || now;
  if (sonraki > now) {
    return teklifler.length === s.teklifler.length ? state : seramikGuncelle(state, (x) => ({ ...x, teklifler }));
  }
  const rng = makeRng(state.seed);
  let next = state;
  const acik = SERAMIK_URUNLER.filter((u) => urunAcik(state, u));
  let yeni = 0;
  while (sonraki <= now) {
    if (teklifler.length < SIPARIS_KAPASITE && now - sonraki < SIPARIS_OMUR * 1000) {
      const u = rng.pick(acik);
      const sp: Siparis = {
        uid: next.nextUid,
        musteri: rng.pick(SIPARIS_MUSTERI),
        urun: u.id,
        adet: Math.max(5, Math.round(uretimHizi(state, u.id) * rastgele(rng.next(), SIPARIS_SANIYE))),
        kalite: Math.round(rastgele(rng.next(), SIPARIS_KALITE) * 20) / 20,
        carpan: Math.round(rastgele(rng.next(), SIPARIS_CARPAN) * 10) / 10,
        gelis: sonraki,
        bitis: 0,
        teslim: 0,
        saat: rng.int(SIPARIS_SURE_SAAT[0], SIPARIS_SURE_SAAT[1]),
      };
      teklifler = [...teklifler, sp];
      next = { ...next, nextUid: next.nextUid + 1 };
      yeni++;
    }
    sonraki += SIPARIS_ARALIK * 1000 * (0.8 + rng.next() * 0.4);
  }
  next = seramikGuncelle({ ...next, seed: rng.seed }, (x) => ({ ...x, teklifler, sonrakiSiparis: sonraki }));
  if (yeni && s.sonrakiSiparis) next = addNotice(next, now, 'Efendim, fabrikaya yeni bir sipariş teklifi geldi.');
  return next;
}

/** Süresi geçen sözleşmeler: saygınlık −1. */
function suresiGecenler(state: GameState, now: number): GameState {
  const gecen = state.isletme.seramik.aktif.filter((a) => a.bitis <= now);
  if (!gecen.length) return state;
  let next = seramikGuncelle(state, (x) => ({ ...x, aktif: x.aktif.filter((a) => a.bitis > now) }));
  next = { ...next, stats: { ...next.stats, sayginlik: clampStat(next.stats.sayginlik - gecen.length) } };
  for (const g of gecen) next = addNotice(next, now, `Efendim, ${g.musteri} siparişini zamanında teslim edemedik. Gazeteler yazdı.`);
  return next;
}

/** Fabrikayı dt saniye ilerletir. */
export function seramikAdim(state: GameState, now: number, dt: number): GameState {
  const nb = state.isletme.seramik.nobet;
  let next = nb && nb.bitis <= now ? seramikGuncelle(state, (x) => ({ ...x, nobet: undefined })) : state;
  if (!acikMi(next, 'seramik')) return next;
  if (dt > 0) {
    next = yakitOde(next, yakitGideri(next) * dt);
    next = uretimiDagit(next, uretimHizi(next) * dt, now);
  }
  next = suresiGecenler(next, now);
  return siparisUret(next, now);
}

/** Ana eylem: fırını yükle, birkaç saniyelik üretim (yakıt dahil). */
export function firiniYukle(state: GameState, now: number): { state: GameState; uretim: number } {
  if (!acikMi(state, 'seramik')) return { state, uretim: 0 };
  const n = uretimHizi(state) * FIRIN_YUKLE_SANIYE;
  const next = uretimiDagit(yakitOde(state, yakitGideri(state) * FIRIN_YUKLE_SANIYE), n, now);
  return { state: next, uretim: n };
}

export function sicaklikAyarla(state: GameState, t: number): GameState {
  const v = Math.max(FIRIN_SICAKLIK_EN_AZ, Math.min(FIRIN_SICAKLIK_EN_COK, Math.round(t / FIRIN_SICAKLIK_ADIM) * FIRIN_SICAKLIK_ADIM));
  return seramikGuncelle(state, (s) => ({ ...s, sicaklik: v }));
}

export function urunSec(state: GameState, id: SeramikUrunId): GameState {
  if (!urunAcik(state, seramikUrun(id))) return state;
  return seramikGuncelle(state, (s) => ({ ...s, urun: id }));
}

export function firinBedeli(state: GameState): number {
  return Math.round(FIRIN_BEDEL * FIRIN_BUYUME ** (state.isletme.seramik.firin - 1));
}

export function firinEkle(state: GameState): GameState {
  if (!acikMi(state, 'seramik') || state.isletme.seramik.firin >= FIRIN_EN_FAZLA) return state;
  const odendi = tlHarca(state, firinBedeli(state));
  return odendi ? seramikGuncelle(odendi, (s) => ({ ...s, firin: s.firin + 1 })) : state;
}

export function seviyeBedeli(state: GameState): number {
  return Math.round(FIRIN_SEVIYE_BEDEL * FIRIN_SEVIYE_BUYUME ** (state.isletme.seramik.seviye - 1));
}

export function seviyeYukselt(state: GameState): GameState {
  if (!acikMi(state, 'seramik')) return state;
  const odendi = tlHarca(state, seviyeBedeli(state));
  return odendi ? seramikGuncelle(odendi, (s) => ({ ...s, seviye: s.seviye + 1 })) : state;
}

export function siparisKabul(state: GameState, uid: number, now: number): GameState {
  const s = state.isletme.seramik;
  const t = s.teklifler.find((x) => x.uid === uid);
  if (!t || s.aktif.length >= SIPARIS_AKTIF || !urunAcik(state, seramikUrun(t.urun))) return state;
  return seramikGuncelle(state, (x) => ({
    ...x,
    teklifler: x.teklifler.filter((y) => y.uid !== uid),
    aktif: [...x.aktif, { ...t, bitis: now + t.saat * 3_600_000 }],
  }));
}

export function siparisReddet(state: GameState, uid: number): GameState {
  return seramikGuncelle(state, (x) => ({ ...x, teklifler: x.teklifler.filter((y) => y.uid !== uid) }));
}

/** Fırın nöbeti sonucu: puan = bantta kalma oranı × 10. Etki bir saat sürer (daha iyisi eskisini ezer). */
export function nobetUygula(state: GameState, puan: number, now: number): GameState {
  const oran = Math.max(0, Math.min(1, puan / FIRIN_NOBET.puanTavan));
  if (!(oran > 0)) return state;
  const eski = state.isletme.seramik.nobet;
  const yeniOran = eski && eski.bitis > now ? Math.max(eski.oran, oran) : oran;
  return seramikGuncelle(state, (x) => ({ ...x, nobet: { bitis: now + FIRIN_NOBET.sure * 1000, oran: yeniOran } }));
}
