// Decides what a build ships. Shared by the Astro pages and scripts/postbuild.mjs.
//
// - Cloudflare builds `main` for brigadier.sh. Until LAUNCHED is true, `main`
//   ships the coming-soon page.
// - Every other branch (e.g. `dev`) is a preview build of the full landing page,
//   served with noindex so preview URLs stay out of search results.
// - Override locally with SITE_MODE=coming-soon|full and SITE_ENV=production.

/** Flip to true to put the full landing page on brigadier.sh. */
export const LAUNCHED = false;

const branch = process.env.WORKERS_CI_BRANCH;
export const IS_PRODUCTION = process.env.SITE_ENV ? process.env.SITE_ENV === 'production' : branch === 'main';
export const SITE_MODE = process.env.SITE_MODE ?? (IS_PRODUCTION && !LAUNCHED ? 'coming-soon' : 'full');
