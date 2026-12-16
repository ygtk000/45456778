/**
 * Çevrimiçi oyunun saf motoru (Aşama 8): kalıcı sayaçların izlenmesi, dönem puanı, lig, bulut özeti,
 * sağlık paketi, sunucudan gelen ödüllerin uygulanması ve geçici bonuslar. Ağ kodu src/net'te.
 */
import { MEYDANLAR, MeydanId } from '../data/koleksiyon';
import { CHAPTERS } from '../data/prolog';
import { isRector } from './game';
import { hikayeOrani } from './hikaye';
import { temizGelir } from './gelir';
import { addNotice, clampStat } from './rektor';
import type { SayacId } from './sayac';
import type { GameState, SunucuOdul } from './state';

export type TemaId = 'miras-maratonu' | 'mesai-haftasi' | 'temiz-el' | 'kampus-ekonomisi' | 'golge-operasyonu' | 'arge-inovasyon';
export type Lig = 'rektorluk' | 'vakif' | 'holding' | 'ucyol';

export const TEMALAR: Record<TemaId, { ad: string; metin: string; birim: string }> = {
  'miras-maratonu': { ad: 'Miras Maratonu', metin: 'Dönem boyunca kazanılan Miras Puanı.', birim: 'MP' },
  'mesai-haftasi': { ad: 'Mesai Haftası', metin: 'Gelen kutusu, telefon ve takvim kararları; her oyun üç kat.', birim: 'mesai' },
  'temiz-el': { ad: 'Temiz El Dönemi', metin: 'Vicdan temizken kazanılan TL ve vakıf mezunları.', birim: 'puan' },
  'kampus-ekonomisi': { ad: 'Kampüs Ekonomisi', metin: 'Kantin servisi, hasat ve kârlı parsel satışı (binalı parsel, ödenenin üstünde).', birim: 'puan' },
  'golge-operasyonu': { ad: 'Gölge Operasyonu', metin: 'Tüccar işleri ve baskın yemeden aklanan kara para.', birim: 'puan' },
  'arge-inovasyon': { ad: 'Ar-Ge ve İnovasyon', metin: 'Ar-Ge alımları, seramik sözleşmeleri ve fırlatmalar.', birim: 'puan' },
};

export const LIG_ADI: Record<Lig, string> = { rektorluk: 'Rektörlük Ligi', vakif: 'Vakıf Ligi', holding: 'Holding Ligi', ucyol: 'Üç Yol Ligi' };

/** Dönem Şilti basamakları: derece sayısı -> ad. */
export const SILT_BASAMAK: { derece: number; ad: string }[] = [
  { derece: 1, ad: 'Ahşap' },
  { derece: 3, ad: 'Bronz' },
  { derece: 6, ad: 'Gümüş' },
  { derece: 10, ad: 'Altın' },
  { derece: 15, ad: 'Rektörlük Mührü' },
];

export const SUNUCU_ETKI = { sayginlik: 2, sevilirlik: 3, bilgi: 0.05, sure: 24 * 3600 * 1000, ustUste: 3, cokYonlu: 3 };

export function siltAdi(derece: number): string | null {
  let ad: string | null = null;
  for (const b of SILT_BASAMAK) if (derece >= b.derece) ad = b.ad;
  return ad;
}

export function sonrakiSilt(derece: number): { derece: number; ad: string } | null {
  return SILT_BASAMAK.find((b) => b.derece > derece) ?? null;
}

const AKLAMA_BASKIN_ARASI = 24 * 3600 * 1000;
/** Temiz El'in yeni formülü bu dönemden itibaren geçerli (süren dönemin puanları bozulmasın). */
export const TEMIZ_EL_YENI_DONEM = 69;
/** Açık oyunda bir adımın en uzun süresi (sn); daha uzunu çevrimdışı ilerleme sayılır. */
const ACIK_ADIM_EN_COK = 5;
/** Tek adımda temiz saniyeye eklenebilecek en çok (toplu kira, ödül vb. için tavan). */
const TEMIZ_SANIYE_TAVAN = 600;
const lg = (x: number) => Math.floor(Math.log10(1 + Math.max(0, x)) * 100);
const sayi = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? x : 0);

