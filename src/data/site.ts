// Single source for every fact and link on the page. The page, the JSON-LD and
// the llms.txt files all read from here so they can't drift apart.

export const VERSION = '0.2.0';
export const VERSION_LABEL = 'v0.2.0';
// The universal DMG exists only on the alpha's tag.
const ALPHA = 'v0.1.0-alpha';
export const REPO = 'https://github.com/syncra-studio/brigadier';
export const REPO_LABEL = 'github.com/syncra-studio/brigadier';
export const BREW = 'brew install --cask syncra-studio/tap/brigadier';

export const site = {
  url: 'https://brigadier.sh',
  name: 'Brigadier',
  title: 'Brigadier: your coding CLIs, working as a brigade',
  description:
    'Brigadier is a free, open-source app for Mac, Windows and Linux that runs Claude Code, Codex and OpenCode, the official CLIs under your own logins, with a brigade of workers behind every session, each in its own git worktree.',
  tagline: 'The official CLIs, under your logins. A brigade behind every session.',
  publisher: 'Syncra Studio',
};

export const links = {
  repo: REPO,
  dmg: `${REPO}/releases/download/${ALPHA}/Brigadier-0.1.0-alpha-universal.dmg`,
  releases: `${REPO}/releases`,
  homebrew: 'https://github.com/syncra-studio/homebrew-tap',
  docs: `${site.url}/docs`,
  install: `${site.url}/docs/install`,
  privacy: `${site.url}/docs/privacy`,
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
    body: 'It reads, edits and runs real commands: your tests, codex review, git. Each shows as a row with its real output and whether it succeeded.',
    bullets: [
      'Checks, reviews and merges are plain commands',
      "Permissions map to your CLI's own modes",
      'Small jobs stay in one session, with no setup',
    ],
    alt: "The session's Browser tab on localhost:5173 shows the storefront search page with its new empty state: No results for linen jacket, with a Clear filters button.",
  },
  {
    icon: 'scan-eye',
    title: 'Big job? It brings a brigade',
    body: "When the job calls for it, the session starts workers on any of your CLIs, each in its own worktree from the session's branch. They show in its rail, never in your sidebar.",
    bullets: [
      "A worker's question goes to the session, which answers it or asks you",
      'Open any worker and read it as it works',
      'Archive the session and its workers go with it',
    ],
    alt: 'A session with two workers in its rail. The Clear-filters tests worker, on Codex, is open beside the thread and receives the answer: Yes, you can add msw.',
  },
  {
    icon: 'git-merge',
    title: 'Then it comes back to your branch',
    body: "Workers merge into the session's branch with plain git. In your local checkout, that's the branch you picked; in a new worktree, it's the session's own branch, ready to review and, if you like, to open as a pull request.",
    bullets: [
      "A conflict is git's own, right in the thread",
      'Review the whole branch, or just the last turn',
      'Open a pull request from the Changes card',
    ],
    alt: "The Changes tab shows the whole turn's diff from git, +96 −4 across four files, with SearchResults.tsx and EmptyState.tsx open.",
  },
] as const;

export const capabilities = {
  models: {
    eyebrow: 'Models and accounts',
    title: 'Every account.\nOne place.',
    body: [
      "Add several Claude Code and Codex accounts. The sidebar shows the tightest limit of the one in use, with its reset time; Settings › Providers shows every account's 5-hour and weekly usage. Routing gives each kind of job its own ordered list of agent, model and effort, with rules like never above an effort you set.",
      'When a usage limit gives a reset time, a chat stopped there carries on by itself a minute after it, unless you turn that off. Or turn on automatic switching, and the chat moves on to your next signed-in account with room, in the same conversation; Brigadier tells you first that this may breach the vendor’s terms.',
    ],
    alt: 'A session thread where a divider shows the chat moving from the Work account to Personal at a usage limit, beside the Accounts list and a card with the time it resumes.',
  },
  computer: {
    eyebrow: 'Computer use',
    title: "Your Mac's apps,\nnot your focus.",
    body: [
      "Sessions, Chats and their workers can see and use the apps on your Mac, from Claude Code, Codex or OpenCode. They work in the background, through each app's accessibility tree: your pointer never moves, the window you're in keeps focus, and while you're using an app, the agent waits for you.",
      'While an agent uses your computer, the menu bar says so, with the chat and Stop. Brigadier itself and macOS security and sign-in prompts are off limits, and pasting into a window with a password field is refused. It stays off until you turn it on in Settings › Computer use. macOS only for now.',
    ],
    alt: 'In the background an agent taps Clear filters in the iPhone Simulator while you keep typing release notes in Notes; the menu bar shows the session and Stop.',
  },
  skills: {
    eyebrow: 'Skills and MCP',
    title: 'Add it once.\nEvery agent has it.',
    body: [
      'One Library for skills and MCP servers. Install one once and every agent gets it in new sessions, in all your projects or the ones you choose, with no app restart. Browse the MCP Registry and skills.sh right from the app.',
      "A server that needs a sign-in signs in once, in Brigadier, and every session uses it. Keys are kept by your system's secret store; the Library keeps only their names.",
    ],
    alt: 'The Library lists release-notes, playwright and linear, each marked for Claude Code and Codex; linear waits for Sign in.',
  },
} as const;

