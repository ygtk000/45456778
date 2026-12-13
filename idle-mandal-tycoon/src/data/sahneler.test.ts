import { describe, expect, it } from 'vitest';
import { SCENES } from './sahneler';

describe('sahne tıklama bölgeleri', () => {
  for (const [stage, scene] of Object.entries(SCENES)) {
    it(`evre ${stage}: bölgeler görünür alanın içinde, kimlikler tekil`, () => {
      expect(scene.top).toBeGreaterThanOrEqual(0);
      expect(scene.bottom).toBeLessThanOrEqual(100);
      expect(scene.bottom).toBeGreaterThan(scene.top);
      const ids = new Set<string>();
      for (const h of scene.hotspots) {
        expect(ids.has(h.id)).toBe(false);
        ids.add(h.id);
        expect(h.x).toBeGreaterThanOrEqual(0);
        expect(h.x + h.w).toBeLessThanOrEqual(100);
        expect(h.y).toBeGreaterThanOrEqual(scene.top);
        expect(h.y + h.h).toBeLessThanOrEqual(scene.bottom);
        if (h.action === 'tepki') expect(h.lines?.length).toBeGreaterThan(0);
      }
      expect(scene.hotspots.some((h) => h.action === 'tikla')).toBe(true);
    });
  }
});
