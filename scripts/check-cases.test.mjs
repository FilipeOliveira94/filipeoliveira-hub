import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { checkCasePage, checkCases, diagrams, duplicateIds, expectedSections } from './check-cases.mjs';

const h2s = (texts) => texts.map((t, i) => `<h2 id="s${i}">${t}</h2><p>x</p>`).join('');
const figure = (name, { light = true, dark = true, summary = true } = {}) =>
  `<figure class="diagram" data-astro-cid-x aria-labelledby="diagram-${name}-caption"><figcaption id="diagram-${name}-caption">t</figcaption>` +
  `<div class="frame"><div class="theme theme--light" data-astro-cid-x>${light ? `<svg id="${name}-light-root"></svg>` : ''}</div>` +
  `<div class="theme theme--dark" data-astro-cid-x>${dark ? `<svg id="${name}-dark-root"></svg>` : ''}</div></div>` +
  `<div class="summary" data-astro-cid-x>${summary ? '<p data-astro-cid-x>What it shows.</p>' : ''}</div></figure>`;
const fullPage = (lang, figures) => {
  const [first, ...rest] = expectedSections(lang).full;
  return h2s([first]) + figures.join('') + h2s(rest).replaceAll('id="s', 'id="r');
};

test('a full page with its diagrams passes', () => {
  const html = fullPage('en', [figure('a'), figure('b')]);
  assert.deepEqual(checkCasePage(html, { lang: 'en', slug: 'x', file: 'en/cases/x/index.html' }), []);
});

test('the short variant needs one diagram', () => {
  const [first, ...rest] = expectedSections('pt-BR').short;
  const html = h2s([first]) + figure('a') + h2s(rest).replaceAll('id="s', 'id="r');
  assert.deepEqual(checkCasePage(html, { lang: 'pt-BR', slug: 'y', file: 'cases/y/index.html' }), []);
});

test('a short case without links has no links section; a full one must have it', () => {
  const [first, ...rest] = expectedSections('en').short;
  const html = h2s([first]) + figure('a') + h2s(rest.slice(0, -1)).replaceAll('id="s', 'id="r');
  assert.deepEqual(checkCasePage(html, { lang: 'en', slug: 'y', file: 'f' }), []);
  const full = expectedSections('en').full;
  const noLinks = h2s(full.slice(0, -1)) + figure('a') + figure('b');
  assert.match(checkCasePage(noLinks, { lang: 'en', slug: 'x', file: 'f' })[0], /match no variant/);
});

test('open-data-platform needs four diagrams', () => {
  const html = fullPage('en', [figure('a'), figure('b'), figure('c')]);
  const errors = checkCasePage(html, { lang: 'en', slug: 'open-data-platform', file: 'f' });
  assert.deepEqual(errors, ['f: 3 diagram(s), needs 4']);
});

test('a diagram without its dark version or its summary fails', () => {
  const html = fullPage('en', [figure('a', { dark: false }), figure('b', { summary: false })]);
  const errors = checkCasePage(html, { lang: 'en', slug: 'x', file: 'f' });
  assert.deepEqual(errors, ['f: diagram 1 has no dark version', 'f: diagram 2 has no summary']);
});

test('sections out of order or a repeated id fail', () => {
  const [a, b, ...rest] = expectedSections('en').full;
  const html = h2s([b, a, ...rest]) + figure('a') + figure('a');
  const errors = checkCasePage(html, { lang: 'en', slug: 'x', file: 'f' });
  assert.match(errors[0], /match no variant/);
  assert.match(errors.at(-1), /repeated ids .*a-light-root/);
});

test('diagrams and duplicateIds read the markup', () => {
  assert.equal(diagrams(figure('a') + figure('b')).length, 2);
  assert.deepEqual(duplicateIds('<a id="x"></a><b id="y"></b><c id="x"></c>'), ['x']);
});

test('checkCases finds the pages and wants each linked from its index', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'check-cases-'));
  const write = async (file, html) => {
    await mkdir(path.dirname(path.join(dir, file)), { recursive: true });
    await writeFile(path.join(dir, file), html);
  };
  await write('cases/x/index.html', fullPage('pt-BR', [figure('a'), figure('b')]));
  await write('cases/index.html', '<a href="/cases/x/">x</a>');
  await write('en/cases/x/index.html', fullPage('en', [figure('a'), figure('b')]));
  await write('en/cases/index.html', '<a href="/en/cases/other/">o</a>');
  const { errors, pages } = await checkCases(dir);
  assert.equal(pages, 2);
  assert.deepEqual(errors, ['en/cases/index.html: no link to x']);
});