/** Hayatı tanımlayan anahtar: hayat, vakıf, holding ve yol sayıları (biri değişince yeni hayat). */
function hayatAnahtari(state: GameState): number {
  return state.miras.hayat + state.vakif.sayi * 1e3 + state.holding.sayi * 1e6 + state.yol.sayi * 1e9;
}

/** Sayaçların kaynağı olan ham değerler (hayat sıfırlanınca düşebilir; yalnızca artışlar sayılır). */
function hamDegerler(state: GameState): Partial<Record<SayacId, number>> {
  const i = state.isletme;
  return {
    mp: state.miras.toplam,
    mezun: Object.values(state.vakif.mezun ?? {}).reduce((a, b) => a + sayi(b), 0),
    temizTl: Math.min(1e300, state.hayat.tl.toNumber()),
    servis: i.kantin.servis,
    aklanan: state.miras.karaToplam,
    argeAlim: Object.keys(i.arge).length,
    firlatma: i.uzay.firlatma,
    patent: i.teknokent.patentler.length,
  };
}

/**
 * Kalıcı sayaçları ilerletir: ham değerlerdeki artışı toplar, oynama dakikasını sayar, katman geçişlerini,
 * meydan okuma sürelerini ve gölge rekorunu kaydeder. İlk çalışmada yalnızca taban alınır.
 */
export function sayacIzle(state: GameState, now: number, dt: number): GameState {
  const k = state.koleksiyon;
  const son = { ...k.sayacSon };
  const toplam = { ...k.sayac };
  const ham = hamDegerler(state);
  const ilk = !son.init;
  let hiz = k.hiz;
  let golgeRekor = k.golgeRekor;
  const gecis = { ...k.gecis };

  // Hayat değiştiyse sayaç tabanı ve hayat başlangıcı yenilenir.
  const anahtar = hayatAnahtari(state);
  if (ilk || son.hayat !== anahtar) {
    son.hayat = anahtar;
    son.hayatBasla = now;
    son.hayatAklanan = 0;
    son.hayatBaskin = 0;
    son.baskin = state.golge.baskinSayisi;
  }
  if (state.golge.baskinSayisi !== son.baskin) {
    son.baskin = state.golge.baskinSayisi;
    son.hayatBaskin = 1;
  }

  for (const [id, deger] of Object.entries(ham) as [SayacId, number][]) {
    const d = ilk || son[id] === undefined ? 0 : deger - son[id];
    son[id] = deger;
    if (!(d > 0)) continue;
    if (id === 'temizTl') {
      if (state.hayat.vicdan < 0) continue;
      // Gelirine göre temiz TL: açık oyunda edilgen gelir geçen süreye eşit sayılır, eylemler üstüne ekler.
      if (dt > 0 && dt <= ACIK_ADIM_EN_COK) {
        const sn = Math.min(TEMIZ_SANIYE_TAVAN, d / Math.max(1, temizGelir(state, now)));
        toplam.temizSaniye = (toplam.temizSaniye ?? 0) + sn;
      }
    }
    if (id === 'aklanan') {
      son.hayatAklanan = (son.hayatAklanan ?? 0) + d;
      const sonBaskin = state.golge.sonBaskin?.at ?? 0;
      if (sonBaskin && now - sonBaskin < AKLAMA_BASKIN_ARASI) continue;
    }
    toplam[id] = (toplam[id] ?? 0) + d;
  }
  if (dt > 0) toplam.dakika = (toplam.dakika ?? 0) + dt / 60;

  if (!son.hayatBaskin && (son.hayatAklanan ?? 0) > golgeRekor) golgeRekor = son.hayatAklanan;

  // Meydan okuma süreleri: tamamlanan her meydan bir kez, bu hayatın başından itibaren.
  for (const m of MEYDANLAR) {
    const key = `meydan:${m.id}`;
    if (!k.meydan[m.id] || son[key]) continue;
    son[key] = 1;
    if (ilk) continue;
    const sure = Math.max(1, Math.round((now - (son.hayatBasla ?? now)) / 1000));
    if (!(hiz[m.id] && hiz[m.id]! <= sure)) hiz = { ...hiz, [m.id]: sure };
  }

  if (isRector(state) && !gecis.rektor) gecis.rektor = now;
  if (state.vakif.sayi > 0 && !gecis.vakif) gecis.vakif = now;
  if (state.holding.sayi > 0 && !gecis.holding) gecis.holding = now;
  if (state.yol.sayi > 0 && !gecis.yol) gecis.yol = now;
  son.init = 1;

  return { ...state, koleksiyon: { ...k, sayac: toplam, sayacSon: son, hiz, golgeRekor, gecis } };
}

