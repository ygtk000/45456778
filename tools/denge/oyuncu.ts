/**
 * Denge simülasyonu: oyunun kendi motorunu (src/engine) kullanan, ziyaret düzenine göre oynayan model oyuncu.
 * Kural kodu burada yeniden yazılmaz; yalnızca oyuncunun kararları (ne zaman dokunur, ne alır) modellenir.
 */
import { CHAPTERS } from '../../src/data/prolog';
import { RECTOR_CHAPTER } from '../../src/data/rektor';
import { BINALAR, EKINLER, ISLETMELER, ISTASYONLAR, MAHALLELER, PARSEL_SAYISI, type IsletmeId } from '../../src/data/isletme';
import { HIZMETLER, YURT_BLOK_EN_FAZLA } from '../../src/data/isletme2';
import { binaYap, kiraTopla, mahalleGelistir, parselAl, parselBul } from '../../src/engine/arsa';
import { ek, ekilebilir, ekin, hasat, olgunTarla, tarlaAl, tarlaYukselt, urunSat } from '../../src/engine/ciftlik';
import { isletmeGeliri as isletmeGeliriOf, temizGelir } from '../../src/engine/gelir';
import { blokEkle, hizmetAl, katEkle } from '../../src/engine/yurt';
import { firinEkle, firiniYukle, seviyeYukselt } from '../../src/engine/seramik';
import { asamaYatir, girisimKur, girisimKurulabilir } from '../../src/engine/teknokent';
import { firlat, firlatmaEngeli, hatBedeli, hatYukselt } from '../../src/engine/uzay';
import { HATLAR } from '../../src/data/isletme2';
import { subeAc } from '../../src/engine/kantin';
import { AGAC } from '../../src/data/miras';
import {
  advanceChapter, buy, canBuy, click, currentChapter, isChapterComplete, isRector, rates, upgradeCost,
} from '../../src/engine/game';
import { acikMi, acilabilir, isletmeAc, isletmeGorunur, satinAlmaBedeli, sermaye } from '../../src/engine/isletme';
import { istasyonBedel, kantinHizi, istasyonYukselt, servisEt } from '../../src/engine/kantin';
import {
  agacAl, agacAlinabilir, agacBedeli, mirasKazanci, yeniHayat, yeniHayatAcik,
} from '../../src/engine/miras';
import { choose, eventDef } from '../../src/engine/rektor';
import { applyOffline, step } from '../../src/engine/step';
import { donemMp, vakifEngeli, vakifKazanci, vakifKur } from '../../src/engine/vakif';
import { holdingEngeli, holdingKur, hisseKazanci } from '../../src/engine/holding';
import { GameState, newGame } from '../../src/engine/state';
import {
  acikSecenekler, aktifSahne, bolumBitir, devam, gecilebilir, hikayeBaslat, prologuGec, secimYap, sinavBitir,
} from '../../src/engine/hikaye';
import { makeRng, type Rng } from '../../src/engine/rng';
import type { Kademe } from '../../src/data/hikaye/tipler';

export interface Arketip {
  ad: string;
  /** Günde kaç ziyaret (16 saatlik uyanık süreye eşit aralıkla yayılır). */
  ziyaret: number;
  /** Ziyaret başına etkin oyun süresi (saniye). */
  sure: number;
  /** Etkin sürede saniyede ortalama dokunuş. */
  tik: number;
  /** Hikâye sınav anlarında kademe olasılıkları (parlak, yeterli; kalanı zayıf). */
  kademe: { parlak: number; yeterli: number };
}

/**
 * Sıfırlama kuralı (yeni hayat, vakıf, holding için aynı): bu katmanda saatte kazanılan puan
 * (kazanç / katmanda geçen süre) zirvesinin ZIRVE_ORANI altına düşünce sıfırla. Prestij oyunlarında
 * en kârlı davranış budur; oyuncunun bulacağı strateji bu olduğu için ölçüt de budur.
 */
