import { defineMiddleware } from 'astro:middleware';

// /lab/* (prototypes, noindex): the page renders the real <Landing /> and then its own sections after it; this moves
// those sections into the landing in place of The app and Brigadier for iPhone, so nothing of the landing is forked.
// shortcut: string surgery on the built HTML, fine for a lab page; drop this file once a prototype moves into Landing.astro.
export const onRequest = defineMiddleware(async (ctx, next) => {
  const res = await next();
  if (!ctx.url.pathname.startsWith('/lab/')) return res;
  const html = await res.text();
  const end = html.lastIndexOf('</html>') + '</html>'.length;
  const extra = html.slice(end);
  const page = html.slice(0, end);
  const from = page.indexOf('<section id="how-it-works"');
  const to = page.indexOf('<section id="why"');
  if (from < 0 || to < from || !extra.trim()) throw new Error(`lab: landing markers not found for ${ctx.url.pathname}`);
  const out = (page.slice(0, from) + extra + page.slice(to)).replace('<head>', '<head><meta name="robots" content="noindex">');
  return new Response(out, { status: res.status, headers: res.headers });
});
