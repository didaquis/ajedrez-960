import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';
import { netlifyRedirects } from './src/netlify-redirects.ts';
import { texts } from './src/texts.ts';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'netlify-redirects',
      apply: 'build',
      generateBundle() {
        this.emitFile({
          type: 'asset',
          fileName: '_redirects',
          source: netlifyRedirects(),
        });
      },
    },
    VitePWA({
      // El registro es un script aparte y no `virtual:pwa-register`, que
      // recargaría la página mientras se está usando.
      injectRegister: 'script-defer',
      manifest: {
        id: '/',
        name: texts.appName,
        short_name: texts.appName,
        lang: 'es',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: '#f7faf8',
        background_color: '#f7faf8',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // La versión nueva no espera a que se cierren las pestañas abiertas:
        // una vez descargada, se ve en la siguiente visita.
        skipWaiting: true,
        globPatterns: ['**/*.{html,js,css,svg,txt,woff2}'],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: './src/test-setup.ts',
  },
});
