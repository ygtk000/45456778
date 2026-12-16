/**
 * Hikâye ekranının saf yardımcıları: konuşanın adı, etki etiketleri, hayalet işareti,
 * sahne sırası ve bölüm sonu "Hayat defteri" özeti. Bileşenden ayrı tutulur ki test edilebilsin.
 */
import { HAYALET_FIIL, HAYALET_TIPLERI } from '../data/miras';
import { TANIDIKLAR, TanidikDef } from '../data/hikaye/tanidiklar';
import type { BolumHikaye, Etki, IzId, Kademe, Sahne, TanidikId } from '../data/hikaye/tipler';
import type { GameState } from '../engine/state';
import type { Mood } from './Chibi';

/** Bölüm kapısı kartı: yer ve dönem. */
export const BOLUM_KAPISI: Record<string, { yer: string; yil: string }> = {
  eskisehir: { yer: 'Eskişehir', yil: "1970'ler" },
  lise: { yer: 'Eskişehir', yil: "1970'lerin sonu" },
  odtu: { yer: 'Ankara, ODTÜ', yil: "1980'ler" },
  newcastle: { yer: 'Newcastle', yil: "1980'lerin sonu" },
  docentlik: { yer: 'Yurda dönüş', yil: "1990'lar" },
  sabanci: { yer: 'İstanbul, Tuzla', yil: "2000'ler" },
  yok: { yer: 'Ankara, Yükseköğretim Kurulu', yil: "2010'ların başı" },
  tubitak: { yer: 'Ankara, TÜBİTAK', yil: "2010'ların sonu" },
};

/** Yan kadro (hikâye defteri 1.10): tanıdık olmayan, tekrar eden kişilerin görünen adı. */
export const YAN_KADRO: Record<string, string> = {
  anne: 'Annesi',
  baba: 'Babası',
  usta_riza: 'Usta Rıza',
  saadet: 'Saadet Hanım',
  hayriye: 'Hayriye Hanım',
  tuncay: 'Tuncay',
  bolum_baskani: 'Bölüm Başkanı',
  pike: 'Mr. Pike',
  sezai: 'Prof. Sezai Tunalı',
  rektor: 'Kurucu Rektör',
  bakan: 'Bakan',
  emre: 'Emre Tokgöz',
};

/** Konuşan kişinin görünen adı: tanıdıklarda adı, yan kadroda defterdeki adı, 'hasan' için "Hasan", bilinmeyende ham değer. */
export function kisiAdi(kisi: string): string {
  if (kisi === 'hasan') return 'Hasan';
  return (TANIDIKLAR as Record<string, TanidikDef>)[kisi]?.ad ?? YAN_KADRO[kisi] ?? kisi;
}

/** Tanıdığın unvanı (konuşan satırında adın altında); tanıdık değilse null. */
export function kisiUnvani(kisi: string): string | null {
  return (TANIDIKLAR as Record<string, TanidikDef>)[kisi]?.unvan ?? null;
}

/** Portre yoksa çerçevede gösterilen baş harfler (en çok iki). */
/**
 * Tanıdığın o bölümdeki yaşına göre portre varyantı. Tanıdık bu bölümlerde genç olduğundan
 * yetişkin portresi gösterilmez: `tanidik-<anahtar>-<varyant>.webp` varsa o, yoksa baş harfler.
 */
export const GENC_PORTRE: Record<string, Record<string, string>> = {
  cocukluk: { eskisehir: 'cocuk', lise: 'genc' },
  labArkadasi: { odtu: 'genc' },
};

/** Konuşan şeridinde aranacak portre anahtarı (`tanidik-` önekinden sonrası). */
export function portreAnahtari(kisi: string, bolumId: string): string {
  const v = GENC_PORTRE[kisi]?.[bolumId];
  return v ? `${kisi}-${v}` : kisi;
}

export function basHarfler(ad: string): string {
  return ad
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toLocaleUpperCase('tr'))
    .join('');
}

export const IZ_ADI: Record<IzId, string> = { merak: 'Merak', disiplin: 'Disiplin', cevre: 'Çevre', hirs: 'Hırs' };
export const KADEME_ADI: Record<Kademe, string> = { parlak: 'Parlak', yeterli: 'Yeterli', zayif: 'Zayıf' };

export interface Etiket {
  metin: string;
  /** Renk: artı, eksi ya da nötr. */
  yon: 'arti' | 'eksi' | 'notr';
}