export const ZIRVE_ORANI = Number(process.env.ZIRVE_ORANI ?? 0.85);
/** Rektörlükte en az bu kadar saat kalmadan yeni hayata geçme (0: kural yalnızca zirve). */
/** 0: eski bot (yalnızca kantin istasyonu). */
export const YONET = process.env.YONET !== '0';
export const REKTOR_BEKLE = Number(process.env.REKTOR_BEKLE ?? 0);
/** HEMEN=1: aceleci oyuncu. Vakfı ve holdingi zirveyi beklemeden, düğme açılır açılmaz kurar (eşiklerin alt sınırını ölçer). */
export const HEMEN = process.env.HEMEN === '1';

export const ARKETIPLER: Arketip[] = [
  { ad: 'rahat', ziyaret: 5, sure: 3 * 60, tik: 1, kademe: { parlak: 0.1, yeterli: 0.7 } },
  { ad: 'ortalama', ziyaret: 8, sure: 6 * 60, tik: 2, kademe: { parlak: 0.3, yeterli: 0.6 } },
  { ad: 'tutkulu', ziyaret: 12, sure: 12 * 60, tik: 3, kademe: { parlak: 0.6, yeterli: 0.35 } },
];

export interface Olay {
  ad: string;
  /** Oyunun başından beri geçen duvar saati (saat). */
  gercek: number;
  /** O ana kadarki toplam etkin oyun süresi (dakika). */
  etkin: number;
  ek?: Record<string, number | string>;
}

const SAAT = 3600;
const GUN = 24 * SAAT;


/** Hikâyeli prologda okuma süresi: sahne başına (seçim, devam, kapanış) ve sınav anı başına saniye. */
export const OKUMA_SN = { sahne: 25, sinav: 60 } as const;
/** 2.+ hayatlarda prologu önceki hayatın yolundan geçme olasılığı (hayat başına bir kez karar). */
export const GECME_OLASILIK = 0.5;
/** Prolog sürerken bir ziyaretin uzayabileceği üst sınır (saniye); takılmaya karşı güvenlik. */
export const PROLOG_OTURUM_SN = 4 * 3600;

/**
 * Hikâyeli prologda bir adım: sahneye göre seçim (tohumlu rastgele), devam, sınav (arketip olasılıklarıyla)
 * ya da bölüm sonu. Harcanan okuma süresini döndürür.
 */
function hikayeAdim(s: GameState, a: Arketip, rng: Rng, gec: boolean): { s: GameState; sn: number } {
  if (gec && gecilebilir(s)) return { s: prologuGec(s), sn: OKUMA_SN.sahne };
  const sahne = aktifSahne(s);
  if (!sahne) return { s: hikayeBaslat(s), sn: 0 };
  if (sahne.cikis) return { s: bolumBitir(s), sn: OKUMA_SN.sahne };
  if (sahne.sinav) {
    const r = rng.next();
    const k: Kademe = r < a.kademe.parlak ? 'parlak' : r < a.kademe.parlak + a.kademe.yeterli ? 'yeterli' : 'zayif';
    return { s: sinavBitir(s, k), sn: OKUMA_SN.sinav };
  }
  const acik = acikSecenekler(s, sahne);
  if (acik.length) return { s: secimYap(s, rng.pick(acik).id), sn: OKUMA_SN.sahne };
  return { s: devam(s), sn: OKUMA_SN.sahne };
}

/** En kısa geri ödemeli Bilgi yükseltmesini alır (tempo testindeki model oyuncunun kuralı). */
function yukseltmeAl(s: GameState, tikSn: number): GameState {
  for (let guvenlik = 0; guvenlik < 500; guvenlik++) {
    const ups = isRector(s) ? RECTOR_CHAPTER.upgrades : currentChapter(s).upgrades;
    let en: { def: (typeof ups)[0]; geri: number } | null = null;
    const r = rates(s);
    const deger = (x: { perClick: { toNumber(): number }; perSecond: { toNumber(): number } }) => x.perClick.toNumber() * tikSn + x.perSecond.toNumber();
    for (const def of ups) {
      if (def.requires && s.stats[def.requires.stat] < def.requires.min) continue;
      const cost = upgradeCost(def, s.owned[def.id] ?? 0).toNumber();
      const sonra = rates({ ...s, owned: { ...s.owned, [def.id]: (s.owned[def.id] ?? 0) + 1 } });
      const kazanc = deger(sonra) - deger(r);
      const geri = cost / Math.max(1e-9, kazanc);
      if (!en || geri < en.geri) en = { def, geri };
    }
    if (en && canBuy(s, en.def)) s = buy(s, en.def);
    else break;
  }
  return s;
}

