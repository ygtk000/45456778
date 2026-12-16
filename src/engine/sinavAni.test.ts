import { describe, expect, it } from 'vitest';
import {
  HAKEM_ESLESMELERI, LISE_SORULARI, MEVZUAT_TASLAKLARI, NEWCASTLE_JURI, ODTU_HEDEFLERI, SABANCI_GUNDEMLERI, TUBITAK_SETLERI,
} from '../data/hikaye/sinav';
import {
  BUTCE_IPUCU_TABAN, BUTCE_PROJE_TAVAN, butceHazirla, butceKademe, celiskiMi, cokluSecimHazirla, cokluSecimKademe, eslestirHazirla, eslestirKademe, firinSicakligi,
  hafizaHazirla, hafizaKademe, mevzuatHazirla, mevzuatKademe, savunmaHazirla, savunmaKademe, sicaklikHazirla, sicaklikKademe,
  SIZAN_ADET, siralaHazirla, siralaKademe, sinavParametreHatalari, sizanSoruVar, tohumu, TUBITAK_DEFNE, TUBITAK_LISTE,
  tubitakButceUyarla,
} from './sinavAni';
import { INGILIZCE_EK_SURE, savunmaUyarla, sicaklikMetni } from './sinavAni';

describe('sınav anı: parametre → havuz → kademe', () => {
  it('tohum: parametredeki önce, yoksa yedek', () => {
    expect(tohumu({ tohum: 7 }, 99)).toBe(7);
    expect(tohumu({}, 99)).toBe(99);
    expect(tohumu(undefined, 99)).toBe(99);
  });

  it('hafıza: aynı tohum aynı dizi; disiplin gösterimi uzatır; kademe hedefe oranla', () => {
    const a = hafizaHazirla({ hedef: 8 }, 42, 0);
    expect(hafizaHazirla({ hedef: 8 }, 42, 0)).toEqual(a);
    expect(a.dizi).toHaveLength(8);
    expect(a.parcalar).toHaveLength(6);
    a.dizi.forEach((x, i) => {
      expect(a.parcalar).toContain(x);
      if (i) expect(x).not.toBe(a.dizi[i - 1]);
    });
    expect(hafizaHazirla({ hedef: 8 }, 42, 10).gosterimMs).toBeGreaterThan(a.gosterimMs);
    expect(hafizaKademe(8, 8)).toBe('parlak');
    expect(hafizaKademe(4, 8)).toBe('yeterli');
    expect(hafizaKademe(0, 8)).toBe('zayif');
  });

  it('çoktan seçmeli: havuz seçimi, adet, karışık şıklar, dersler sırayla, disiplinle süre', () => {
    const l = cokluSecimHazirla({ havuz: 'lise', adet: 6 }, 3, 0);
    expect(l.sorular).toHaveLength(6);
    expect(l.sorular.slice(0, 3).map((s) => s.ders).sort()).toEqual(['fizik', 'matematik', 'turkce']);
    for (const s of l.sorular) {
      const asil = LISE_SORULARI.find((x) => x.id === s.id)!;
      expect(s.siklar[s.dogruIndeks]).toEqual(asil.siklar.find((k) => k.dogru));
    }
    expect(cokluSecimHazirla({ havuz: 'lise', adet: 6 }, 3, 10).sure).toBeGreaterThan(l.sure);
    const n = cokluSecimHazirla({ havuz: 'newcastle', adet: 99 }, 3, 0);
    expect(n.sorular).toHaveLength(NEWCASTLE_JURI.length);
    expect(cokluSecimKademe(6, 0, 6)).toBe('parlak');
    expect(cokluSecimKademe(3, 4, 6)).toBe('zayif');
  });

  it('sızan soru (R21): zarf açıldıysa lise.sinav\'da üç soru işaretli, işaretlilerden tam biri yanlış; deterministik', () => {
    expect(sizanSoruVar('lise.sinav', ['lise.zarf_acildi'])).toBe(true);
    expect(sizanSoruVar('lise.sinav', [])).toBe(false);
    expect(sizanSoruVar('lise.sinav2', ['lise.zarf_acildi'])).toBe(false);
    for (const tohum of [1, 7, 42, 99999]) {
      const p = { havuz: 'lise', adet: 20, sure: 90 } as const;
      const l = cokluSecimHazirla(p, tohum, 0, false, true);
      const isaretli = l.sorular.filter((s) => s.isaret !== undefined);
      expect(isaretli).toHaveLength(SIZAN_ADET);
      expect(isaretli.filter((s) => s.isaret !== s.dogruIndeks)).toHaveLength(1);
      for (const s of isaretli) expect(s.isaret).toBeLessThan(s.siklar.length);
      expect(cokluSecimHazirla(p, tohum, 0, false, true)).toEqual(l);
      // İşaretsiz hazırlıkla aynı sorular ve şıklar; yalnız işaret eklenir.
      const duz = cokluSecimHazirla(p, tohum, 0);
      expect(duz.sorular.every((s) => s.isaret === undefined)).toBe(true);
      expect(l.sorular.map(({ isaret: _i, ...s }) => s)).toEqual(duz.sorular);
    }
  });

  it('şıklar tohumla karışır: bütün sorularda doğru cevap aynı yerde durmaz', () => {
    const l = cokluSecimHazirla({ havuz: 'lise', adet: 20 }, 11, 0);
    expect(new Set(l.sorular.map((s) => s.dogruIndeks)).size).toBeGreaterThan(1);
  });

  it('savunma: soru başına sınır disiplinle uzar; geç cevap yarım', () => {
    const s = savunmaHazirla({ adet: 3, sure: 10 }, 5, 0);
    expect(s.sinir).toBe(10);
    expect(savunmaHazirla({ adet: 3, sure: 10 }, 5, 5).sinir).toBe(13);
    expect(savunmaKademe([{ dogru: true, sure: 3 }, { dogru: true, sure: 4 }, { dogru: true, sure: 15 }], 10)).toBe('parlak');
    expect(savunmaKademe([{ dogru: true, sure: 13 }, { dogru: true, sure: 14 }, { dogru: false, sure: 2 }], 10)).toBe('zayif');
  });

  it('sıcaklık: hedefler id ya da tohumla; disiplin toleransı genişletir; fırın hedefe tırmanır', () => {
    const h = sicaklikHazirla({ hedefler: ['d2-tem'] }, 1, 10);
    expect(h.turlar.map((t) => t.id)).toEqual(['d2-tem']);
    expect(h.turlar[0].etkinTolerans).toBeCloseTo(8 * 1.6);
    expect(sicaklikHazirla({ adet: 3 }, 1, 0).turlar).toHaveLength(3);
    // Newcastle fırını yalnız kimlikle seçilir; tohumlu seçim ODTÜ havuzunda kalır.
    expect(sicaklikHazirla({ hedefler: ['newcastle-alumina'] }, 1, 0).turlar.map((x) => [x.hedef, x.etkinTolerans])).toEqual([[1450, 40]]);
    expect(sinavParametreHatalari('sicaklik', { hedefler: ['newcastle-alumina'], sure: 15 })).toEqual([]);
    for (let tohum = 0; tohum < 50; tohum++) {
      expect(sicaklikHazirla({ adet: ODTU_HEDEFLERI.length }, tohum, 0).turlar.every((x) => ODTU_HEDEFLERI.some((o) => o.id === x.id))).toBe(true);
    }
    const t = ODTU_HEDEFLERI[0];
    expect(firinSicakligi(t, 14, 0)).toBe(20);
    expect(firinSicakligi(t, 14, 14)).toBeGreaterThan(t.hedef);
    // Monoton artar.
    let once = -Infinity;
    for (let x = 0; x <= 14; x += 0.5) {
      const v = firinSicakligi(t, 14, x);
      expect(v).toBeGreaterThanOrEqual(once);
      once = v;
    }
    const tur = [{ hedef: 845, etkinTolerans: 10 }];
    expect(sicaklikKademe(tur, [848])).toBe('parlak');
    expect(sicaklikKademe(tur, [900])).toBe('zayif');
    expect(sicaklikKademe(tur, [])).toBe('zayif');
  });

  it('eşleştirme: adet çift, düzeltmeler karışık ama aynı küme', () => {
    const e = eslestirHazirla({ adet: 5 }, 9, 0);
    expect(e.ciftler).toHaveLength(5);
    expect(e.duzeltmeler.map((x) => x.id).sort()).toEqual(e.ciftler.map((x) => x.id).sort());
    expect(e.duzeltmeler.map((x) => x.id)).not.toEqual(e.ciftler.map((x) => x.id));
    expect(e.ciftler.every((c) => HAKEM_ESLESMELERI.includes(c))).toBe(true);
    expect(eslestirKademe(5, 5)).toBe('parlak');
    expect(eslestirKademe(2, 5)).toBe('zayif');
  });

  it('sıralama: set id ile, gösterim doğru sıradan farklı; doğru sıra parlak', () => {
    const s = siralaHazirla({ set: 'g2' }, 0, 0);
    expect(s.set.id).toBe('g2');
    expect(s.gosterim.map((m) => m.id)).not.toEqual(s.set.maddeler.map((m) => m.id));
    expect(siralaKademe(s.set, s.set.maddeler.map((m) => m.id))).toBe('parlak');
    expect(siralaKademe(s.set, [...s.set.maddeler].reverse().map((m) => m.id))).toBe('zayif');
    expect(SABANCI_GUNDEMLERI).toContain(siralaHazirla({}, 12345, 0).set);
  });

  it('mevzuat: çift işaretleme; yanlış çift yarım götürür, tekrar sayılmaz', () => {
    const { taslak } = mevzuatHazirla({ taslak: 'y1' }, 0, 0);
    expect(taslak).toBe(MEVZUAT_TASLAKLARI[0]);
    expect(celiskiMi(taslak, 3, 1)).toBe(true);
    expect(celiskiMi(taslak, 1, 2)).toBe(false);
    expect(mevzuatKademe(taslak, taslak.celiskiler)).toBe('parlak');
    expect(mevzuatKademe(taslak, [[1, 3], [3, 1], [4, 5]])).toBe('yeterli');
    expect(mevzuatKademe(taslak, [[1, 3], [1, 2], [2, 4]])).toBe('zayif');
  });

  it('bütçe: set seçimi, karışık projeler; kaliteye göre dağıtım parlak, tersi zayıf', () => {
    const b = butceHazirla({ set: 'p1' }, 4, 0);
    expect(b.set).toBe(TUBITAK_SETLERI[0]);
    expect(b.projeler).toHaveLength(6);
    const sira = [...b.projeler].sort((x, y) => y.kalite - x.kalite);
    const iyi = b.projeler.map((p) => (p === sira[0] ? 4 : p === sira[1] ? 4 : p === sira[2] ? 2 : 0));
    const kotu = b.projeler.map((p) => (p === sira[5] ? 4 : p === sira[4] ? 4 : p === sira[3] ? 2 : 0));
    expect(butceKademe(b.projeler, iyi)).toBe('parlak');
    expect(butceKademe(b.projeler, kotu)).toBe('zayif');
    expect(butceKademe(b.projeler, [0, 0, 0, 0, 0, 0])).toBe('zayif');
  });
});

