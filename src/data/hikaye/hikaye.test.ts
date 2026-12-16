import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../prolog';
import { BOLUM_SAHNELERI, BOLUM_TOHUMLARI, ICERIK_HAZIR } from '.';
import type { BolumHikaye, Sahne, SahneSinav } from './tipler';
import { aktifSahne, acikSecenekler, bolumBitir, devam, hikayeBaslat, kariyerBirikimi, secimYap, sinavBitir } from '../../engine/hikaye';
import { baslangicProfilleri, bolumHatalari, butunYollar, kureselKume, yapiHatalari } from '../../engine/hikayeDogrula';
import { mirasKazanci } from '../../engine/miras';
import { isRector } from '../../engine/game';
import { GameState, newGame } from '../../engine/state';

describe('bölüm grafikleri', () => {
  it('her prolog bölümünün kaydı vardır, ICERIK_HAZIR yalnızca bilinen bölümleri sayar', () => {
    for (const c of CHAPTERS) expect(BOLUM_SAHNELERI[c.id], c.id).toBeDefined();
    for (const id of ICERIK_HAZIR) expect(BOLUM_SAHNELERI[id], id).toBeDefined();
  });

  /**
   * Henüz yer tutucu olan bir bölümün bayrağını ya da sınavını okuyan koşul, o bölüm yazılana kadar
   * denetlenemez (bölümler paralel yazılır); bölüm `ICERIK_HAZIR`a girince denetim kendiliğinden döner.
   * Yalnız bilinen bir bölüm önekini atlar: yazım hatalı önek (ör. `lse.`) yine raporlanır.
   * Ortak tek kopya budur. Task 15'ten sonra sil.
   */
  const yazilmamisaBakar = (h: string) => {
    const m = /^\[olu-kosul\] .*: (?:bilinmeyen sınav |bayrak ")([a-z]+)\./.exec(h);
    return !!m && CHAPTERS.some((c) => c.id === m[1]) && !ICERIK_HAZIR.includes(m[1]);
  };

  for (const c of CHAPTERS) {
    it(`${c.id}: doğrulayıcı hata bulmaz`, () => {
      expect(bolumHatalari(BOLUM_SAHNELERI[c.id], ICERIK_HAZIR.includes(c.id), {
        ekProfiller: BOLUM_TOHUMLARI[c.id] ?? [],
        kuresel: kureselKume(Object.values(BOLUM_SAHNELERI)),
      }).filter((h) => !yazilmamisaBakar(h))).toEqual([]);
    });
  }

  it('yer tutucular da üç profille çıkışa varır', () => {
    for (const c of CHAPTERS) {
      for (const p of baslangicProfilleri()) {
        const y = butunYollar(BOLUM_SAHNELERI[c.id], p);
        expect(y.takilan, c.id).toEqual([]);
        expect(y.yollar, c.id).toBeGreaterThan(0);
      }
    }
  });
});

/* ---------------------------------------------------------------- Sahte bölümler */

const sg = (id: string, ek: Partial<Sahne> = {}): Sahne => ({ id, sayfalar: ['x'], ...ek });

/** Sağlam küçük bölüm: giriş -> seçim (a|b) -> sınav -> çıkış varyantları. */
function saglam(): BolumHikaye {
  return {
    bolum: 'k',
    giris: 'k.giris',
    kapanis: ['k.son1', 'k.son2'],
    sahneler: [
      sg('k.giris', { secenekler: [{ id: 'a', metin: 'A', sonraki: 'k.sinav' }, { id: 'b', metin: 'B', sonraki: 'k.sinav' }] }),
      sg('k.sinav', { sinav: { id: 'k.s1', tur: 'hafiza', parametre: {}, sonraki: { parlak: 'k.son1', yeterli: 'k.son1', zayif: 'k.son2' } } }),
      sg('k.son1', { cikis: true, kosul: { kademe: { sinav: 'k.s1', kademe: ['parlak', 'yeterli'] } } }),
      sg('k.son2', { cikis: true }),
    ],
  };
}

const etiketler2 = (b: BolumHikaye, hazir: boolean, ek: Parameters<typeof bolumHatalari>[2] = {}) =>
  bolumHatalari(b, hazir, ek).map((h) => h.slice(0, h.indexOf(']') + 1));
const etiketler = (b: BolumHikaye) => etiketler2(b, false);

describe('doğrulayıcı kendisi', () => {
  it('sağlam bölümde hata yok ve bütün yollar sayılır', () => {
    expect(bolumHatalari(saglam(), false)).toEqual([]);
    const y = butunYollar(saglam(), newGame(0));
    expect(y.yollar).toBe(6);
    expect(y.takilan).toEqual([]);
    expect([...y.ulasilan].sort()).toEqual(['k.giris', 'k.sinav', 'k.son1', 'k.son2']);
    expect(y.uzunluk).toEqual({ en: 3, cok: 3 });
  });

  it('sarkan referansı yakalar', () => {
    const b = saglam();
    b.sahneler[0].secenekler![0].sonraki = 'k.yok';
    expect(etiketler(b)).toContain('[sarkan]');
    const c = saglam();
    c.sahneler[1].sinav!.sonraki.zayif = 'k.yok';
    expect(etiketler(c)).toContain('[sarkan]');
  });

  it('çıkışsız (ölü uç) sahneyi yakalar', () => {
    const b = saglam();
    b.sahneler.splice(1, 0, sg('k.olu'));
    b.sahneler[0].secenekler![1].sonraki = 'k.olu';
    const e = etiketler(b);
    expect(e).toContain('[cikis-yolu]');
    expect(e).toContain('[takilan]');
  });

  it('erişilmeyen sahneyi ve seçilmeyen kapanışı yakalar', () => {
    const b = saglam();
    b.sahneler.push(sg('k.yetim', { sonraki: 'k.son1' }));
    expect(etiketler(b)).toContain('[erisilmez]');
    const c = saglam();
    delete c.sahneler[2].kosul; // ilk varyant her zaman uyar, ikincisi hiç seçilmez
    expect(etiketler(c)).toContain('[kapanis-secilmez]');
  });

  it('uzun sayfa ve uzun seçenek metnini yakalar (yalnızca içerik hazırsa)', () => {
    const b = saglam();
    b.sahneler[0].sayfalar = ['x'.repeat(321)];
    b.sahneler[0].secenekler![0].metin = 'y'.repeat(61);
    expect(bolumHatalari(b, false).some((h) => h.startsWith('[sayfa-uzun]'))).toBe(false);
    const e = bolumHatalari(b, true).map((h) => h.slice(0, h.indexOf(']') + 1));
    expect(e).toContain('[sayfa-uzun]');
    expect(e).toContain('[secenek-uzun]');
  });

  it('negatif bilgi etkisini yakalar', () => {
    const b = saglam();
    b.sahneler[0].secenekler![0].etki = { bilgi: -5 };
    expect(etiketler(b)).toContain('[bilgi-negatif]');
  });

  it('kimlik, önek, seçenek kimliği ve tek-çıkış kurallarını yakalar', () => {
    const b = saglam();
    b.sahneler.push(sg('k.son2', { cikis: true }));
    expect(etiketler(b)).toContain('[kimlik-tekil]');
    const c = saglam();
    c.sahneler[3].id = 'baska.son2';
    c.kapanis = ['k.son1', 'baska.son2'];
    expect(etiketler(c)).toContain('[onek]');
    const d = saglam();
    d.sahneler[0].secenekler![1].id = 'a';
    expect(etiketler(d)).toContain('[secenek-tekil]');
    const e = saglam();
    e.sahneler[0].sonraki = 'k.sinav';
    expect(etiketler(e)).toContain('[cikis-yolu]');
  });

  it('koşulsuz seçeneği olmayan sahneyi yakalar', () => {
    const b = saglam();
    for (const x of b.sahneler[0].secenekler!) x.kosul = { bayrak: ['yok'] };
    expect(etiketler(b)).toContain('[kilit]');
  });

  it('içerik hazırsa sayı kurallarını uygular', () => {
    const e = bolumHatalari(saglam(), true).map((h) => h.slice(0, h.indexOf(']') + 1));
    expect(e).toEqual(expect.arrayContaining(['[sahne-sayisi]', '[secimli-az]', '[kapanis-az]', '[yol-uzunlugu]']));
  });

  it('yapiHatalari döngüyü takılan sayar', () => {
    const b = saglam();
    b.sahneler[0].secenekler![0].sonraki = 'k.giris';
    expect(bolumHatalari(b, false).some((h) => h.startsWith('[takilan] döngü'))).toBe(true);
    expect(yapiHatalari(b)).toEqual([]);
  });
});


const sinavSahne = (id: string, hedef: string) =>
  sg(id, { sinav: { id: `${id}.sinav`, tur: 'hafiza', parametre: {}, sonraki: { parlak: hedef, yeterli: hedef, zayif: hedef } } });

describe('doğrulayıcı: ek kurallar ve sınırlar', () => {
  it('sınır aşılınca kesildi ve [sinir] bildirir', () => {
    expect(butunYollar(saglam(), newGame(0), 2).kesildi).toBe(true);
    expect(butunYollar(saglam(), newGame(0)).kesildi).toBe(false);
    expect(etiketler2(saglam(), false, { sinir: 2 })).toContain('[sinir]');
  });

  it('içerik hazırsa sınavsız bölüm [sinav-yok] alır', () => {
    const b: BolumHikaye = { bolum: 'k', giris: 'k.giris', kapanis: ['k.son'], sahneler: [sg('k.giris', { sonraki: 'k.son' }), sg('k.son', { cikis: true })] };
    expect(etiketler2(b, true)).toContain('[sinav-yok]');
    expect(etiketler2(b, false)).not.toContain('[sinav-yok]');
  });

  it('kapanış çıkış sahnesi değilse [kapanis-cikis]', () => {
    const b = saglam();
    b.kapanis = ['k.son1', 'k.sinav'];
    expect(etiketler(b)).toContain('[kapanis-cikis]');
  });

  it('çıkış kapanış listesinde değilse [cikis-kapanis-disi], kapanış dışı sahne koşulu [sahne-kosul]', () => {
    const b = saglam();
    b.kapanis = ['k.son1'];
    expect(etiketler(b)).toContain('[cikis-kapanis-disi]');
    const c = saglam();
    c.sahneler[1].kosul = { bayrak: ['x'] };
    expect(etiketler(c)).toContain('[sahne-kosul]');
  });

  /** n sahnelik düz zincir (son sahne çıkış, kapanış listesi 3 ad doldurmaz). */
  const zincir = (n: number): BolumHikaye => ({
    bolum: 'k', giris: 'k.s0', kapanis: [`k.s${n - 1}`],
    sahneler: Array.from({ length: n }, (_, i) => (i === n - 1 ? sg(`k.s${i}`, { cikis: true }) : sg(`k.s${i}`, { sonraki: `k.s${i + 1}` }))),
  });

  it('çok sahne [sahne-sayisi], uzun yol [yol-uzunlugu]', () => {
    expect(etiketler2(zincir(31), true)).toContain('[sahne-sayisi]');
    expect(etiketler2(zincir(13), true)).toContain('[yol-uzunlugu]');
    expect(butunYollar(zincir(13), newGame(0)).uzunluk).toEqual({ en: 13, cok: 13 });
  });

  it('koşullu zincir: merak profili bayrağı açar, sonraki seçim o bayrağa bağlıdır', () => {
    const b: BolumHikaye = {
      bolum: 'k', giris: 'k.giris', kapanis: ['k.son1', 'k.son2'],
      sahneler: [
        sg('k.giris', { secenekler: [
          { id: 'a', metin: 'A', kosul: { iz: { merak: 5 } }, etki: { bayrak: ['x'] }, sonraki: 'k.m1' },
          { id: 'b', metin: 'B', sonraki: 'k.m1' },
        ] }),
        sg('k.m1', { secenekler: [
          { id: 'c', metin: 'C', kosul: { bayrak: ['x'] }, sonraki: 'k.son1' },
          { id: 'd', metin: 'D', sonraki: 'k.son1' },
        ] }),
        sg('k.son1', { cikis: true, kosul: { bayrak: ['x'] } }),
        sg('k.son2', { cikis: true }),
      ],
    };
    const [notr, merak] = baslangicProfilleri();
    const yn = butunYollar(b, notr);
    const ym = butunYollar(b, merak);
    expect([...yn.ulasilan].sort()).toEqual(['k.giris', 'k.m1', 'k.son2']);
    expect(yn.acilan.has('k.m1/c')).toBe(false);
    expect([...ym.ulasilan].sort()).toEqual(['k.giris', 'k.m1', 'k.son1', 'k.son2']);
    expect(ym.acilan.has('k.m1/c')).toBe(true);
    expect(etiketler(b)).toEqual([]);
  });

  /** Önceki bölümden gelen tanıdığa bağlı seçenekli bölüm. */
  function tanidikli(): BolumHikaye {
    return {
      bolum: 'k', giris: 'k.giris', kapanis: ['k.son1', 'k.son2'],
      sahneler: [
        sg('k.giris', { secenekler: [
          { id: 'a', metin: 'A', sonraki: 'k.gizli' },
          { id: 'b', metin: 'B', kosul: { tanidik: { ogretmen: 1 } }, sonraki: 'k.ozel' },
        ] }),
        sg('k.gizli', { sonraki: 'k.son1' }),
        sg('k.ozel', { sonraki: 'k.son2' }),
        sg('k.son1', { cikis: true, kosul: { tanidik: { ogretmen: 1 } } }),
        sg('k.son2', { cikis: true }),
      ],
    };
  }

  it('önceki bölüm tohumu olmadan [erisilmez], tohumla temiz', () => {
    expect(etiketler2(tanidikli(), false)).toContain('[erisilmez]');
    expect(etiketler2(tanidikli(), false, { ekProfiller: [{ tanidik: { ogretmen: 1 } }] })).toEqual([]);
    expect(etiketler2(tanidikli(), true).includes('[olu-secenek]')).toBe(true);
    expect(etiketler2(tanidikli(), true, { ekProfiller: [{ tanidik: { ogretmen: 1 } }] }).includes('[olu-secenek]')).toBe(false);
  });

  it('[olu-kosul]: bilinmeyen sınav ve hiçbir yerde kurulmayan bayrak', () => {
    const b = saglam();
    b.sahneler[0].secenekler![0].kosul = { bayrak: ['hic'] };
    expect(etiketler(b)).toContain('[olu-kosul]');
    const c = saglam();
    c.sahneler[2].kosul = { kademe: { sinav: 'baska.s', kademe: ['parlak'] } };
    expect(etiketler(c)).toContain('[olu-kosul]');
    // Başka bölümde kurulan bayrak küresel kümeyle geçerlidir.
    const diger: BolumHikaye = { bolum: 'o', giris: 'o.g', kapanis: ['o.c'], sahneler: [
      sg('o.g', { secenekler: [{ id: 'a', metin: 'A', etki: { bayrak: ['hic'] }, sonraki: 'o.c' }] }), sg('o.c', { cikis: true }),
    ] };
    expect(yapiHatalari(b, kureselKume([b, diger])).some((x) => x.startsWith('[olu-kosul]'))).toBe(false);
  });

  it('[sinav-tekil]: bölümler arası yinelenen ve önekssiz sınav kimliği', () => {
    const a = saglam();
    const b2 = { ...saglam(), bolum: 'k' };
    expect(yapiHatalari(a, kureselKume([a, b2])).some((x) => x.startsWith('[sinav-tekil]'))).toBe(true);
    const c = saglam();
    c.sahneler[1].sinav!.id = 'baska.s1';
    expect(etiketler(c)).toContain('[sinav-tekil]');
  });

  it('[sinav-parametre]: sözleşmeye uymayan sınav parametresi', () => {
    const b = saglam();
    expect(yapiHatalari(b).some((x) => x.startsWith('[sinav-parametre]'))).toBe(false);
    b.sahneler[1].sinav = { ...b.sahneler[1].sinav!, tur: 'cokluSecim', parametre: { havuz: 'universite' } } as unknown as SahneSinav;
    expect(yapiHatalari(b).filter((x) => x.startsWith('[sinav-parametre]'))).toEqual(['[sinav-parametre] k.sinav: havuz: "lise" ya da "newcastle" olmalı']);
    b.sahneler[1].sinav = { ...b.sahneler[1].sinav!, tur: 'sicaklik', parametre: { hedefler: 'd2-tem' } } as unknown as SahneSinav;
    expect(etiketler(b)).toContain('[sinav-parametre]');
  });

  it('boş seçenek dizisinin iletisi açık', () => {
    const b = saglam();
    b.sahneler[0].secenekler = [];
    expect(yapiHatalari(b).find((x) => x.startsWith('[kilit]'))).toContain('boş dizi');
  });

  it('yoğun bölüm (25 sahne, 5 seçenek, 2 sınav) beş saniyenin çok altında biter', () => {
    const sahneler: Sahne[] = [];
    for (let i = 0; i < 24; i++) {
      const id = `k.s${i}`;
      const sonra = `k.s${i + 1}`;
      if (i === 8 || i === 16) sahneler.push(sinavSahne(id, sonra));
      else sahneler.push(sg(id, { secenekler: [0, 1, 2, 3, 4].map((j) => ({ id: `o${j}`, metin: 'M', etki: { iz: { merak: j % 3 } }, sonraki: sonra })) }));
    }
    sahneler.push(sg('k.s24', { cikis: true }));
    const b: BolumHikaye = { bolum: 'k', giris: 'k.s0', kapanis: ['k.s24'], sahneler };
    const t0 = Date.now();
    const y = butunYollar(b, newGame(0));
    expect(Date.now() - t0).toBeLessThan(2000);
    expect(y.takilan).toEqual([]);
    expect(y.kesildi).toBe(false);
    expect(y.yollar).toBeGreaterThan(1e12);
    expect(y.uzunluk).toEqual({ en: 25, cok: 25 });
  });
});

/* ---------------------------------------------------------------- Motor kuralları */

describe('Bilgi tabanı ve Kestirme + Kısa yol', () => {
  it('negatif bilgi etkisi Bilgiyi 0\'ın altına indirmez', () => {
    const b: BolumHikaye = {
      bolum: 'k', giris: 'k.giris', kapanis: ['k.son'],
      sahneler: [
        sg('k.giris', { secenekler: [{ id: 'a', metin: 'A', etki: { bilgi: -50 }, sonraki: 'k.son' }] }),
        sg('k.son', { cikis: true }),
      ],
    };
    const s0 = newGame(0);
    const s: GameState = hikayeBaslat({ ...s0, bilgi: s0.bilgi.mul(0).add(10) }, b);
    const r = secimYap(s, 'a', b);
    expect(r.bilgi.toNumber()).toBe(0);
    expect(r.hikaye.bolumBilgi).toBe(0);
  });

  it('prologu en iyi yoldan geçen taze oyun, Kestirme ve Kısa yol en üstteyken de MP kazanmaz', () => {
    const s0 = newGame(0);
    let s: GameState = {
      ...s0,
      miras: { ...s0.miras, agac: { kestirme: 8 } },
      vakif: { ...s0.vakif, agac: { 'kisa-yol': 6 } },
      hikaye: { ...s0.hikaye, iz: { merak: 10, disiplin: 10, cevre: 10, hirs: 10 } },
    };
    // Gerçek sınavların hepsi parlak; her seçimde kariyer birikimini (Bilgi) en çok artıran açık seçenek.
    const puan = (g: GameState) => kariyerBirikimi(g).bilgi;
    for (let adim = 0; adim < 5000 && !isRector(s); adim++) {
      let g = s;
      if (!aktifSahne(g)) g = hikayeBaslat(g);
      const sahne = aktifSahne(g)!;
      if (sahne.cikis) g = bolumBitir(g);
      else if (sahne.secenekler?.length) {
        const en = acikSecenekler(g, sahne)
          .map((x) => secimYap(g, x.id))
          .reduce((a, b) => (puan(b) > puan(a) ? b : a));
        g = en;
      } else if (sahne.sinav) g = sinavBitir(g, 'parlak');
      else g = devam(g);
      expect(g).not.toBe(s);
      s = g;
    }
    expect(isRector(s)).toBe(true);
    expect(mirasKazanci(s)).toBe(0);
  });
});
