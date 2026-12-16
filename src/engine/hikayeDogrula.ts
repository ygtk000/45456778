/**
 * Bölüm grafiği doğrulayıcısı: yapı kuralları, bütün yolların yürütülmesi ve içerik ölçüleri.
 * Hata iletileri `[etiket] ...` biçimindedir; boş liste: bölüm sağlam.
 */
import type { BolumHikaye, IzId, Kademe, Kosul, Sahne, TanidikId } from '../data/hikaye/tipler';
import { acikSecenekler, aktifSahne, devam, secimYap, sinavBitir } from './hikaye';
import { sinavParametreHatalari } from './sinavAni';
import { GameState, newGame } from './state';

export const SAYFA_ENCOK = 320;
export const SECENEK_ENCOK = 60;
export const YOL_SAHNE = { en: 8, cok: 12 } as const;
/**
 * Bölüme özgü yol uzunluğu. Lise: ana sınavda zayıf olan yol, tasarımın "bir yıl dershane" kolunu (3–4 sahne)
 * ve ikinci sınavı ekler (tasarım 5.4, defter 5.2 / 7.2); kol dışındaki yollar yine 12'yi geçmez (lise.test.ts).
 */
export const YOL_SAHNE_BOLUM: Partial<Record<string, { en: number; cok: number }>> = { lise: { en: 8, cok: 15 } };
export const BOLUM_SAHNE = { en: 18, cok: 30 } as const;
export const SECIMLI_ENAZ = 3;
export const SINAV_ENAZ = 1;
export const KAPANIS_ENAZ = 3;

export interface YolSonucu {
  /** Çıkışa varan yol sayısı (sayı çok büyüyebilir; aynı durumlar bir kez genişletilir). */
  yollar: number;
  ulasilan: Set<string>;
  /** Bir yolda açık olan seçenekler: `sahneId/seçenekId`. */
  acilan: Set<string>;
  takilan: string[];
  /**
   * Çıkışa varan yollardaki görülen sahne sayısının en azı/çoğu. Giriş ve çıkış sahnesi dahil sayılır
   * (giriş -> çıkış: 2).
   */
  uzunluk: { en: number; cok: number };
  /** Genişletilen durum sayısı `sinir`i aştığı için yürüyüş yarıda kaldı. */
  kesildi: boolean;
}

const KADEMELER = ['parlak', 'yeterli', 'zayif'] as const;

interface Kalan {
  n: number;
  en: number;
  cok: number;
}
const OLU: Kalan = { n: 0, en: Infinity, cok: 0 };

function durumAnahtari(s: GameState): string {
  const h = s.hikaye;
  return JSON.stringify([
    h.sahne, h.iz.merak, h.iz.disiplin, h.iz.cevre, h.iz.hirs, [...h.bayrak].sort(),
    Object.entries(h.tanidik).sort(), Object.entries(h.yol.kademe).sort(), s.hayat.vicdan,
  ]);
}

/**
 * Bölümün bütün yollarını (her seçimde açık seçenekler, her sınavda üç kademe) giriş sahnesinden yürür.
 * Koşulları etkileyen durum (sahne, iz, bayrak, tanıdık, kademe, vicdan) aynı olan kollar bir kez
 * genişletilir (bellekleme); böylece yol sayısı üstel olsa da maliyet durum sayısıyla sınırlı kalır.
 * Çıkışa varamayanlar (çıkışsız sahne, eksik hedef, döngü) `takilan`a yazılır. `sinir`: genişletilecek
 * en çok durum sayısı; aşılırsa `kesildi` olur.
 */
