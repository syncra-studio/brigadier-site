// Single source for every fact and link on the page. The page, the JSON-LD and
// the llms.txt files all read from here so they can't drift apart.

const REPO = 'https://github.com/syncra-studio/brigadier';
export const REPO_LABEL = 'github.com/syncra-studio/brigadier';
export const BREW = 'brew install --cask syncra-studio/tap/brigadier';

const RELEASES = `${REPO}/releases`;

// Each file's own address on brigadier.sh, and the version-free copy of it the app's release workflow attaches
// to every release, which GitHub's /releases/latest/download/<name> redirects to in the newest release.
// scripts/postbuild.mjs writes them into _redirects, so the links stay current and survive a move off GitHub.
const files = {
  macArm: ['mac-arm64', 'Brigadier-arm64.dmg'],
  macIntel: ['mac-intel', 'Brigadier-x64.dmg'],
  windows: ['windows', 'Brigadier-Setup.exe'],
  appImage: ['linux-appimage', 'Brigadier.AppImage'],
  deb: ['linux-deb', 'brigadier_amd64.deb'],
  rpm: ['linux-rpm', 'brigadier.x86_64.rpm'],
} as const;
type FileKey = keyof typeof files;
const latestFile = (name: string) => `${RELEASES}/latest/download/${name}`;
export const downloadNames = Object.fromEntries(Object.entries(files).map(([key, [, name]]) => [key, name])) as Record<FileKey, string>;
export const downloads = {
  ...(Object.fromEntries(Object.entries(files).map(([key, [path]]) => [key, `https://brigadier.sh/download/${path}`])) as Record<FileKey, string>),
  all: `${RELEASES}/latest`,
};
// Bare /download opens the page's download section; /download/mac is Apple silicon.
export const downloadRedirects = [
  ['/download', '/#download'],
  ['/download/mac', latestFile(files.macArm[1])],
  ...Object.values(files).map(([path, name]) => [`/download/${path}`, latestFile(name)]),
];

