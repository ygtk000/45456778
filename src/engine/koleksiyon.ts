/**
 * Miras koleksiyonu (Aşama 7): rozetler, meydan okumalar, hikâye sonları, dönüm noktaları ve
 * gösterilmeyi bekleyen sahne kuyruğu.
 */
import { sunucuRozetSarti } from './cevrimici';
import { MP_ESIKLER, MP_YENI_ESIK } from '../data/miras';
import {
  DONUMLER, DONUM_ESIK, DONUM_KAMPUS, DonumId, MEYDANLAR, MEYDAN_HEDEF, MeydanId, ROZETLER, RozetId, SONLAR, SonId,
} from '../data/koleksiyon';
import { BIRLESMELER } from '../data/holding';
import { ISLETMELER } from '../data/isletme';
import { CHAPTERS } from '../data/prolog';
import { ONIZLEMELER } from '../data/onizleme';
import { PROJE_SAYISI, YOLLAR, YOL_FINALLERI, YOL_IDLERI, YOL_PROJELERI, YolId } from '../data/yol';
import { aktifMeydan } from './bonus';
import { isRector } from './game';
import { acikMi } from './isletme';
import { addNotice } from './rektor';
import { gunDakikasi } from './zaman';
import { VICDAN_TERTEMIZ } from '../data/golge';
import type { GameState, KoleksiyonState } from './state';

function kolGuncelle(state: GameState, fn: (k: KoleksiyonState) => KoleksiyonState): GameState {
  return { ...state, koleksiyon: fn(state.koleksiyon) };
}

/** Sahneyi kuyruğa ekler (zaten bekliyorsa eklemez). */
export function sahneEkle(state: GameState, key: string): GameState {
  if (state.koleksiyon.bekleyen.includes(key)) return state;
  return kolGuncelle(state, (k) => ({ ...k, bekleyen: [...k.bekleyen, key] }));
}

/** Gösterilen sahneyi kuyruktan düşer. */
export function sahneGosterildi(state: GameState, key: string): GameState {
  if (!state.koleksiyon.bekleyen.includes(key)) return state;
  return kolGuncelle(state, (k) => ({ ...k, bekleyen: k.bekleyen.filter((x) => x !== key) }));
}

/* ---------------------------------------------------------------- Hikâye sonları */

/** Bu hayat şimdi bitse hangi sonla biter (öncelik sırasıyla). */
export function hayatSonu(state: GameState): SonId {
  const { sevilirlik: sev, sayginlik: say } = state.stats;
  const v = state.hayat.vicdan;
  if (v <= -10) return 'golgede';
  if (sev >= 80 && say >= 80) return 'efsane';
  if (v >= 10) return 'temiz';
  if (sev >= 80 && say <= 40) return 'halkin';
  if (say >= 80 && sev <= 40) return 'fildisi';
  if (sev <= 30 && say >= 60) return 'korkulan';
  if (sev <= 30 && say <= 30) return 'unutulan';
  return 'dengeli';
}

/** Hayat biterken sonu koleksiyona yazar ve sahnesini kuyruğa ekler. */
export function sonuKaydet(state: GameState): GameState {
  if (!isRector(state)) return state;
  const id = hayatSonu(state);
  const yeniSon = !(state.koleksiyon.son[id] ?? 0);
  let next = kolGuncelle(state, (k) => ({ ...k, son: { ...k.son, [id]: (k.son[id] ?? 0) + 1 } }));
  // Keşif bonusu (MP) sonun kaydından sonra da sayılsın diye işaretlenir.
  if (yeniSon) next = { ...next, hayat: { ...next.hayat, yeniSon: true } };
  return sahneEkle(next, `son:${id}`);
}

/* ---------------------------------------------------------------- Rozetler */

function toplamMezun(state: GameState): number {
  return Object.values(state.vakif.mezun).reduce((t, n) => t + (n ?? 0), 0);
}

