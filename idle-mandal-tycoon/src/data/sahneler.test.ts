import { describe, expect, it } from 'vitest';
import { CHAPTERS } from './prolog';
import { RECTOR_CHAPTER } from './rektor';
import { NesneDurum, ODA_SAHNELERI, SCENES, YEDEK_SAHNE } from './sahneler';

const DOSYALAR = new Set(Object.keys(import.meta.glob('../assets/katman/*/*.webp')));
const existsSync = (yol: string) => DOSYALAR.has(yol);
const YUKSELTMELER = new Set([...CHAPTERS, RECTOR_CHAPTER].flatMap((c) => c.upgrades.map((u) => u.id)));

const DURUMLAR: NesneDurum[] = [
  { lambaAcik: true, bekleyen: { inbox: 0, telefon: 0, takvim: 0 } },
  { lambaAcik: false, bekleyen: { inbox: 1, telefon: 2, takvim: 1 } },
  { lambaAcik: true, bekleyen: { inbox: 5, telefon: 0, takvim: 0 } },
];

describe('sahneler', () => {
  for (const [stage, scene] of [...Object.entries(SCENES), ['yedek', YEDEK_SAHNE] as const]) {
    it(`evre ${stage}: bölgeler çerçevenin içinde, kimlikler tekil`, () => {
      const { x0, x1, y0, y1 } = scene.alan;
      expect(x0).toBeGreaterThanOrEqual(0);
      expect(y0).toBeGreaterThanOrEqual(0);
      expect(x1).toBeLessThanOrEqual(100);
      expect(y1).toBeLessThanOrEqual(100);
      expect(x1).toBeGreaterThan(x0);
      expect(y1).toBeGreaterThan(y0);
      const ids = new Set<string>();
      for (const h of [...scene.hotspots, ...(scene.nesneler ?? [])]) {
        expect(ids.has(h.id)).toBe(false);
        ids.add(h.id);
        if (h.action === 'tepki') expect(h.lines?.length).toBeGreaterThan(0);
      }
      for (const h of scene.hotspots) {
        expect(h.x).toBeGreaterThanOrEqual(0);
        expect(h.x + h.w).toBeLessThanOrEqual(100);
        expect(h.y).toBeGreaterThanOrEqual(0);
        expect(h.y + h.h).toBeLessThanOrEqual(100);
      }
      expect(scene.hotspots.some((h) => h.action === 'tikla')).toBe(true);
    });
  }

  for (const [stage, scene] of Object.entries(SCENES)) {
    it(`evre ${stage}: katman görselleri var`, () => {
      const dir = `../assets/katman/${stage}`;
      for (const f of ['masa', 'hasan-mutlu', 'hasan-eylem']) expect(existsSync(`${dir}/${f}.webp`), f).toBe(true);
      for (const n of scene.nesneler ?? []) {
        if (n.yukseltme) expect(YUKSELTMELER.has(n.yukseltme), n.yukseltme).toBe(true);
        expect(n.x - n.w / 2).toBeGreaterThanOrEqual(0);
        expect(n.x + n.w / 2).toBeLessThanOrEqual(100);
        for (const d of DURUMLAR) {
          const ad = typeof n.gorsel === 'string' ? n.gorsel : n.gorsel(d);
          expect(existsSync(`${dir}/${ad}.webp`), `${n.id}: ${ad}`).toBe(true);
        }
      }
    });
  }
});

describe('prolog oda sahneleri', () => {
  it('her prolog evresinin oda sahnesi var', () => {
    for (const c of CHAPTERS) expect(ODA_SAHNELERI[c.stage], `evre ${c.stage}`).toBeDefined();
  });
  for (const [stage, o] of Object.entries(ODA_SAHNELERI)) {
    it(`evre ${stage}: görseller var, eşyalar masanın üstünde, cümleleri var`, () => {
      expect(existsSync(`../assets/katman/${stage}/oda.webp`)).toBe(true);
      expect(existsSync(`../assets/katman/${stage}/hasan.webp`)).toBe(true);
      expect(o.masa).toBeLessThan(o.masaOn);
      expect(o.bas).toBeLessThan(o.kes);
      expect(new Set(o.nesneler.map((n) => n.id)).size).toBe(o.nesneler.length);
      for (const n of o.nesneler) {
        expect(n.x).toBeGreaterThanOrEqual(0);
        expect(n.x + n.w).toBeLessThanOrEqual(100);
        // Eşya masanın üstünde durur: tabanı masanın arka kenarıyla ön kenarı arasında.
        expect(n.y + n.h).toBeGreaterThan(o.masa * 100);
        expect(n.y + n.h).toBeLessThanOrEqual(o.masaOn * 100 + 4);
        expect(n.lines.length).toBeGreaterThan(0);
      }
    });
  }
});