describe('sinavParametreHatalari', () => {
  it('geçerli parametrelerde hata yok', () => {
    expect(sinavParametreHatalari('hafiza', {})).toEqual([]);
    expect(sinavParametreHatalari('hafiza', { havuz: 'eskisehir', hedef: 8, gosterim: 0.9, tohum: 3 })).toEqual([]);
    expect(sinavParametreHatalari('cokluSecim', { havuz: 'newcastle', adet: 4, sure: 40 })).toEqual([]);
    expect(sinavParametreHatalari('sicaklik', { hedefler: ['1045-ost', 'd2-tem'] })).toEqual([]);
    expect(sinavParametreHatalari('sirala', { set: 'g2' })).toEqual([]);
    expect(sinavParametreHatalari('mevzuat', { taslak: 'y1' })).toEqual([]);
    expect(sinavParametreHatalari('butce', { set: 'p3', sure: 60 })).toEqual([]);
  });

  it('eksik, bilinmeyen ve tipi yanlış alanları bildirir', () => {
    expect(sinavParametreHatalari('cokluSecim', {})).toEqual(['havuz: "lise" ya da "newcastle" olmalı']);
    expect(sinavParametreHatalari('hafiza', { hedef: 2, renk: 'mavi' })).toEqual(['hedef: 3–12 arası tam sayı olmalı', 'bilinmeyen alan: renk']);
    expect(sinavParametreHatalari('sicaklik', { hedefler: '1045-ost' })).toEqual(['hedefler: SICAKLIK_HEDEFLERI kimliklerinden oluşan dizi olmalı']);
    expect(sinavParametreHatalari('sicaklik', { hedefler: ['yok'] })).toEqual(['hedefler: bilinmeyen hedef yok']);
    expect(sinavParametreHatalari('sirala', { set: 'g9' })).toEqual(['set: bilinmeyen gündem seti g9']);
    expect(sinavParametreHatalari('mevzuat', { taslak: 'y9', sure: -1 })).toEqual(['taslak: bilinmeyen taslak y9', 'sure: pozitif sayı olmalı']);
    expect(sinavParametreHatalari('savunma', { tohum: 'a' })).toEqual(['tohum: sonlu sayı olmalı']);
    expect(sinavParametreHatalari('butce', null)).toEqual(['parametre nesne olmalı']);
  });

  it('sicaklik.hedefler dizi değilse hazırlık çökmez, tohumla seçer', () => {
    const h = sicaklikHazirla({ hedefler: 'x' as unknown as string[], adet: 2 }, 1, 0);
    expect(h.turlar).toHaveLength(2);
  });
});