/** Rozetin şartı şu an sağlanıyor mu. */
export function rozetSarti(state: GameState, id: RozetId): boolean {
  const k = state.koleksiyon;
  const y = state.yol;
  switch (id) {
    case 'koltuk': return isRector(state);
    case 'trilyon': return state.tl.gte(1e12);
    case 'bilgi-dev': return state.bilgi.gte(1e20);
    case 'ilk-miras': return state.miras.toplam >= 1;
    case 'miras-100': return state.miras.toplam >= 100;
    case 'miras-10k': return state.miras.toplam >= 10_000;
    case 'vakif': return state.vakif.toplam >= 1 || state.vakif.sayi > 0;
    case 'vakif-100': return state.vakif.toplam >= 100;
    case 'holding': return state.holding.toplam >= 1 || state.holding.sayi > 0;
    case 'holding-100': return state.holding.toplam >= 100;
    case 'yol': return y.sayi > 0;
    case 'uc-yol': return YOL_IDLERI.every((i) => y.acik[i]);
    case 'final': return YOL_IDLERI.some((i) => y.final[i]);
    case 'uc-final': return YOL_IDLERI.every((i) => y.final[i]);
    case 'sonsuz': return YOL_IDLERI.some((i) => (y.sonsuz[i] ?? 0) > 0);
    case 'imparatorluk': return ISLETMELER.every((i) => acikMi(state, i.id));
    case 'birlesme': return Object.values(state.isletme.birlesme).some(Boolean);
    case 'tum-birlesme': return BIRLESMELER.every((b) => state.isletme.birlesme[b.id]);
    case 'mezun-10': return toplamMezun(state) >= 10;
    case 'populer': return isRector(state) && state.stats.sevilirlik >= 95;
    case 'saygin': return isRector(state) && state.stats.sayginlik >= 95;
    case 'temiz-vicdan': return state.hayat.vicdan >= 10;
    case 'karanlik': return state.hayat.vicdan <= -15;
    case 'kara-mr': return state.miras.karaToplam >= 1e9;
    case 'meydan': return Object.keys(k.meydan).length > 0;
    case 'dort-meydan': return MEYDANLAR.every((m) => k.meydan[m.id]);
    case 'tum-sonlar': return SONLAR.every((s) => (k.son[s.id] ?? 0) > 0);
    default: return sunucuRozetSarti(k.sunucu, id);
  }
}

/* ---------------------------------------------------------------- Meydan okumalar */

/** Temiz el bozuldu mu: Tüccar işi, riskli iş, kara para ya da eksi vicdan. */
function temizElBozuldu(state: GameState): boolean {
  const g = state.golge;
  return state.hayat.vicdan < 0 || g.kara > 0 || g.isler.length > 0 || Object.values(g.riskli).some(Boolean);
}

/** Meydan okumanın hedefi tutturuldu mu. */
export function meydanHedefi(state: GameState, id: MeydanId): boolean {
  if (!isRector(state)) return false;
  const { sevilirlik: sev, sayginlik: say } = state.stats;
  switch (id) {
    case 'temiz-el': return state.hayat.tl.gte(MEYDAN_HEDEF.temizTl);
    case 'sadece-isletme': return state.hayat.tl.gte(MEYDAN_HEDEF.isletmeTl);
    case 'populist': return sev >= MEYDAN_HEDEF.populistSev && say <= MEYDAN_HEDEF.populistSay;
    case 'evil': return sev <= MEYDAN_HEDEF.evilStat && say <= MEYDAN_HEDEF.evilStat && state.hayat.vicdan <= MEYDAN_HEDEF.evilVicdan;
  }
}

/** Meydan okumaya ilerleme (0–1), panelde gösterim için. */
export function meydanIlerlemesi(state: GameState, id: MeydanId): number {
  const log = (x: number, h: number) => (x <= 1 ? 0 : Math.min(1, Math.log10(x) / Math.log10(h)));
  const { sevilirlik: sev, sayginlik: say } = state.stats;
  switch (id) {
    case 'temiz-el': return log(state.hayat.tl.toNumber(), MEYDAN_HEDEF.temizTl);
    case 'sadece-isletme': return log(state.hayat.tl.toNumber(), MEYDAN_HEDEF.isletmeTl);
    case 'populist': return Math.min(1, sev / MEYDAN_HEDEF.populistSev) * Math.min(1, (100 - say) / (100 - MEYDAN_HEDEF.populistSay));
    case 'evil':
      return (
        Math.min(1, (100 - sev) / (100 - MEYDAN_HEDEF.evilStat)) * Math.min(1, (100 - say) / (100 - MEYDAN_HEDEF.evilStat)) *
        Math.min(1, Math.max(0, -state.hayat.vicdan) / -MEYDAN_HEDEF.evilVicdan)
      );
  }
}

