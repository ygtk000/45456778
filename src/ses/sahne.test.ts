import { describe, expect, it } from 'vitest';
import { ISLETMELER } from '../data/isletme';
import { CHAPTERS } from '../data/prolog';
import { MUZIKLER, tabanMuzik } from './sahne';
import { yedekMuzik } from './tipler';

const REKTOR = CHAPTERS.length;

describe('taban müzik seçimi', () => {
  it('prologda her bölüm kendi müziğini ister; kayıtlı mekân önemsizdir', () => {
    CHAPTERS.forEach((c, i) => {
      expect(tabanMuzik({ chapter: i, mekan: 'rektorluk' })).toBe(`bolum-${c.id}`);
      expect(tabanMuzik({ chapter: i, mekan: 'kantin' })).toBe(`bolum-${c.id}`);
    });
  });

  it('rektörlükte bulunulan mekânın müziği seçilir', () => {
    expect(tabanMuzik({ chapter: REKTOR, mekan: 'rektorluk' })).toBe('rektorluk');
    for (const i of ISLETMELER) expect(tabanMuzik({ chapter: REKTOR, mekan: i.id })).toBe(`isletme-${i.id}`);
  });

  it('anılardan okunan bölüm girişi o bölümün müziğini açar; başka sahneler tabanı değiştirmez', () => {
    const s = { chapter: REKTOR, mekan: 'arsa' as const };
    expect(tabanMuzik(s, 'odtu:intro')).toBe('bolum-odtu');
    for (const k of [null, 'rektor:intro', 'isletme:kantin', 'hayat:2', 'vakif:1']) expect(tabanMuzik(s, k)).toBe('isletme-arsa');
  });
});

describe('müzik listesi', () => {
  it('bütün bölümleri ve işletmeleri bir kez içerir, seçilen her ad listededir', () => {
    expect(new Set(MUZIKLER).size).toBe(MUZIKLER.length);
    expect(MUZIKLER.length).toBe(5 + CHAPTERS.length + ISLETMELER.length);
    CHAPTERS.forEach((_, i) => expect(MUZIKLER).toContain(tabanMuzik({ chapter: i, mekan: 'rektorluk' })));
    for (const i of ISLETMELER) expect(MUZIKLER).toContain(tabanMuzik({ chapter: REKTOR, mekan: i.id }));
  });

  it('bölüm prologa, işletme rektörlüğe düşer; sabit sahnelerin yedeği yoktur', () => {
    expect(yedekMuzik('bolum-lise')).toBe('prolog');
    expect(yedekMuzik('isletme-uzay')).toBe('rektorluk');
    for (const m of ['prolog', 'rektorluk', 'golge', 'sinav', 'minigame'] as const) expect(yedekMuzik(m)).toBeNull();
  });
});