export const more = [
  ['git-fork', 'Fork and rewind', 'Fork a chat from any answer, onto the same CLI or another. Rewind to an earlier message and undo the file changes Brigadier recorded since.'],
  ['message-square-code', 'Code review view', 'Comment on the diff and send your comments to the session.'],
  ['sliders-horizontal', 'Your setup respected', 'Sessions load your CLAUDE.md and AGENTS.md, settings, skills, MCP servers, plugins and hooks, as the plain CLI does.'],
  ['terminal', 'Official CLIs', 'The official CLIs, unmodified, under your own logins.'],
  ['play', 'Ready to run', 'New worktrees get the env files you pick and can run your setup script.'],
  ['layout-panel-left', 'A workspace per session', 'Terminal, a built-in browser your agents can drive, notes and pull requests, in tabs.'],
  ['search', 'Search every session', '⌘K searches the titles and messages of every session, archived ones too.'],
  ['layers', 'Background sessions', 'Start a task in the background and keep working where you are.'],
  ['shield-check', "The CLI's own permissions", "Ask, Auto or Full access, mapped to the CLI's own modes. Its prompts show up as cards."],
  ['git-pull-request', 'Pull requests', 'Open a pull request from the Changes card, and review and merge GitHub pull requests from one inbox.'],
] as const;

export const trust = [
  ['laptop', 'Runs locally on your computer', "Brigadier's servers never see your code. If you turn on the relay to reach your computer from your iPhone, it passes your sessions on end-to-end encrypted and can't read them."],
  ['user-x', 'No account, no telemetry', "There's no Brigadier account to create and nothing reporting back on how you use it."],
  ['key-round', 'Your logins stay yours', "Your logins stay with the official CLIs, on your computer. Brigadier doesn't collect them."],
  ['hand', "The CLI's own permissions", "Ask, Auto or Full access, mapped to the CLI's own modes, and an untrusted project stays at Ask. Brigadier adds a few guards of its own, such as asking before its browser pays, sends or signs in."],
] as const;

export const roadmap = [
  ['The iPhone app on the App Store', 'Reach your sessions from your phone, end-to-end encrypted.'],
  ['More agents', 'More CLIs beyond Claude Code, Codex and OpenCode.'],
  ['Bring in existing work', 'Open an existing CLI session as a Brigadier session.'],
  ['Published benchmarks', 'Bench reports, linked from this page.'],
] as const;

export const faq = [
  ['What do I need?', 'A Mac running macOS 14 Sonoma or later, on Apple silicon or Intel, or a Windows or Linux PC on x64, plus at least one supported coding CLI installed and signed in. Computer use is Mac-only for now. Brigadier uses the subscriptions you already have.'],
  ['Is it free?', 'Yes. Brigadier is MIT-licensed open source. You pay only for the CLI subscriptions you already have.'],
  ['Do I need an account?', 'No. There is no Brigadier account and no telemetry.'],
  ['Does Brigadier see my code or tokens?', "No. Brigadier runs locally on your computer and runs the official CLIs under your logins; your code and logins never go to Brigadier. The optional relay that lets the iPhone app reach your computer passes your sessions on end-to-end encrypted and can't read them."],
  ['Does it push or merge on its own?', "Brigadier itself doesn't push: the one push in the app is the checkbox when you create a pull request. Your session runs git and gh as plain commands when the task calls for it, at the permission level you picked."],
  ['Will it run other CLIs?', 'Claude Code, Codex and OpenCode today, and OpenCode can run local models through ollama, LM Studio or vLLM with no sign-in. More are coming. Each runs as itself, under your login, and can work in a brigade.'],
] as const;