/** Bekleyen olayları cevaplar: zayıf olan statı en çok artıran seçenek. */
function olaylariCevapla(s: GameState, now: number): GameState {
  for (const inst of [...s.events]) {
    const def = eventDef(inst.defId);
    if (!def) continue;
    const zayif = s.stats.sevilirlik <= s.stats.sayginlik ? 'sevilirlik' : 'sayginlik';
    let en = 0;
    let puan = -Infinity;
    def.choices.forEach((c, i) => {
      const fx = c.effects;
      const p = (fx.sevilirlik ?? 0) + (fx.sayginlik ?? 0) + 0.5 * (fx[zayif] ?? 0) + 0.02 * (fx.gelirSaniye ?? 0);
      if (p > puan) {
        puan = p;
        en = i;
      }
    });
    s = choose(s, inst.uid, en, now);
  }
  return s;
}

/** Bir TL yatırımı: adı, uygulanmış durum. */
interface Aday { ad: string; sonra: GameState }

/** Yatırım kaydı (simülasyon çıktısı): ne alındı, kaça, kaç saniyede kendini öder. */
export interface Alim { ad: string; bedel: number; geri: number; t: number }

/** En uzun kabul edilen geri ödeme (saniye): bundan uzun yatırımı bekletir, para biriktirir. */
const GERI_TAVAN = 24 * 3600;

/** Süren inşaatları bitmiş sayan kopya. */
function bitmisArsa(s: GameState): GameState {
  const a = s.isletme.arsa;
  if (!a.parseller.some((p) => p.insaatBitis !== undefined)) return s;
  return { ...s, isletme: { ...s.isletme, arsa: { ...a, parseller: a.parseller.map(({ insaatBitis: _, ...p }) => p) } } };
}

/** Gelir ölçümü: süren inşaatlar bitmiş sayılır (kira, inşaat bitince arsaAdim'de başlar). */
function olcGelir(s: GameState, now: number): number {
  return temizGelir(bitmisArsa(s), now);
}

/**
 * İşletme yöneticisi: düzenli işler (kira, hasat, satış, fırın) ve TL yatırımları.
 * Yatırım adayları gerçek motor fonksiyonlarıyla uygulanır; kazanç farkı motorun kendi gelir tahmininden
 * (temizGelir) ölçülür, en kısa geri ödemeli olan alınır. İnşaat gibi gecikmeli işler 1 saat sonrasına göre ölçülür.
 */
