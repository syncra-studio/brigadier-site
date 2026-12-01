<p align="center">
  <a href="https://brigadier.sh"><img src="public/og.png" width="800" alt="Brigadier: your coding agents, working as a brigade. Felt mascots in officer's caps around the desktop app and the phone app, on made-up data."></a>
</p>

<h1 align="center">brigadier.sh</h1>

<p align="center">The website of Brigadier, a desktop app where your coding agents work as a team, under your own sign-ins.</p>

<p align="center">
  <a href="https://brigadier.sh">Website</a> ·
  <a href="https://brigadier.sh/docs">Docs</a> ·
  <a href="https://github.com/syncra-studio/brigadier">The app</a>
</p>

This repo is the source of [brigadier.sh](https://brigadier.sh): the landing page, the docs, and the
relay, privacy and terms pages. The app itself lives in
[syncra-studio/brigadier](https://github.com/syncra-studio/brigadier).

It's a static [Astro](https://astro.build) site, served by Cloudflare Workers.

## Run it

You need Node 24 (see `.node-version`; 22.12 or later works) and pnpm 12 (`packageManager` in
`package.json`; `corepack enable` picks it up).

```sh
pnpm install
pnpm dev      # http://localhost:4321
pnpm build    # writes dist/
```

`pnpm preview` builds and serves `dist/` with Wrangler, as Cloudflare does.

## Where things live

- `src/data/site.ts`: the landing page's copy and every fact and link on it. The page, its JSON-LD
  and the llms files all read from here.
- `src/pages/docs/**`: the docs, one `.astro` file per page. `src/data/docs.ts` sets their order in
  the sidebar.
- `src/pages/relay.astro`, `privacy.astro`, `terms.astro`: the relay, privacy and terms pages.
- `src/assets/scenes`: the illustrations.
- `scripts/`: build steps that run after `astro build`:
  - `docs-index.mjs` writes the docs search index.
  - `docs-md.mjs` writes a Markdown twin of every docs page and `llms-full.txt`.
  - `postbuild.mjs` writes `_headers`: caching, and a CSP that lists the hash of each inline script;
    and adds the download redirects to `_redirects`.
- `site-mode.mjs`: whether a build is production (the `main` branch) or a preview, which is served
  with `noindex`.

## The version on the page

Each download has its own address on brigadier.sh, such as `/download/windows` (`/download/mac` is
Apple silicon; bare `/download` opens the page's download section). The list is in `src/data/site.ts`,
and `scripts/postbuild.mjs` writes it into `_redirects` as 302s to GitHub's
`/releases/latest/download/<name>`, using the version-free copies the app's release workflow attaches
to every release, so they always get the newest files. At build time `src/data/site.ts` reads the
version label from where `/releases/latest` redirects, with no API call or token, and checks each
file is there. If either fails, the build fails, and Cloudflare keeps the last good deploy.

## Deploys

Cloudflare builds and deploys `main` to brigadier.sh. Other branches get preview URLs. Publishing a
release of the app triggers a rebuild through the app repo's `notify-site` workflow, so the version
and downloads stay current.

## Contributing

Found something wrong on the site or in the docs? Open an issue on the
[app's repo](https://github.com/syncra-studio/brigadier/issues).

## License

The code is [MIT](LICENSE). The art, mascots, illustrations, icons, the Brigadier name and logo mark, `public/og.png` and the site's
copy (the wording in `src/data/site.ts` and `src/pages/`) are not: all rights reserved. See
[LICENSE](LICENSE) for the exact paths.
