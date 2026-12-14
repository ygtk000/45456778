import { describe, expect, it } from 'vitest';
import { GIRIS_KILIDI_MS, girisKilitli } from './girisKilidi';

describe('giriş kilidi', () => {
  it('yeni kartın ilk 300 ms içindeki dokunuşu yok sayılır', () => {
    expect(GIRIS_KILIDI_MS).toBe(300);
    expect(girisKilitli(1000, 1000)).toBe(true);
    expect(girisKilitli(1000, 1299)).toBe(true);
    expect(girisKilitli(1000, 1300)).toBe(false);
    expect(girisKilitli(1000, 5000)).toBe(false);
  });
});
