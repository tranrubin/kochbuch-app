import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// Hosted under a repo subpath on GitHub Pages; override with BASE_PATH for
// root hosting (e.g. a custom domain).
const base = process.env.BASE_PATH ?? '/kochbuch-app/'

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/*.png'],
      manifest: {
        name: 'Kochbuch',
        short_name: 'Kochbuch',
        description: 'Dein persönliches Kochbuch — Rezepte, Portionsrechner und Ernährungsziele.',
        lang: 'de',
        theme_color: '#cbe870',
        background_color: '#f4fae3',
        display: 'standalone',
        orientation: 'portrait',
        id: base,
        start_url: base,
        scope: base,
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // The 13 MB model stays out of precache so installing the app is quick
        // on mobile data; it is runtime-cached on the first scan instead.
        globPatterns: ['**/*.{js,css,html,svg}', 'icons/*.png', 'seed/*.jpg'],
        globIgnores: ['models/**'],
        navigateFallbackDenylist: [/\/models\//],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
            handler: 'CacheFirst',
            options: { cacheName: 'google-fonts', expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 } },
          },
          {
            urlPattern: ({ url }) => url.pathname.includes('/models/mobilenet/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'mobilenet-model',
              expiration: { maxEntries: 12, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
