// The docs' map: groups and pages in reading order. It drives the sidebar, previous / next and the
// search index. A page shows only once its file exists under src/pages/docs, so the map can list
// pages before they're written without a dead link.

export type DocPage = { slug: string; title: string; lead: string };
export type DocGroup = { title: string; pages: DocPage[] };

const TREE: DocGroup[] = [
  {
    title: 'Start here',
    pages: [
      { slug: '', title: 'Brigadier in one minute', lead: 'What Brigadier is, what it does for you, and what it is not.' },
      { slug: 'install', title: 'Install', lead: 'Download Brigadier for Mac, Windows or Linux, check the file, update and uninstall.' },
      { slug: 'get-started', title: 'Get started', lead: 'Setup, your first project and your first session, step by step.' },
      { slug: 'features', title: 'Every feature, per system', lead: 'One table of everything Brigadier does, on Mac, Windows, Linux and your phone.' },
    ],
  },
  {
    title: 'How Brigadier works',
    pages: [
      { slug: 'sessions', title: 'Sessions', lead: 'Where a session works, how to find the one that needs you, and how to keep the list tidy.' },
      { slug: 'workers', title: 'Workers', lead: 'How a session hands parts of a job to workers, and how their work comes back.' },
      { slug: 'never-ending', title: 'Sessions that keep going', lead: 'Quitting, updating, a full context or a usage limit doesn’t end a session.' },
      { slug: 'permissions', title: 'Permissions and questions', lead: 'How much an agent may do on its own, and how it asks you.' },
    ],
  },
  {
    title: 'Chat',
    pages: [
      { slug: 'composer', title: 'The message box', lead: 'Attach, mention, queue, steer and run commands from where you type.' },
      { slug: 'voice', title: 'Voice', lead: 'Dictate a message; your computer turns speech into text, offline.' },
      { slug: 'fork-rewind', title: 'Fork, rewind and switch', lead: 'Branch a chat, go back to an earlier message, or move it to another agent.' },
    ],
  },
  {
    title: 'Agents and routing',
    pages: [
      { slug: 'agents', title: 'Agents and accounts', lead: 'The coding CLIs Brigadier runs, your accounts on them, and their usage.' },
      { slug: 'routing', title: 'Routing and models', lead: 'Which agent, model and effort each kind of work gets.' },
    ],
  },
  {
    title: 'Review and ship',
    pages: [
      { slug: 'review', title: 'Changes and review', lead: 'See what changed, read the last turn’s diff and send comments back.' },
      { slug: 'pull-requests', title: 'Pull requests', lead: 'Open, review, fix and merge pull requests without leaving Brigadier.' },
      { slug: 'git', title: 'Projects and git', lead: 'Projects, trust, git accounts per project and what a new worktree gets.' },
    ],
  },
  {
    title: 'Workspace',
    pages: [
      { slug: 'browser', title: 'Browser', lead: 'The built-in browser your agents drive, and bringing in your own browser’s data.' },
      { slug: 'terminal', title: 'Terminal and files', lead: 'Terminal tabs your agents can read, and the session’s files.' },
      { slug: 'notes', title: 'Notes', lead: 'Markdown notes per project that your agents read.' },
      { slug: 'mockups', title: 'Mockups', lead: 'See a few versions of a screen as live pages before anything is built.' },
      { slug: 'computer-use', title: 'Computer use', lead: 'Agents that use the apps on your Mac without taking your mouse.' },
      { slug: 'simulators', title: 'Simulators', lead: 'Agents that boot, drive and check iOS Simulators and Android emulators while you watch.' },
      { slug: 'plugins', title: 'Plugins', lead: 'Skills and MCP servers, installed once for every agent.' },
    ],
  },
  { title: 'Overnight', pages: [{ slug: 'overnight', title: 'Overnight', lead: 'Agree on the work, start the night, read what was done in the morning.' }] },
  {
    title: 'Mobile',
    pages: [
      { slug: 'mobile', title: 'Mobile', lead: 'Your sessions in your pocket: pair a phone, then chat, answer and review from it.' },
      { slug: 'connections', title: 'Connections and relay', lead: 'How the phone reaches your computer, and what the relay can see.' },
      { slug: 'notifications', title: 'Notifications', lead: 'When Brigadier tells you a session needs you or is done.' },
    ],
  },
  {
    title: 'Recipes',
    pages: [
      { slug: 'recipes/split-a-task', title: 'Split a task across workers', lead: 'Hand a three-part change to workers and review what comes back.' },
      { slug: 'recipes/overnight-run', title: 'Run a job overnight', lead: 'Agree on the list, start the night, read Good morning.' },
      { slug: 'recipes/fix-from-your-phone', title: 'Fix something from your phone', lead: 'Answer a card and send a fix from your phone.' },
    ],
  },
  {
    title: 'Reference',
    pages: [
      { slug: 'settings', title: 'Settings', lead: 'Every Settings page and what each row does.' },
      { slug: 'shortcuts', title: 'Keyboard shortcuts', lead: 'Every shortcut, with its Mac and Windows or Linux keys.' },
      { slug: 'privacy', title: 'Privacy on your computer', lead: 'What stays on your computer and what Brigadier contacts.' },
      { slug: 'troubleshooting', title: 'Troubleshooting', lead: 'What to do when Brigadier or an agent doesn’t work.' },
    ],
  },
];

const files = { ...import.meta.glob('../pages/docs.astro'), ...import.meta.glob('../pages/docs/**/*.astro') };
const exists = (slug: string) => `../pages/docs${slug ? `/${slug}` : ''}.astro` in files;

export const docGroups: DocGroup[] = TREE.map((g) => ({ ...g, pages: g.pages.filter((p) => exists(p.slug)) })).filter((g) => g.pages.length);
export const docPages: DocPage[] = docGroups.flatMap((g) => g.pages);
export const docHref = (slug: string) => (slug ? `/docs/${slug}` : '/docs');

export function docPage(slug: string): DocPage {
  const page = docPages.find((p) => p.slug === slug);
  if (!page) throw new Error(`docs: no page "${slug}" in src/data/docs.ts`);
  return page;
}

/** A link to a docs page if it's written yet, else null, so a page can name another without a dead link. */
export const docLink = (slug: string) => (exists(slug) ? docHref(slug) : null);
