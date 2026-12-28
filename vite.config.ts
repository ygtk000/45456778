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
        runtimeCaching: [{ urlPattern: /\.(?:wav|mp3|ogg|m4a)$/, handler: 'CacheFirst', options: { cacheName: 'ses', rangeRequests: true } }],
      },
      manifest: {
        name: 'Idle Mandal Tycoon',
        short_name: 'Mandal Tycoon',
        start_url: '.',
        display: 'standalone',
        background_color: '#0b1222',
        theme_color: '#1b2b4b',
        icons: [],
      },
    }),
  ],
  // Hikâye yol simülasyonları yerelde 1–3 sn sürer; CI makinesi yaklaşık iki kat yavaş, 5 sn'lik varsayılan sınır dar kalıyor.
  test: { environment: 'node', testTimeout: 20_000, exclude: [...configDefaults.exclude, '.claude/**'] },
});
