/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// The API is reached at /api on the app's own origin, in development (this proxy) and in
// production (a Vercel rewrite): the session cookie stays first-party and SameSite works.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // The contrast test reads index.css as text (?raw); Vitest skips CSS files unless included.
  test: { css: { include: [/index\.css/] } },
  // Vite inlines small assets as data: URLs, which the CSP's font-src ('self') blocks: fonts are
  // always served as files.
  build: { assetsInlineLimit: (file) => (file.endsWith('.woff2') ? false : undefined) },
  server: {
    port: 5174,
    strictPort: true,
    proxy: { '/api': { target: 'http://localhost:8010', changeOrigin: false } },
  },
});
