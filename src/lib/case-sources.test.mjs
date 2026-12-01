// The open-data-platform case study keeps its sources (I-14, AGENTS.md §6):
// one pinned commit for every repository link, the same numbers, sources,
// links and diagrams in PT and EN, and every number of the text listed with
// its source in docs/case-sources/open-data-platform.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  citedPaths,
  diagramNames,
  ledgerNumbers,
  ledgerSha,
  parsePermalink,
  proseNumbers,
  sourceLabel,
  splitMdx,
  unpinnedUrls,
} from './case-sources.mjs';

const SHA = '3d6a482f1830175eb2da6ae5ade14c74c3ef0545';
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('helpers: a permalink gives its commit and path; a branch URL does not', () => {
  const url = `https://github.com/FilipeOliveira94/open-data-platform/blob/${SHA}/docs/decisions/0024-incremental-lakehouse-refresh.md#decision`;
  assert.deepEqual(parsePermalink(url), { sha: SHA, path: 'docs/decisions/0024-incremental-lakehouse-refresh.md' });
  assert.equal(parsePermalink('https://github.com/FilipeOliveira94/open-data-platform/blob/main/README.md'), null);
  assert.equal(sourceLabel(url), 'docs/decisions/0024-incremental-lakehouse-refresh.md');
  assert.equal(sourceLabel("Filipe's answer"), "Filipe's answer");
});

test('helpers: unpinned URLs are the ones off the commit or on a branch', () => {
  const text = [
    'https://github.com/FilipeOliveira94/open-data-platform',
    `[a](https://github.com/FilipeOliveira94/open-data-platform/blob/${SHA}/README.md)`,
    '[b](https://github.com/FilipeOliveira94/open-data-platform/blob/main/README.md).',
    `[c](https://github.com/FilipeOliveira94/open-data-platform/tree/${'0'.repeat(40)}/docs)`,
  ].join('\n');
  assert.deepEqual(unpinnedUrls(text, SHA), [
    'https://github.com/FilipeOliveira94/open-data-platform/blob/main/README.md',
    `https://github.com/FilipeOliveira94/open-data-platform/tree/${'0'.repeat(40)}/docs`,
  ]);
  assert.deepEqual(citedPaths(text), ['README.md', 'docs']);
});

test('helpers: prose numbers skip identifiers, code, link targets and phase names', () => {
  const body = [
    "import Diagram from '../../../components/Diagram.astro';",
    'Phases 0 to 3 and Fases 0 a 3 are verified (ADR-0024, P3-16, R11).',
    'The run read `dt=2026-10-22` and [the log](https://example.com/run-42).',
    'It made 76 queries, 1,572,006 rows; em PT, 1.572.006 linhas, on 2026-11-27.',
    'MinIO keeps the S3 API on WSL2, next to a 3D map.',
    '<Diagram name="odp-overview-en" summary={"7 domains"} />',
  ].join('\n');
  assert.deepEqual(proseNumbers(body), ['1572006', '2026-11-27', '7', '76']);
  assert.deepEqual(diagramNames(body), ['odp-overview-en']);
});

test('helpers: the ledger gives its pinned commit and its numbers', () => {
  const ledger = `Pinned commit: \`${SHA}\`\n\n## Numbers\n\n| Number | Claim | Source |\n| --- | --- | --- |\n| \`76\` | queries | x |\n| 1,572,006 | rows | y |\n\n## Gaps\n\n| Number | x |\n| --- | --- |\n| 9 | not a number row |\n`;
  assert.equal(ledgerSha(ledger), SHA);
  assert.deepEqual(ledgerNumbers(ledger), ['76', '1572006']);
});

// The case itself.
const ledger = read('../../docs/case-sources/open-data-platform.md');
const pt = splitMdx(read('../content/cases/pt/open-data-platform.mdx'));
const en = splitMdx(read('../content/cases/en/open-data-platform.mdx'));
const raw = { pt: read('../content/cases/pt/open-data-platform.mdx'), en: read('../content/cases/en/open-data-platform.mdx') };

test('the ledger pins the commit the case links to', () => {
  assert.equal(ledgerSha(ledger), SHA);
});

test('every repository link of the case is pinned to that commit', () => {
  for (const [lang, text] of Object.entries(raw)) {
    assert.deepEqual(unpinnedUrls(text, SHA), [], `${lang}: links off the pinned commit`);
  }
  assert.deepEqual(unpinnedUrls(ledger, SHA), [], 'ledger: links off the pinned commit');
});

test('PT and EN cite the same files, and the ledger lists each of them', () => {
  assert.deepEqual(citedPaths(raw.pt), citedPaths(raw.en));
  const inLedger = new Set(citedPaths(ledger));
  const missing = citedPaths(raw.en).filter((p) => !inLedger.has(p));
  assert.deepEqual(missing, [], 'files cited by the case but not in the ledger');
});

test('PT and EN carry the same metrics, links, stack and date', () => {
  const pick = (d) => ({
    metrics: d.metrics.map((m) => ({ value: m.value, source: m.source })),
    links: d.links,
    stack: d.stack,
    date: d.date,
    variant: d.variant,
    draft: d.draft ?? false,
  });
  assert.deepEqual(pick(pt.data), pick(en.data));
});

test('the case is published, full, and its metrics are the three Filipe chose', () => {
  assert.equal(en.data.draft ?? false, false);
  assert.equal(en.data.variant, 'full');
  assert.deepEqual(
    en.data.metrics.map((m) => m.value),
    ['7', '0', '76'],
  );
});

test('every metric source is a pinned repository file', () => {
  for (const m of en.data.metrics) {
    assert.ok(parsePermalink(m.source)?.sha === SHA, `metric ${m.value}: source ${m.source}`);
  }
});

test('at least four diagrams, the same ones in PT and EN, each in its language', () => {
  const base = (names, suffix) =>
    names.map((n) => {
      assert.ok(n.endsWith(suffix), `${n} is not the ${suffix} version`);
      return n.slice(0, -suffix.length);
    });
  const enNames = base(diagramNames(en.body), '-en');
  const ptNames = base(diagramNames(pt.body), '-pt');
  assert.deepEqual(ptNames, enNames);
  assert.ok(enNames.length >= 4, `${enNames.length} diagrams`);
});

test('every number in the text has a source in the ledger', () => {
  const listed = new Set(ledgerNumbers(ledger));
  for (const [lang, doc] of Object.entries({ pt, en })) {
    const text = [doc.body, doc.data.summary, doc.data.role, ...doc.data.metrics.map((m) => m.label)].join('\n');
    const missing = proseNumbers(text).filter((n) => !listed.has(n));
    assert.deepEqual(missing, [], `${lang}: numbers without a source in the ledger`);
  }
});