export function butunYollar(b: BolumHikaye, baslangic: GameState, sinir = 20000): YolSonucu {
  const sonuc: YolSonucu = {
    yollar: 0, ulasilan: new Set(), acilan: new Set(), takilan: [], uzunluk: { en: Infinity, cok: 0 }, kesildi: false,
  };
  const tak = (m: string) => {
    if (!sonuc.takilan.includes(m)) sonuc.takilan.push(m);
  };
  const bellek = new Map<string, Kalan>();
  const yigin = new Set<string>();
  let say = 0;
  const yuru = (s: GameState): Kalan => {
    const anahtar = durumAnahtari(s);
    const kayitli = bellek.get(anahtar);
    if (kayitli) return kayitli;
    const sahne = aktifSahne(s, b);
    if (!sahne) {
      tak(`eksik sahne: ${s.hikaye.sahne}`);
      return OLU;
    }
    if (yigin.has(sahne.id)) {
      tak(`döngü: ${sahne.id}`);
      return OLU;
    }
    if (++say > sinir) {
      sonuc.kesildi = true;
      return OLU;
    }
    sonuc.ulasilan.add(sahne.id);
    if (sahne.cikis) {
      const r = { n: 1, en: 1, cok: 1 };
      bellek.set(anahtar, r);
      return r;
    }
    const dallar: GameState[] = [];
    if (sahne.secenekler?.length) {
      for (const sec of acikSecenekler(s, sahne)) {
        sonuc.acilan.add(`${sahne.id}/${sec.id}`);
        dallar.push(secimYap(s, sec.id, b));
      }
    } else if (sahne.sinav) {
      for (const k of KADEMELER) dallar.push(sinavBitir(s, k, b));
    } else if (sahne.sonraki) {
      dallar.push(devam(s, b));
    }
    if (!dallar.length) {
      tak(`çıkışsız: ${sahne.id}`);
      bellek.set(anahtar, OLU);
      return OLU;
    }
    yigin.add(sahne.id);
    const r: Kalan = { n: 0, en: Infinity, cok: 0 };
    for (const d of dallar) {
      if (d === s) {
        tak(`ilerlemiyor: ${sahne.id}`);
        continue;
      }
      const k = yuru(d);
      if (!k.n) continue;
      r.n += k.n;
      r.en = Math.min(r.en, k.en + 1);
      r.cok = Math.max(r.cok, k.cok + 1);
    }
    yigin.delete(sahne.id);
    const sakla = r.n ? r : OLU;
    if (!sonuc.kesildi) bellek.set(anahtar, sakla);
    return sakla;
  };
  const kok = yuru({ ...baslangic, hikaye: { ...baslangic.hikaye, sahne: b.giris } });
  sonuc.yollar = kok.n;
  if (kok.n) sonuc.uzunluk = { en: kok.en, cok: kok.cok };
  return sonuc;
}

/** Önceki bölümlerden taşınan durumu temsil eden başlangıç tohumu (yalnızca verilen alanlar değişir). */
export interface Tohum {
  iz?: Partial<Record<IzId, number>>;
  bayrak?: string[];
  tanidik?: Partial<Record<TanidikId, number>>;
  kademe?: Record<string, Kademe>;
  vicdan?: number;
  /** `miras.hayat` (kaçıncı hayat). */
  hayat?: number;
}

export function tohumdanDurum(t: Tohum): GameState {
  const s = newGame(0);
  return {
    ...s,
    hayat: { ...s.hayat, vicdan: t.vicdan ?? s.hayat.vicdan },
    miras: { ...s.miras, hayat: t.hayat ?? s.miras.hayat },
    hikaye: {
      ...s.hikaye,
      iz: { ...s.hikaye.iz, ...t.iz },
      bayrak: [...(t.bayrak ?? [])],
      tanidik: { ...t.tanidik },
      yol: { secim: {}, kademe: { ...t.kademe } },
    },
  };
}

/** Doğrulayıcının yürüttüğü başlangıç iz profilleri: notr, merak 5, hırs 5 + vicdan −3. */
export function baslangicProfilleri(): GameState[] {
  const notr = newGame(0);
  return [
    notr,
    { ...notr, hikaye: { ...notr.hikaye, iz: { ...notr.hikaye.iz, merak: 5 } } },
    { ...notr, hikaye: { ...notr.hikaye, iz: { ...notr.hikaye.iz, hirs: 5 } }, hayat: { ...notr.hayat, vicdan: -3 } },
  ];
}

function cikisYolu(s: Sahne): number {
  return (s.secenekler ? 1 : 0) + (s.sinav ? 1 : 0) + (s.sonraki !== undefined ? 1 : 0);
}

/** Bütün bölümler üzerinden toplanan bilgiler: hiçbir yerde kurulmayan bayrak ve sınav kimlikleri ölü koşuldur. */
export interface Kuresel {
  bayraklar: Set<string>;
  /** Sınav kimliği -> kaç sahnede tanımlı. */
  sinavlar: Map<string, number>;
}

export function kureselKume(bolumler: BolumHikaye[]): Kuresel {
  const k: Kuresel = { bayraklar: new Set(), sinavlar: new Map() };
  for (const b of bolumler) {
    for (const s of b.sahneler) {
      if (s.sinav) k.sinavlar.set(s.sinav.id, (k.sinavlar.get(s.sinav.id) ?? 0) + 1);
      for (const x of s.secenekler ?? []) for (const f of x.etki?.bayrak ?? []) k.bayraklar.add(f);
    }
  }
  return k;
}

