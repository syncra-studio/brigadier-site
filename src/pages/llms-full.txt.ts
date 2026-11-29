// The whole landing page as markdown, for AI assistants and agents.
import type { APIRoute } from 'astro';
import {
  site, links, downloads, BREW, VERSION, requirements, steps, capabilities, more, trust, bars, roadmap, faq,
} from '../data/site';

const oneLine = (t: string) => t.replace(/\n/g, ' ');

export const GET: APIRoute = () => {
  const cap = (c: { eyebrow: string; title: string; body: readonly string[] }) =>
    `## ${c.eyebrow}: ${oneLine(c.title)}\n\n${c.body.join('\n\n')}`;

  const body = `# ${site.name}: Meet Brigadier

> ${site.tagline} Nothing stuck. Nothing lost. Your work, landed.

Version ${VERSION}. Free and open source (MIT). Mac, Windows and Linux; computer use on Mac only.

- Download for Mac: ${downloads.macArm} (Apple silicon), ${downloads.macIntel} (Intel)
- Download for Windows: ${downloads.windows}
- Download for Linux: ${downloads.appImage}, ${downloads.deb}, ${downloads.rpm}
- All downloads: ${downloads.all}
- Homebrew (Mac): \`${BREW}\`
- Source: ${links.repo}
- Docs: ${links.docs}
- Requirements: ${requirements}

## Give it a task. Get it back in your branch.

Describe the task in plain words, the way you'd talk to your CLI, because your CLI runs it. Pick where it works, a new worktree or your local checkout, and the branch it lands in. Each session in its own worktree has its own checkout; if two change the same lines, the conflict shows when the work comes together.

## How it works

${steps.map((s, i) => `### ${i + 1}. ${s.title}\n\n${s.body}\n\n${s.bullets.map((b) => `- ${b}`).join('\n')}`).join('\n\n')}

${cap(capabilities.models)}

${cap(capabilities.computer)}

${cap(capabilities.skills)}

## And much more

${more.map(([, t, b]) => `- **${t}**: ${b}`).join('\n')}

## Privacy and trust: Your computer. Your logins. Nothing else.

Brigadier is a desktop app, not a service. It drives the coding CLIs already on your computer and keeps everything else out of the loop.

${trust.map(([, t, b]) => `- **${t}**: ${b}`).join('\n')}

Free and open source. You pay only for the CLI subscriptions you already have. MIT license.

## Benchmarks (coming soon)

Five bars. Benches coming, then nightly, in the open. Each of the five has a bar. Its bench runs against the plain CLI where that applies, and its report links here once it has run. Until then, no numbers.

${bars.map(([n, c, b]) => `- **${n}**: ${c} (${b})`).join('\n')}

## Roadmap: What's next. No dates.

Brigadier is young. Expect rough edges. This is what we're working toward, without promising when.

${roadmap.map(([t, b], i) => `${i + 1}. **${t}**: ${b}`).join('\n')}

## Questions

${faq.map(([q, a]) => `### ${q}\n\n${a}`).join('\n\n')}

## Give it a task tonight. Find it in your branch by morning.

Overnight is the same session with a deadline. It starts workers when it needs them, answers them, waits out a usage limit and keeps going, then lands the work where you picked.
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
