// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { SITE_MODE } from './site-mode.mjs';
import { lastModified, sourceOf } from './last-modified.mjs';

export default defineConfig({
  site: 'https://brigadier.sh',
  trailingSlash: 'never',
  compressHTML: true,
  build: {
    format: 'file',
    inlineStylesheets: 'always',
  },
  prefetch: false,
  // The phone page was /docs/iphone before it became Mobile.
  redirects: { '/docs/iphone': '/docs/mobile' },
  integrations: [
    sitemap({
      // /p (the pairing link) and the 404 are noindex.
      filter: (page) => !['/p', '/404'].includes(new URL(page).pathname),
      serialize: (item) => ({ ...item, lastmod: lastModified(sourceOf(new URL(item.url).pathname)).toISOString() }),
    }),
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