function koşullar(b: BolumHikaye): { yer: string; kosul: Kosul }[] {
  return b.sahneler.flatMap((s) => [
    ...(s.kosul ? [{ yer: s.id, kosul: s.kosul }] : []),
    ...(s.secenekler ?? []).flatMap((x) => (x.kosul ? [{ yer: `${s.id}/${x.id}`, kosul: x.kosul }] : [])),
  ]);
}

/**
 * Durum gerektirmeyen yapı kuralları (yer tutucular dahil bütün bölümler için). `kuresel` verilmezse
 * yalnızca bu bölümün kendisi sayılır; sınav kimliği tekilliği ve ölü koşullar bölümler arası bakılırsa
 * `kureselKume(Object.values(BOLUM_SAHNELERI))` verilmeli.
 */
export function yapiHatalari(b: BolumHikaye, kuresel: Kuresel = kureselKume([b])): string[] {
  const h: string[] = [];
  const idler = b.sahneler.map((s) => s.id);
  const var_ = new Set(idler);
  const hedefVar = (kaynak: string, hedef: string | undefined) => {
    if (hedef === undefined || !var_.has(hedef)) h.push(`[sarkan] ${kaynak} -> ${hedef}`);
  };
  if (var_.size !== idler.length) h.push(`[kimlik-tekil] ${b.bolum}: yinelenen sahne kimliği`);
  if (!var_.has(b.giris)) h.push(`[sarkan] ${b.bolum}: giriş ${b.giris} yok`);
  for (const k of b.kapanis) {
    if (!var_.has(k)) h.push(`[sarkan] ${b.bolum}: kapanış ${k} yok`);
    else if (!b.sahneler.find((s) => s.id === k)?.cikis) h.push(`[kapanis-cikis] ${k} çıkış sahnesi değil`);
  }
  for (const s of b.sahneler) {
    if (!s.id.startsWith(`${b.bolum}.`)) h.push(`[onek] ${s.id} "${b.bolum}." ile başlamıyor`);
    if (s.cikis) {
      if (cikisYolu(s)) h.push(`[cikis-yolu] ${s.id}: çıkış sahnesi seçenek/sınav/sonraki taşımamalı`);
      if (!b.kapanis.includes(s.id)) h.push(`[cikis-kapanis-disi] ${s.id}: çıkış sahnesi kapanış listesinde değil`);
    } else if (cikisYolu(s) !== 1) {
      h.push(`[cikis-yolu] ${s.id}: tam olarak biri olmalı: secenekler, sinav, sonraki`);
    }
    if (s.kosul && !b.kapanis.includes(s.id)) h.push(`[sahne-kosul] ${s.id}: Sahne.kosul yalnızca kapanış sahnelerinde işler`);
    if (s.secenekler) {
      if (!s.secenekler.length) h.push(`[kilit] ${s.id}: secenekler boş dizi (seçenek yok)`);
      else if (!s.secenekler.some((x) => !x.kosul)) h.push(`[kilit] ${s.id}: bütün seçenekler koşullu, koşulsuz seçenek yok`);
      const sid = s.secenekler.map((x) => x.id);
      if (new Set(sid).size !== sid.length) h.push(`[secenek-tekil] ${s.id}: yinelenen seçenek kimliği`);
      for (const x of s.secenekler) {
        hedefVar(`${s.id}/${x.id}`, x.sonraki);
        if ((x.etki?.bilgi ?? 0) < 0) h.push(`[bilgi-negatif] ${s.id}/${x.id}`);
      }
    }
    if (s.sinav) {
      for (const k of KADEMELER) hedefVar(`${s.id}/sinav.${k}`, s.sinav.sonraki[k]);
      if ((kuresel.sinavlar.get(s.sinav.id) ?? 0) > 1) h.push(`[sinav-tekil] ${s.sinav.id}: birden çok sahnede tanımlı`);
      if (!s.sinav.id.startsWith(`${b.bolum}.`)) h.push(`[sinav-tekil] ${s.sinav.id}: "${b.bolum}." ile başlamıyor`);
      for (const x of sinavParametreHatalari(s.sinav.tur, s.sinav.parametre)) h.push(`[sinav-parametre] ${s.id}: ${x}`);
    }
    if (s.sonraki !== undefined) hedefVar(s.id, s.sonraki);
  }
  for (const { yer, kosul } of koşullar(b)) {
    if (kosul.kademe && !kuresel.sinavlar.has(kosul.kademe.sinav)) h.push(`[olu-kosul] ${yer}: bilinmeyen sınav ${kosul.kademe.sinav}`);
    for (const f of kosul.bayrak ?? []) if (!kuresel.bayraklar.has(f)) h.push(`[olu-kosul] ${yer}: bayrak "${f}" hiçbir yerde kurulmuyor`);
  }
  return h;
}