export function meydanDef(id: MeydanId) {
  return MEYDANLAR.find((m) => m.id === id)!;
}

/** Meydan okumalar ilk Miras Puanından sonra açılır. */
export function meydanAcik(state: GameState): boolean {
  return state.miras.toplam > 0 || state.vakif.sayi > 0 || state.holding.sayi > 0 || state.yol.sayi > 0;
}

/* ---------------------------------------------------------------- Dönüm noktaları */

function donumSarti(state: GameState, id: DonumId, now: number): boolean {
  const { sevilirlik: sev, sayginlik: say } = state.stats;
  const v = state.hayat.vicdan;
  switch (id) {
    case 'sevilen': return sev >= DONUM_ESIK.sevilen;
    case 'saygin': return say >= DONUM_ESIK.saygin;
    case 'efsane': return sev >= DONUM_ESIK.efsane && say >= DONUM_ESIK.efsane;
    case 'yuhalanan': return sev <= DONUM_ESIK.yuhalanan;
    case 'itibarsiz': return say <= DONUM_ESIK.itibarsiz;
    case 'karanlik': return v <= DONUM_ESIK.karanlik;
    case 'aydinlik': return v >= DONUM_ESIK.aydinlik;
    case 'mufettis': return state.golge.denetim >= DONUM_ESIK.mufettis;
    case 'iki-kahve': return Object.values(state.miras.gorev).filter((x) => x !== undefined).length >= DONUM_KAMPUS.hayalet;
    case 'gece-caycisi': {
      const dk = gunDakikasi(now);
      return (
        sev >= DONUM_KAMPUS.sevilirlik && v >= VICDAN_TERTEMIZ && acikMi(state, 'kantin') &&
        state.isletme.kantin.menu.includes('cay') && dk >= DONUM_KAMPUS.geceBas && dk < DONUM_KAMPUS.geceBit
      );
    }
  }
}

/* ---------------------------------------------------------------- Adım */

/** Rozetleri, meydan okumayı ve dönüm noktalarını denetler. Her canlı adımda bir kez çalışır. */
export function koleksiyonAdim(state: GameState, now: number): GameState {
  let next = state;

  // Meydan okuma: bozulma ve tamamlanma.
  const m = aktifMeydan(next);
  if (m === 'temiz-el' && temizElBozuldu(next)) {
    next = { ...next, hayat: { ...next.hayat, meydanBozuk: true } };
    next = addNotice(next, now, 'Temiz el meydan okuması bozuldu. Bu hayat artık sıradan bir hayat.');
  } else if (m && !next.koleksiyon.meydan[m] && meydanHedefi(next, m)) {
    next = kolGuncelle(next, (k) => ({ ...k, meydan: { ...k.meydan, [m]: now } }));
    next = addNotice(next, now, `Meydan okuma tamamlandı: ${meydanDef(m).ad}. ${meydanDef(m).odul}.`);
    next = sahneEkle(next, `meydan:${m}`);
  }

  // İlk kez aşılan stat eşikleri (rektörlükte): kalıcı kayıt + bu hayatın MP bonusu.
  if (isRector(next)) {
    for (const e of MP_ESIKLER) {
      if (next.koleksiyon.esik[e.id] || next.stats[e.stat] < e.min) continue;
      next = kolGuncelle(next, (k) => ({ ...k, esik: { ...k.esik, [e.id]: now } }));
      next = { ...next, hayat: { ...next.hayat, yeniEsik: [...next.hayat.yeniEsik, e.id] } };
      next = addNotice(next, now, `İlk kez ${e.stat === 'sevilirlik' ? 'sevilirlik' : 'saygınlık'} ${e.min}. Bu hayatın Miras Puanına +${MP_YENI_ESIK}.`);
    }
  }

  // Rozetler.
  for (const r of ROZETLER) {
    if (next.koleksiyon.rozet[r.id] || !rozetSarti(next, r.id)) continue;
    next = kolGuncelle(next, (k) => ({ ...k, rozet: { ...k.rozet, [r.id]: now } }));
    next = addNotice(next, now, `Yeni rozet: ${r.ad}. Bütün kazanç kalıcı olarak %2 arttı.`);
  }

  // Dönüm noktaları: rektörlükte, her biri bir kez.
  if (isRector(next)) {
    for (const d of DONUMLER) {
      const key = `donum:${d.id}`;
      if (next.seenScenes[key] || next.koleksiyon.bekleyen.includes(key) || !donumSarti(next, d.id, now)) continue;
      next = sahneEkle(next, key);
    }
  }
  return next;
}

