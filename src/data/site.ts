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
  title: 'Brigadier: run coding agents in parallel, on desktop and phone',
  // The one place the landing names the agents (meta, og, llms.txt, JSON-LD); the visible copy stays agent-neutral, bar the FAQ.
  description:
    'Free, open-source app for Mac, Windows and Linux that runs Claude Code, Codex and OpenCode in parallel, each in its own git worktree, plus an iPhone app.',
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
  'macOS 14 Sonoma or later, Apple silicon or Intel, signed and notarized · Windows and Linux, x64 · Works with the coding agents you already use';

export const hero = {
  pill: `${VERSION_LABEL} · New: Simulators · iPhone app on the App Store`,
  // The h1: the landing puts the mark before its last word. The sub is one string.
  title: 'Meet Brigadier',
  sub: 'Your coding agents, working as a brigade. A session splits big jobs across workers, then runs an adversarial review of their risky changes.',
  desk: {
    alt: 'The Brigadier app mid-task: the session Search results empty state split the job into two workers, Empty state UI on Claude Code and Clear filters on Codex. Its adversarial review finished, and the thread shows the real git merge of the worker’s branch, 2 files changed, Success, then Merged. Waiting on Clear filters. The rail shows the branch with 1 worker working and 2 done.',
  },
  howTitle: 'Run several coding agents at once,\neach in its own worktree.',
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
    body: 'Type the task in plain words. Pick the agent, the project and where it works: a new worktree off the branch you choose, your local checkout, or an existing worktree.',
  },
  {
    title: 'It works in the open',
    body: 'Real commands with their real output, as rows in the chat: your tests, git, the agent’s own tools. Its questions and approvals show up as cards.',
  },
  {
    title: 'Big job? A brigade',
    body: 'The session starts workers on any of your agents, each in its own worktree off the session’s branch. They sit in its rail, never in your sidebar.',
  },
  {
    title: 'Back to your branch',
    body: 'Workers merge into the session’s branch with plain git. Review the diff, comment on lines, and open a pull request from the Changes card.',
  },
] as const;

/** The app's showcase: numbered callouts on scene-app.png, at x/y % of the picture. The steps above are folded in; they stay whole for /index.md. */
export const spots = [
  { x: 42.5, y: 69, title: 'Say it', body: 'Type or dictate the task. Pick the agent, the project and where it works: a new worktree, your checkout or an existing one.' },
  { x: 52.5, y: 34.6, title: 'A brigade on it', body: 'Big jobs split into workers on any of your agents, each in its own worktree. Workers can start workers, four levels deep.' },
  { x: 61, y: 47.6, title: 'Real commands', body: 'Every command is a row with its real output: your tests, git, the agent’s own tools. Questions and approvals come as cards.' },
  { x: 56, y: 43.6, title: 'Checked by another company', body: 'Risky changes go to a reviewer on another company’s model, told to break them.' },
  { x: 49.5, y: 61, title: 'Back in your branch', body: 'Workers merge into the session’s branch with plain git. Each result is read from git, not taken on the worker’s word.' },
  { x: 79.5, y: 37.6, title: 'Workers and Changes', body: 'Workers live in the session’s rail, never your sidebar. Review the diff, comment on lines, open the pull request.' },
  { x: 52.5, y: 72.6, title: 'Full access, or the night', body: 'Ask, Auto or Full access per session. Turn on Overnight and it works till morning.' },
  { x: 73, y: 55.4, title: 'The same session, on iPhone', body: 'Follow it live and answer it from your phone, wherever you are.' },
] as const;

/** The iPhone band: its huge line and every chip, all from the app as it is (Brigadier for iPhone). */
export const phoneBand = {
  title: 'Everything on your desk.\nNow in your pocket.',
  chips: [
    ['message-square-plus', 'New chats on any project'],
    ['sliders-horizontal', 'Any agent, model and effort'],
    ['mic', 'Dictate'],
    ['paperclip', 'Photos, files, @ and /'],
    ['list-ordered', 'Queue messages'],
    ['users', 'Every worker, live'],
    ['hand', 'Questions and approvals'],
    ['file-diff', 'Diffs with line comments'],
    ['git-fork', 'Fork and rewind'],
    ['git-pull-request', 'Review and merge PRs'],
    ['globe', 'Drive the browser'],
    ['square-terminal', 'Type in the terminal'],
    ['folder-open', 'Read files'],
    ['layout-template', 'Pick a mockup'],
    ['scan-face', 'Face ID on risky steps'],
    ['bell', 'Notifications'],
    ['monitor-smartphone', 'Several computers'],
  ],
} as const;

