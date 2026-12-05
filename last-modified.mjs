// When a page's words last changed, for the sitemap's lastmod and the docs' dateModified: the newest commit
// touching its source files, or now while they have uncommitted edits (or git isn't there).
import { execFileSync } from 'node:child_process';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

// Cloudflare builds from a shallow clone, where every file's last commit is the one commit there: fetch the history once.
try {
  if (git('rev-parse', '--is-shallow-repository') === 'true') git('fetch', '--unshallow', '--quiet');
} catch {}

/** @param {string[]} files paths from the site's root */
export function lastModified(files) {
  try {
    if (git('status', '--porcelain', '--', ...files)) return new Date();
    const date = git('log', '-1', '--format=%cI', '--', ...files);
    return date ? new Date(date) : new Date();
  } catch {
    return new Date();
  }
}

/** The source files behind a page's path. */
export const sourceOf = (path) => (path === '/' ? ['src/components/Landing.astro', 'src/data/site.ts'] : [`src/pages${path}.astro`]);
