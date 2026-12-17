import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  RELEASED,
  absoluteUrl,
  isNoindexPath,
  jsonLd,
  ogImagePath,
  ogLocale,
  robotsContent,
  robotsTxt,
  scriptJson,
  sitePathOfPage,
  sitemapPages,
  sitemapXml,
} from './seo.mjs';

const SITE = 'https://filipeoliveira-hub.com.br';

test('the brand sample stays noindex in both languages, with or without a trailing slash', () => {
  for (const p of ['/brand/', '/brand', '/en/brand/', 'en/brand']) assert.ok(isNoindexPath(p), p);
  for (const p of ['/', '/en/', '/brandx/', '/cases/brand/']) assert.ok(!isNoindexPath(p), p);
  assert.equal(robotsContent('/brand/'), 'noindex, nofollow');
});

test('after the release (HUB-31) every other page may be indexed', () => {
  assert.equal(RELEASED, true);
  for (const p of ['/', '/en/', '/projetos/', '/en/projects/', '/cases/open-data-platform/']) assert.equal(robotsContent(p), null, p);
});

test('Open Graph locales', () => {
  assert.equal(ogLocale('pt-BR'), 'pt_BR');
  assert.equal(ogLocale('en'), 'en_US');
});

test('absolute URLs keep the base path', () => {
  assert.equal(absoluteUrl(SITE, '/', '/en/'), `${SITE}/en/`);
  assert.equal(absoluteUrl('https://x.github.io', '/filipeoliveira-hub', '/en/'), 'https://x.github.io/filipeoliveira-hub/en/');
  assert.equal(absoluteUrl('https://x.github.io/', '/filipeoliveira-hub/', '/'), 'https://x.github.io/filipeoliveira-hub/');
});

test('dist pages map to site paths', () => {
  assert.equal(sitePathOfPage('index.html'), '/');
  assert.equal(sitePathOfPage('en/index.html'), '/en/');
  assert.equal(sitePathOfPage('en/projetos/index.html'), '/en/projetos/');
  assert.equal(sitePathOfPage('x.html'), '/x');
});

test('the sitemap lists every page except 404 and the noindex ones', () => {
  const pages = ['index.html', 'en/index.html', '404.html', 'brand/index.html', 'en/brand/index.html', 'cases/a/index.html'];
  assert.deepEqual(sitemapPages(pages), ['cases/a/index.html', 'en/index.html', 'index.html']);
});

test('the sitemap writes absolute locs and reciprocal hreflang alternates', () => {
  const xml = sitemapXml(SITE, '/', ['index.html', 'en/index.html', 'brand/index.html']);
  assert.match(xml, /^<\?xml version="1.0" encoding="UTF-8"\?>/);
  assert.equal(xml.match(/<url>/g).length, 2);
  assert.ok(xml.includes(`<loc>${SITE}/</loc>`));
  assert.ok(xml.includes(`<loc>${SITE}/en/</loc>`));
  assert.ok(xml.includes(`<xhtml:link rel="alternate" hreflang="en" href="${SITE}/en/"/>`));
  assert.ok(xml.includes(`<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/"/>`));
  assert.ok(!xml.includes('brand'));
});

test('robots.txt allows every path and announces the sitemap', () => {
  assert.equal(robotsTxt(SITE, '/'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
  assert.ok(robotsTxt('https://x.github.io', '/filipeoliveira-hub').endsWith('Sitemap: https://x.github.io/filipeoliveira-hub/sitemap.xml\n'));
});

test('the JSON-LD names one person for both languages', () => {
  const args = { defaultHomeUrl: `${SITE}/`, jobTitle: 'T', sameAs: ['https://github.com/FilipeOliveira94'] };
  const pt = jsonLd({ ...args, lang: 'pt-BR', homeUrl: `${SITE}/` });
  const en = jsonLd({ ...args, lang: 'en', homeUrl: `${SITE}/en/` });
  assert.equal(pt['@context'], 'https://schema.org');
  const person = (ld) => ld['@graph'].find((n) => n['@type'] === 'Person');
  assert.equal(person(pt)['@id'], person(en)['@id']);
  assert.equal(en['@graph'].find((n) => n['@type'] === 'WebSite').inLanguage, 'en');
});

test('inline JSON cannot close its script tag', () => {
  const out = scriptJson({ a: '</script><script>alert(1)</script>' });
  assert.ok(!out.includes('<'));
  assert.deepEqual(JSON.parse(out), { a: '</script><script>alert(1)</script>' });
});

test('a case study and the projects page have their own Open Graph image; other pages use the language default', () => {
  assert.equal(ogImagePath('/cases/open-data-platform/'), '/cases/open-data-platform/og.png');
  assert.equal(ogImagePath('/en/cases/open-data-platform'), '/en/cases/open-data-platform/og.png');
  assert.equal(ogImagePath('/projetos/'), '/projetos/og.png');
  assert.equal(ogImagePath('/en/projects/'), '/en/projects/og.png');
  for (const p of ['/', '/cases/', '/brand/', '/projects/']) assert.equal(ogImagePath(p), '/og.png', p);
  for (const p of ['/en/', '/en/cases/', '/en/brand/', '/en/projetos/']) assert.equal(ogImagePath(p), '/en/og.png', p);
});