/** What the first users (the team's colleagues and friends) told us they love. Their words, made short; no quotes, names or numbers. `href` opens the matching tab or doc. */
export const loved = [
  ['smartphone', 'The iPhone app. All of it, in your pocket.', '#mobile', ''],
  ['globe', 'A browser the agents drive, already signed in with your imported profiles.', '#browser', ''],
  ['layout-template', 'Mockups you click through, then build.', '#mockups', ''],
  ['repeat', 'Hit a usage limit and the chat moves to your next account or agent with room.', '/docs/agents#at-a-usage-limit-switch-accounts-or-agents', ''],
  ['route', 'The right model for every job, falling through the moment one runs out.', '#routing', ''],
  ['mouse-pointer-2', 'Computer use in the background. Your pointer and your focus stay yours.', '#computer', ''],
  ['tablet-smartphone', 'Simulators, driven by your agents.', '#simulators', 'Requested, and shipped'],
  ['mic', 'Talk instead of typing.', '/docs/voice', 'Requested, and shipped'],
  ['infinity', 'No context wall. Your goal and every result carry on.', '#endless', ''],
  ['puzzle', 'One library of plugins, MCP servers and skills for every agent. Workers pull in only what they need.', '#plugins', ''],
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
    short: 'Big jobs split into workers on any of your coding agents, each in its own git worktree, so they never get in each other’s way.',
    doc: 'workers',
    eyebrow: 'The brigade',
    title: 'One session.\nA whole brigade.',
    body: [
      'Big jobs split into workers on any of your coding agents, each in its own git worktree, so they don’t get in each other’s way while they work. The lead is told to do small jobs itself and hand out the long or parallel parts.',
    ],
    bullets: [
      'Open any worker, read it live, and message it',
      'A worker’s question goes to the lead, which answers it or asks you',
      'Workers can start workers, four levels deep',
      'Sessions message each other, across agents',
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
      'Adversarial review is on by default for workers’ risky changes: build or dependency files, removed tests, large changes, many tries, or a change a quick look finds sensitive',
      'Plans from plan mode are reviewed before they’re acted on',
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
      'Brigadier for iPhone is not a remote control. Start a session in a new worktree, your checkout or an existing one, type or dictate the task, and follow its workers as they go. Review the last turn’s diff and comment on its lines, drive the agent’s browser tab, type into its terminal, pick a mockup, then open the pull request and merge it. Pair it by scanning a QR code or typing the code your computer shows: on your Wi-Fi it connects directly; away from home, through the free relay or Tailscale.',
    ],
    bullets: [
      'Start, queue, steer, fork and rewind sessions, and dictate a message instead of typing it',
      'The last turn’s diff, file by file, with comments on lines sent back to the session; the pull request inbox: review, approve, comment, squash-merge, or create one from a session',
      'Drive the agent’s own browser tab, type into its terminal, read files and pick the mockup you like',
      'Turn on notifications and the phone hears when a session needs you, is done, or stopped with an error, once you’ve been away from the computer two minutes, sealed so Apple and the relay never read them',
      'Face ID before the risky steps; each phone has its own switches on the computer, for the shell, Full access, overnight, settings and paths outside projects, and every use is logged',
      'Pair several computers and switch between them; end-to-end encrypted, the relay passes sealed traffic and holds no session keys. And it’s free',
    ],
    note: 'Get the iPhone app on the App Store',
    noteHref: links.appStore,
    layout: 'phones',
  },
  {
    id: 'endless',
    short: 'A chat never hits a context wall. When it fills up, Brigadier compacts the conversation’s context between turns and, every few rounds, hands the work to a fresh conversation that carries on as if nothing happened.',
    doc: 'never-ending',
    eyebrow: 'Never-ending sessions',
    title: 'Sessions that\nnever end.',
    body: [
      'Every session runs in its own process, outside the app, so quitting, updating or a crash leaves your agents working. And a chat never hits a context wall: when it fills up, Brigadier compacts the conversation’s context right after a turn ends, never in the middle of one, and every few rounds hands the work to a fresh conversation built from a hand-off note. The note keeps your goal, your newest messages and every worker’s result, so the work carries on as if nothing happened. In the thread, that’s one line: Context optimized.',
    ],
    bullets: [
      'Your goal is never lost: the hand-off keeps your first message, your newest ones and a pointer to every worker’s result',
      'It never cuts a running turn; optimizing context waits for the turn to end',
      'The lead and every one of its workers renew the same way, and a chat whose agent lost its saved conversation renews from the hand-off',
      'Fork from any answer: into a new worktree with the files as they were then, or onto another agent',
      'Edit an earlier message to rewind: the chat goes back to just before it, and you keep your files or undo the agent’s changes, with Redo to put them back',
      'Move a chat to another agent mid-way; it carries on from a hand-off',
      'Stopped at a usage limit with a reset time? It carries on by itself a minute after the reset',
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
      'Keeps your Mac or Linux laptop working with the lid closed, when you turn that on',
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
      'Every session has a built-in browser. Agents open your dev server, click, type, read the console and the network requests, while you watch or take over. Import your profiles from Safari, Chrome, Arc, Dia, Brave, Edge and other Chromium browsers, and agent tabs open already signed in.',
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
      'Works with every coding agent you run in Brigadier',
      'Home, Rotate, zoom, Screenshot and Record, in a phone frame that matches the platform',
      'iOS simulators and Android emulators side by side; Android sets up with one Install button, no JDK and no Android Studio',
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
      'A GitHub account per project: its pull requests and sessions always use the right one',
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
      'Yours to switch on, in Settings › Computer use',
    ],
    layout: 'right',
  },
  {
    id: 'routing',
    short: 'Every kind of work gets its own ordered list of agent, model and effort. Brigadier runs the first one with room, falls through to the next the moment it runs out, and keeps score of whose work you kept.',
    doc: 'routing',
    eyebrow: 'Routing',
    title: 'The right model\nfor every job.',
    body: [
      'Routing is how a brigade picks its people. Write code, Look into the codebase, Research the web, Plan and orchestrate, Quick actions, Review and Images each get their own ordered list of agent, model and effort, and you can add jobs of your own. A worker takes the first entry with an account that has room, and falls through to the next, even on another agent, when one runs out. Rules keep every launch in line, and Your results show, per job, how much of each model’s work was merged and kept, read straight from git.',
    ],
    bullets: [
      'Falls through to the next model, on any agent, the moment one is out of quota',
      'Several accounts with every 5-hour and weekly window at a glance; turn on automatic switching and a chat at its limit moves to your next account with room',
      'Reviews always go to a different company than every model that wrote the work',
      'Your results: per job and per model, how much work was merged and kept, read from git so it never goes stale',
      'Rules every launch obeys: never use a model, never go above an effort',
      'A wrong result retries smart: one effort up, then the job’s next model, at most two steps before you decide',
      'Images go only to models that make images, in your order',
      'Switch a running chat to another agent or model and it carries on from a hand-off',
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
      'Workers start lean and pull in a skill or an MCP tool through brigadier only when the job needs it',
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
  ['mic', 'Dictate', 'Press the mic and talk. The voice model runs on your computer, offline, in 25 languages.'],
  ['at-sign', '@mentions', 'Files, folders, sessions, workers, tabs, notes and plugins.'],
  ['slash', 'The / menu', 'Commands, skills, MCP prompts and tools.'],
  ['square-terminal', '! runs a command', 'Start a message with ! to run it in the shell.'],
  ['paperclip', 'Attachments', 'Images, files and long pastes.'],
  ['layers', 'Background sessions', 'Start a task in the background with ⌘⌥Enter (Ctrl+Alt+Enter) and stay where you are.'],
  ['pin', 'Pin, archive, restore', 'Pin the sessions you need, archive the rest, and undo an archive.'],
  ['gauge', 'Usage at a glance', 'Your agents’ tightest limits and when they reset, from Usage at the foot of the sidebar; every account’s 5-hour and weekly windows on its agent’s page.'],
  ['folder-git-2', 'Ready to run', 'New worktrees get the env files you pick, and in a trusted project your setup script runs before the first turn.'],
  ['shield-check', 'Ask, Auto or Full access', "Per session, mapped to the CLI's own modes. A project you haven't trusted stays at Ask."],
  ['download', 'Sets up your agents', "Setup installs a missing coding agent with its vendor's own installer and signs it in with its own login."],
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
  ['More agents and hosts', 'More coding agents, and merge requests on GitLab.'],
  ['Published benchmarks', 'Bench reports, linked from this page.'],
] as const;

export const faq = [
  ['What do I need?', 'A Mac running macOS 14 Sonoma or later, on Apple silicon or Intel, or a Windows or Linux PC on x64, and a coding agent: sign in with the subscription you already have, or run local models with no sign-in at all. Setup installs the agent for you if it’s missing.'],
  ['Is it free?', 'Yes. Brigadier is MIT-licensed open source. You pay only for the agent subscriptions you already have.'],
  ['Do I need an account?', 'No. There is no Brigadier account and no telemetry.'],
  ['Does Brigadier see my code or tokens?', "No. Brigadier runs locally on your computer and runs the official CLIs under your logins; your code and logins never go to Brigadier. The optional relay that lets the phone app reach your computer passes your sessions on end-to-end encrypted and can't read them."],
  ['Does it push or merge on its own?', "Brigadier itself pushes only when you create a pull request: it pushes that branch, and a checkbox commits your uncommitted changes first. Your session runs git and gh as plain commands when the task calls for it, at the permission level you picked."],
  ['Can I use it from my phone?', "Yes: get Brigadier for iPhone on the App Store, free. Pair it with a QR code or by typing a code; it connects directly on your Wi-Fi, or from anywhere through Brigadier's relay or Tailscale, end-to-end encrypted. The relay is free."],
  ['Does it work on Windows and Linux?', 'Yes: a Windows x64 installer, and an AppImage, .deb and .rpm for Linux x64, with the same sessions, workers and browser as on a Mac.'],
  ['Which coding agents does it work with?', 'Claude Code, Codex and OpenCode, each running as itself under your own login: bring your Claude or ChatGPT subscription, or run local models through ollama, LM Studio or vLLM with no sign-in. More agents are on the way, and every one of them can work in a brigade.'],
] as const;

export const cta = {
  title: 'Give it a task tonight.\nFind it in your branch by morning.',
  body: "Overnight, the session asks everything up front, then works on at Full access: it starts workers when it needs them, answers them and waits out a usage limit. In the morning a card shows what's done, with proof, what isn't, and what it decided for you.",
  next: 'Then open Brigadier: it finds your CLIs, or installs and signs one in, and you give it a task.',
};
