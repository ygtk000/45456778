import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../prolog';
import { BOLUM_SAHNELERI, ICERIK_HAZIR } from '.';
import type { BolumHikaye, Sahne } from './tipler';
import { hikayeBaslat, prologuGec, secimYap } from '../../engine/hikaye';
import { baslangicProfilleri, bolumHatalari, butunYollar, yapiHatalari } from '../../engine/hikayeDogrula';
import { mirasKazanci } from '../../engine/miras';
import { isRector } from '../../engine/game';
import { GameState, newGame } from '../../engine/state';

describe('bölüm grafikleri', () => {
  it('her prolog bölümünün kaydı vardır, ICERIK_HAZIR yalnızca bilinen bölümleri sayar', () => {
    for (const c of CHAPTERS) expect(BOLUM_SAHNELERI[c.id], c.id).toBeDefined();
    for (const id of ICERIK_HAZIR) expect(BOLUM_SAHNELERI[id], id).toBeDefined();
  });

  for (const c of CHAPTERS) {
    it(`${c.id}: doğrulayıcı hata bulmaz`, () => {
      expect(bolumHatalari(BOLUM_SAHNELERI[c.id], ICERIK_HAZIR.includes(c.id))).toEqual([]);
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
      sg('k.sinav', { sinav: { id: 'k', tur: 'hafiza', parametre: {}, sonraki: { parlak: 'k.son1', yeterli: 'k.son1', zayif: 'k.son2' } } }),
      sg('k.son1', { cikis: true, kosul: { kademe: { sinav: 'k', kademe: ['parlak', 'yeterli'] } } }),
      sg('k.son2', { cikis: true }),
    ],
  };
}

const etiketler = (b: BolumHikaye) => bolumHatalari(b, false).map((h) => h.slice(0, h.indexOf(']') + 1));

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
    const iyi: GameState = {
      ...s0,
      miras: { ...s0.miras, agac: { kestirme: 8 } },
      vakif: { ...s0.vakif, agac: { 'kisa-yol': 6 } },
      hikaye: { ...s0.hikaye, iz: { merak: 10, disiplin: 10, cevre: 10, hirs: 10 } },
      koleksiyon: { ...s0.koleksiyon, hikaye: { ...s0.koleksiyon.hikaye, sonYol: { secim: {}, kademe: Object.fromEntries(
        CHAPTERS.map((c) => [c.id, 'parlak']),
      ) } } },
    };
    const r = prologuGec(iyi);
    expect(isRector(r)).toBe(true);
    expect(mirasKazanci(r)).toBe(0);
  });
});
