// Writes sitemap.xml and robots.txt into the build (I-17). The sitemap lists
// every HTML page the build produced, so a new route joins it without an edit
// here; the rules on what it leaves out live in src/lib/seo.mjs.
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { htmlPages } from '../../scripts/lib/dist.mjs';
import { robotsTxt, sitemapXml } from '../lib/seo.mjs';

export default function seoFiles() {
  let site;
  let base;
  return {
    name: 'seo-files',
    hooks: {
      'astro:config:done': ({ config }) => {
        site = config.site;
        base = config.base;
      },
      'astro:build:done': async ({ dir, logger }) => {
        const distDir = fileURLToPath(dir);
        const pages = await htmlPages(distDir);
        await writeFile(path.join(distDir, 'sitemap.xml'), sitemapXml(site, base, pages));
        await writeFile(path.join(distDir, 'robots.txt'), robotsTxt(site, base));
        logger.info(`sitemap.xml and robots.txt written for ${site}`);
      },
    },
  };
}
