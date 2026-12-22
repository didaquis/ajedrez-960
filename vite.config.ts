import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import type { HtmlTagDescriptor, Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { netlifyRedirects } from './src/netlify-redirects.ts';
import { previewImage } from './src/preview-image.ts';
import { texts } from './src/texts.ts';

/** Los rastreadores exigen que la dirección de la imagen sea absoluta. */
const siteUrl = 'https://ajedrez960.netlify.app';

/**
 * Título y metadatos en el propio HTML: muchos rastreadores no ejecutan
 * JavaScript. No hay `og:url` ni URL canónica porque el HTML es el mismo en
 * todas las rutas: al compartir `/518` apuntarían a la portada.
 */
function pageMetadata(): Plugin {
  const { title, description, imageAlt } = texts.page;
  const meta = (attrs: Record<string, string>): HtmlTagDescriptor => ({
    tag: 'meta',
    attrs,
    injectTo: 'head',
  });
  const openGraph = {
    'og:type': 'website',
    'og:site_name': texts.appName,
    'og:locale': 'es_ES',
    'og:title': title,
    'og:description': description,
    'og:image': `${siteUrl}/${previewImage.file}`,
    'og:image:type': 'image/png',
    'og:image:width': String(previewImage.width),
    'og:image:height': String(previewImage.height),
    'og:image:alt': imageAlt,
  };
  const twitter = {
    'twitter:card': 'summary_large_image',
    'twitter:title': title,
    'twitter:description': description,
    'twitter:image': openGraph['og:image'],
    'twitter:image:alt': imageAlt,
  };

  return {
    name: 'page-metadata',
    transformIndexHtml: () => [
      // Al final de `head`: `charset` tiene que ir en los primeros 1024 bytes.
      { tag: 'title', children: title, injectTo: 'head' },
      meta({ name: 'description', content: description }),
      ...Object.entries(openGraph).map(([property, content]) =>
        meta({ property, content }),
      ),
      ...Object.entries(twitter).map(([name, content]) =>
        meta({ name, content }),
      ),
    ],
  };
}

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
    pageMetadata(),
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
        theme_color: '#17251f',
        background_color: '#17251f',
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
