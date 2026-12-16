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
      workbox: { globPatterns: ['**/*.{js,css,html,png,webp,woff2}'] },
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
  test: { environment: 'node', exclude: [...configDefaults.exclude, '.claude/**'] },
});