describe('Newcastle: bayrağa bağlı savunma ve fırın metinleri', () => {
  const taban = savunmaHazirla({ adet: 8, sure: 10 }, 11, 0);

  it('bayrak yoksa savunma değişmez; aynı girdi aynı sınav', () => {
    expect(savunmaUyarla(taban, [], 11)).toEqual(taban);
    const b = ['newcastle.veri_temizligi', 'newcastle.pub_quiz', 'odtu.ingilizce_kursu'];
    expect(savunmaUyarla(taban, b, 11)).toEqual(savunmaUyarla(taban, b, 11));
  });

  it('İngilizce kursu: soru başına süre +2 sn', () => {
    expect(INGILIZCE_EK_SURE).toBe(2);
    expect(savunmaUyarla(taban, ['odtu.ingilizce_kursu'], 11).sinir).toBe(taban.sinir + 2);
  });

  it('veri temizliği: son soru "aykırı değerler", üç cevabın üçü de zayıf', () => {
    const h = savunmaUyarla(taban, ['newcastle.veri_temizligi'], 11);
    expect(h.sorular).toHaveLength(8);
    const son = h.sorular[7];
    expect(son.id).toBe('j-aykiri');
    expect(son.siklar).toHaveLength(3);
    expect(son.dogruIndeks).toBe(-1);
    expect(h.sorular.slice(0, 7)).toEqual(taban.sorular.slice(0, 7));
    // aykiri_bolum da olsa veri temizliği ağır basar.
    expect(savunmaUyarla(taban, ['newcastle.veri_temizligi', 'newcastle.aykiri_bolum'], 11).sorular[7].dogruIndeks).toBe(-1);
  });

  it('aykırı bölüm: aynı sorunun iyi cevabı vardır', () => {
    const son = savunmaUyarla(taban, ['newcastle.aykiri_bolum'], 11).sorular[7];
    expect(son.id).toBe('j-aykiri');
    expect(son.siklar[son.dogruIndeks].metin).toMatch(/ayrı tartıştım/);
  });

  it('pub quiz: ilk soru İngilizce bir deyim; soru kimlikleri tekil', () => {
    const h = savunmaUyarla(taban, ['newcastle.pub_quiz', 'newcastle.aykiri_bolum'], 11);
    expect(h.sorular[0].id).toBe('j-deyim');
    expect(h.sorular[0].soru).toMatch(/proof of the pudding/);
    expect(h.sorular[0].siklar[h.sorular[0].dogruIndeks].metin).toMatch(/Asıl kanıt/);
    expect(new Set(h.sorular.map((x) => x.id)).size).toBe(8);
  });

  it('fırın metinleri: Newcastle hedefi kendi başlığını ve düğmesini getirir, ODTÜ varsayılanda kalır', () => {
    expect(sicaklikMetni({ hedefler: ['newcastle-alumina'] })).toEqual({
      baslik: 'İlk ateşleme',
      nasil: expect.stringMatching(/fırını kapat/),
      eylem: 'Fırını kapat',
    });
    expect(sicaklikMetni({ hedefler: [ODTU_HEDEFLERI[0].id] })).toEqual({ baslik: undefined, nasil: undefined, eylem: undefined });
    expect(sicaklikMetni({ adet: 2 })).toEqual({ baslik: undefined, nasil: undefined, eylem: undefined });
  });
});

