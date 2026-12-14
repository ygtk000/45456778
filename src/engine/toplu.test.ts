import Decimal from 'break_infinity.js';
import { describe, expect, it } from 'vitest';
import { buy, upgradeCost } from './game';
import { newGame } from './state';
import { topluOnizle, topluUygula } from './toplu';
import { RECTOR_CHAPTER } from '../data/rektor';
import { istasyonBedel, istasyonYukselt } from './kantin';
import { ISTASYONLAR } from '../data/isletme';

const imza = RECTOR_CHAPTER.upgrades[0];
const bilgiAdim = (s: ReturnType<typeof newGame>) => buy(s, imza);
const bilgiBedel = (s: ReturnType<typeof newGame>) => upgradeCost(imza, s.owned[imza.id] ?? 0);

describe('toplu alım', () => {
  it('×N önizlemesi, parası yetmese de N birimin toplam bedelini verir', () => {
    const s = { ...newGame(0), bilgi: new Decimal(0) };
    const o = topluOnizle(s, bilgiAdim, bilgiBedel, 'bilgi', 3);
    const beklenen = upgradeCost(imza, 0).add(upgradeCost(imza, 1)).add(upgradeCost(imza, 2));
    expect(o.adet).toBe(3);
    expect(o.bedel.eq(beklenen)).toBe(true);
    expect(o.yeter).toBe(false);
  });

  it('Maks, paranın yettiği en çok birimi sayar', () => {
    const iki = upgradeCost(imza, 0).add(upgradeCost(imza, 1));
    const s = { ...newGame(0), bilgi: iki.add(1) };
    const o = topluOnizle(s, bilgiAdim, bilgiBedel, 'bilgi', 'maks');
    expect(o.adet).toBe(2);
    expect(o.bedel.eq(iki)).toBe(true);
    expect(o.yeter).toBe(true);
  });

  it('Maks hiç birime yetmiyorsa tek birimin bedelini gösterir', () => {
    const s = { ...newGame(0), bilgi: new Decimal(1) };
    const o = topluOnizle(s, bilgiAdim, bilgiBedel, 'bilgi', 'maks');
    expect(o.adet).toBe(1);
    expect(o.yeter).toBe(false);
  });

  it('uygulama tek tek almakla aynı sonucu verir ve parayı aşmaz', () => {
    const s = { ...newGame(0), bilgi: new Decimal(1e14) };
    let tek = s;
    for (let i = 0; i < 4; i++) tek = buy(tek, imza);
    const r = topluUygula(s, bilgiAdim, 4);
    expect(r.adet).toBe(4);
    expect(r.state.owned[imza.id]).toBe(tek.owned[imza.id]);
    expect(r.state.bilgi.eq(tek.bilgi)).toBe(true);
    const cok = topluUygula(s, bilgiAdim, 1000);
    expect(cok.state.bilgi.gte(0)).toBe(true);
    expect(cok.adet).toBeLessThan(1000);
  });

  it('TL ile çalışan seviyelerde de toplam bedel doğrudur', () => {
    const d = ISTASYONLAR[0];
    const s0 = newGame(0);
    const s = { ...s0, tl: new Decimal(0), isletme: { ...s0.isletme, acik: { ...s0.isletme.acik, kantin: true } } };
    const sv = s.isletme.kantin.istasyon[d.id];
    const o = topluOnizle(s, (x) => istasyonYukselt(x, d.id), (x) => istasyonBedel(d, x.isletme.kantin.istasyon[d.id]), 'tl', 10);
    let toplam = 0;
    for (let k = 0; k < 10; k++) toplam += istasyonBedel(d, sv + k);
    expect(o.adet).toBe(10);
    expect(o.bedel.toNumber()).toBe(toplam);
  });

  it('tavana takılan seviye fazlasını saymaz', () => {
    let n = 0;
    const tavanli = (s: ReturnType<typeof newGame>) => (n >= 2 ? s : (n++, { ...s, tl: s.tl.sub(5) }));
    const s = { ...newGame(0), tl: new Decimal(1000) };
    const o = topluOnizle(s, tavanli, () => 5, 'tl', 100);
    expect(o.adet).toBe(2);
    expect(o.bedel.toNumber()).toBe(10);
  });
});