function isletmeYonet(s: GameState, now: number, alimlar: Alim[]): GameState {
  if (acikMi(s, 'arsa')) s = kiraTopla(s).state;
  if (acikMi(s, 'ciftlik')) {
    if (olgunTarla(s, now)) s = hasat(s, now).state;
    for (const [u, m] of Object.entries(s.isletme.ciftlik.silo)) if ((m ?? 0) >= 1) s = urunSat(s, u as never, Math.floor(m!), now);
    s.isletme.ciftlik.tarlalar.forEach((t, i) => {
      if (t.ekin) return;
      const e = EKINLER.filter((x) => ekilebilir(s, ekin(x.id)!, now)).sort((a, b) => b.verim / b.dakika - a.verim / a.dakika)[0];
      if (e) s = ek(s, i, e.id, now);
    });
  }
  if (acikMi(s, 'seramik')) s = firiniYukle(s, now).state;
  if (acikMi(s, 'teknokent')) {
    for (const g of s.isletme.teknokent.girisimler) if (g.bitis === 0) s = asamaYatir(s, g.uid, now);
    while (girisimKurulabilir(s)) {
      const sonra = girisimKur(s, 'malzeme', now);
      if (sonra === s) break;
      s = sonra;
    }
  }
  if (acikMi(s, 'uzay')) {
    // Hatlar: en ucuz hat, iki saatlik gelirden ucuzsa. Fırlatma: pencere açık ve parça tamamsa.
    for (let i = 0; i < 40; i++) {
      const en = HATLAR.map((h) => h.id).sort((a, b) => hatBedeli(s, a) - hatBedeli(s, b))[0];
      if (hatBedeli(s, en) > temizGelir(s, now) * 7200) break;
      const sonra = hatYukselt(s, en);
      if (sonra === s) break;
      alimlar.push({ ad: `uzay:${en}`, bedel: Math.round(hatBedeli(s, en)), geri: 0, t: now });
      s = sonra;
    }
    if (!firlatmaEngeli(s, now)) s = firlat(s, now).state;
  }

  const sonra = now + 3600_000;
  for (let i = 0; i < 60; i++) {
    const adaylar: Aday[] = [];
    if (acikMi(s, 'kantin')) {
      for (const d of ISTASYONLAR) adaylar.push({ ad: `kantin:${d.id}`, sonra: istasyonYukselt(s, d.id) });
      adaylar.push({ ad: 'kantin:sube', sonra: subeAc(s) });
    }
    if (acikMi(s, 'arsa')) {
      for (const m of MAHALLELER) {
        for (let slot = 0; slot < PARSEL_SAYISI; slot++) {
          const p = parselBul(s, m.id, slot);
          const al = p ? s : parselAl(s, m.id, slot, now);
          if (!parselBul(al, m.id, slot) || parselBul(al, m.id, slot)!.bina) continue;
          for (const b of BINALAR) adaylar.push({ ad: `arsa:${m.id}:${b.id}`, sonra: binaYap(al, m.id, slot, b.id, now) });
          // Ticari bina yeni kantin şubesinin yeri: bina + şube birlikte değerlendirilir.
          if (acikMi(s, 'kantin')) {
            const yapildi = binaYap(al, m.id, slot, 'ticari', now);
            const sube = subeAc(bitmisArsa(yapildi));
            if (sube !== bitmisArsa(yapildi)) adaylar.push({ ad: 'kantin:sube+ticari', sonra: { ...sube, isletme: { ...sube.isletme, arsa: yapildi.isletme.arsa } } });
          }
          break;
        }
        adaylar.push({ ad: `arsa:gelistir:${m.id}`, sonra: mahalleGelistir(s, m.id) });
      }
    }
    if (acikMi(s, 'ciftlik')) {
      adaylar.push({ ad: 'ciftlik:tarla', sonra: tarlaAl(s) });
      s.isletme.ciftlik.tarlalar.forEach((_, j) => adaylar.push({ ad: 'ciftlik:tarlaSv', sonra: tarlaYukselt(s, j) }));
    }
    if (acikMi(s, 'yurt')) {
      for (let b = 0; b < YURT_BLOK_EN_FAZLA; b++) adaylar.push({ ad: 'yurt:kat', sonra: katEkle(s, b) });
      adaylar.push({ ad: 'yurt:blok', sonra: blokEkle(s) });
      for (const h of HIZMETLER) adaylar.push({ ad: `yurt:${h.id}`, sonra: hizmetAl(s, h.id) });
    }
    if (acikMi(s, 'seramik')) {
      adaylar.push({ ad: 'seramik:firin', sonra: firinEkle(s) });
      adaylar.push({ ad: 'seramik:seviye', sonra: seviyeYukselt(s) });
    }
    const once = olcGelir(s, sonra);
    let en: { a: Aday; bedel: number; geri: number } | null = null;
    for (const a of adaylar) {
      if (a.sonra === s) continue;
      const bedel = s.tl.sub(a.sonra.tl).toNumber();
      if (!(bedel > 0)) continue;
      const fark = olcGelir(a.sonra, sonra) - once;
      if (!(fark > 0)) continue;
      const geri = bedel / fark;
      if (!en || geri < en.geri) en = { a, bedel, geri };
    }
    if (!en || en.geri > GERI_TAVAN) break;
    alimlar.push({ ad: en.a.ad, bedel: Math.round(en.bedel), geri: Math.round(en.geri), t: now });
    s = en.a.sonra;
  }
  return s;
}

/** Kantinin darboğaz istasyonunu TL yettikçe yükseltir. */
function kantinYatirim(s: GameState): GameState {
  if (!acikMi(s, 'kantin')) return s;
  for (let i = 0; i < 400; i++) {
    const { darbogaz } = kantinHizi(s.isletme.kantin);
    const d = ISTASYONLAR.find((x) => x.id === darbogaz)!;
    if (s.tl.lt(istasyonBedel(d, s.isletme.kantin.istasyon[darbogaz]))) break;
    s = istasyonYukselt(s, darbogaz);
  }
  return s;
}