/** Yalnızca içerik hazır bölümlere uygulanan boyut ve metin kuralları. */
export function boyutHatalari(b: BolumHikaye, yol: YolSonucu): string[] {
  const h: string[] = [];
  for (const s of b.sahneler) {
    s.sayfalar.forEach((p, i) => {
      if (p.length > SAYFA_ENCOK) h.push(`[sayfa-uzun] ${s.id}#${i + 1}: ${p.length} karakter`);
    });
    for (const x of s.secenekler ?? []) {
      if (x.metin.length > SECENEK_ENCOK) h.push(`[secenek-uzun] ${s.id}/${x.id}: ${x.metin.length} karakter`);
    }
  }
  const n = b.sahneler.length;
  if (n < BOLUM_SAHNE.en || n > BOLUM_SAHNE.cok) h.push(`[sahne-sayisi] ${n} sahne (${BOLUM_SAHNE.en}–${BOLUM_SAHNE.cok})`);
  if (b.sahneler.filter((s) => s.secenekler?.length).length < SECIMLI_ENAZ) h.push(`[secimli-az] en az ${SECIMLI_ENAZ} seçimli sahne`);
  if (b.sahneler.filter((s) => s.sinav).length < SINAV_ENAZ) h.push(`[sinav-yok] en az ${SINAV_ENAZ} sınav`);
  if (b.kapanis.length < KAPANIS_ENAZ) h.push(`[kapanis-az] en az ${KAPANIS_ENAZ} kapanış`);
  const ys = YOL_SAHNE_BOLUM[b.bolum] ?? YOL_SAHNE;
  if (yol.yollar > 0 && (yol.uzunluk.en < ys.en || yol.uzunluk.cok > ys.cok)) {
    h.push(`[yol-uzunlugu] yollar ${yol.uzunluk.en}–${yol.uzunluk.cok} sahne (${ys.en}–${ys.cok})`);
  }
  for (const s of b.sahneler) {
    if (!yol.ulasilan.has(s.id)) continue;
    for (const x of s.secenekler ?? []) {
      if (!yol.acilan.has(`${s.id}/${x.id}`)) h.push(`[olu-secenek] ${s.id}/${x.id}: hiçbir yolda açık değil`);
    }
  }
  return h;
}

export interface DogrulaSecenek {
  /** Önceki bölümlerden taşınan durumu temsil eden ek başlangıç profilleri. */
  ekProfiller?: Tohum[];
  /** `butunYollar` durum sınırı. */
  sinir?: number;
  /** Bölümler arası bayrak/sınav bilgisi (verilmezse yalnızca bu bölüm). */
  kuresel?: Kuresel;
}

/**
 * Bölümün bütün hatalarını döndürür. `icerikHazir` yanlışsa (yer tutucu) boyut/sayı kuralları atlanır;
 * yapı, takılma ve erişilebilirlik kuralları her zaman uygulanır. Üç temel profile `ekProfiller` eklenir.
 */
export function bolumHatalari(b: BolumHikaye, icerikHazir: boolean, secenek: DogrulaSecenek = {}): string[] {
  const h = yapiHatalari(b, secenek.kuresel);
  const birlesik: YolSonucu = {
    yollar: 0, ulasilan: new Set(), acilan: new Set(), takilan: [], uzunluk: { en: Infinity, cok: 0 }, kesildi: false,
  };
  const profiller = [...baslangicProfilleri(), ...(secenek.ekProfiller ?? []).map(tohumdanDurum)];
  for (const p of profiller) {
    const y = butunYollar(b, p, secenek.sinir);
    y.ulasilan.forEach((x) => birlesik.ulasilan.add(x));
    y.acilan.forEach((x) => birlesik.acilan.add(x));
    for (const t of y.takilan) if (!birlesik.takilan.includes(t)) birlesik.takilan.push(t);
    birlesik.yollar += y.yollar;
    birlesik.uzunluk.en = Math.min(birlesik.uzunluk.en, y.uzunluk.en);
    birlesik.uzunluk.cok = Math.max(birlesik.uzunluk.cok, y.uzunluk.cok);
    birlesik.kesildi ||= y.kesildi;
  }
  for (const t of birlesik.takilan) h.push(`[takilan] ${t}`);
  if (birlesik.kesildi) h.push('[sinir] durum sınırı aşıldı, yürüyüş yarım kaldı');
  for (const s of b.sahneler) {
    if (birlesik.ulasilan.has(s.id)) continue;
    h.push(b.kapanis.includes(s.id) ? `[kapanis-secilmez] ${s.id}` : `[erisilmez] ${s.id}`);
  }
  if (icerikHazir) h.push(...boyutHatalari(b, birlesik));
  return h;
}