// Resolved once during the static build; no GitHub requests from visitors' browsers. No API, so no token and no API
// rate limit: /releases/latest redirects to the newest release's tag. Any failure fails the build, so
// Cloudflare keeps the last good deploy rather than showing an old version.
const head = (url: string) => fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(10_000) });
const latest = await head(downloads.all);
const tag = latest.ok ? latest.url.match(/\/releases\/tag\/([^/?#]+)$/)?.[1] : undefined;
if (!tag) throw new Error(`[release] No latest release: ${downloads.all} gave HTTP ${latest.status} at ${latest.url}`);
await Promise.all(Object.values(files).map(async ([, name]) => {
  const url = latestFile(name);
  const response = await head(url);
  if (!response.ok) throw new Error(`[release] Missing release asset: ${url} gave HTTP ${response.status}`);
}));

export const VERSION_LABEL = decodeURIComponent(tag);
export const VERSION = VERSION_LABEL.replace(/^v/, '');
console.log(`[release] Latest release: ${VERSION_LABEL}`);

export const site = {
  url: 'https://brigadier.sh',
  name: 'Brigadier',
  title: 'Brigadier: your coding agents, working as a brigade',
  description:
    'A free, open-source app for Mac, Windows and Linux that runs the official coding CLIs under your own logins, with a brigade of workers behind every session.',
  tagline: 'Your coding CLIs, under your own logins. A brigade behind every session.',
  publisher: 'Syncra Studio',
};

export const links = {
  repo: REPO,
  dmg: downloads.macArm,
  releases: RELEASES,
  homebrew: 'https://github.com/syncra-studio/homebrew-tap',
  docs: `${site.url}/docs`,
  install: `${site.url}/docs/install`,
  privacy: `${site.url}/docs/privacy`,
  license: `${REPO}/blob/main/LICENSE`,
  issues: `${REPO}/issues/new/choose`,
  verify: `${REPO}/blob/main/README.md#verify-a-download`,
  appStore: 'https://apps.apple.com/app/id6840001253',
};

export const requirements =
  'macOS 14 Sonoma or later, Apple silicon or Intel, signed and notarized · Windows or Linux, x64 · Computer use on Mac only · iOS simulators need Apple silicon · Needs a supported coding CLI';

export const hero = {
  pill: `${VERSION_LABEL} · New: Simulators · iPhone app on the App Store`,
  // The h1: the landing puts the mark before its last word. The sub is one string.
  title: 'Meet Brigadier',
  sub: 'Your coding agents, working as a brigade. A session splits big jobs across workers, then runs an adversarial review of their risky changes.',
  desk: {
    alt: 'The Brigadier app mid-task: the session Search results empty state split the job into two workers, Empty state UI on Claude Code and Clear filters on Codex. Its adversarial review finished, and the thread shows the real git merge of the worker’s branch, 2 files changed, Success, then Merged. Waiting on Clear filters. The rail shows the branch with 1 worker working and 2 done.',
  },
  howTitle: 'Say it. Watch it work.\nGet it back in your branch.',
  workspaceTitle: 'A terminal and notes\nyour agents can read.',
};

export const proof = [
  ['scale', 'Free and MIT'],
  ['user-x', 'No account'],
  ['eye-off', 'No telemetry'],
  ['monitor', 'Mac · Windows · Linux'],
  ['terminal', 'The official CLIs, your logins'],
  ['cpu', 'Local models, no sign-in'],
  ['smartphone', 'iPhone app, end-to-end encrypted'],
] as const;

export const steps = [
  {
    title: 'Say it',
    body: 'Type the task in plain words. Pick the CLI, the project and where it works: a new worktree off the branch you choose, your local checkout, or an existing worktree.',
  },
  {
    title: 'It works in the open',
    body: 'Real commands with their real output, as rows in the chat: your tests, git, the CLI’s own tools. Its questions and approvals show up as cards.',
  },
  {
    title: 'Big job? A brigade',
    body: 'The session starts workers on any of your CLIs, each in its own worktree off the session’s branch. They sit in its rail, never in your sidebar.',
  },
  {
    title: 'Back to your branch',
    body: 'Workers merge into the session’s branch with plain git. Review the diff, comment on lines, and open a pull request from the Changes card.',
  },
] as const;

type Chapter = {
  id: string;
  eyebrow: string;
  title: string;
  body: readonly string[];
  bullets: readonly string[];
  /** The one or two sentences the landing's tab shows; body stays whole for /index.md. */
  short?: string;
  /** Its docs page, linked from the landing's tab as Read more. */
  doc?: string;
  note?: string;
  /** Where the note links, if anywhere. */
  noteHref?: string;
  /** wide: a full-width scene under the words; left/right: the scene's side, the words beside it (the side-by-side run alternates, so keep it alternating); phones: the Mobile row. */
  layout: 'wide' | 'left' | 'right' | 'phones';
};

export const chapters: readonly Chapter[] = [
  {
    id: 'brigade',
    short: 'Big jobs split into workers on any of your CLIs, each in its own git worktree, so they never get in each other’s way.',
    doc: 'workers',
    eyebrow: 'The brigade',
    title: 'One session.\nA whole brigade.',
    body: [
      'Big jobs split into workers on any of your CLIs, each in its own git worktree, so they don’t get in each other’s way while they work. The lead is told to do small jobs itself and hand out the long or parallel parts.',
    ],
    bullets: [
      'Open any worker, read it live, and message it',
      'A worker’s question goes to the lead, which answers it or asks you',
      'Workers can start workers, four levels deep',
      'Sessions message each other, across CLIs',
      'Archive a session and its finished workers go with it',
    ],
    layout: 'wide',
  },
  {
    id: 'proof',
    short: 'Agents can sound sure and be wrong, so Brigadier checks: results are read from git, and risky changes go to a reviewer on another company’s model, told to break them.',
    doc: 'review',
    eyebrow: 'Proof, not claims',
    title: 'It doesn’t take\nan agent’s word for it.',
    body: [
      'Agents can sound sure and be wrong, so Brigadier checks. A worker’s result carries its branch, commits and diff stat, read from git, not just what the worker says. A worker’s risky changes go to a reviewer on another company’s model, told to break it with a command and its output, or an input and the wrong result. Overnight, nothing counts as done until that reviewer has checked the commit your branch is at and found nothing, or, from a part’s third review, each finding is fixed or rejected with a reason.',
    ],
    bullets: [
      'Adversarial review is on by default for workers’ risky changes, when you have a second company’s CLI: build or dependency files, removed tests, large changes, many tries, or a change a quick look finds sensitive',
      'Plans from Claude’s plan mode are reviewed before they’re acted on',
      'One review and one fix pass, never a loop; small, ordinary changes go through without one, and each result says why',
      'Review a turn’s exact diff with Last turn, comment on lines, and send the comments back',
      'Every command shows as a row with its real output',
    ],
    layout: 'wide',
  },
  {
    id: 'mobile',
    short: 'Not a remote control. Start sessions, follow their workers, review the diff line by line, drive the agent’s browser, type in its terminal and merge the pull request, from wherever you are.',
    doc: 'mobile',
    eyebrow: 'Brigadier for iPhone',
    title: 'Everything you need from your desk.\nNow in your pocket.',
    body: [
      'Brigadier for iPhone is not a remote control. Start a session in a new worktree, your checkout or an existing one, type or dictate the task, and follow its workers as they go. Review the last turn’s diff and comment on its lines, drive the agent’s browser tab, type into its terminal, pin notes on a mockup and pick one, then open the pull request and merge it. Pair it by scanning a QR code or typing the code your computer shows: on your Wi-Fi it connects directly; away from home, through the free relay or Tailscale.',
    ],
    bullets: [
      'Start, queue, steer, fork and rewind sessions, and dictate a message instead of typing it',
      'The last turn’s diff with comments on lines, files, notes, the terminal and the pull request inbox, with approve and merge',
      'Drive the agent’s own browser tab and answer its page’s dialogs; pin notes on a mockup and use the one you like',
      'Turn on notifications and the phone hears when a session needs you, is done, or stopped with an error, once you’ve been away from the computer two minutes, sealed so Apple and the relay never read them',
      'Face ID before the risky steps; each phone has its own switches on the computer, for the shell, Full access, overnight, settings and paths outside projects, and every use is logged',
      'End-to-end encrypted: the relay passes sealed traffic and holds no session keys. It’s free, with 0.15 GB per computer a month while the shared free budget lasts; Wi-Fi and Tailscale don’t count',
    ],
    note: 'Get the iPhone app on the App Store',
    noteHref: links.appStore,
    layout: 'phones',
  },
  {
    id: 'endless',
    short: 'Each session runs outside the app, so quitting, updating or a crash leaves it working, and a long chat carries on fresh instead of being compacted.',
    doc: 'never-ending',
    eyebrow: 'Never-ending sessions',
    title: 'Sessions that\nnever end.',
    body: [
      'Every session runs in its own process, outside the app, so quitting it, updating it or a crash leaves your agents working. And a long chat is never compacted by the CLI: past 250k tokens, or 75% of a smaller window, Brigadier carries the session on in a fresh conversation of the same agent, account, model and effort, started from a hand-off. In the thread, that’s one line: Context optimized.',
    ],
    bullets: [
      'If a task keeps filling its context without progress, it stops and says so',
      'Fork from any answer: into a new worktree with the files as they were then, or onto another agent',
      'Edit an earlier message to rewind: the chat goes back to just before it, and you keep your files or undo the agent’s changes, with Redo to put them back',
      'Move a chat to another CLI mid-way; it carries on from a hand-off',
      'Stopped at a usage limit with a reset time? It carries on by itself a minute after the reset, unless you turn that off',
    ],
    layout: 'left',
  },
  {
    id: 'overnight',
    short: 'It asks every question up front, works through the night at Full access, and leaves a Good morning card: what’s done with its proof, what’s left and why.',
    doc: 'overnight',
    eyebrow: 'Overnight',
    title: 'Give it the night.',
    body: [
      'Turn on Overnight and the session asks every question up front. Press Start night and walk away: it works on at Full access, answers its own workers and waits out usage limits. In the morning a Good morning card shows what’s done, each with its proof, what’s left and why, and what it decided for you, which you can change.',
    ],
    bullets: [
      'It won’t run a night in a folder you haven’t trusted',
      'Review the night’s changes in one click',
      'Keep it working with the lid closed, on Mac and Linux, if you turn that on; a Mac sleeps again at 10% battery',
    ],
    layout: 'right',
  },
  {
    id: 'browser',
    short: 'Agents open your dev server, click, type, and read the console and the network, already signed in with your imported profiles, while you watch or take over.',
    doc: 'browser',
    eyebrow: 'Browser use',
    title: 'A browser your\nagents drive.',
    body: [
      'Every session has a built-in browser. Agents open your dev server, click, type, read the console and the network requests, while you watch or take over. Import your profiles from Safari, Chrome, Arc, Dia, Brave, Edge and other Chromium browsers, and agent tabs open already signed in. On Windows, current Chrome’s cookies don’t come across.',
    ],
    bullets: [
      'At Ask and Auto, paying, sending and signing in ask you first; password fields stay closed at every level',
      'Each imported profile stays its own profile, with DevTools and device sizes',
      'Agents open a page for you to see with brigadier show',
    ],
    layout: 'left',
  },
  {
    id: 'simulators',
    short: 'Your agents boot, drive and check real iOS simulators and Android emulators, while you watch live inside Brigadier and take over with a click.',
    eyebrow: 'Simulators',
    title: 'Real devices.\nYour agents at the wheel.',
    body: [
      'Your agents boot iOS simulators and Android emulators, install the app, tap, type, swipe, open links, read the screen as a list of elements and read the logs, several steps in one command. You watch at full frame rate in the Devices panel, floating over the chat, in a tab or in its own window. Take over with your mouse and keyboard whenever you like: the agent waits, then carries on.',
    ],
    bullets: [
      'Works with Claude Code, Codex and OpenCode',
      'Home, Rotate, zoom, Screenshot and Record, in a phone frame that matches the platform',
      'iOS simulators on Apple silicon Macs; Android emulators on Mac, Windows and Linux, set up with one Install button in Settings › Simulators, no JDK or Android Studio (it downloads several GB)',
    ],
    layout: 'left',
  },
  {
    id: 'mockups',
    doc: 'mockups',
    eyebrow: 'Mockups',
    title: 'Mockups you can\nclick through.',
    body: [
      'Ask for a design and get variants as live pages, A, B and C, each in its own browser tab. Leave a note on one and only that one is drawn again; use the one you like and it’s built into the app.',
    ],
    bullets: ['Live pages, not pictures', 'A note goes to that variant’s agent alone', 'Once it’s built, open the real screen from its bar'],
    layout: 'right',
  },
  {
    id: 'git',
    short: 'Open a pull request from the Changes card, review and merge from one inbox, and press Fix to hand comments, failed checks or conflicts to an agent.',
    doc: 'pull-requests',
    eyebrow: 'Pull requests and git accounts',
    title: 'Pull requests,\nfrom one inbox.',
    body: [
      'Open a pull request from the Changes card: the branch is pushed for you, and a checkbox commits your local changes first. Review and merge GitHub pull requests from the inbox, and press Fix to hand comments, failed checks or conflicts to an agent. Sign in to as many GitHub accounts as you have through gh, and pick the one each project uses.',
    ],
    bullets: [
      'A GitHub account per project: its pull requests and sessions use it, and a signed-out pick is refused, never swapped',
      'Authored by me, Needs my review and Needs my team’s review; Open, Merged or Closed; squash, merge commit or rebase',
      'Attach a pull request to a session',
      'Branches you’ve published are fetched in the background',
    ],
    layout: 'left',
  },
  {
    id: 'computer',
    short: 'Agents use the apps on your Mac through each app’s accessibility tree: your pointer never moves, and the window you’re in keeps focus.',
    doc: 'computer-use',
    eyebrow: 'Computer use',
    title: "Your Mac's apps,\nnot your focus.",
    body: [
      "Agents can see and use the apps on your Mac, from any of your CLIs. They work in the background through each app's accessibility tree: your pointer never moves, the window you're in keeps focus, and while you're using an app, the agent waits for you.",
    ],
    bullets: [
      'The menu bar shows Using your computer, with the chat and Stop',
      'Brigadier itself and macOS security and sign-in prompts are off limits',
      'Pasting into a window with a password field is refused',
      'Off until you turn it on in Settings › Computer use. Mac only',
    ],
    layout: 'right',
  },
  {
    id: 'models',
    short: 'Several Claude Code and Codex accounts with their usage at a glance, and routing that gives each kind of job its own agent, model and effort.',
    doc: 'routing',
    eyebrow: 'Models, accounts and routing',
    title: 'Every account.\nThe right model per job.',
    body: [
      "Add several Claude Code and Codex accounts; the sidebar shows the tightest limit of the one in use, and Settings › Providers shows every account's 5-hour and weekly usage. Routing gives each kind of job its own ordered list of agent, model and effort, with rules like never above an effort you set, and Your results shows how much of each model's work you kept.",
    ],
    bullets: [
      'Turn on automatic switching and a chat at its limit moves to your next account with room, in the same conversation; Brigadier tells you first this may breach the vendor’s terms',
      'Image work goes to an image model',
      'Offers suggest newer models from your results and change nothing without your yes',
      'A model picker with search, favourites, efforts and the Fast tier',
    ],
    layout: 'left',
  },
  {
    id: 'plugins',
    short: 'Install a skill or MCP server once and every agent has it, in all your projects or the ones you choose.',
    doc: 'plugins',
    eyebrow: 'Plugins',
    title: 'Add it once.\nEvery agent has it.',
    body: [
      'Plugins are your skills and MCP servers, in one place for every agent. Install one once and every agent gets it in new sessions, in all your projects or the ones you choose. Browse the MCP Registry and skills.sh right from the app.',
    ],
    bullets: [
      'Most servers that need a sign-in sign in once, in Brigadier, and every session uses it',
      "Keys stay in your system's secret store; Brigadier keeps only their names",
      'It brings in the skills and MCP servers your agents already have',
      'brigadier mcp works the same on every agent',
    ],
    layout: 'right',
  },
];

export const workspace = [
  {
    title: 'Terminal',
    body: 'Terminal tabs in every session. Agents can list them, read them and open one, so a dev server’s output is something they can check.',
  },
  {
    title: 'Notes',
    body: 'Markdown notes per project. @-mention a note in a message and the agent reads it. Start a side chat beside a note.',
  },
] as const;

/** The "much more" card that leads the grid, full width, with its scene. */
export const moreLead = 'Notifications';

export const more = [
  ['bell', 'Notifications', 'A question for you, an approval, a mockup to pick, done, an error or a usage limit, with a badge for the sessions that need you. Click one to open its session.'],
  ['search', 'Search every session', '⌘K (Ctrl+K on Windows and Linux) searches the titles and messages of every session, archived ones too, plus commands.'],
  ['list-ordered', 'Queue and Steer', 'Queue messages while it works: edit, drag to reorder, delete, or Steer one into the running turn.'],
  ['at-sign', '@mentions', 'Files, folders, sessions, workers, tabs, notes and plugins.'],
  ['slash', 'The / menu', 'Commands, skills, MCP prompts and tools.'],
  ['square-terminal', '! runs a command', 'Start a message with ! to run it in the shell.'],
  ['paperclip', 'Attachments', 'Images, files and long pastes.'],
  ['layers', 'Background sessions', 'Start a task in the background with ⌘⌥Enter (Ctrl+Alt+Enter) and stay where you are.'],
  ['pin', 'Pin, archive, restore', 'Pin the sessions you need, archive the rest, and undo an archive.'],
  ['folder-git-2', 'Ready to run', 'New worktrees get the env files you pick, and in a trusted project your setup script runs before the first turn.'],
  ['shield-check', 'Ask, Auto or Full access', "Per session, mapped to the CLI's own modes. A project you haven't trusted stays at Ask."],
  ['download', 'Sets up your CLIs', "Setup installs a missing CLI with the vendor's own installer and signs it in with the CLI's own login."],
  ['refresh-cw', 'Auto-update', 'It checks for a new release and offers Restart to update; sessions keep running.'],
  ['file-check-2', 'Verifiable downloads', 'Every release ships GPG-signed SHA256SUMS.'],
  ['message-circle-warning', 'Feedback in one place', 'Send feedback as a GitHub issue, under your own account.'],
  ['sliders-horizontal', 'Your setup respected', 'Sessions load your CLAUDE.md or AGENTS.md, settings, skills, MCP servers and hooks. Brigadier adds its own instructions and leaves the CLI’s own memory off until you turn it on.'],
] as const;

export const trust = [
  ['laptop', 'Runs locally on your computer', "Brigadier's servers never see your code. If you turn on the relay to reach your computer from your iPhone, it passes your sessions on end-to-end encrypted and can't read them."],
  ['user-x', 'No account, no telemetry', "There's no Brigadier account to create and nothing reporting back on how you use it."],
  ['key-round', 'Your logins stay yours', "Your logins stay with the official CLIs, on your computer. Brigadier doesn't collect them."],
  ['hand', "The CLI's own permissions", "Ask, Auto or Full access, mapped to the CLI's own modes, and an untrusted project stays at Ask. Brigadier adds a few guards of its own, such as never typing into a password field, and at Ask and Auto, asking before its browser pays, sends or signs in."],
] as const;

export const roadmap = [
  ['Bring in existing work', 'Open an existing CLI session as a Brigadier session.'],
  ['More agents and hosts', 'More CLIs and agents, and merge requests on GitLab.'],
  ['A code-signed Windows installer', 'So SmartScreen stops asking.'],
  ['Published benchmarks', 'Bench reports, linked from this page.'],
] as const;

export const faq = [
  ['What do I need?', 'A Mac running macOS 14 Sonoma or later, on Apple silicon or Intel, or a Windows or Linux PC on x64, plus at least one supported coding CLI installed (signed in, unless it runs local models). Computer use is Mac-only for now. Brigadier uses the subscriptions you already have.'],
  ['Is it free?', 'Yes. Brigadier is MIT-licensed open source. You pay only for the CLI subscriptions you already have.'],
  ['Do I need an account?', 'No. There is no Brigadier account and no telemetry.'],
  ['Does Brigadier see my code or tokens?', "No. Brigadier runs locally on your computer and runs the official CLIs under your logins; your code and logins never go to Brigadier. The optional relay that lets the phone app reach your computer passes your sessions on end-to-end encrypted and can't read them."],
  ['Does it push or merge on its own?', "Brigadier itself pushes only when you create a pull request: it pushes that branch, and a checkbox commits your uncommitted changes first. Your session runs git and gh as plain commands when the task calls for it, at the permission level you picked."],
  ['Can I use it from my phone?', "Yes: get Brigadier for iPhone on the App Store, free. Pair it with a QR code or by typing a code; it connects directly on your Wi-Fi, or from anywhere through Brigadier's relay or Tailscale, end-to-end encrypted. The relay is free, with 0.15 GB per computer a month while the shared free budget lasts."],
  ['Does it work on Windows and Linux?', "Yes: a Windows x64 installer, and an AppImage, .deb and .rpm for Linux x64. The Windows installer isn't code-signed yet, so SmartScreen may ask: choose More info, then Run anyway. Computer use is Mac only."],
  ['Will it run other CLIs?', 'Claude Code, Codex and OpenCode today, and OpenCode can run local models through ollama, LM Studio or vLLM with no sign-in. More are coming. Each runs as itself, under your login, and can work in a brigade.'],
] as const;

export const cta = {
  title: 'Give it a task tonight.\nFind it in your branch by morning.',
  body: "Overnight, the session asks everything up front, then works on at Full access: it starts workers when it needs them, answers them and waits out a usage limit. In the morning a card shows what's done, with proof, what isn't, and what it decided for you.",
  next: 'Then open Brigadier: it finds your CLIs, or installs and signs one in, and you give it a task.',
};
