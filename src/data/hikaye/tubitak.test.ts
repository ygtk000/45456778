import { describe, expect, it } from 'vitest';
import { TUBITAK } from './tubitak';
import { BOLUM_SAHNELERI, BOLUM_TOHUMLARI } from '.';
import type { Kademe } from './tipler';
import { CHAPTERS } from '../prolog';
import { ONIZLEMELER } from '../onizleme';
import { NURTEN_CUMLELERI } from '../rektor';
import { TANIDIKLAR } from './tanidiklar';
import { acikSecenekler, aktifSahne, bolumBitir, devam, hikayeBaslat, secimYap, sinavBitir } from '../../engine/hikaye';
import { baslangicProfilleri, butunYollar, tohumdanDurum, type Tohum } from '../../engine/hikayeDogrula';
import { isRector } from '../../engine/game';
import { GameState, newGame } from '../../engine/state';

/** Defter 7.3: tubitak G = 8e11; parlak ≈ 1,5 G, zayıf ≈ 0,6 G. */
const HEDEF: Record<Kademe, number> = { yeterli: 8e11, parlak: 1.2e12, zayif: 4.8e11 };
const PAY = 0.25;
const B = TUBITAK;
const SINAV = 'tubitak.butce';

function baslat(s: GameState = newGame(0)): GameState {
  return hikayeBaslat(s, B);
}

interface Son {
  kademe: Kademe;
  bilgi: number;
  karanlik: boolean;
  kapanis: string;
  sahne: number;
  bayrak: string[];
}

function yollar(s0: GameState): Son[] {
  const l: Son[] = [];
  const yuru = (s: GameState, n: number) => {
    const sahne = aktifSahne(s, B)!;
    if (sahne.cikis) {
      l.push({
        kademe: s.hikaye.yol.kademe[SINAV], bilgi: s.hikaye.bolumBilgi, karanlik: s.hikaye.bayrak.includes('tubitak.destek_sirasi'),
        kapanis: sahne.id, sahne: n, bayrak: s.hikaye.bayrak,
      });
      return;
    }
    if (sahne.secenekler) for (const x of acikSecenekler(s, sahne)) yuru(secimYap(s, x.id, B), n + 1);
    else if (sahne.sinav) for (const k of ['parlak', 'yeterli', 'zayif'] as const) yuru(sinavBitir(s, k, B), n + 1);
    else yuru(devam(s, B), n + 1);
  };
  yuru(baslat(s0), 1);
  return l;
}

function yuru(secim: Record<string, string>, kademe: Kademe, s0: GameState = newGame(0)): GameState {
  let s = baslat(s0);
  for (let i = 0; i < 50; i++) {
    const sahne = aktifSahne(s, B)!;
    if (sahne.cikis) return s;
    if (sahne.secenekler) {
      const acik = acikSecenekler(s, sahne);
      s = secimYap(s, (acik.find((x) => x.id === secim[sahne.id]) ?? acik[acik.length - 1]).id, B);
    } else if (sahne.sinav) s = sinavBitir(s, kademe, B);
    else s = devam(s, B);
  }
  throw new Error('çıkışa varılmadı');
}

const tohumlu = () => (BOLUM_TOHUMLARI.tubitak as Tohum[]).flatMap((t) => yollar(tohumdanDurum(t)));

/** İz seçen yol: K1 dosyalar (merak), K2 git (merak), K3 oku (disiplin); destek sırası panel puanına bağlı. */
const IZ_YOLU = {
  'tubitak.giris': 'dosyalar', 'tubitak.destek_sirasi': 'panel', 'tubitak.defne': 'git', 'tubitak.hazirlik': 'oku',
};

