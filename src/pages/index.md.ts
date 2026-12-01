// The landing page as Markdown (/index.md), for AI assistants and agents. scripts/docs-md.mjs adds the docs to it for /llms-full.txt.
import type { APIRoute } from 'astro';
import {
  site, links, downloads, BREW, VERSION, requirements, hero, proof, steps, chapters, workspace, more, trust, roadmap, faq, cta,
} from '../data/site';

const oneLine = (t: string) => t.replace(/\n/g, ' ');

export const GET: APIRoute = () => {
  const body = `# ${site.title}

> ${hero.sub}

Version ${VERSION}. ${proof.map(([, t]) => t).join(' · ')}.

- Download for Mac: ${downloads.macArm} (Apple silicon), ${downloads.macIntel} (Intel)
- Download for Windows: ${downloads.windows}
- Download for Linux: ${downloads.appImage}, ${downloads.deb}, ${downloads.rpm}
- All downloads: ${downloads.all}
- Homebrew (Mac): \`${BREW}\`
- Docs: ${links.docs}
- Source: ${links.repo}
- Requirements: ${requirements}

## How it works: ${oneLine(hero.howTitle)}

${steps.map((s, i) => `${i + 1}. **${s.title}**: ${s.body}`).join('\n')}

${chapters
  .map((c) => `## ${c.eyebrow}: ${oneLine(c.title)}\n\n${c.body.join('\n\n')}\n\n${c.bullets.map((b) => `- ${b}`).join('\n')}${c.note ? `\n\n${c.noteHref ? `[${c.note}](${c.noteHref})` : c.note}.` : ''}`)
  .join('\n\n')}

## Workspace: ${oneLine(hero.workspaceTitle)}

${workspace.map((w) => `- **${w.title}**: ${w.body}`).join('\n')}

## And much more

${more.map(([, t, b]) => `- **${t}**: ${b}`).join('\n')}

## Privacy and trust: Your computer. Your logins. Nothing else.

Brigadier is a desktop app, not a service: the only hosted part is the optional relay for your phone. It drives the coding CLIs already on your computer and keeps everything else out of the loop.

${trust.map(([, t, b]) => `- **${t}**: ${b}`).join('\n')}

Free and open source. You pay only for the CLI subscriptions you already have. MIT license.

## Roadmap: What's next. No dates.

Brigadier is young. Expect rough edges. This is what we're working toward, without promising when.

${roadmap.map(([t, b], i) => `${i + 1}. **${t}**: ${b}`).join('\n')}

## Questions

${faq.map(([q, a]) => `### ${q}\n\n${a}`).join('\n\n')}

## ${oneLine(cta.title)}

${cta.body}

${cta.next} Get started: ${links.docs}/get-started
`;
  return new Response(body, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
