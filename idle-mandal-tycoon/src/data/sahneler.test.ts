import { describe, expect, it } from 'vitest';
import { SCENES, YEDEK_SAHNE } from './sahneler';

describe('sahne tıklama bölgeleri', () => {
  for (const [stage, scene] of [...Object.entries(SCENES), ['yedek', YEDEK_SAHNE] as const]) {
    it(`evre ${stage}: bölgeler görünür alanın içinde, kimlikler tekil`, () => {
      const { x0, x1, y0, y1 } = scene.alan;
      expect(x0).toBeGreaterThanOrEqual(0);
      expect(y0).toBeGreaterThanOrEqual(0);
      expect(x1).toBeLessThanOrEqual(100);
      expect(y1).toBeLessThanOrEqual(100);
      expect(x1).toBeGreaterThan(x0);
      expect(y1).toBeGreaterThan(y0);
      const ids = new Set<string>();
      for (const h of scene.hotspots) {
        expect(ids.has(h.id)).toBe(false);
        ids.add(h.id);
        expect(h.x).toBeGreaterThanOrEqual(0);
        expect(h.x + h.w).toBeLessThanOrEqual(100);
        expect(h.y).toBeGreaterThanOrEqual(0);
        expect(h.y + h.h).toBeLessThanOrEqual(100);
        if (h.action === 'tepki') expect(h.lines?.length).toBeGreaterThan(0);
      }
      expect(scene.hotspots.some((h) => h.action === 'tikla')).toBe(true);
    });
  }
});
