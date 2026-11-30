// The docs' two JS extras: copy buttons on commands, and search (⌘K / Ctrl K / "/").
// Both are hidden in the HTML and shown here, so without JS nothing on the page is dead.

type Section = { url: string; page: string; heading: string; text: string };
type Suggestion = { url: string; title: string };
type Recent = { url: string; title: string };

// Copy buttons
document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((btn) => {
  btn.hidden = false;
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy ?? '');
      btn.dataset.copied = '';
      btn.textContent = 'Copied';
      setTimeout(() => {
        delete btn.dataset.copied;
        btn.textContent = 'Copy';
      }, 1600);
    } catch {
      btn.textContent = 'Select and copy';
    }
  });
});

// Search
const dialog = document.querySelector<HTMLDialogElement>('[data-search]');
const opener = document.querySelector<HTMLButtonElement>('[data-search-open]');
const input = document.querySelector<HTMLInputElement>('[data-search-input]');
const list = document.querySelector<HTMLUListElement>('[data-search-list]');
const none = document.querySelector<HTMLElement>('[data-search-none]');

if (dialog && opener && input && list && none && typeof dialog.showModal === 'function') {
  const mac = /Mac|iPhone|iPad/.test(navigator.platform);
  const key = opener.querySelector('[data-search-key]');
  if (key) key.textContent = mac ? '⌘K' : 'Ctrl K';
  opener.hidden = false;

  // One download, shared by every keystroke that comes before it ends.
  let index: Promise<Section[]> | null = null;
  const load = () =>
    (index ??= fetch('/docs/search.json')
      .then((res) => (res.ok ? (res.json() as Promise<Section[]>) : []))
      .catch(() => {
        index = null;
        return [];
      }));

  const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

  // Fixed on-ramps plus one link per sidebar group, rendered by Docs.astro (same data as the sidebar).
  const data = document.querySelector<HTMLScriptElement>('[data-search-suggestions]');
  const suggestions: { quick: Suggestion[]; groups: { title: string; url: string; pageTitle: string }[] } = data
    ? JSON.parse(data.textContent ?? '{}')
    : { quick: [], groups: [] };

  const RECENT_KEY = 'brigadier-docs-recent';
  const getRecent = (): Recent[] => {
    try {
      return JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]');
    } catch {
      return [];
    }
  };
  const addRecent = (url: string, title: string) => {
    const kept = getRecent().filter((r) => r.url !== url);
    kept.unshift({ url, title });
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(kept.slice(0, 5)));
    } catch {
      /* private mode or full storage: recent just won't persist */
    }
  };

  const link = (url: string, title: string) => `<li><a href="${esc(url)}" data-recent-title="${esc(title)}">${esc(title)}</a></li>`;

  const renderSuggestions = () => {
    none.hidden = true;
    const recent = getRecent();
    const sections = [
      { label: 'Recent', items: recent },
      { label: null as string | null, items: suggestions.quick },
      ...suggestions.groups.map((g) => ({ label: g.title, items: [{ url: g.url, title: g.pageTitle }] })),
    ].filter((s) => s.items.length);
    list.innerHTML = sections
      .map((s) => (s.label ? `<li class="dsearch-group" role="presentation">${esc(s.label)}</li>` : '') + s.items.map((it) => link(it.url, it.title)).join(''))
      .join('');
  };

  const render = async () => {
    if (!input.value.trim()) {
      list.setAttribute('aria-label', 'Suggestions');
      renderSuggestions();
      return;
    }
    const all = await load();
    // Read the query after the wait, so a slow first download never shows an older query's results.
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    list.setAttribute('aria-label', 'Results');
    if (!words.length) {
      renderSuggestions();
      return;
    }
    const hits = all
      .map((s) => {
        const head = `${s.page} ${s.heading}`.toLowerCase();
        const body = s.text.toLowerCase();
        if (!words.every((w) => head.includes(w) || body.includes(w))) return null;
        const score = words.reduce((n, w) => n + (head.includes(w) ? 3 : 1), 0);
        return { s, score };
      })
      .filter((h): h is { s: Section; score: number } => h !== null)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12);
    none.hidden = hits.length > 0;
    list.innerHTML = hits
      .map(({ s }) => {
        const at = s.text.toLowerCase().indexOf(words[0]!);
        const from = Math.max(0, at - 40);
        const snip = at < 0 ? s.text.slice(0, 110) : `${from ? '…' : ''}${s.text.slice(from, from + 120)}`;
        return `<li><a href="${esc(s.url)}" data-recent-title="${esc(s.page)}"><span class="dsearch-where">${esc(s.page)}${s.heading ? ` › ${esc(s.heading)}` : ''}</span><span class="dsearch-snip">${esc(snip)}</span></a></li>`;
      })
      .join('');
  };

  const open = () => {
    dialog.showModal();
    input.select();
    void render();
    void load();
  };

  opener.addEventListener('click', open);
  input.addEventListener('input', () => void render());
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      list.querySelector('a')?.click();
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      list.querySelector('a')?.focus();
    }
  });
  list.addEventListener('keydown', (e) => {
    const links = [...list.querySelectorAll('a')];
    const at = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const to = at + (e.key === 'ArrowDown' ? 1 : -1);
      (to < 0 ? input : links[Math.min(to, links.length - 1)])?.focus();
    }
  });
  // A pick: remember it as Recent, then close so the jump shows.
  list.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest('a');
    if (!a) return;
    addRecent(a.getAttribute('href') ?? '', a.dataset.recentTitle ?? a.textContent ?? '');
    dialog.close();
  });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
  document.addEventListener('keydown', (e) => {
    const typing = (e.target as HTMLElement).closest('input, textarea, [contenteditable]');
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
      e.preventDefault();
      if (dialog.open) dialog.close();
      else open();
    }
  });
}