describe('TÜBİTAK bütçe paneli uyarlaması (defter 4.4)', () => {
  const taban = (tohum = 4) => butceHazirla({ set: 'p1' }, tohum, 0);

  it('uyarlamasız panelde bütün ipuçları açık, kilit yok', () => {
    const b = taban();
    expect(b.acik.every(Boolean)).toBe(true);
    expect(b.kilitli).toEqual([0, 0, 0, 0, 0, 0]);
  });

  it('açık ipucu: taban 2, her 3 disiplin bir, hazırlık bir; en çok 6', () => {
    const acik = (d: number, h: boolean) => tubitakButceUyarla(taban(), [], d, h, 4).acik.filter(Boolean).length;
    expect(acik(0, false)).toBe(BUTCE_IPUCU_TABAN);
    expect(acik(2, false)).toBe(2);
    expect(acik(3, false)).toBe(3);
    expect(acik(6, true)).toBe(5);
    expect(acik(12, true)).toBe(6);
    // Hangi ipuçlarının açık olduğu tohuma bağlıdır ama sabittir.
    expect(tubitakButceUyarla(taban(9), [], 3, false, 9).acik).toEqual(tubitakButceUyarla(taban(9), [], 3, false, 9).acik);
  });

  it("revizyon: Dr. Yalın'ın projesi revizyonlu haliyle ve ipucu açık gelir", () => {
    for (const t of [1, 2, 3, 4, 5]) {
      const b = tubitakButceUyarla(taban(t), ['tubitak.revizyon'], 0, false, t);
      const i = b.projeler.findIndex((p) => p.id === TUBITAK_DEFNE.proje);
      expect(b.projeler[i].baslik).toBe(TUBITAK_DEFNE.baslik);
      expect(b.acik[i]).toBe(true);
    }
    const yok = tubitakButceUyarla(taban(), [], 0, false, 4);
    expect(yok.projeler.some((p) => p.baslik === TUBITAK_DEFNE.baslik)).toBe(false);
  });

  it('destek sırası: 8 birim listeden kilitli; en iyi oyun yeterli, kötü oyun zayıf', () => {
    const b = tubitakButceUyarla(taban(), ['tubitak.destek_sirasi'], 10, true, 4);
    expect(b.kilitli.reduce((a, x) => a + x, 0)).toBe(8);
    expect(Object.values(TUBITAK_LISTE).reduce((a, x) => a + x, 0)).toBe(8);
    const ile = (id: string, n: number) => b.projeler.map((p, i) => b.kilitli[i] + (p.id === id ? n : 0));
    // Kalan iki birimin her yerleşimi en çok "yeterli" verir.
    for (const p of b.projeler) {
      if (b.kilitli[b.projeler.indexOf(p)] + 2 > BUTCE_PROJE_TAVAN) continue;
      expect(butceKademe(b.projeler, ile(p.id, 2))).not.toBe('parlak');
    }
    expect(butceKademe(b.projeler, ile('bor', 2))).toBe('yeterli');
    expect(butceKademe(b.projeler, ile('kuantum', 2))).toBe('zayif');
  });
});
