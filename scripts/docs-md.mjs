// Writes a Markdown twin of every docs page after `astro build` (dist/docs/<page>.md, dist/docs.md for the
// docs home), read from the built pages' <article data-index> like the search index, so the wording never
// drifts. Then dist/llms-full.txt: the landing as Markdown (dist/index.md, from src/pages/index.md.ts) and
// every docs page in the sidebar's order (https://llmstxt.org).
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import TurndownService from 'turndown';
import { tables } from 'turndown-plugin-gfm';

const SITE = 'https://brigadier.sh';
const dist = new URL('../dist/', import.meta.url).pathname;
const files = ['docs.html', ...readdirSync(join(dist, 'docs'), { recursive: true }).filter((f) => f.endsWith('.html')).map((f) => join('docs', f))];

const td = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced', bulletListMarker: '-', emDelimiter: '*' });
td.use(tables);
td.remove(['script', 'style', 'svg', 'button', 'source']);
td.keep(['kbd']);
// Text like "Use <app> on your Mac?" stays text, not an HTML tag.
const escape = td.escape.bind(td);
td.escape = (text) => escape(text).replace(/</g, '\\<');
const has = (node, cls) => node.classList?.contains(cls);
// Images with an empty alt are the docs' decorative art; a shot keeps its alt and caption.
td.addRule('decorative', { filter: (n) => n.nodeName === 'IMG' && !n.getAttribute('alt'), replacement: () => '' });
td.addRule('shot', {
  filter: (n) => n.nodeName === 'FIGURE',
  replacement: (_, n) => {
    const img = n.querySelector('img');
    const cap = n.querySelector('figcaption')?.textContent.trim();
    return `\n\n![${img?.getAttribute('alt') ?? ''}](${img?.getAttribute('src') ?? ''})${cap ? `\n\n*${cap}*` : ''}\n\n`;
  },
});
td.addRule('callout', {
  filter: (n) => n.nodeName === 'ASIDE',
  replacement: (content) => `\n\n${content.trim().replace(/^/gm, '> ')}\n\n`,
});
td.addRule('bold-label', { filter: (n) => has(n, 'callout-t') || has(n, 'dnext-t'), replacement: (c) => `\n\n**${c.trim()}**\n\n` });
td.addRule('card', {
  filter: (n) => has(n, 'dcard'),
  replacement: (_, n) => `\n- [${n.querySelector('strong')?.textContent.trim()}](${n.getAttribute('href')}): ${n.querySelector('span:not(.dcard-icon)')?.textContent.trim() ?? ''}\n`,
});
td.addRule('note', { filter: (n) => has(n, 'fnote'), replacement: (c) => ` (${c.trim()})` });
td.addRule('dt', { filter: 'dt', replacement: (c) => `\n- **${c.trim()}**: ` });
td.addRule('dd', { filter: 'dd', replacement: (c) => c.trim() });

const pages = new Map();
for (const file of files) {
  const html = readFileSync(join(dist, file), 'utf8');
  const article = /<article[^>]*data-index[^>]*>([\s\S]*?)<\/article>/.exec(html)?.[1];
  if (!article) continue; // a redirect page
  const path = '/' + file.replace(/\.html$/, '');
  const url = SITE + path;
  const title = td.turndown(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(article)?.[1] ?? '');
  const lead = td.turndown(/<p class="dlead">([\s\S]*?)<\/p>/.exec(article)?.[1] ?? '');
  const body = /<div class="dbody"[^>]*>([\s\S]*)<\/div>\s*$/.exec(article)?.[1];
  if (!title || !body) throw new Error(`docs-md: ${file} has no title or body; did the Docs layout change?`);
  // Links and images point at the live site, so the file reads the same wherever it's copied.
  const abs = body.replace(/(href|src)="(\/[^"]*|#[^"]*)"/g, (_, a, v) => `${a}="${v.startsWith('#') ? url + v : SITE + v}"`);
  const md = `# ${title}\n\n> ${lead}\n\nURL: ${url}\n\n${td.turndown(abs)}\n`;
  writeFileSync(join(dist, `${file.replace(/\.html$/, '')}.md`), md);
  pages.set(path, md);
}

// The sidebar's order, from the docs home's map.
const nav = /<nav class="dnav" aria-label="Docs">([\s\S]*?)<\/nav>/.exec(readFileSync(join(dist, 'docs.html'), 'utf8'))[1];
const order = [...nav.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
const missing = [...pages.keys()].filter((p) => !order.includes(p));
if (missing.length) throw new Error(`docs-md: pages not in the docs map: ${missing.join(', ')}`);

const landing = join(dist, 'index.md');
if (existsSync(landing)) {
  const docs = order.map((p) => pages.get(p)).filter(Boolean);
  writeFileSync(join(dist, 'llms-full.txt'), [readFileSync(landing, 'utf8').trim(), ...docs.map((d) => d.trim())].join('\n\n---\n\n') + '\n');
}
console.log(`docs markdown: ${pages.size} pages${existsSync(landing) ? ', llms-full.txt' : ''}`);
