import { defineConfig } from 'vitest/config';
import preact from '@preact/preset-vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [
    preact(),
    VitePWA({
      registerType: 'autoUpdate',
      // Chibi görselleri çevrimdışı da görünsün.
      workbox: { globPatterns: ['**/*.{js,css,html,png,webp}'] },
      manifest: {
        name: 'Idle Mandal Tycoon',
        short_name: 'Mandal Tycoon',
        start_url: '.',
        display: 'standalone',
        background_color: '#f4efe6',
        theme_color: '#8c1c13',
        icons: [],
      },
    }),
  ],
  test: { environment: 'node' },
});