/** Lig: dönemin başında ulaşılmış en yüksek katman. */
export function lig(state: GameState): Lig {
  if (state.yol.sayi > 0) return 'ucyol';
  if (state.holding.sayi > 0) return 'holding';
  if (state.vakif.sayi > 0) return 'vakif';
  return 'rektorluk';
}

/** Dönem yarışına girebilir mi: en az bir kez rektör olmuş. */
export function donemeGirebilir(state: GameState): boolean {
  return isRector(state) || state.vakif.sayi > 0 || state.holding.sayi > 0 || state.yol.sayi > 0;
}

/** Bir sayaç kümesinden temanın puanı. */
export function temaPuani(tema: TemaId, s: Record<string, number>, donem = 0): number {
  const v = (id: SayacId) => Math.max(0, s[id] ?? 0);
  switch (tema) {
    case 'miras-maratonu': return Math.floor(v('mp'));
    case 'mesai-haftasi': return Math.floor(v('karar') + 3 * v('minigame'));
    case 'temiz-el':
      // Eski formülde TL log ölçekliydi ve emek farkını siliyordu; yenisi TL'yi oyuncunun kendi gelirine böler.
      if (donem >= TEMIZ_EL_YENI_DONEM) return Math.floor(1000 * v('mezun') + v('temizSaniye') / 6);
      return Math.floor(200 * v('mezun') + lg(v('temizTl')));
    case 'kampus-ekonomisi': return Math.floor(lg(v('servis')) + 20 * v('hasat') + 50 * v('arsaSatis'));
    case 'golge-operasyonu': return Math.floor(100 * v('tuccar') + lg(v('aklanan')));
    case 'arge-inovasyon': return Math.floor(100 * v('argeAlim') + 50 * v('sozlesme') + 150 * v('firlatma') + 50 * v('patent'));
  }
}

/** Dönemin başındaki sayaçlar alınır; puan dönem içindeki artıştır (kümülatif, hayat sıfırlamasında düşmez). */
export function donemTabani(state: GameState, donem: number, tema: TemaId, yenile = false): GameState {
  const b = state.koleksiyon.sunucu.baz;
  if (!yenile && b && b.donem === donem) return state;
  const k = state.koleksiyon;
  return { ...state, koleksiyon: { ...k, sunucu: { ...k.sunucu, baz: { donem, tema, sayac: { ...k.sayac } } } } };
}

export function donemPuani(state: GameState): number {
  const b = state.koleksiyon.sunucu.baz;
  if (!b) return 0;
  const fark: Record<string, number> = {};
  for (const [id, x] of Object.entries(state.koleksiyon.sayac)) fark[id] = x - (b.sayac[id] ?? 0);
  return temaPuani(b.tema as TemaId, fark, b.donem);
}

/** Sunucunun saat kilidi için sağlık paketi. */
export function saglikPaketi(state: GameState): Record<string, unknown> {
  const b = state.koleksiyon.sunucu.baz;
  const k = state.koleksiyon;
  const fark = (id: SayacId) => Math.round((k.sayac[id] ?? 0) - (b?.sayac?.[id] ?? 0));
  return {
    gecen_dakika: Math.round((k.sayac.dakika ?? 0) - (b?.sayac?.dakika ?? 0)),
    minigame: fark('minigame'),
    karar: fark('karar'),
    gecis: k.gecis,
    isletme: Object.values(state.isletme.acik).filter(Boolean).length,
    yukseltme: Object.values(state.owned).reduce((a, n) => a + n, 0),
    hayat: state.miras.hayat,
  };
}

