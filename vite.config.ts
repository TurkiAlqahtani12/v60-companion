import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// Served from https://<user>.github.io/v60-companion/ on GitHub Pages.
export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'SOURCES.md'],
      manifest: {
        name: 'V60 Companion · رفيق المقطّرة',
        short_name: 'V60',
        description: 'Ratio calculator, guided brew timer, taste tuning and journal for V60 pour-over.',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#F6F1EA',
        theme_color: '#9C4A22',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2,md}'] },
    }),
  ],
});
