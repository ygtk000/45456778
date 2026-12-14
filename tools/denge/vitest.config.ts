import { defineConfig } from 'vitest/config';

/** Denge simülasyonu: `npm run denge`. Normal testlere (`npm test`) dahil değildir. */
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tools/denge/**/*.sim.ts'],
    testTimeout: 30 * 60 * 1000,
  },
});