/** Koleksiyonun tamamlanma yüzdesi (rozet, son, meydan, dönüm). */
export function koleksiyonYuzdesi(state: GameState, toplamRozet: number, toplamSon: number, toplamDonum: number): number {
  const k = state.koleksiyon;
  const donum = Object.keys(state.seenScenes).filter((x) => x.startsWith('donum:')).length;
  const var_ = Object.keys(k.rozet).length + Object.keys(k.son).length + Object.keys(k.meydan).length + donum;
  const tum = toplamRozet + toplamSon + MEYDANLAR.length + toplamDonum;
  // Hayat defteri ek kalem olarak sayılır (paydaya girmez): hikâyeyi hiç görmemiş oyuncunun yüzdesi değişmez,
  // tamamı görülen defter HAYAT_DEFTERI_KALEM kalem değerindedir. Toplam yüzde 100'ü geçmez.
  const defter = hikayeOrani(state) * HAYAT_DEFTERI_KALEM;
  return Math.min(100, Math.round(((var_ + defter) / Math.max(1, tum)) * 100));
}

/** Tamamı görülmüş hayat defterinin koleksiyon yüzdesindeki ağırlığı (bölüm başına bir kalem). */
export const HAYAT_DEFTERI_KALEM = CHAPTERS.length;

/** Bulut kaydının çakışma ekranında gösterilen özeti. */
export interface KayitOzeti {
  hayat: number;
  katman: string;
  toplamMp: number;
  sonOynama: number;
  rektor: boolean;
}

export function kayitOzeti(state: GameState): KayitOzeti {
  const katman = state.yol.sayi > 0
    ? 'Üç Yol'
    : state.holding.sayi > 0
      ? 'Holding'
      : state.vakif.sayi > 0
        ? 'Vakıf'
        : isRector(state)
          ? 'Rektörlük'
          : CHAPTERS[state.chapter]?.title ?? 'Prolog';
  return {
    hayat: state.miras.hayat,
    katman,
    toplamMp: Math.floor(state.miras.toplam),
    sonOynama: state.lastSeen,
    rektor: donemeGirebilir(state),
  };
}

/** Anında eşitleme gerektiren dönüm noktaları: yeni hayat, katmanlar, meydanlar ve dönem ödülü. */
export function kilometreTasi(state: GameState): string {
  const k = state.koleksiyon;
  return [state.miras.hayat, state.vakif.sayi, state.holding.sayi, state.yol.sayi, Object.keys(k.meydan).length, k.sunucu.sonDonem].join('|');
}

/** Hiç ilerlemesi olmayan kayıt: buluttaki kayıt sorulmadan alınabilir. */
export function bosKayit(state: GameState): boolean {
  return state.chapter === 0 && state.miras.hayat <= 1 && state.miras.toplam <= 0 && state.chapterEarned.lt(1000);
}

/** Gölge Defteri yalnızca vicdanı Lekeli ya da daha kötü olanlara görünür. */
export function golgeDefteriGorunur(state: GameState): boolean {
  return state.hayat.vicdan < 0;
}

/* ---------------------------------------------------------------- Sunucu bildirimleri */

export interface DonemSonucu {
  donem: number;
  tema: string;
  sira: number;
  kisi: number;
  yuzde: number;
  silt: boolean;
  sayginlik_bonusu: boolean;
  birinci: boolean;
}

function odulGuncelle(state: GameState, fn: (o: SunucuOdul) => SunucuOdul): GameState {
  return { ...state, koleksiyon: { ...state.koleksiyon, sunucu: fn(state.koleksiyon.sunucu) } };
}

/** Geçici stat bonusu: hemen eklenir, süresi bitince geri alınır. */
function geciciEkle(state: GameState, stat: 'sevilirlik' | 'sayginlik', miktar: number, now: number): GameState {
  const once = state.stats[stat];
  const sonra = clampStat(once + miktar);
  const eklenen = sonra - once;
  const next = { ...state, stats: { ...state.stats, [stat]: sonra } };
  return eklenen > 0
    ? odulGuncelle(next, (o) => ({ ...o, gecici: [...o.gecici, { stat, miktar: eklenen, bitis: now + SUNUCU_ETKI.sure }] }))
    : next;
}

