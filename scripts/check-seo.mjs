// Checks the search metadata of the built site (I-17).
// Usage: SITE_URL=<origin> BASE_PATH=<path> node scripts/check-seo.mjs [distDir]
// SITE_URL and BASE_PATH must be the ones the build used; without SITE_URL the
// check expects the local preview origin, as astro.config.mjs does.
// Fails when:
// - a page lacks a single canonical link on SITE_URL with its own path, or an
//   og:url equal to it;
// - a page lacks an Open Graph tag or the Twitter card, or its og:image is not
//   the one ogImagePath gives it (HUB-38), not a file of the build, or not
//   1200×630;
// - a page's JSON-LD does not parse or has no schema.org @context and @type;
// - a page of NOINDEX_PATHS (src/lib/seo.mjs) has no noindex;
// - sitemap.xml does not list exactly the indexable pages of dist/;
// - robots.txt does not announce the sitemap's absolute URL.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { htmlPages, normalizeBase, resolveFile } from './lib/dist.mjs';
import sharp from 'sharp';
import { OG_IMAGE, absoluteUrl, isNoindexPath, ogImagePath, sitePathOfPage, sitemapPages } from '../src/lib/seo.mjs';

/** The width×height of an image file, or "not an image". */
async function imageSize(file) {
  try {
    const { width, height } = await sharp(file).metadata();
    return `${width}×${height}`;
  } catch {
    return 'not an image';
  }
}

const DEFAULT_SITE = 'http://localhost:4321';
const EXEMPT_PAGES = new Set(['404.html']);
const OG_PROPERTIES = ['og:type', 'og:site_name', 'og:title', 'og:description', 'og:url', 'og:locale', 'og:image', 'og:image:width', 'og:image:height', 'og:image:alt'];

const decode = (s) =>
  s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/** The attributes of every tag of a kind in an HTML page. */
function tags(html, name) {
  return [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map(([tag]) => {
    const attrs = {};
    for (const m of tag.matchAll(/\s([a-z:-]+)=(?:"([^"]*)"|'([^']*)')/gi)) {
      attrs[m[1].toLowerCase()] = decode(m[2] ?? m[3]);
    }
    return attrs;
  });
}

/** The parsed bodies of the JSON-LD scripts of a page; a string when one does not parse. */
export function jsonLdBlocks(html) {
  return [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map(([, body]) => {
    try {
      return JSON.parse(body);
    } catch (err) {
      return `does not parse: ${err.message}`;
    }
  });
}

/** One message per problem in a JSON-LD block. */
function jsonLdErrors(block) {
  if (typeof block === 'string') return [block];
  if (block?.['@context'] !== 'https://schema.org') return ['has no https://schema.org @context'];
  const nodes = Array.isArray(block['@graph']) ? block['@graph'] : [block];
  if (!nodes.length) return ['has an empty @graph'];
  return nodes.filter((n) => typeof n?.['@type'] !== 'string').map(() => 'has a node without @type');
}

/** The <loc> URLs of a sitemap. */
export function sitemapLocs(xml) {
  return [...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map(([, loc]) => decode(loc.trim()));
}

/** Returns one message per failed rule. */
export async function checkSeo(distDir, site = DEFAULT_SITE, basePath = '/') {
  const errors = [];
  const base = normalizeBase(basePath);
  const pages = (await htmlPages(distDir)).filter((p) => !EXEMPT_PAGES.has(p));

  for (const page of pages) {
    const html = await readFile(path.join(distDir, page), 'utf8');
    const sitePath = sitePathOfPage(page);
    const expected = absoluteUrl(site, base, sitePath);
    const metas = tags(html, 'meta');
    const prop = (p) => metas.find((m) => m.property === p)?.content;

    const canonicals = tags(html, 'link').filter((l) => l.rel?.toLowerCase() === 'canonical');
    if (canonicals.length !== 1) errors.push(`${page}: ${canonicals.length} canonical links, expected 1`);
    else if (canonicals[0].href !== expected) errors.push(`${page}: canonical ${canonicals[0].href} should be ${expected}`);

    for (const p of OG_PROPERTIES) if (!prop(p)?.trim()) errors.push(`${page}: no ${p}`);
    if (prop('og:url') && prop('og:url') !== expected) errors.push(`${page}: og:url ${prop('og:url')} should be ${expected}`);
    const image = prop('og:image');
    if (image) {
      const prefix = absoluteUrl(site, base, '/');
      const want = absoluteUrl(site, base, ogImagePath(sitePath));
      const file = image === want && image.startsWith(prefix) ? await resolveFile(distDir, `/${image.slice(prefix.length)}`) : null;
      if (image !== want) errors.push(`${page}: og:image ${image} should be ${want}`);
      else if (!image.startsWith(prefix)) errors.push(`${page}: og:image ${image} is not on ${prefix}`);
      else if (!file) errors.push(`${page}: og:image ${image} is not in the build`);
      else {
        const size = await imageSize(file);
        if (size !== `${OG_IMAGE.width}×${OG_IMAGE.height}`) errors.push(`${page}: og:image ${image} is ${size}, not ${OG_IMAGE.width}×${OG_IMAGE.height}`);
      }
    }
    if (!metas.some((m) => m.name === 'twitter:card' && m.content)) errors.push(`${page}: no twitter:card`);

    if (isNoindexPath(sitePath)) {
      const robots = metas.find((m) => m.name === 'robots')?.content ?? '';
      if (!/\bnoindex\b/i.test(robots)) errors.push(`${page}: should be noindex (NOINDEX_PATHS)`);
    }

    const blocks = jsonLdBlocks(html);
    if (!blocks.length) errors.push(`${page}: no JSON-LD`);
    for (const block of blocks) for (const e of jsonLdErrors(block)) errors.push(`${page}: JSON-LD ${e}`);
  }

  const sitemap = await readFile(path.join(distDir, 'sitemap.xml'), 'utf8').catch(() => null);
  if (sitemap === null) errors.push('sitemap.xml is missing');
  else {
    const want = new Set(sitemapPages(pages).map((p) => absoluteUrl(site, base, sitePathOfPage(p))));
    const got = new Set(sitemapLocs(sitemap));
    for (const url of want) if (!got.has(url)) errors.push(`sitemap.xml does not list ${url}`);
    for (const url of got) if (!want.has(url)) errors.push(`sitemap.xml lists ${url}, which is not an indexable page of the build`);
  }

  const robots = await readFile(path.join(distDir, 'robots.txt'), 'utf8').catch(() => null);
  const sitemapUrl = absoluteUrl(site, base, '/sitemap.xml');
  if (robots === null) errors.push('robots.txt is missing');
  else if (!robots.split('\n').some((line) => line.trim() === `Sitemap: ${sitemapUrl}`)) {
    errors.push(`robots.txt does not announce Sitemap: ${sitemapUrl}`);
  }

  return errors;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const distDir = path.resolve(process.argv[2] ?? 'dist');
  const site = process.env.SITE_URL || DEFAULT_SITE;
  const errors = await checkSeo(distDir, site, process.env.BASE_PATH);
  if (errors.length) {
    console.error(`Search metadata check failed for ${site} (I-17):`);
    for (const e of errors) console.error(`  ${e}`);
    process.exit(1);
  }
  console.log(`Search metadata check passed for ${site}${normalizeBase(process.env.BASE_PATH)}.`);
}