/* ---------------------------------------------------------------- Sahneler */

export interface KoleksiyonSahnesi {
  title: string;
  pages: string[];
  /** Sayfa başına resim anahtarı (`ui/Resim`); boş sayfada Hasan durur. */
  resimler?: (string | undefined)[];
}

/** Kuyruktaki ya da anılardaki bir sahnenin başlığı ve sayfaları. */
export function koleksiyonSahnesi(key: string): KoleksiyonSahnesi | null {
  const [tur, a, b] = key.split(':');
  if (tur === 'onizleme') {
    const o = ONIZLEMELER.find((x) => x.id === a);
    return o ? { title: o.ad, pages: o.ani } : null;
  }
  if (tur === 'son') {
    const s = SONLAR.find((x) => x.id === a);
    return s ? { title: s.ad, pages: s.sayfalar, resimler: s.sayfalar.map(() => `son-${s.id}`) } : null;
  }
  if (tur === 'donum') {
    const d = DONUMLER.find((x) => x.id === a);
    return d ? { title: d.ad, pages: d.sayfalar } : null;
  }
  if (tur === 'meydan') {
    const m = MEYDANLAR.find((x) => x.id === a);
    return m ? { title: m.ad, pages: [`Meydan okuma tamamlandı. ${m.hedef}`, `Kalıcı ödül: ${m.odul}. Koleksiyona bir rozet daha.`] } : null;
  }
  if (tur === 'proje') {
    const p = YOL_PROJELERI[a as YolId]?.[Number(b)];
    return p ? { title: p.ad, pages: [p.metin, `Ofis eşyası: ${p.esya.ad}. ${p.esya.metin}`], resimler: [undefined, `esya-${a}-${Number(b) + 1}`] } : null;
  }
  if (tur === 'final') {
    const f = YOL_FINALLERI[a as YolId]?.[b as 'iyi' | 'karanlik'];
    return f ? { title: f.baslik, pages: f.sayfalar } : null;
  }
  return null;
}

/** Anılar: yeniden okunabilen hikâye sahneleri (prolog, dönüm noktaları, projeler, finaller). */
export interface Ani {
  key: string;
  ad: string;
  grup: string;
}

export function anilar(): Ani[] {
  const l: Ani[] = [];
  for (const c of CHAPTERS) {
    l.push({ key: `${c.id}:intro`, ad: c.title, grup: 'Hayat yolu' });
    for (const o of ONIZLEMELER) if (o.bolum === c.id) l.push({ key: `onizleme:${o.id}`, ad: o.ad, grup: 'Hayat yolu' });
  }
  for (const d of DONUMLER) l.push({ key: `donum:${d.id}`, ad: d.ad, grup: 'Dönüm noktaları' });
  for (const y of YOLLAR) {
    YOL_PROJELERI[y.id].forEach((p, i) => l.push({ key: `proje:${y.id}:${i}`, ad: p.ad, grup: y.kisa }));
    for (const v of ['iyi', 'karanlik'] as const) l.push({ key: `final:${y.id}:${v}`, ad: YOL_FINALLERI[y.id][v].baslik, grup: 'Finaller' });
  }
  return l;
}

export function aniGoruldu(state: GameState, key: string): boolean {
  return !!state.seenScenes[key];
}

export { PROJE_SAYISI };