/** Açılabilen (holding dışı) işletmeleri sırayla açar. */
/** Açılabilen her işletmeyi açar (holding işletmeleri TL ile alınır). */
function isletmeleriAc(s: GameState): GameState {
  for (const d of ISLETMELER) if (acilabilir(s, d.id)) s = isletmeAc(s, d.id);
  return s;
}

/** Ağaçta en ucuz alınabilir düğümü, puan bitene kadar alır. */
function agacHarca(s: GameState): GameState {
  for (let i = 0; i < 200; i++) {
    const adaylar = AGAC.filter((d) => !d.golge && agacAlinabilir(s, d.id)).sort((a, b) => agacBedeli(s, a.id) - agacBedeli(s, b.id));
    if (!adaylar.length) break;
    s = agacAl(s, adaylar[0].id);
  }
  return s;
}

export interface Sonuc {
  arketip: string;
  tohum: number;
  olaylar: Olay[];
  alimlar: Alim[];
  gelirKaydi: { t: number; hayat: number; gelir: Record<string, number>; sayac: Record<string, number> }[];
  /** Rektörlüğe ilk varışta (hayat başına bir kez) çarpansız ham prolog değerleri. tik: taban 1 + tıklama yükseltmeleri. */
  prologSonu: { hayat: number; gercekSaat: number; bilgiSn: number; tik: number; bilgi: number }[];
  son: { hayat: number; mpToplam: number; vakif: number; vpToplam: number; holding: number; gun: number };
}

/**
 * Bir arketipi `gun` gün oynatır. Ziyaret dışında oyun kapalıdır: dönüşte çevrimdışı ilerleme
 * motorun kendi kuralıyla (applyOffline, limit offlineCapSeconds) uygulanır.
 */
