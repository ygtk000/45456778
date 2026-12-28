import { describe, expect, it } from 'vitest';
import { ISLETMELER } from '../data/isletme';
import { CHAPTERS } from '../data/prolog';
import { BOLUM_TONU, ISLETME_TONU, REKTORLUK_TONU, mekanTonu } from './tema';

describe('mekân tonu', () => {
  it('her prolog bölümünün kendi tonu var', () => {
    expect(Object.keys(BOLUM_TONU).sort()).toEqual(CHAPTERS.map((c) => c.id).sort());
    CHAPTERS.forEach((c, i) => expect(mekanTonu({ chapter: i, mekan: 'rektorluk' })).toBe(BOLUM_TONU[c.id]));
  });
  it('rektörlükte bulunulan mekânın tonu gelir', () => {
    const r = CHAPTERS.length;
    expect(mekanTonu({ chapter: r, mekan: 'rektorluk' })).toBe(REKTORLUK_TONU);
    for (const i of ISLETMELER) expect(mekanTonu({ chapter: r, mekan: i.id })).toBe(ISLETME_TONU[i.id]);
  });
  it('şeritteki mekânların tonları birbirinden ayrılır', () => {
    const h = [REKTORLUK_TONU, ...Object.values(ISLETME_TONU)].map((t) => t.h);
    for (const a of h) for (const b of h) if (a !== b) expect(Math.min(Math.abs(a - b), 360 - Math.abs(a - b))).toBeGreaterThanOrEqual(20);
    expect(new Set(h).size).toBe(h.length);
  });
});