const isaret = (v: number) => (v > 0 ? '+' : '−');

/** Bir seçimin etkisinden küçük etiketler: "Merak +", "Nevzat Bey seni hatırlayacak", "+500 Bilgi". */
export function etkiEtiketleri(e: Etki | undefined): Etiket[] {
  if (!e) return [];
  const l: Etiket[] = [];
  for (const [iz, v] of Object.entries(e.iz ?? {}) as [IzId, number][]) {
    if (v) l.push({ metin: `${IZ_ADI[iz]} ${isaret(v).repeat(Math.min(3, Math.abs(v)))}`, yon: v > 0 ? 'arti' : 'eksi' });
  }
  for (const [t, v] of Object.entries(e.tanidik ?? {}) as [TanidikId, number][]) {
    const etiket = TANIDIKLAR[t]?.etiket;
    if (v > 0) l.push({ metin: etiket?.arti ?? `${kisiAdi(t)} seni hatırlayacak`, yon: 'arti' });
    else if (v < 0) l.push({ metin: etiket?.eksi ?? `${kisiAdi(t)} bunu unutmayacak`, yon: 'eksi' });
  }
  if (e.vicdan) l.push({ metin: `Vicdan ${isaret(e.vicdan)}`, yon: e.vicdan > 0 ? 'arti' : 'eksi' });
  if (e.bilgi) l.push({ metin: `${e.bilgi > 0 ? '+' : '−'}${Math.abs(e.bilgi).toLocaleString('tr-TR')} Bilgi`, yon: e.bilgi > 0 ? 'arti' : 'eksi' });
  if (e.sevilirlik) l.push({ metin: `Sevilirlik ${isaret(e.sevilirlik)}`, yon: e.sevilirlik > 0 ? 'arti' : 'eksi' });
  if (e.sayginlik) l.push({ metin: `Saygınlık ${isaret(e.sayginlik)}`, yon: e.sayginlik > 0 ? 'arti' : 'eksi' });
  if (e.tl) l.push({ metin: `${e.tl > 0 ? '+' : '−'}${Math.abs(e.tl).toLocaleString('tr-TR')} TL`, yon: e.tl > 0 ? 'arti' : 'eksi' });
  return l;
}

/**
 * Hayalet işareti: en son hayaletin (yolu kayıtlı olanların en yeni hayatı) bu sahnede seçtiği
 * seçenek. "<Tip> hayaletin burada '…' <fiil>." (fiil tipe göre, `HAYALET_FIIL`). Kayıt yoksa ya da seçenek artık yoksa null.
 */
export function hayaletIsareti(state: GameState, s: Sahne): { secenek: string; metin: string } | null {
  const h = [...state.miras.hayaletler].filter((x) => x.yol).sort((a, b) => b.hayat - a.hayat || b.id - a.id)[0];
  const secim = h?.yol?.secim[s.id];
  const sec = secim ? s.secenekler?.find((x) => x.id === secim) : undefined;
  if (!h || !sec) return null;
  return { secenek: sec.id, metin: `${HAYALET_TIPLERI[h.tip].ad} hayaletin burada '${sec.metin}' ${HAYALET_FIIL[h.tip]}.` };
}

/** Sahnenin bölüm girişinden en kısa uzaklığı + 1 (bölüm ilerleme çubuğu için). Bulunamazsa 1. */
export function sahneSirasi(bolum: BolumHikaye, id: string): number {
  const komsu = (s: Sahne): string[] => [
    ...(s.secenekler ?? []).map((x) => x.sonraki),
    ...(s.sinav ? Object.values(s.sinav.sonraki) : []),
    ...(s.sonraki ? [s.sonraki] : []),
  ];
  const harita = new Map(bolum.sahneler.map((s) => [s.id, s]));
  const uzak = new Map<string, number>([[bolum.giris, 0]]);
  const kuyruk = [bolum.giris];
  while (kuyruk.length) {
    const x = kuyruk.shift()!;
    const s = harita.get(x);
    if (!s) continue;
    for (const y of komsu(s)) {
      // Kapanışa giden yol, kapanış varyantlarının hepsine gider.
      for (const z of bolum.kapanis.includes(y) ? bolum.kapanis : [y]) {
        if (!uzak.has(z)) {
          uzak.set(z, uzak.get(x)! + 1);
          kuyruk.push(z);
        }
      }
    }
  }
  return (uzak.get(id) ?? 0) + 1;
}