describe('tubitak', () => {
  const hepsi = yollar(newGame(0));

  it('iz seçen yol: Bilgi yeterli/parlak ±%5, zayıf ±%10 (karar R19)', () => {
    const pay: Record<Kademe, number> = { yeterli: 0.05, parlak: 0.05, zayif: 0.1 };
    for (const k of ['yeterli', 'parlak', 'zayif'] as const) {
      const s = yuru(IZ_YOLU, k);
      expect(s.hikaye.yol.secim['tubitak.hazirlik']).toBe('oku');
      expect(s.hikaye.yol.secim['tubitak.giris']).toBe('dosyalar');
      expect(s.hikaye.yol.secim['tubitak.defne']).toBe('git');
      expect(Math.abs(s.hikaye.bolumBilgi / HEDEF[k] - 1), `${k}: ${s.hikaye.bolumBilgi}`).toBeLessThanOrEqual(pay[k]);
      expect(s.bilgi.toNumber()).toBe(s.hikaye.bolumBilgi);
    }
  });

  it('karanlık olmayan bütün yollarda Bilgi, kademenin hedefinin ±%25 içinde', () => {
    for (const k of ['yeterli', 'parlak', 'zayif'] as const) {
      const b = hepsi.filter((y) => y.kademe === k && !y.karanlik).map((y) => y.bilgi);
      expect(b.length).toBeGreaterThan(0);
      const en = b.reduce((a, x) => Math.min(a, x), Infinity);
      const cok = b.reduce((a, x) => Math.max(a, x), 0);
      expect(en).toBeGreaterThanOrEqual(HEDEF[k] * (1 - PAY));
      expect(cok).toBeLessThanOrEqual(HEDEF[k] * (1 + PAY));
    }
  });

  it('karanlık seçim ayrıca 0,2 G getirir, vicdan −1, hırs +1, mütevelli +1', () => {
    const t = tohumdanDurum({ tanidik: { mutevelli: 1 } });
    const durust = yuru({ ...IZ_YOLU, 'tubitak.destek_sirasi': 'panel' }, 'yeterli', t);
    const karanlik = yuru({ ...IZ_YOLU, 'tubitak.destek_sirasi': 'sira', 'tubitak.hazirlik': 'oku_liste' }, 'yeterli', t);
    expect(karanlik.hikaye.yol.secim['tubitak.hazirlik']).toBe('oku_liste');
    expect(karanlik.hikaye.bolumBilgi - durust.hikaye.bolumBilgi).toBe(1.6e11);
    expect(karanlik.hayat.vicdan - durust.hayat.vicdan).toBe(-1);
    expect(karanlik.hikaye.iz.hirs - durust.hikaye.iz.hirs).toBe(1);
    expect(karanlik.hikaye.tanidik.mutevelli).toBe(2);
    expect(durust.hikaye.tanidik.mutevelli).toBe(0);
    // Demirsoy listesi de aynı karanlık seçenektir.
    const d = yuru({ 'tubitak.destek_sirasi': 'sira_demirsoy' }, 'yeterli', tohumdanDurum({ bayrak: ['sabanci.bagis_laboratuvar'], tanidik: { mutevelli: 2 } }));
    expect(d.hikaye.bayrak).toContain('tubitak.destek_sirasi');
  });

  it('her yol 12 sahne görür; yedi kapanışın hepsi seçilir; tohumlu profillerde takılma yok', () => {
    const n = hepsi.map((y) => y.sahne);
    expect(Math.min(...n)).toBe(12);
    expect(Math.max(...n)).toBe(12);
    const profiller = baslangicProfilleri().flatMap((p) => yollar(p));
    expect(new Set([...hepsi, ...profiller, ...tohumlu()].map((y) => y.kapanis))).toEqual(new Set(B.kapanis));
    for (const t of BOLUM_TOHUMLARI.tubitak as Tohum[]) expect(butunYollar(B, tohumdanDurum(t)).takilan).toEqual([]);
  });

  it("defter 3.8'deki bütün tubitak bayrakları bir yolda kurulur; rektörlüğün okuduğu adlar birebir", () => {
    const kurulan = new Set([...hepsi, ...tohumlu()].flatMap((y) => y.bayrak));
    const defter = [
      'butun_dosyalar', 'basin', 'revizyon', 'ret', 'bor_kabul', 'bakanlik_cayi', 'destek_sirasi', 'panel_puani', 'seffaflik',
      'ab_fonu', 'fotograf_on', 'defne_on', 'defne_kaldi', 'defne_gitti', 'defne_yonetici', 'hata_aciklandi', 'hazirlik',
    ];
    for (const f of defter) expect(kurulan.has(`tubitak.${f}`), f).toBe(true);
    // Rektörlük (tanıdık kartları ve Nurten Hanım) yalnız bu bölümün kurduğu tubitak bayraklarını okur.
    const okunan = [
      ...Object.values(TANIDIKLAR).flatMap((t) => t.kartlar.flatMap((k) => [...(k.kosul?.bayrak ?? []), ...(k.kosul?.bayrakYok ?? [])])),
      ...NURTEN_CUMLELERI.flatMap((c) => [...(c.kosul?.bayrak ?? []), ...(c.veya?.bayrak ?? [])]),
    ].filter((f) => f.startsWith('tubitak.'));
    expect(okunan.length).toBeGreaterThan(0);
    for (const f of okunan) expect(kurulan.has(f), f).toBe(true);
  });

  it('tanışma: hakem masasının her seçeneği Defne ilişkisine dokunur; önizleme seçenekleri ve sonuçları korunur', () => {
    const masa = B.sahneler.find((s) => s.id === 'tubitak.hakem_masasi')!;
    expect(masa.ani).toBe('tubitak-makale');
    expect(B.sahneler.filter((s) => s.ani).map((s) => s.id)).toEqual(['tubitak.hakem_masasi']);
    for (const x of masa.secenekler!) expect(x.etki?.tanidik?.gencArastirmaci, x.id).toBeDefined();
    const on = ONIZLEMELER.find((o) => o.id === 'tubitak-makale')!;
    expect(masa.secenekler!.map((x) => x.metin)).toEqual(on.secenekler!.map((x) => x.metin));
    expect(masa.secenekler!.map((x) => x.sonuc)).toEqual(on.secenekler!.map((x) => x.cevap));
  });

  it('hazırlık sınavdan önce disiplin ve hazırlık bayrağı verir; ikinci hayatta tanıdık özet seçeneği açılır', () => {
    const s = yuru(IZ_YOLU, 'yeterli');
    expect(s.hikaye.iz.disiplin).toBe(1);
    expect(s.hikaye.bayrak).toContain('tubitak.hazirlik');
    let t = baslat(tohumdanDurum({ hayat: 2 }));
    while (aktifSahne(t, B)!.id !== 'tubitak.hazirlik') {
      const sahne = aktifSahne(t, B)!;
      t = sahne.secenekler ? secimYap(t, acikSecenekler(t, sahne)[0].id, B) : devam(t, B);
    }
    expect(acikSecenekler(t, aktifSahne(t, B)!).map((x) => x.id)).toContain('tekrar');
    expect(acikSecenekler(baslat(), B.sahneler.find((x) => x.id === 'tubitak.hazirlik')!).map((x) => x.id)).not.toContain('tekrar');
  });

  it('bir sahnede en çok üç seçenek görünür (tohumlu profiller dahil)', () => {
    const profiller = [newGame(0), ...baslangicProfilleri(), ...(BOLUM_TOHUMLARI.tubitak as Tohum[]).map(tohumdanDurum)];
    for (const p of profiller) {
      const gez = (s: GameState) => {
        const sahne = aktifSahne(s, B)!;
        if (sahne.cikis) return;
        if (sahne.secenekler) {
          const acik = acikSecenekler(s, sahne);
          expect(acik.length, sahne.id).toBeGreaterThanOrEqual(1);
          expect(acik.length, sahne.id).toBeLessThanOrEqual(3);
          for (const x of acik.slice(0, 2)) gez(secimYap(s, x.id, B));
        } else if (sahne.sinav) for (const k of ['parlak', 'zayif'] as const) gez(sinavBitir(s, k, B));
        else gez(devam(s, B));
      };
      gez(baslat(p));
    }
  });

  it('seçenek ve sonuç metinleri yazım kurallarına uyar', () => {
    for (const s of B.sahneler) {
      for (const p of s.sayfalar) {
        expect(p, s.id).not.toMatch(/kurgu/i);
        expect(p.length, s.id).toBeLessThanOrEqual(320);
      }
      for (const x of s.secenekler ?? []) {
        expect(x.metin, `${s.id}/${x.id}`).not.toMatch(/Hasan/);
        expect(x.metin.length, `${s.id}/${x.id}`).toBeLessThanOrEqual(60);
        expect(x.sonuc, `${s.id}/${x.id}`).toBeTruthy();
        expect(x.sonuc!.length, `${s.id}/${x.id}`).toBeLessThanOrEqual(140);
      }
    }
  });

  it('son bölüm: kapanıştan sonra prolog biter, rektörlük başlar', () => {
    expect(CHAPTERS[CHAPTERS.length - 1].id).toBe('tubitak');
    expect(BOLUM_SAHNELERI.tubitak).toBe(B);
    let s: GameState = { ...newGame(0), chapter: CHAPTERS.length - 1 };
    s = yuru(IZ_YOLU, 'parlak', s);
    expect(aktifSahne(s)!.id).toBe('tubitak.kapanis_parlak');
    s = bolumBitir(s);
    expect(isRector(s)).toBe(true);
    expect(s.koleksiyon.hikaye.kapanis['tubitak.kapanis_parlak']).toBe(true);
    expect(s.koleksiyon.hikaye.sonYol?.secim['tubitak.giris']).toBe('dosyalar');
  });
});
