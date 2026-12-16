import { describe, expect, it } from 'vitest';
import { SAYAC_BASLA, sayacAdimi } from './sesYardim';

describe('sayaç tıkırtısı', () => {
  it('son saniyelere kadar susar, son 3 saniyede yarım saniyede bir tıkırdar', () => {
    expect(sayacAdimi(30)).toBeNull();
    expect(sayacAdimi(SAYAC_BASLA + 0.1)).toBeNull();
    expect(sayacAdimi(4.6)).toBe(sayacAdimi(4.1));
    expect(sayacAdimi(4.1)).not.toBe(sayacAdimi(3.9));
    expect(sayacAdimi(2.9)).not.toBe(sayacAdimi(2.4));
    expect(sayacAdimi(0)).toBeNull();
  });
});
