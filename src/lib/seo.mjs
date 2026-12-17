// Search metadata shared by the page head, the sitemap and robots.txt written
// at build time, and scripts/check-seo.mjs (I-17). Plain JS so the Astro
// integration in astro.config.mjs and the check scripts import it directly.
import { alternates, langOf } from './lang.ts';
import { joinBase } from './paths.ts';

export const SITE_NAME = 'Filipe Oliveira';

/** The site is released (HUB-31): every page outside NOINDEX_PATHS may be indexed. */
export const RELEASED = true;

/**
 * Pages that stay out of search for good: the I-05 brand and component sample
 * (Filipe, I-17). They carry noindex and are left out of the sitemap.
 */
export const NOINDEX_PATHS = ['/brand/', '/en/brand/'];

/**
 * The Open Graph image of each language, made at build time from the logo
 * lockup of that language by src/pages/og.png.ts and src/pages/en/og.png.ts.
 */
export const OG_IMAGE = { path: { 'pt-BR': '/og.png', en: '/en/og.png' }, width: 1200, height: 630 };

/**
 * Pages with their own Open Graph image (HUB-38): each case study and the
 * projects page. The image sits at the page's path plus og.png, made by the
 * og.png.ts route next to the page.
 */
const OWN_OG_IMAGE = [/^(\/en)?\/cases\/[^/]+\/$/, /^\/projetos\/$/, /^\/en\/projects\/$/];

/** The site path of a page's Open Graph image: its own, or its language's default. */
export function ogImagePath(sitePath) {
  const path = withSlash(sitePath);
  if (OWN_OG_IMAGE.some((re) => re.test(path))) return `${path}og.png`;
  return OG_IMAGE.path[langOf(path)];
}

/** Pages GitHub Pages serves for any path, never listed in the sitemap. */
const NOT_ROUTES = new Set(['404.html']);

/** A site path with a trailing slash, the form the build gives every page. */
function withSlash(sitePath) {
  const path = sitePath.startsWith('/') ? sitePath : `/${sitePath}`;
  return path.endsWith('/') ? path : `${path}/`;
}

/** Whether a page stays out of search for good (NOINDEX_PATHS). */
export function isNoindexPath(sitePath) {
  return NOINDEX_PATHS.includes(withSlash(sitePath));
}

/** The robots meta content of a page; null when it may be indexed. */
export function robotsContent(sitePath) {
  if (isNoindexPath(sitePath)) return 'noindex, nofollow';
  return RELEASED ? null : 'noindex, nofollow';
}

/** The Open Graph locale of a page language. */
export function ogLocale(lang) {
  return lang === 'en' ? 'en_US' : 'pt_BR';
}

/** The absolute URL of a site path on the build's site and base path. */
export function absoluteUrl(site, base, sitePath) {
  return new URL(joinBase(base, sitePath), site).href;
}

/** The site path of an HTML page in dist/: index.html → /, a/index.html → /a/. */
export function sitePathOfPage(page) {
  if (page === 'index.html') return '/';
  if (page.endsWith('/index.html')) return `/${page.slice(0, -'index.html'.length)}`;
  return `/${page.replace(/\.html$/, '')}`;
}

/** The dist/ HTML pages the sitemap lists: every route except NOINDEX_PATHS. */
export function sitemapPages(pages) {
  return pages.filter((p) => !NOT_ROUTES.has(p) && !isNoindexPath(sitePathOfPage(p))).sort();
}

const escapeXml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The sitemap of the given dist/ pages, with their hreflang alternates (I-07). */
export function sitemapXml(site, base, pages) {
  const urls = sitemapPages(pages).map((page) => {
    const sitePath = sitePathOfPage(page);
    const links = alternates(sitePath).map(
      (alt) =>
        `    <xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${escapeXml(absoluteUrl(site, base, alt.path))}"/>`,
    );
    return [`  <url>`, `    <loc>${escapeXml(absoluteUrl(site, base, sitePath))}</loc>`, ...links, `  </url>`].join('\n');
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}

/**
 * robots.txt: every path may be fetched, so crawlers read each page's noindex,
 * and the sitemap is announced with its absolute URL.
 */
export function robotsTxt(site, base) {
  return `User-agent: *\nAllow: /\n\nSitemap: ${absoluteUrl(site, base, '/sitemap.xml')}\n`;
}

/**
 * The JSON-LD of a page: the site and its author. Only facts the site already
 * shows: the name, the title of D-022 and the LinkedIn and GitHub links.
 * The person's @id sits on the PT home page (the x-default), so the PT and EN
 * pages describe the same person.
 */
export function jsonLd({ lang, homeUrl, defaultHomeUrl, jobTitle, sameAs }) {
  const person = `${defaultHomeUrl}#person`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${homeUrl}#website`,
        name: SITE_NAME,
        url: homeUrl,
        inLanguage: lang,
        author: { '@id': person },
      },
      { '@type': 'Person', '@id': person, name: SITE_NAME, jobTitle, url: homeUrl, sameAs },
    ],
  };
}

/** JSON for an inline <script>: "<" escaped so the text cannot close the tag. */
export function scriptJson(value) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}
