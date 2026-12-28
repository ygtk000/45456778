import { configDefaults, defineConfig } from 'vitest/config';
import preact from '@preact/preset-vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    preact(),
    VitePWA({
      registerType: 'autoUpdate',
      // Chibi görselleri çevrimdışı da görünsün.
      // Ses dosyaları büyük: ön belleğe alınmaz, ilk çalışta indirilip saklanır.
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,webp,woff2}'],
        // Kart resimleri (8,4 MB) ilk açılışta inmez; paneli açıldıkça indirilip saklanır.
        globIgnores: ['**/yukseltme/**'],
        runtimeCaching: [
          { urlPattern: /\/yukseltme\/.*\.webp$/, handler: 'CacheFirst', options: { cacheName: 'yukseltme', expiration: { maxEntries: 400 } } },
          { urlPattern: /\.(?:wav|mp3|ogg|m4a)$/, handler: 'CacheFirst', options: { cacheName: 'ses', rangeRequests: true } },
        ],
      },
      manifest: {
        name: 'Idle Mandal Tycoon',
        short_name: 'Mandal Tycoon',
        start_url: '.',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#ffffff',
        icons: [
          { src: 'ikon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'ikon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'ikon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  build: {
    rollupOptions: {
      output: { assetFileNames: (a) => (a.originalFileNames.some((d) => d.includes('/yukseltme/')) ? 'assets/yukseltme/[name]-[hash][extname]' : 'assets/[name]-[hash][extname]') },
    },
  },
  // Hikâye yol simülasyonları yerelde 1–3 sn sürer; CI makinesi yaklaşık iki kat yavaş, 5 sn'lik varsayılan sınır dar kalıyor.
  test: { environment: 'node', testTimeout: 20_000, exclude: [...configDefaults.exclude, '.claude/**'] },
});
