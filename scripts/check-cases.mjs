// Fails when a published case study page of dist/ breaks the template (I-13,
// I-14): its sections are not the full or short list in order, it has fewer
// diagrams than it needs, a diagram lacks its light or dark version or its
// summary, an element id repeats on the page (two inlined SVGs sharing a
// marker id recolor each other's arrows), or the cases index of its language
// does not link to it. Run after `npm run build`: node scripts/check-cases.mjs [distDir]
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BODY_SECTIONS, SECTION_LABELS } from '../src/lib/case-sections.ts';
import { h2Texts } from './check-case-sample.mjs';

const LANGS = { 'pt-BR': '', en: 'en' };
/** Diagrams a variant needs (docs/case-template.md), and cases that need more. */
const MIN_DIAGRAMS = { full: 2, short: 1 };
const MIN_BY_SLUG = { 'open-data-platform': 4 };

/** The section list of each variant, as the page's <h2> texts. */
export function expectedSections(lang) {
  const l = SECTION_LABELS[lang];
  return Object.fromEntries(
    Object.entries(BODY_SECTIONS).map(([variant, keys]) => [variant, [l.summary, ...keys.map((k) => l[k]), l.links]]),
  );
}

/** The diagram figures of a page, each with what it carries. */
export function diagrams(html) {
  const starts = [...html.matchAll(/<figure\b[^>]*\bclass="diagram\b[^"]*"/g)].map((m) => m.index);
  return starts.map((start, i) => {
    const figure = html.slice(start, html.indexOf('</figure>', start));
    return {
      light: /class="theme theme--light[^"]*"[^>]*>\s*(?:<\?xml[^>]*>\s*)?<svg\b/.test(figure),
      dark: /class="theme theme--dark[^"]*"[^>]*>\s*(?:<\?xml[^>]*>\s*)?<svg\b/.test(figure),
      summary: /class="summary[^"]*"[^>]*>\s*<p\b[^>]*>[^<]+/.test(figure),
      index: i + 1,
    };
  });
}

/** The ids that appear more than once on a page. */
export function duplicateIds(html) {
  const seen = new Map();
  for (const m of html.matchAll(/\sid="([^"]+)"/g)) seen.set(m[1], (seen.get(m[1]) ?? 0) + 1);
  return [...seen].filter(([, n]) => n > 1).map(([id]) => id);
}

/** Checks one case page; returns its error messages. */
export function checkCasePage(html, { lang, slug, file }) {
  const errors = [];
  const found = h2Texts(html).join('\n');
  // A short case shows its links section only when it has a link (I-32, HUB-30).
  const lists = Object.entries(expectedSections(lang)).flatMap(([name, list]) =>
    name === 'short' ? [[name, list], [name, list.slice(0, -1)]] : [[name, list]],
  );
  const variant = lists.find(([, list]) => list.join('\n') === found)?.[0];
  if (!variant) errors.push(`${file}: sections ${JSON.stringify(h2Texts(html))} match no variant`);
  const figures = diagrams(html);
  const min = Math.max(MIN_DIAGRAMS[variant ?? 'short'], MIN_BY_SLUG[slug] ?? 0);
  if (figures.length < min) errors.push(`${file}: ${figures.length} diagram(s), needs ${min}`);
  for (const f of figures) {
    for (const part of ['light', 'dark', 'summary']) {
      if (!f[part]) errors.push(`${file}: diagram ${f.index} has no ${part} version`.replace('summary version', 'summary'));
    }
  }
  const dups = duplicateIds(html);
  if (dups.length) errors.push(`${file}: repeated ids ${dups.join(', ')}`);
  return errors;
}

/** Checks every case page of a dist directory and the index of its language. */
export async function checkCases(distDir) {
  const errors = [];
  let pages = 0;
  for (const [lang, prefix] of Object.entries(LANGS)) {
    const dir = path.join(distDir, prefix, 'cases');
    let slugs;
    try {
      slugs = (await readdir(dir, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name);
    } catch {
      continue;
    }
    let index = '';
    try {
      index = await readFile(path.join(dir, 'index.html'), 'utf8');
    } catch {
      if (slugs.length) errors.push(`${path.join(prefix, 'cases/index.html')}: missing`);
    }
    for (const slug of slugs) {
      const file = path.join(prefix, 'cases', slug, 'index.html');
      let html;
      try {
        html = await readFile(path.join(distDir, file), 'utf8');
      } catch {
        continue;
      }
      pages++;
      errors.push(...checkCasePage(html, { lang, slug, file }));
      if (index && !new RegExp(`href="[^"]*/cases/${slug}/"`).test(index)) {
        errors.push(`${path.join(prefix, 'cases/index.html')}: no link to ${slug}`);
      }
    }
  }
  return { errors, pages };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const distDir = process.argv[2] ?? 'dist';
  const { errors, pages } = await checkCases(distDir);
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  console.log(`Case studies: ${pages} page(s) with their sections, diagrams, unique ids and index links (${distDir}).`);
}
