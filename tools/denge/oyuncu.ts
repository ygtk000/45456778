/**
 * Denge simülasyonu: oyunun kendi motorunu (src/engine) kullanan, ziyaret düzenine göre oynayan model oyuncu.
 * Kural kodu burada yeniden yazılmaz; yalnızca oyuncunun kararları (ne zaman dokunur, ne alır) modellenir.
 */
import { CHAPTERS } from '../../src/data/prolog';
import { RECTOR_CHAPTER } from '../../src/data/rektor';
import { ISLETMELER, ISTASYONLAR } from '../../src/data/isletme';
import { AGAC } from '../../src/data/miras';
import {
  advanceChapter, buy, canBuy, click, currentChapter, isChapterComplete, isRector, rates, upgradeCost,
} from '../../src/engine/game';
import { acikMi, acilabilir, isletmeAc } from '../../src/engine/isletme';
import { istasyonBedel, kantinHizi, istasyonYukselt, servisEt } from '../../src/engine/kantin';
import {
  agacAl, agacAlinabilir, agacBedeli, kararGerekli, kartSec, mirasKazanci, yeniHayat, yeniHayatAcik,
} from '../../src/engine/miras';
import { choose, eventDef } from '../../src/engine/rektor';
import { applyOffline, step } from '../../src/engine/step';
import { donemMp, vakifEngeli, vakifKazanci, vakifKur } from '../../src/engine/vakif';
import { holdingEngeli, holdingKur, hisseKazanci } from '../../src/engine/holding';
import { GameState, newGame } from '../../src/engine/state';

export interface Arketip {
  ad: string;
  /** Günde kaç ziyaret (16 saatlik uyanık süreye eşit aralıkla yayılır). */
  ziyaret: number;
  /** Ziyaret başına etkin oyun süresi (saniye). */
  sure: number;
  /** Etkin sürede saniyede ortalama dokunuş. */
  tik: number;
}

/**
 * Sıfırlama kuralı (yeni hayat, vakıf, holding için aynı): bu katmanda saatte kazanılan puan
 * (kazanç / katmanda geçen süre) zirvesinin ZIRVE_ORANI altına düşünce sıfırla. Prestij oyunlarında
 * en kârlı davranış budur; oyuncunun bulacağı strateji bu olduğu için ölçüt de budur.
 */
export const ZIRVE_ORANI = Number(process.env.ZIRVE_ORANI ?? 0.85);
/** Rektörlükte en az bu kadar saat kalmadan yeni hayata geçme (0: kural yalnızca zirve). */
export const REKTOR_BEKLE = Number(process.env.REKTOR_BEKLE ?? 0);

