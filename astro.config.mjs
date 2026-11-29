// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';
import { SITE_MODE } from './site-mode.mjs';

export default defineConfig({
  site: 'https://brigadier.sh',
  trailingSlash: 'never',
  compressHTML: true,
  build: {
    format: 'file',
    inlineStylesheets: 'always',
  },
  prefetch: false,
  // astro dev: pre-bundle React, or react-dom/client is served as CommonJS and the islands fail to hydrate.
  vite: { optimizeDeps: { include: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime', 'react/jsx-dev-runtime'] } },
  integrations: [
    react(),
    sitemap(),
    {
      // The home page is the full landing page or the coming-soon page; only
      // the one in use is compiled, so its CSS and images stay out of the other.
      name: 'home-page',
      hooks: {
        'astro:config:setup': ({ injectRoute }) =>
          injectRoute({
            pattern: '/',
            prerender: true,
            entrypoint: SITE_MODE === 'coming-soon' ? './src/components/ComingSoon.astro' : './src/components/Landing.astro',
          }),
      },
    },
  ],
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Geist',
      cssVariable: '--font-sans',
      fallbacks: ['ui-sans-serif', 'system-ui', 'sans-serif'],
      options: {
        variants: [
          { src: ['@fontsource-variable/geist/files/geist-latin-wght-normal.woff2'], weight: '100 900', style: 'normal' },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Geist Mono',
      cssVariable: '--font-mono',
      fallbacks: ['ui-monospace', 'monospace'],
      options: {
        variants: [
          { src: ['@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2'], weight: '100 900', style: 'normal' },
        ],
      },
    },
  ],
});