export function oynat(a: Arketip, tohum: number, gun: number, adim = 2): Sonuc {
  const t0 = Date.UTC(2026, 0, 5, 6, 0, 0); // 09:00 Türkiye
  let s = newGame(t0, tohum);
  let etkinSn = 0;
  const olaylar: Olay[] = [];
  const kayit = (ad: string, now: number, ek?: Olay['ek']) => {
    olaylar.push({ ad, gercek: +((now - t0) / 1000 / SAAT).toFixed(2), etkin: Math.round(etkinSn / 60), ek });
  };
  const prologSonu: Sonuc['prologSonu'] = [];
  let rektordaKayitli = false;
  const prologYukseltmeler = CHAPTERS.flatMap((c) => c.upgrades);
  const goruldu = new Set<string>();
  const alimlar: Alim[] = [];
  const gelirKaydi: { t: number; hayat: number; gelir: Record<string, number>; sayac: Record<string, number> }[] = [];
  const birKez = (ad: string, now: number, ek?: Olay['ek']) => {
    if (goruldu.has(ad)) return;
    goruldu.add(ad);
    kayit(ad, now, ek);
  };

  const rng = makeRng(tohum * 7919 + a.ziyaret);
  let gecHayat = -1;
  let gec = false;
  let hayatBas = t0;
  let vakifBas = t0;
  let holdingBas = t0;
  let rektorBas = 0;
  let hayatZirve = 0;
  let vakifZirve = 0;
  let holdingZirve = 0;
  const aralik = (16 * SAAT) / a.ziyaret;
  let oturumSonu = 0;
  /**
   * Holding şirketi açılışları, hayat başına bir kez. `holdingHayat`: son holdingden beri kaçıncı hayat (1 = ilk).
   * `tlYetti:x` TL'nin bedeli ilk karşıladığı an, `sirketAc:x` satın alındığı an; aradaki fark stat şartıdır.
   */
  let holdingHayat = 0;
  let hayattaGorulen = new Set<string>();
  const hayatDegisti = () => {
    if (s.holding.sayi > 0) holdingHayat++;
    hayattaGorulen = new Set();
  };
  const sirketOlayi = (tur: string, id: IsletmeId, now: number, ek: Olay['ek'] = {}) => {
    const ad = `${tur}:${id}`;
    if (hayattaGorulen.has(ad)) return;
    hayattaGorulen.add(ad);
    kayit(ad, now, {
      holding: s.holding.sayi, holdingHayat, hayatSaat: +((now - hayatBas) / 1000 / SAAT).toFixed(2),
      holdingSaat: +((now - holdingBas) / 1000 / SAAT).toFixed(2), ...ek,
    });
  };
  for (let g = 0; g < gun; g++) {
    for (let z = 0; z < a.ziyaret; z++) {
      const bas = t0 + (g * GUN + z * aralik) * 1000;
      // Önceki ziyaret prolog okumasıyla uzadıysa bu ziyaret o oturumun içinde kalır.
      if (bas < oturumSonu) continue;
      s = applyOffline(s, bas).state;
      gelirKaydi.push({ t: +((bas - t0) / 3600_000).toFixed(1), hayat: s.miras.hayat, gelir: Object.fromEntries(ISLETMELER.filter((d) => acikMi(s, d.id)).map((d) => [d.id, Math.round(isletmeGeliriOf(s, d.id, bas))])), sayac: { ...s.koleksiyon.sayac } });
      let now = bas;
      // Hikâyeli prolog tek oturumda okunur (tasarım: "Tek oturumda biter"): prolog sürerken ziyaret,
      // rektörlüğe varana dek (en çok PROLOG_OTURUM_SN) uzar.
      for (let t = 0; t < a.sure || (!isRector(s) && t < PROLOG_OTURUM_SN); t += adim) {
        if (!isRector(s)) {
          // Hikâyeli prolog: dokunuş yok; sahneler okuma süresiyle ilerler.
          if (gecHayat !== s.miras.hayat) {
            gecHayat = s.miras.hayat;
            gec = s.miras.hayat >= 2 && rng.next() < GECME_OLASILIK;
          }
          const once = s.chapter;
          const r = hikayeAdim(s, a, rng, gec);
          const sn = Math.max(adim, r.sn);
          now += sn * 1000;
          etkinSn += sn;
          t += sn - adim;
          // Varıştaki Bilgi, son okuma süresinin rektörlük üretiminden önce ölçülür.
          const varisBilgi = r.s.bilgi.toNumber();
          s = step(r.s, now, sn);
          if (s.chapter !== once) kayit(`bolum:${CHAPTERS[once]?.id ?? 'rektor'}`, now, { hayat: s.miras.hayat });
          if (isRector(s)) {
            kayit('rektor', now, { hayat: s.miras.hayat, gecti: gec ? 1 : 0 });
            const b = s.hikaye.birikim;
            prologSonu.push({
              hayat: s.miras.hayat, gercekSaat: +((now - hayatBas) / 1000 / SAAT).toFixed(2),
              bilgiSn: b?.bilgiSn ?? 0, tik: b?.tik ?? 0, bilgi: varisBilgi,
            });
            rektordaKayitli = true;
          }
          continue;
        }
        now += adim * 1000;
        etkinSn += adim;
        const tikSayisi = Math.round(a.tik * adim);
        const kantinTik = isRector(s) && acikMi(s, 'kantin') && s.isletme.kantin.kuyruk >= 1;
        for (let i = 0; i < tikSayisi; i++) s = kantinTik && i % 2 ? servisEt(s).state : click(s);
        s = step(s, now, adim);
        if (t % 20 === 0) {
          s = yukseltmeAl(s, a.tik);
          s = olaylariCevapla(s, now);
          const sirketler = ISLETMELER.filter((d) => d.holding && isletmeGorunur(s, d.id) && !acikMi(s, d.id));
          for (const d of sirketler) if (s.tl.gte(satinAlmaBedeli(s, d.id))) sirketOlayi('tlYetti', d.id, now);
          const oncekiGelir = sirketler.length ? Math.round(temizGelir(s, now)) : 0;
          s = isletmeleriAc(s);
          for (const d of sirketler) {
            if (!acikMi(s, d.id)) continue;
            sirketOlayi('sirketAc', d.id, now, {
              netBedel: satinAlmaBedeli(s, d.id) - sermaye(s, d.id), gelir: Math.round(isletmeGeliriOf(s, d.id, now)), oncekiGelir,
            });
          }
          s = YONET ? isletmeYonet(s, now, alimlar) : kantinYatirim(s);
        }
        while (isChapterComplete(s)) {
          const bolum = CHAPTERS[s.chapter]?.id ?? 'rektor';
          s = advanceChapter(s);
          kayit(`bolum:${bolum}`, now, { hayat: s.miras.hayat });
          if (isRector(s)) kayit('rektor', now, { hayat: s.miras.hayat });
          if (isRector(s) && !rektordaKayitli) {
            let bilgiSn = 0;
            let tik = 1;
            for (const u of prologYukseltmeler) {
              const n = s.owned[u.id] ?? 0;
              if (u.kind === 'click') tik += u.amount * n;
              else bilgiSn += u.amount * n;
            }
            rektordaKayitli = true;
            prologSonu.push({ hayat: s.miras.hayat, gercekSaat: +((now - hayatBas) / 1000 / SAAT).toFixed(2), bilgiSn, tik, bilgi: s.bilgi.toNumber() });
          }
        }
        if (!isRector(s)) rektordaKayitli = false;
        for (const d of ISLETMELER) if (acikMi(s, d.id)) birKez(`ac:${d.id}:h${s.miras.hayat}`, now);
        if (isRector(s) && !rektorBas) rektorBas = now;
        if (yeniHayatAcik(s)) {
          const mp = mirasKazanci(s);
          birKez(`yeniHayatAcik:h${s.miras.hayat}`, now, { mp });
          const hiz = mp / Math.max(1, now - hayatBas);
          hayatZirve = Math.max(hayatZirve, hiz);
          const bekledi = (now - rektorBas) / 1000 / SAAT >= REKTOR_BEKLE;
          if ((bekledi && hiz < ZIRVE_ORANI * hayatZirve) || (HEMEN && !vakifEngeli(s))) {
            // Üst katman da hazırsa ve onun saatlik kazancı düşmeye başladıysa önce onu kur.
            if (!holdingEngeli(s)) {
              const h = hisseKazanci(s);
              holdingZirve = Math.max(holdingZirve, h / Math.max(1, now - holdingBas));
              if (HEMEN || h / Math.max(1, now - holdingBas) < ZIRVE_ORANI * holdingZirve) {
                kayit('holding', now, { hisse: h, holding: s.holding.sayi + 1 });
                s = holdingKur(s, now);
                holdingBas = vakifBas = hayatBas = now;
                holdingZirve = vakifZirve = hayatZirve = 0;
                holdingHayat = 0;
                hayatDegisti();
                rektorBas = 0;
                continue;
              }
            }
            if (!vakifEngeli(s)) {
              const v = vakifKazanci(s);
              vakifZirve = Math.max(vakifZirve, v / Math.max(1, now - vakifBas));
              if (v >= 1 && (HEMEN || v / Math.max(1, now - vakifBas) < ZIRVE_ORANI * vakifZirve)) {
                kayit('vakif', now, { vp: v, vakif: s.vakif.sayi + 1, donemMp: donemMp(s) });
                s = vakifKur(s, now);
                vakifBas = hayatBas = now;
                vakifZirve = hayatZirve = 0;
                hayatDegisti();
                rektorBas = 0;
                continue;
              }
            }
            kayit('yeniHayat', now, {
              hayat: s.miras.hayat, mp, toplam: s.miras.toplam + mp, rektorSaat: +((now - rektorBas) / 1000 / SAAT).toFixed(2),
              bilgiLog: +s.hayat.bilgi.log10().toFixed(1), tlLog: s.hayat.tl.gt(0) ? +s.hayat.tl.log10().toFixed(1) : 0,
            });
            s = agacHarca(yeniHayat(s, now));
            hayatDegisti();
            hayatBas = now;
            hayatZirve = 0;
            rektorBas = 0;
          }
        }
        if (!vakifEngeli(s)) birKez(`vakifAcik:v${s.vakif.sayi}`, now, { donemMp: donemMp(s) });
        if (!holdingEngeli(s)) birKez(`holdingAcik:k${s.holding.sayi}`, now);
      }
      oturumSonu = now;
    }
  }
  return { arketip: a.ad, tohum, olaylar, alimlar, gelirKaydi, prologSonu, son: { hayat: s.miras.hayat, mpToplam: s.miras.toplam, vakif: s.vakif.sayi, vpToplam: s.vakif.toplam, holding: s.holding.sayi, gun } };
}
