// llms.txt (https://llmstxt.org): a plain-markdown summary of the site for AI
// assistants, built from the same data as the page.
import type { APIRoute } from 'astro';
import { site, links, downloads, BREW, VERSION, requirements, faq, chapters, workspace, more } from '../data/site';
import { SITE_MODE } from '../../site-mode.mjs';
import { docHref, docPages } from '../data/docs';

// Full mode only: coming-soon keeps today's DMG link until the site launches [D214].
const dl = `- [Download for Mac, Apple silicon](${downloads.macArm})
- [Download for Mac, Intel](${downloads.macIntel})
- [Download for Windows](${downloads.windows})
- [Download for Linux: AppImage](${downloads.appImage}), [deb](${downloads.deb}), [rpm](${downloads.rpm})
- [All downloads](${downloads.all})`;

export const GET: APIRoute = () => {
  const body = `# ${site.name}

> ${site.description}

${site.name} is a desktop app for Mac, Windows and Linux (version ${VERSION}). It runs the official coding CLIs you already use, under your own logins. Every session can bring a brigade of workers, each in its own git worktree, which merge back into the session's branch, and another company's model, when you have one, reviews the workers' risky changes. It is free and open source under the MIT license, with no account and no telemetry; an optional relay, end-to-end encrypted, lets the iPhone app (coming to the App Store) reach your computer.

Features: ${chapters.map((c) => c.eyebrow).join(', ')}, ${workspace.map((w) => w.title).join(', ')}, ${more.map(([, t]) => t).join(', ')}. Details in llms-full.txt.

- Install on a Mac: \`${BREW}\`, or a download below.
- Requirements: ${requirements}.

## Links

${SITE_MODE === 'full' ? `- [Full page as markdown](${site.url}/llms-full.txt): everything on brigadier.sh in one file\n` : ''}${SITE_MODE === 'full' ? dl : `- [Download the DMG](${links.dmg})`}
- [Source code on GitHub](${links.repo})
${docPages.map((p) => `- [Docs: ${p.title}](${site.url}${docHref(p.slug)}): ${p.lead}`).join('\n')}
- [Releases](${links.releases})

## FAQ

${faq.map(([q, a]) => `- **${q}** ${a}`).join('\n')}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