/** Bölüm ilerleme çubuğunun tahmini sahne sayısı (spec: sabit 10 yeterli). */
export const TAHMINI_SAHNE = 10;

/** "Sahne n / m": çıkış sahnesinde çubuk dolar. */
export function sahneIlerlemesi(bolum: BolumHikaye, s: Sahne): { n: number; m: number } {
  if (s.cikis) {
    const n = Math.max(TAHMINI_SAHNE, sahneSirasi(bolum, s.id));
    return { n, m: n };
  }
  const n = sahneSirasi(bolum, s.id);
  return { n, m: Math.max(TAHMINI_SAHNE, n + 1) };
}

/** İzlerin kaba tarifi ("Meraklı, çevresi geniş"); en yüksek iki pozitif iz. */
export function izTarifi(iz: Record<IzId, number>): string {
  const SIFAT: Record<IzId, string> = { merak: 'meraklı', disiplin: 'disiplinli', cevre: 'çevresi geniş', hirs: 'hırslı' };
  const sira: IzId[] = ['merak', 'cevre', 'hirs', 'disiplin'];
  const en = sira.filter((k) => iz[k] > 0).sort((a, b) => iz[b] - iz[a]).slice(0, 2).map((k) => SIFAT[k]);
  if (!en.length) return 'Henüz kendini arıyor';
  const s = en.join(', ');
  return s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
}

export interface BolumOzeti {
  kararlar: { sahne: string; metin: string }[];
  sinavlar: { id: string; kademe: Kademe }[];
  tanidiklar: TanidikId[];
  bilgi: number;
  tarif: string;
}

/** Bölüm sonu "Hayat defteri": bu bölümde verilen kararlar, sınav kademeleri, tanışılanlar, kazanılan Bilgi. */
export function bolumOzeti(state: GameState, bolum: BolumHikaye): BolumOzeti {
  const yol = state.hikaye.yol;
  const kararlar: BolumOzeti['kararlar'] = [];
  const tanidiklar: TanidikId[] = [];
  const sinavlar: BolumOzeti['sinavlar'] = [];
  const harita = new Map(bolum.sahneler.map((s) => [s.id, s]));
  // Kararlar verildikleri sırayla: kayıt nesnesinin anahtar sırası ekleme sırasıdır.
  for (const [sahneId, secimId] of Object.entries(yol.secim)) {
    const sec = harita.get(sahneId)?.secenekler?.find((x) => x.id === secimId);
    if (!sec) continue;
    kararlar.push({ sahne: sahneId, metin: sec.metin });
    for (const [t, v] of Object.entries(sec.etki?.tanidik ?? {}) as [TanidikId, number][]) if (v !== undefined && !tanidiklar.includes(t)) tanidiklar.push(t);
  }
  const sinavSahnesi = new Map(bolum.sahneler.flatMap((s) => (s.sinav ? [[s.sinav.id, s] as const] : [])));
  for (const [id, k] of Object.entries(yol.kademe)) if (sinavSahnesi.has(id)) sinavlar.push({ id, kademe: k });
  return { kararlar, sinavlar, tanidiklar, bilgi: state.hikaye.bolumBilgi, tarif: izTarifi(state.hikaye.iz) };
}

/** Sahnenin ruh hâli → chibi ifadesi. */
export function ruhMood(ruh: Sahne['ruh']): Mood {
  return ruh === 'saskin' ? 'sasirmis' : (ruh ?? 'mutlu');
}

/** Cümle sonu sayılmayan kısaltmalar ("Prof. Whitfield" ilk cümleyi bölmez). */
const KISALTMALAR = ['Prof', 'Doç', 'Dr', 'vb', 'St', 'Yrd', 'Av', 'Bkz', 'vs'];
const KISALTMA_SONU = new RegExp(`(?:^|[\\s("'«])(?:${KISALTMALAR.join('|')})\\.$`, 'u');

/** "Hatırlıyorsun" atlamasında gösterilen tek satır: sahnenin ilk cümlesi; metin yoksa boş. */
export function sahneOzeti(s: Pick<Sahne, 'sayfalar'>): string {
  const ilk = (s.sayfalar[0] ?? '').trim();
  if (!ilk) return '';
  const son = /[.!?…](?=\s|$)/gu;
  for (let m = son.exec(ilk); m; m = son.exec(ilk)) {
    const aday = ilk.slice(0, m.index + 1);
    if (m[0] === '.' && KISALTMA_SONU.test(aday)) continue;
    return aday.trim();
  }
  return ilk;
}
