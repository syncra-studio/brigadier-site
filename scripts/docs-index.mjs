// Writes dist/docs/search.json after `astro build`: one entry per docs page and per h2 section in it,
// read from the built pages' <article data-index>, for the docs' search (src/scripts/docs.ts).
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const pages = ['docs.html', ...readdirSync(join(dist, 'docs'), { recursive: true }).filter((f) => f.endsWith('.html')).map((f) => join('docs', f))];

const decode = (s) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');
const text = (html) => decode(html.replace(/<(script|style|figure)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

const out = [];
for (const file of pages) {
  const html = readFileSync(join(dist, file), 'utf8');
  const article = /<article[^>]*data-index[^>]*>([\s\S]*?)<\/article>/.exec(html)?.[1];
  if (!article) continue;
  const url = '/' + file.replace(/\.html$/, '');
  const page = text(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(article)?.[1] ?? '');
  const body = article.replace(/<details class="dtoc-m"[\s\S]*?<\/details>/, '');
  const parts = body.split(/(?=<h2[^>]*>)/);
  for (const part of parts) {
    const h2 = /^<h2[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/.exec(part);
    const heading = h2 ? text(h2[2]) : '';
    const rest = text(h2 ? part.slice(h2[0].length) : part.replace(/<h1[\s\S]*?<\/h1>/, '').replace(/<p class="deyebrow">[\s\S]*?<\/p>/, ''));
    out.push({ url: h2 ? `${url}#${h2[1]}` : url, page, heading, text: rest.slice(0, 600) });
  }
}
writeFileSync(join(dist, 'docs', 'search.json'), JSON.stringify(out));
console.log(`docs search: ${out.length} entries from ${pages.length} pages`);
