// llms.txt (https://llmstxt.org): a plain-markdown summary of the site for AI
// assistants, built from the same data as the page. Every docs page is listed from
// src/data/docs.ts (only pages whose file exists), linking its Markdown twin
// (scripts/docs-md.mjs).
import type { APIRoute } from 'astro';
import { site, links, downloads, BREW, VERSION, requirements, faq, chapters, workspace, more } from '../data/site';
import { SITE_MODE } from '../../site-mode.mjs';
import { docGroups, docHref } from '../data/docs';

// Full mode only: coming-soon keeps today's DMG link until the site launches.
const dl = `- [Download for Mac, Apple silicon](${downloads.macArm})
- [Download for Mac, Intel](${downloads.macIntel})
- [Download for Windows](${downloads.windows})
- [Download for Linux: AppImage](${downloads.appImage}), [deb](${downloads.deb}), [rpm](${downloads.rpm})
- [All downloads](${downloads.all})`;

export const GET: APIRoute = () => {
  const body = `# ${site.name}

> ${site.description}

${site.name} is a desktop app for Mac, Windows and Linux (version ${VERSION}). It runs the official coding CLIs you already use, under your own logins. Every session can bring a brigade of workers, each in its own git worktree, which merge back into the session's branch, and, when you have a second company's CLI, its model reviews the workers' risky changes. It is free and open source under the MIT license, with no account and no telemetry; an optional relay, end-to-end encrypted, lets the iPhone app ([on the App Store](${links.appStore})) reach your computer.

Features: ${chapters.map((c) => c.eyebrow).join(', ')}, ${workspace.map((w) => w.title).join(', ')}, ${more.map(([, t]) => t).join(', ')}.${SITE_MODE === 'full' ? ' Details in llms-full.txt.' : ''}

- Install on a Mac: \`${BREW}\`, or a download below.
- Requirements: ${requirements}.

### Questions

${faq.map(([q, a]) => `- **${q}** ${a}`).join('\n')}

${docGroups
  .map((g) => `## Docs: ${g.title}\n\n${g.pages.map((p) => `- [${p.title}](${site.url}${docHref(p.slug)}.md): ${p.lead}`).join('\n')}`)
  .join('\n\n')}

## Download

${SITE_MODE === 'full' ? dl : `- [Download the DMG](${links.dmg})`}
- [Source code on GitHub](${links.repo})
- [Releases](${links.releases})

## Site

${SITE_MODE === 'full' ? `- [Everything in one file](${site.url}/llms-full.txt): the landing page and every docs page as Markdown\n- [Landing page](${site.url}/index.md): the home page as Markdown\n` : ''}- [Claude Code](${site.url}/claude-code): Brigadier as a desktop app for Claude Code, with a dated comparison to Claude's own desktop app
- [Codex](${site.url}/codex): Brigadier as a desktop app for Codex, with a dated comparison to the Codex app
- [Brigadier vs Conductor](${site.url}/compare/conductor): a dated feature comparison
- [How it works](${site.url}/how-it-works): each mechanism against how other tools do it, with dated benchmarks, their method and caveats
- [Relay](${site.url}/relay): the phone's end-to-end encrypted relay, its allowance and limits
- [Privacy policy](${site.url}/privacy): what the relay, notifications and the phone app see and keep
- [Terms](${site.url}/terms): the terms for the relay, notifications and the phone app
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
