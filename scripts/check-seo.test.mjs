import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { checkSeo, jsonLdBlocks, sitemapLocs } from './check-seo.mjs';
import sharp from 'sharp';
import { ogImagePath, robotsTxt, sitemapXml } from '../src/lib/seo.mjs';

const SITE = 'https://filipeoliveira-hub.com.br';
const LD = '{"@context":"https://schema.org","@graph":[{"@type":"WebSite"},{"@type":"Person"}]}';

/** The head BaseHead writes for a page at url, with overrides. */
/** The OG image of a page URL on SITE, as ogImagePath gives it. */
const imageOf = (url) => `${SITE}${ogImagePath(new URL(url).pathname)}`;

/** A PNG of the given size, the stand-in for a built Open Graph image. */
const png = (width = 1200, height = 630) =>
  sharp({ create: { width, height, channels: 3, background: '#120B20' } }).png().toBuffer();
const OG_PNG = await png();

function page(url, { canonical = url, image = imageOf(url), ld = LD, robots = 'noindex, nofollow', drop = [] } = {}) {
  const og = {
    'og:type': 'website',
    'og:site_name': 'Filipe Oliveira',
    'og:title': 'Filipe Oliveira',
    'og:description': 'Filipe Oliveira &mdash; Data &amp; Software Engineer',
    'og:url': url,
    'og:locale': 'pt_BR',
    'og:image': image,
    'og:image:width': '1200',
    'og:image:height': '630',
    'og:image:alt': 'Filipe Oliveira',
  };
  return [
    `<meta name="robots" content="${robots}">`,
    canonical === null ? '' : `<link rel="canonical" href="${canonical}">`,
    ...Object.entries(og).filter(([p]) => !drop.includes(p)).map(([p, v]) => `<meta property="${p}" content="${v}">`),
    drop.includes('twitter:card') ? '' : '<meta name="twitter:card" content="summary_large_image">',
    ld === null ? '' : `<script type="application/ld+json">${ld}</script>`,
  ].join('');
}

const PAGES = ['index.html', 'en/index.html', 'brand/index.html', 'en/brand/index.html', 'cases/x/index.html', 'en/projects/index.html'];

async function build(overrides = {}, { site = SITE, base = '/', sitemap, robots } = {}) {
  const dir = await mkdtemp(path.join(tmpdir(), 'check-seo-'));
  const files = {
    'og.png': OG_PNG,
    'en/og.png': OG_PNG,
    'cases/x/og.png': OG_PNG,
    'en/projects/og.png': OG_PNG,
    '404.html': '',
    'sitemap.xml': sitemap ?? sitemapXml(site, base, PAGES),
    'robots.txt': robots ?? robotsTxt(site, base),
  };
  const prefix = base.replace(/\/$/, '');
  for (const p of PAGES) {
    const sitePath = p === 'index.html' ? '/' : `/${p.slice(0, -'index.html'.length)}`;
    files[p] = page(`${site}${prefix}${sitePath}`, { image: `${site}${prefix}${ogImagePath(sitePath)}` });
  }
  Object.assign(files, overrides);
  for (const [name, contents] of Object.entries(files)) {
    if (contents === null) continue;
    await mkdir(path.dirname(path.join(dir, name)), { recursive: true });
    await writeFile(path.join(dir, name), contents);
  }
  return dir;
}

async function errorsOf(overrides, options = {}, site = SITE, base = '/') {
  const dir = await build(overrides, { site, base, ...options });
  try {
    return await checkSeo(dir, site, base);
  } finally {
    await rm(dir, { recursive: true });
  }
}

test('a build with the metadata, the sitemap and robots.txt passes', async () => {
  assert.deepEqual(await errorsOf({}), []);
});

test('it passes under a project base path', async () => {
  assert.deepEqual(await errorsOf({}, {}, 'https://x.github.io', '/filipeoliveira-hub'), []);
});

test('a canonical on another origin, a missing one or a duplicate fails', async () => {
  assert.deepEqual(await errorsOf({ 'index.html': page(`${SITE}/`, { canonical: 'http://localhost:4321/' }) }), [
    `index.html: canonical http://localhost:4321/ should be ${SITE}/`,
  ]);
  assert.deepEqual(await errorsOf({ 'en/index.html': page(`${SITE}/en/`, { canonical: null }) }), [
    'en/index.html: 0 canonical links, expected 1',
  ]);
  const twice = page(`${SITE}/`) + `<link rel="canonical" href="${SITE}/">`;
  assert.deepEqual(await errorsOf({ 'index.html': twice }), ['index.html: 2 canonical links, expected 1']);
});

