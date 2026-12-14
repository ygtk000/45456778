/**
 * Bölüm grafiği doğrulayıcısı: yapı kuralları, bütün yolların yürütülmesi ve içerik ölçüleri.
 * Hata iletileri `[etiket] ...` biçimindedir; boş liste: bölüm sağlam.
 */
import type { BolumHikaye, Sahne } from '../data/hikaye/tipler';
import { acikSecenekler, aktifSahne, devam, secimYap, sinavBitir } from './hikaye';
import { GameState, newGame } from './state';

export const SAYFA_ENCOK = 320;
export const SECENEK_ENCOK = 60;
export const YOL_SAHNE = { en: 8, cok: 12 } as const;
export const BOLUM_SAHNE = { en: 18, cok: 30 } as const;
export const SECIMLI_ENAZ = 3;
export const SINAV_ENAZ = 1;
export const KAPANIS_ENAZ = 3;

export interface YolSonucu {
  yollar: number;
  ulasilan: Set<string>;
  takilan: string[];
  /** Çıkışa varan yollardaki görülen sahne sayısının en azı/çoğu. */
  uzunluk: { en: number; cok: number };
  /** `sinir` aşıldığı için yürüyüş yarıda kaldı. */
  kesildi: boolean;
}

const KADEMELER = ['parlak', 'yeterli', 'zayif'] as const;

/**
 * Bölümün bütün yollarını (her seçimde açık seçenekler, her sınavda üç kademe) giriş sahnesinden yürür.
 * Çıkışa varan her yol sayılır; çıkışa varamayanlar (çıkışsız sahne, eksik hedef, döngü) `takilan`a yazılır.
 */
export function butunYollar(b: BolumHikaye, baslangic: GameState, sinir = 20000): YolSonucu {
  const sonuc: YolSonucu = { yollar: 0, ulasilan: new Set(), takilan: [], uzunluk: { en: Infinity, cok: 0 }, kesildi: false };
  const takilanKume = new Set<string>();
  const tak = (m: string) => {
    if (!takilanKume.has(m)) {
      takilanKume.add(m);
      sonuc.takilan.push(m);
    }
  };
  let say = 0;
  const yuru = (s: GameState, gorulen: string[]): void => {
    if (sonuc.kesildi) return;
    if (++say > sinir * 50) {
      sonuc.kesildi = true;
      return;
    }
    const sahne = aktifSahne(s, b);
    if (!sahne) {
      tak(`eksik sahne: ${s.hikaye.sahne}`);
      return;
    }
    if (gorulen.includes(sahne.id)) {
      tak(`döngü: ${sahne.id}`);
      return;
    }
    sonuc.ulasilan.add(sahne.id);
    const yol = [...gorulen, sahne.id];
    if (sahne.cikis) {
      if (++sonuc.yollar >= sinir) sonuc.kesildi = true;
      sonuc.uzunluk.en = Math.min(sonuc.uzunluk.en, yol.length);
      sonuc.uzunluk.cok = Math.max(sonuc.uzunluk.cok, yol.length);
      return;
    }
    const dallar: GameState[] = [];
    if (sahne.secenekler?.length) {
      for (const sec of acikSecenekler(s, sahne)) dallar.push(secimYap(s, sec.id, b));
    } else if (sahne.sinav) {
      for (const k of KADEMELER) dallar.push(sinavBitir(s, k, b));
    } else if (sahne.sonraki) {
      dallar.push(devam(s, b));
    }
    if (!dallar.length) {
      tak(`çıkışsız: ${sahne.id}`);
      return;
    }
    for (const d of dallar) {
      if (d === s) {
        tak(`ilerlemiyor: ${sahne.id}`);
        continue;
      }
      yuru(d, yol);
    }
  };
  yuru({ ...baslangic, hikaye: { ...baslangic.hikaye, sahne: b.giris } }, []);
  return sonuc;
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

/** Durum gerektirmeyen yapı kuralları (yer tutucular dahil bütün bölümler için). */
export function yapiHatalari(b: BolumHikaye): string[] {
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
    } else if (cikisYolu(s) !== 1) {
      h.push(`[cikis-yolu] ${s.id}: tam olarak biri olmalı: secenekler, sinav, sonraki`);
    }
    if (s.secenekler) {
      if (!s.secenekler.length || !s.secenekler.some((x) => !x.kosul)) h.push(`[kilit] ${s.id}: koşulsuz seçenek yok`);
      const sid = s.secenekler.map((x) => x.id);
      if (new Set(sid).size !== sid.length) h.push(`[secenek-tekil] ${s.id}: yinelenen seçenek kimliği`);
      for (const x of s.secenekler) {
        hedefVar(`${s.id}/${x.id}`, x.sonraki);
        if ((x.etki?.bilgi ?? 0) < 0) h.push(`[bilgi-negatif] ${s.id}/${x.id}`);
      }
    }
    if (s.sinav) for (const k of KADEMELER) hedefVar(`${s.id}/sinav.${k}`, s.sinav.sonraki[k]);
    if (s.sonraki !== undefined) hedefVar(s.id, s.sonraki);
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
  if (yol.yollar > 0 && (yol.uzunluk.en < YOL_SAHNE.en || yol.uzunluk.cok > YOL_SAHNE.cok)) {
    h.push(`[yol-uzunlugu] yollar ${yol.uzunluk.en}–${yol.uzunluk.cok} sahne (${YOL_SAHNE.en}–${YOL_SAHNE.cok})`);
  }
  return h;
}

/**
 * Bölümün bütün hatalarını döndürür. `icerikHazir` yanlışsa (yer tutucu) boyut/sayı kuralları atlanır;
 * yapı, takılma ve erişilebilirlik kuralları her zaman uygulanır.
 */
export function bolumHatalari(b: BolumHikaye, icerikHazir: boolean): string[] {
  const h = yapiHatalari(b);
  const ulasilan = new Set<string>();
  const birlesik: YolSonucu = { yollar: 0, ulasilan, takilan: [], uzunluk: { en: Infinity, cok: 0 }, kesildi: false };
  for (const p of baslangicProfilleri()) {
    const y = butunYollar(b, p);
    y.ulasilan.forEach((x) => ulasilan.add(x));
    for (const t of y.takilan) if (!birlesik.takilan.includes(t)) birlesik.takilan.push(t);
    birlesik.yollar += y.yollar;
    birlesik.uzunluk.en = Math.min(birlesik.uzunluk.en, y.uzunluk.en);
    birlesik.uzunluk.cok = Math.max(birlesik.uzunluk.cok, y.uzunluk.cok);
    birlesik.kesildi ||= y.kesildi;
  }
  for (const t of birlesik.takilan) h.push(`[takilan] ${t}`);
  if (birlesik.kesildi) h.push('[sinir] yol sayısı sınırı aşıldı');
  for (const s of b.sahneler) {
    if (ulasilan.has(s.id)) continue;
    h.push(b.kapanis.includes(s.id) ? `[kapanis-secilmez] ${s.id}` : `[erisilmez] ${s.id}`);
  }
  if (icerikHazir) h.push(...boyutHatalari(b, birlesik));
  return h;
}
