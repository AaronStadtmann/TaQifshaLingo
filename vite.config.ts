import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { fileURLToPath, URL } from 'node:url';
import pkg from './package.json' with { type: 'json' };

// Modi:
//  - normal (pnpm build): installierbare, offline-fähige Web-App (PWA) für iPhone, Mac und Windows
//  - offline (pnpm build:offline): EINE einzige HTML-Datei, die man per Doppelklick öffnet
export default defineConfig(({ mode }) => {
  const offline = mode === 'offline';
  return {
    base: './',
    define: {
      __APP_VERSION__: JSON.stringify(pkg.version),
      __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)),
    },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        '@inhalte': fileURLToPath(new URL('./inhalte', import.meta.url)),
      },
    },
    build: {
      outDir: offline ? 'dist-offline' : 'dist',
      chunkSizeWarningLimit: 4000,
    },
    plugins: [
      react(),
      tailwindcss(),
      offline
        ? [
            viteSingleFile(),
            {
              // In der Einzeldatei gibt es keinen Service Worker: leeres Modul statt virtual:pwa-register
              name: 'pwa-stub',
              resolveId: (id: string) => (id === 'virtual:pwa-register' ? '\0pwa-stub' : null),
              load: (id: string) => (id === '\0pwa-stub' ? 'export function registerSW(){return async()=>{}}' : null),
            },
          ]
        : VitePWA({
            registerType: 'autoUpdate',
            injectRegister: null,
            includeAssets: ['icons/*.png', 'icons/*.svg'],
            manifest: {
              name: 'TaqifshaLingo',
              short_name: 'TaqifshaLingo',
              description: 'Albanisch aus Gjakova lernen: Gegisch, Standard und Tosk.',
              lang: 'de',
              start_url: './',
              scope: './',
              display: 'standalone',
              background_color: '#FBF9FA',
              theme_color: '#6B1E33',
              icons: [
                { src: 'icons/bulldogge-icon-192.png', sizes: '192x192', type: 'image/png' },
                { src: 'icons/bulldogge-icon-512.png', sizes: '512x512', type: 'image/png' },
                { src: 'icons/bulldogge-icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
              ],
            },
            workbox: {
              globPatterns: ['**/*.{js,css,html,svg,png,woff2,json}'],
              maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
            },
          }),
    ],
  };
});
