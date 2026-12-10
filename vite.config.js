import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

// Build a separate HTML shell for each public route so the initial response
// contains its own title, description and canonical URL (before JavaScript).
export default defineConfig({
  plugins: [
    react(),
    // Shared CSS belongs to HTML rather than lazy JS dependencies.
    {
      name: 'shared-html-styles',
      transformIndexHtml: {
        order: 'pre',
        handler: () => [{ tag: 'link', attrs: { rel: 'stylesheet', href: '/src/index.css' }, injectTo: 'head' }],
      },
    },
  ],
  worker: { format: 'es' },
  build: {
    manifest: true,
    // There is one shared stylesheet; do not attach it to lazy JS chunks.
    cssCodeSplit: false,
    rollupOptions: {
      input: {
        home: fileURLToPath(new URL('./index.html', import.meta.url)),
        services: fileURLToPath(new URL('./services/index.html', import.meta.url)),
        flutterService: fileURLToPath(new URL('./services/flutter-app-development/index.html', import.meta.url)),
        androidService: fileURLToPath(new URL('./services/android-app-development/index.html', import.meta.url)),
        webService: fileURLToPath(new URL('./services/web-development/index.html', import.meta.url)),
        privacy: fileURLToPath(new URL('./privacy/index.html', import.meta.url)),
        terms: fileURLToPath(new URL('./terms/index.html', import.meta.url)),
        portfolio: fileURLToPath(new URL('./portfolio/index.html', import.meta.url)),
      },
    },
  },
})
