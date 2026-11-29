import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import seoFiles from './src/integrations/seo-files.mjs';

// The site URL and base path come only from the environment (AGENTS.md §7).
// The published build gets SITE_URL from actions/configure-pages. Any other
// build (local, and the CI check builds) uses the local preview origin, so
// absolute URLs such as the hreflang links (I-07) stay valid there.
const site = process.env.SITE_URL || 'http://localhost:4321';
const base = process.env.BASE_PATH || '/';
// Draft case studies are built only with SHOW_DRAFTS=true, into their own
// OUT_DIR, so a drafts build never replaces dist/ (I-13, `make case-sample`).
const showDrafts = process.env.SHOW_DRAFTS === 'true';
const outDir = process.env.OUT_DIR || './dist';

if (!base.startsWith('/')) {
  throw new Error(`BASE_PATH must start with "/", got "${base}".`);
}

export default defineConfig({
  site,
  base,
  outDir,
  output: 'static',
  trailingSlash: 'ignore',
  // seoFiles writes sitemap.xml and robots.txt once the pages exist (I-17).
  integrations: [mdx(), seoFiles()],
  vite: { define: { 'import.meta.env.SHOW_DRAFTS': JSON.stringify(showDrafts) } },
});
