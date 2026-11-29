// Single source for every fact and link on the page. The page, the JSON-LD and
// the llms.txt files all read from here so they can't drift apart.

export const VERSION = '0.2.0';
export const VERSION_LABEL = 'v0.2.0';
// The user docs and the universal DMG exist only on the alpha's tag.
const ALPHA = 'v0.1.0-alpha';
export const REPO = 'https://github.com/syncra-studio/brigadier';
export const REPO_LABEL = 'github.com/syncra-studio/brigadier';
export const BREW = 'brew install --cask syncra-studio/tap/brigadier';

export const site = {
  url: 'https://brigadier.sh',
  name: 'Brigadier',
  title: 'Brigadier: your coding CLIs, working as a brigade',
  description:
    'Brigadier is a free, open-source app for Mac, Windows and Linux that runs Claude Code and Codex, unchanged, with a brigade behind every session. Nothing stuck, nothing lost, your work landed in your branch.',
  tagline: 'Your CLIs, unchanged. A brigade behind every session.',
  publisher: 'Syncra Studio',
};

export const links = {
  repo: REPO,
  dmg: `${REPO}/releases/download/${ALPHA}/Brigadier-0.1.0-alpha-universal.dmg`,
  releases: `${REPO}/releases`,
  homebrew: 'https://github.com/syncra-studio/homebrew-tap',
  docs: `${REPO}/tree/${ALPHA}/docs/user`,
  install: `${REPO}/blob/${ALPHA}/docs/user/install.md`,
  gettingStarted: `${REPO}/blob/${ALPHA}/docs/user/first-task.md`,
  privacy: `${REPO}/blob/${ALPHA}/docs/user/privacy.md`,
  license: `${REPO}/blob/main/LICENSE`,
  issues: `${REPO}/issues/new/choose`,
  security: `${REPO}/security/advisories/new`,
  verify: `${REPO}/blob/main/README.md#verify-a-download`,
};

// The latest release's files by fixed names: release.yml uploads a version-free copy of each package, so
// these never change and need no API call at page load, which could rate-limit [D214].
const latest = `${REPO}/releases/latest/download`;
export const downloads = {
  macArm: `${latest}/Brigadier-arm64.dmg`,
  macIntel: `${latest}/Brigadier-x64.dmg`,
  windows: `${latest}/Brigadier-Setup.exe`,
  appImage: `${latest}/Brigadier.AppImage`,
  deb: `${latest}/brigadier_amd64.deb`,
  rpm: `${latest}/brigadier.x86_64.rpm`,
  all: `${REPO}/releases/latest`,
};

export const requirements =
  'macOS 14 Sonoma or later, Apple silicon or Intel, signed and notarized · Windows or Linux, x64 · Computer use on Mac only · Needs a supported coding CLI, signed in';

export const steps = [
  {
    icon: 'message-square',
    title: 'Say it in plain words',
    body: 'Type the task like you would in your terminal. It runs on the CLI you pick, with your instructions, MCP servers and skills.',
    bullets: [
      'Pick the project, where it works, and the branch',
      'Your CLAUDE.md or AGENTS.md load as usual',
      'Start more sessions in parallel, or in the background',
    ],
    alt: 'A new Brigadier chat: the prompt goes into the composer on the storefront project, in a new worktree on main, and the model menu is open on Claude Opus 5.5 at High effort.',
  },
  {
    icon: 'users',
    title: 'The session does the work',
    body: 'It reads, edits and runs real commands: your tests, codex review, git. Each shows as a row with its real output and whether it succeeded. Nothing hidden, nothing added.',
    bullets: [
      'Checks, reviews and merges are plain commands',
      "Permissions are your CLI's own modes",
      'Small jobs stay in one session, with no setup',
    ],
    alt: "The session's Browser tab on localhost:5173 shows the storefront search page with its new empty state: No results for linen jacket, with a Clear filters button.",
  },
  {
    icon: 'scan-eye',
    title: 'Big job? It brings a brigade',
    body: "When the job calls for it, the session starts workers on any of your CLIs, each in its own worktree from the session's branch. They show in its rail, never in your sidebar.",
    bullets: [
      'A worker needs you? The session asks and passes your answer on',
      'Open any worker and read it as it works',
      'Archive the session and its workers go with it',
    ],
    alt: 'A session with two workers in its rail. The Clear-filters tests worker, on Codex, is open beside the thread and receives the answer: Yes, you can add msw.',
  },
  {
    icon: 'git-merge',
    title: 'Then it lands in your branch',
    body: "Workers merge into the session's branch; the session merges into the branch you picked, or opens a pull request if you ask. In your local checkout, the session works on that branch; its workers branch from it in their own worktrees and merge back into it.",
    bullets: ['Real conflicts show before a merge', 'Checks run on the merged tree', "The Changes card is each turn's git diff"],
    alt: "The Changes tab shows the whole turn's diff from git, +96 −4 across four files, with SearchResults.tsx and EmptyState.tsx open.",
  },
] as const;