test('a missing Open Graph tag or Twitter card fails', async () => {
  const errors = await errorsOf({ 'index.html': page(`${SITE}/`, { drop: ['og:image:alt', 'twitter:card'] }) });
  assert.deepEqual(errors, ['index.html: no og:image:alt', 'index.html: no twitter:card']);
});

test('an og:image that is not in the build fails', async () => {
  assert.deepEqual(await errorsOf({ 'en/og.png': null }), [
    `en/brand/index.html: og:image ${SITE}/en/og.png is not in the build`,
    `en/index.html: og:image ${SITE}/en/og.png is not in the build`,
  ]);
});

test('an EN page that points to the PT image fails', async () => {
  assert.deepEqual(await errorsOf({ 'en/index.html': page(`${SITE}/en/`, { image: `${SITE}/og.png` }) }), [
    `en/index.html: og:image ${SITE}/og.png should be ${SITE}/en/og.png`,
  ]);
});

test('a case study or the projects page that uses the default image, or misses its own, fails', async () => {
  assert.deepEqual(await errorsOf({ 'cases/x/index.html': page(`${SITE}/cases/x/`, { image: `${SITE}/og.png` }) }), [
    `cases/x/index.html: og:image ${SITE}/og.png should be ${SITE}/cases/x/og.png`,
  ]);
  assert.deepEqual(await errorsOf({ 'en/projects/og.png': null }), [
    `en/projects/index.html: og:image ${SITE}/en/projects/og.png is not in the build`,
  ]);
});

test('an og:image that is not 1200×630, or not an image, fails', async () => {
  assert.deepEqual(await errorsOf({ 'cases/x/og.png': await png(1200, 600), 'og.png': 'png' }), [
    `brand/index.html: og:image ${SITE}/og.png is not an image, not 1200×630`,
    `cases/x/index.html: og:image ${SITE}/cases/x/og.png is 1200×600, not 1200×630`,
    `index.html: og:image ${SITE}/og.png is not an image, not 1200×630`,
  ]);
});

test('broken or missing JSON-LD fails', async () => {
  const errors = await errorsOf({
    'index.html': page(`${SITE}/`, { ld: '{"@context":' }),
    'en/index.html': page(`${SITE}/en/`, { ld: null }),
    'brand/index.html': page(`${SITE}/brand/`, { ld: '{"@context":"https://schema.org","name":"x"}' }),
  });
  assert.equal(errors.length, 3);
  assert.equal(errors[0], 'brand/index.html: JSON-LD has a node without @type');
  assert.equal(errors[1], 'en/index.html: no JSON-LD');
  assert.match(errors[2], /^index\.html: JSON-LD does not parse/);
});

test('a brand page without noindex fails', async () => {
  assert.deepEqual(await errorsOf({ 'en/brand/index.html': page(`${SITE}/en/brand/`, { robots: 'index, follow' }) }), [
    'en/brand/index.html: should be noindex (NOINDEX_PATHS)',
  ]);
});

test('a page missing from the sitemap, or an extra one, fails', async () => {
  const sitemap = sitemapXml(SITE, '/', ['index.html', 'brand/index.html', 'cases/x/index.html', 'en/projects/index.html']).replace('</urlset>', `<url><loc>${SITE}/gone/</loc></url></urlset>`);
  assert.deepEqual(await errorsOf({}, { sitemap }), [
    `sitemap.xml does not list ${SITE}/en/`,
    `sitemap.xml lists ${SITE}/gone/, which is not an indexable page of the build`,
  ]);
});

test('a missing sitemap or robots.txt, or one without the sitemap line, fails', async () => {
  assert.deepEqual(await errorsOf({ 'sitemap.xml': null, 'robots.txt': null }), ['sitemap.xml is missing', 'robots.txt is missing']);
  assert.deepEqual(await errorsOf({}, { robots: 'User-agent: *\nAllow: /\nSitemap: http://localhost:4321/sitemap.xml\n' }), [
    `robots.txt does not announce Sitemap: ${SITE}/sitemap.xml`,
  ]);
});

test('helpers read JSON-LD blocks and sitemap locs', () => {
  assert.deepEqual(jsonLdBlocks(`<script type="application/ld+json">${LD}</script>`), [JSON.parse(LD)]);
  assert.deepEqual(sitemapLocs('<url><loc> https://a/?x=1&amp;y=2 </loc></url>'), ['https://a/?x=1&y=2']);
});