/** Süresi biten geçici bonusları geri alır. */
export function geciciAdim(state: GameState, now: number): GameState {
  const g = state.koleksiyon.sunucu?.gecici;
  if (!g?.length || !g.some((x) => x.bitis <= now)) return state;
  const stats = { ...state.stats };
  for (const x of g) if (x.bitis <= now) stats[x.stat] = clampStat(stats[x.stat] - x.miktar);
  return odulGuncelle({ ...state, stats }, (o) => ({ ...o, gecici: o.gecici.filter((x) => x.bitis > now) }));
}

/** Kampüsün Sesi bonusu sürüyor mu (Bilgi +%5). */
export function sesBonusuVar(state: GameState): boolean {
  return (state.koleksiyon.sunucu?.sesBitis ?? 0) > state.lastSeen;
}

/** Bir dönem sonucunu uygular: şilt, saygınlık bonusu, birincilik ve rozet ilerlemesi. Nurten Hanım haber verir. */
export function donemSonucuUygula(state: GameState, r: DonemSonucu, now: number): GameState {
  if (r.donem <= state.koleksiyon.sunucu.sonDonem) return state;
  const ad = TEMALAR[r.tema as TemaId]?.ad ?? 'Akademik Dönem';
  let next = odulGuncelle(state, (o) => ({
    ...o,
    derece: o.derece + (r.silt ? 1 : 0),
    birinci: o.birinci || r.birinci,
    ustUste: r.yuzde <= 0.2 ? (r.donem === o.sonDonem + 1 ? o.ustUste + 1 : 1) : 0,
    temalar: r.yuzde <= 0.25 && !o.temalar.includes(r.tema) ? [...o.temalar, r.tema] : o.temalar,
    sonDonem: r.donem,
  }));
  if (r.sayginlik_bonusu) next = geciciEkle(next, 'sayginlik', SUNUCU_ETKI.sayginlik, now);
  const derece = next.koleksiyon.sunucu.derece;
  let metin = `Efendim, ${ad} sonuçlandı. Şubemizde ${r.kisi} rektör arasında ${r.sira}. olduk.`;
  if (r.birinci) metin += ' Birinciyiz efendim. Bütün şube kapıda tebrike sıraya girdi.';
  if (r.silt) metin += ` Dönem Şilti duvara asıldı: ${siltAdi(derece)} (${derece}. derece).`;
  if (r.sayginlik_bonusu) metin += ' Bir gün boyunca saygınlığımız +2.';
  if (!r.silt && !r.sayginlik_bonusu) metin += ' Gelecek dönem daha iyisini yaparız.';
  return addNotice(next, now, metin);
}

/** Kampüsün Sesi: gönderimiz günün ilk üçüne girdi. */
export function kampusunSesiUygula(state: GameState, now: number): GameState {
  let next = geciciEkle(state, 'sevilirlik', SUNUCU_ETKI.sevilirlik, now);
  next = odulGuncelle(next, (o) => ({ ...o, ses: true, sesBitis: now + SUNUCU_ETKI.sure }));
  return addNotice(next, now, 'Efendim, panodaki gönderiniz dün kampüsün en çok konuşulan üç yazısından biri oldu. Bir gün boyunca sevilirlik +3, Bilgi +%5.');
}

/** Rozet şartları (koleksiyon.ts rozetSarti'ndan çağrılır). */
export function sunucuRozetSarti(o: SunucuOdul | undefined, id: string): boolean {
  if (!o) return false;
  switch (id) {
    case 'donem-birincisi': return o.birinci;
    case 'istikrarli': return o.ustUste >= SUNUCU_ETKI.ustUste;
    case 'cok-yonlu': return o.temalar.length >= SUNUCU_ETKI.cokYonlu;
    case 'kampusun-sesi': return o.ses;
  }
  return false;
}

export type { MeydanId };