export const capabilities = {
  models: {
    eyebrow: 'Models and accounts',
    title: 'Quota never stops\nthe work.',
    body: [
      "brigadier models shows the session every account's live usage and reset times, which models and efforts each CLI offers, what fits the job and what's left, plus your own rules file. The thread decides; nothing routes behind its back.",
      'Add several accounts per vendor: Brigadier uses the account whose quota resets soonest and switches when one runs low, in the same session, without re-running a tool call. When every account is out, the session shows when it resumes, then carries on by itself, visibly.',
    ],
    alt: 'A session thread where a divider reads Usage limit on Work, continued on Personal, beside the Accounts list showing the Personal account in use and a card that says Resumes at 4:00 AM when every account is out.',
  },
  computer: {
    eyebrow: 'Computer use',
    title: "Your Mac's apps,\nnot your focus.",
    body: [
      "Sessions, Chats and their workers can see and use the apps on your Mac, on Claude Code and Codex today. They work in the background, through each app's accessibility tree: your pointer never moves, the window you're in keeps focus, and a step that would interrupt you is refused.",
      "While an agent uses an app, the menu bar shows which session, which app, and Stop. Brigadier, terminal apps and macOS security prompts are off limits, and System Settings is read-only. The first time it's needed, a short setup asks for Accessibility and Screen Recording. macOS only for now.",
    ],
    alt: "In the background an agent taps Clear filters in the iPhone Simulator while you keep typing release notes in Notes; the menu bar's Agents using apps menu shows the session, the app, and Stop.",
  },
  skills: {
    eyebrow: 'Skills and MCP',
    title: 'Add it once.\nEvery CLI has it.',
    body: [
      "One Library. Add a skill or an MCP server once and Brigadier installs it through each CLI's own plugin commands, so it works in every session, every worker, every account and your plain terminal. It is there at the next session start, no app restart.",
      'One list, one mark per CLI, one action: Use in all, or Sign in (a server that signs in asks each CLI once, in the browser). No copying, no linking, and nothing your CLI would load anyway is stripped.',
    ],
    alt: "The Library lists release-notes, playwright and linear. Use in all on playwright installs it into Claude Code and Codex through each CLI's own plugin config; linear waits for Sign in.",
  },
} as const;

export const more = [
  ['square-terminal', 'Nothing pushed into a session', 'No status nags, no notices from other sessions, no rules changed mid-task.'],
  ['message-square-code', 'Code review view', 'Comment on the diff and send your comments to the session.'],
  ['sliders-horizontal', 'Your setup respected', 'Your CLAUDE.md and AGENTS.md, settings, skills, MCP servers, plugins and hooks load just as in the plain CLI.'],
  ['terminal', 'Official CLIs', 'The official CLIs, unmodified, under your own logins.'],
  ['play', 'Ready to run', 'New sessions get your local env files and can run your setup script.'],
  ['layout-panel-left', 'A workspace per session', 'Terminal, built-in browser, notes, side chat and a live preview of the app, in tabs.'],
  ['mic', 'Voice input', 'Describe a task out loud instead of typing it.'],
  ['layers', 'Background sessions', 'Start a task in the background and keep working where you are.'],
  ['shield-check', "The CLI's own permissions", "Ask, Accept edits or Full access: the CLI's own modes. Its prompts show up as cards."],
  ['message-square-code', 'Every turn, from git', 'The Changes card is the exact git diff of each turn, with Revert to where it started.'],
] as const;

export const trust = [
  ['laptop', 'Runs locally on your computer', "Brigadier's servers never see your code. If you turn on the relay to reach your computer from your iPhone, it passes your sessions on end-to-end encrypted and can't read them."],
  ['user-x', 'No account, no telemetry', "There's no Brigadier account to create and nothing reporting back on how you use it."],
  ['key-round', 'Your logins stay yours', "Your logins stay with the official CLIs, on your computer. Brigadier doesn't collect them."],
  ['hand', "The CLI's own permissions", 'Ask, Accept edits or Full access, exactly as the CLI defines them. No extra sandbox or gate sits between you and the CLI.'],
] as const;

export const bars = [
  ['Orchestration', 'Nothing stuck; jobs across CLIs land untouched.', 'Fault battery and landing bench · nightly'],
  ['Models and accounts', 'A quota hit never stops work; a switch loses nothing.', 'Switch timings and forecast error · nightly'],
  ['Computer use', 'Tasks finish in background apps; a step that would interrupt you is refused.', 'Computer-use bench · nightly'],
  ['Skills and MCP', 'Add once, works in every CLI and your plain terminal.', 'Live demo · one install, every CLI'],
  ['Long sessions', 'No compaction where the CLI allows it; fewer tokens than the plain CLI.', 'Continuity battery vs the plain CLI · nightly'],
] as const;

export const roadmap = [
  ['More agents', 'More CLIs soon.'],
  ['Phone notifications', 'Hear when a session needs you or is done.'],
  ['Bring in existing work', 'Open an existing branch, PR or CLI session as a Brigadier session.'],
  ['Fork a conversation', 'Start a new session from any earlier turn of a conversation.'],
  ['Published benchmarks', 'Bench reports for all five bars, linked from this page.'],
] as const;

export const faq = [
  ['What do I need?', 'A Mac running macOS 14 Sonoma or later, on Apple silicon or Intel, or a Windows or Linux PC on x64, plus at least one supported coding CLI installed and signed in. Computer use is Mac-only for now. Brigadier uses the subscriptions you already have.'],
  ['Is it free?', 'Yes. Brigadier is MIT-licensed open source. You pay only for the CLI subscriptions you already have.'],
  ['Do I need an account?', 'No. There is no Brigadier account and no telemetry.'],
  ['Does Brigadier see my code or tokens?', 'Brigadier runs locally on your computer, with no servers of its own. Your code and logins never go to Brigadier. It runs the official CLIs, under your logins.'],
  ['Does it push or merge on its own?', 'No. Your session runs git and gh as plain commands when the task calls for it. Work lands in the branch you chose, and nothing is pushed unless you ask.'],
  ['Will it run other CLIs?', 'Claude Code and Codex today. More are coming. Each runs as itself, under your login, and can work in a brigade.'],
] as const;