export const ARKETIPLER: Arketip[] = [
  { ad: 'rahat', ziyaret: 5, sure: 3 * 60, tik: 1 },
  { ad: 'ortalama', ziyaret: 8, sure: 6 * 60, tik: 2 },
  { ad: 'tutkulu', ziyaret: 12, sure: 12 * 60, tik: 3 },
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
function isletmeleriAc(s: GameState): GameState {
  for (const d of ISLETMELER) if (!d.holding && acilabilir(s, d.id)) s = isletmeAc(s, d.id);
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
  const goruldu = new Set<string>();
  const birKez = (ad: string, now: number, ek?: Olay['ek']) => {
    if (goruldu.has(ad)) return;
    goruldu.add(ad);
    kayit(ad, now, ek);
  };

  let hayatBas = t0;
  let vakifBas = t0;
  let holdingBas = t0;
  let rektorBas = 0;
  let hayatZirve = 0;
  let vakifZirve = 0;
  let holdingZirve = 0;
  const aralik = (16 * SAAT) / a.ziyaret;
  for (let g = 0; g < gun; g++) {
    for (let z = 0; z < a.ziyaret; z++) {
      const bas = t0 + (g * GUN + z * aralik) * 1000;
      s = applyOffline(s, bas).state;
      let now = bas;
      for (let t = 0; t < a.sure; t += adim) {
        now += adim * 1000;
        etkinSn += adim;
        const tikSayisi = Math.round(a.tik * adim);
        const kantinTik = isRector(s) && acikMi(s, 'kantin') && s.isletme.kantin.kuyruk >= 1;
        for (let i = 0; i < tikSayisi; i++) s = kantinTik && i % 2 ? servisEt(s).state : click(s);
        s = step(s, now, adim);
        if (t % 20 === 0) {
          s = yukseltmeAl(s, a.tik);
          s = olaylariCevapla(s, now);
          s = isletmeleriAc(s);
          s = kantinYatirim(s);
        }
        while (isChapterComplete(s)) {
          const bolum = CHAPTERS[s.chapter]?.id ?? 'rektor';
          s = kararGerekli(s) ? kartSec(s, 'egitim') : advanceChapter(s);
          kayit(`bolum:${bolum}`, now, { hayat: s.miras.hayat });
          if (isRector(s)) kayit('rektor', now, { hayat: s.miras.hayat });
        }
        for (const d of ISLETMELER) if (acikMi(s, d.id)) birKez(`ac:${d.id}:h${s.miras.hayat}`, now);
        if (isRector(s) && !rektorBas) rektorBas = now;
        if (yeniHayatAcik(s)) {
          const mp = mirasKazanci(s);
          birKez(`yeniHayatAcik:h${s.miras.hayat}`, now, { mp });
          const hiz = mp / Math.max(1, now - hayatBas);
          hayatZirve = Math.max(hayatZirve, hiz);
          const bekledi = (now - rektorBas) / 1000 / SAAT >= REKTOR_BEKLE;
          if (bekledi && hiz < ZIRVE_ORANI * hayatZirve) {
            // Üst katman da hazırsa ve onun saatlik kazancı düşmeye başladıysa önce onu kur.
            if (!holdingEngeli(s)) {
              const h = hisseKazanci(s);
              holdingZirve = Math.max(holdingZirve, h / Math.max(1, now - holdingBas));
              if (h / Math.max(1, now - holdingBas) < ZIRVE_ORANI * holdingZirve) {
                kayit('holding', now, { hisse: h, holding: s.holding.sayi + 1 });
                s = holdingKur(s, now);
                holdingBas = vakifBas = hayatBas = now;
                holdingZirve = vakifZirve = hayatZirve = 0;
                rektorBas = 0;
                continue;
              }
            }
            if (!vakifEngeli(s)) {
              const v = vakifKazanci(s);
              vakifZirve = Math.max(vakifZirve, v / Math.max(1, now - vakifBas));
              if (v >= 1 && v / Math.max(1, now - vakifBas) < ZIRVE_ORANI * vakifZirve) {
                kayit('vakif', now, { vp: v, vakif: s.vakif.sayi + 1, donemMp: donemMp(s) });
                s = vakifKur(s, now);
                vakifBas = hayatBas = now;
                vakifZirve = hayatZirve = 0;
                rektorBas = 0;
                continue;
              }
            }
            kayit('yeniHayat', now, {
              hayat: s.miras.hayat, mp, toplam: s.miras.toplam + mp, rektorSaat: +((now - rektorBas) / 1000 / SAAT).toFixed(2),
              bilgiLog: +s.hayat.bilgi.log10().toFixed(1), tlLog: s.hayat.tl.gt(0) ? +s.hayat.tl.log10().toFixed(1) : 0,
            });
            s = agacHarca(yeniHayat(s, now));
            hayatBas = now;
            hayatZirve = 0;
            rektorBas = 0;
          }
        }
        if (!vakifEngeli(s)) birKez(`vakifAcik:v${s.vakif.sayi}`, now, { donemMp: donemMp(s) });
        if (!holdingEngeli(s)) birKez(`holdingAcik:k${s.holding.sayi}`, now);
      }
    }
  }
  return { arketip: a.ad, tohum, olaylar, son: { hayat: s.miras.hayat, mpToplam: s.miras.toplam, vakif: s.vakif.sayi, vpToplam: s.vakif.toplam, holding: s.holding.sayi, gun } };
}
