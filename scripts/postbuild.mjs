// Writes dist/_headers after `astro build`: long-lived caching for hashed
// assets, and a strict CSP whose script-src lists the hashes of the inline
// scripts Astro emitted (so no 'unsafe-inline' for scripts). Preview builds
// get noindex; the coming-soon build drops the full-page llms file.
import { createHash } from 'node:crypto';
import { appendFileSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { IS_PRODUCTION, SITE_MODE } from '../site-mode.mjs';
import { join } from 'node:path';
import { downloadRedirects } from '../src/data/site.ts';

const dist = new URL('../dist/', import.meta.url).pathname;
const hashes = new Set();
for (const file of readdirSync(dist, { recursive: true }).filter((f) => f.endsWith('.html'))) {
  const html = readFileSync(join(dist, file), 'utf8');
  for (const [, attrs, body] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/type="application\/ld\+json"/.test(attrs) || /\ssrc=/.test(attrs)) continue;
    hashes.add(`'sha256-${createHash('sha256').update(body).digest('base64')}'`);
  }
}

const csp = [
  "default-src 'self'",
  `script-src 'self' ${[...hashes].join(' ')}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "base-uri 'self'",
  "form-action 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  'upgrade-insecure-requests',
].join('; ');

// Preloads on the home page become Link headers, which Cloudflare also sends
// early as 103 Early Hints.
const home = readFileSync(join(dist, 'index.html'), 'utf8');
const preloads = [...home.matchAll(/<link rel="preload" href="([^"]+)" as="font" type="([^"]+)"[^>]*>/g)].map(
  ([, href, type]) => `<${href}>; rel=preload; as=font; type=${type}; crossorigin`,
);

if (SITE_MODE === 'coming-soon') for (const f of ['llms-full.txt', 'index.md']) rmSync(join(dist, f), { force: true });

// Each Markdown twin names its page as canonical, so search engines index the page, not the twin.
const twins = readdirSync(dist, { recursive: true })
  .filter((f) => f.endsWith('.md'))
  .map((f) => `/${f}\n  Link: <${new URL(f === 'index.md' ? '/' : `/${f.slice(0, -3)}`, 'https://brigadier.sh').href}>; rel="canonical"`)
  .join('\n\n');

const headers = `/*
  Content-Security-Policy: ${csp}${IS_PRODUCTION ? '' : '\n  X-Robots-Tag: noindex'}
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
  Cross-Origin-Opener-Policy: same-origin
  X-Frame-Options: DENY

${preloads.length ? `/\n  Link: ${preloads.join(', ')}\n\n` : ''}/_astro/*
  Cache-Control: public, max-age=31536000, immutable

/*.png
  Cache-Control: public, max-age=86400, stale-while-revalidate=604800

/*.ico
  Cache-Control: public, max-age=86400, stale-while-revalidate=604800

/*.svg
  Cache-Control: public, max-age=86400, stale-while-revalidate=604800

/llms.txt
  Content-Type: text/plain; charset=utf-8
  Cache-Control: public, max-age=3600

/llms-full.txt
  Content-Type: text/plain; charset=utf-8
  Cache-Control: public, max-age=3600

/*.md
  Content-Type: text/markdown; charset=utf-8
  Cache-Control: public, max-age=3600

${twins}

/site.webmanifest
  Content-Type: application/manifest+json

/oauth/client.json
  Content-Type: application/json
  Cache-Control: public, max-age=3600
  Access-Control-Allow-Origin: *

/.well-known/apple-app-site-association
  Content-Type: application/json
  Cache-Control: public, max-age=3600
`;
writeFileSync(join(dist, '_headers'), headers);
console.log(`site mode: ${SITE_MODE}${IS_PRODUCTION ? ' (production)' : ' (preview, noindex)'}; _headers written with ${hashes.size} script hash(es)`);
// Temporary, so a browser never caches an old download; each path also with a trailing slash, which _redirects doesn't fold.
appendFileSync(join(dist, '_redirects'), downloadRedirects.map(([from, to]) => `${from} ${to} 302\n${from}/ ${to} 302\n`).join(''));
