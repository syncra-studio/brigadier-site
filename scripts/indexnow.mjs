// Tells IndexNow (Bing, Yandex, Seznam, Naver) which pages changed, so they recrawl them soon. Run after a deploy:
//   node scripts/indexnow.mjs /docs/browser /claude-code     the given paths or URLs
//   node scripts/indexnow.mjs --since=2026-12-01             every page in dist's sitemap with a newer lastmod (after pnpm build)
// Add --dry-run to print the request instead of sending it. The key is public/<key>.txt, served at the site's root.
import { readFileSync, readdirSync } from 'node:fs';

const SITE = 'https://brigadier.sh';
const root = new URL('../', import.meta.url);
const keyFile = readdirSync(new URL('public/', root)).find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (!keyFile) throw new Error('No IndexNow key file (public/<32 hex>.txt)');
const key = keyFile.slice(0, -4);

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const since = args.find((a) => a.startsWith('--since='))?.slice(8);
let urls = args.filter((a) => !a.startsWith('--')).map((a) => new URL(a, SITE).href);
if (since) {
  const xml = readFileSync(new URL('dist/sitemap-0.xml', root), 'utf8');
  for (const [, loc, lastmod] of xml.matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g))
    if (new Date(lastmod) > new Date(since)) urls.push(loc);
}
urls = [...new Set(urls)].filter((u) => u.startsWith(`${SITE}/`) || u === SITE);
if (!urls.length) {
  console.log('indexnow: no URLs to send');
  process.exit(0);
}

const body = { host: new URL(SITE).host, key, keyLocation: `${SITE}/${keyFile}`, urlList: urls };
if (dryRun) {
  console.log(JSON.stringify(body, null, 2));
  process.exit(0);
}
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(body),
});
// 200 and 202 are success; 403 means the key file isn't live yet, 422 a URL that isn't this host's.
console.log(`indexnow: ${urls.length} URLs, HTTP ${res.status} ${await res.text()}`);
if (!res.ok) process.exit(1);
