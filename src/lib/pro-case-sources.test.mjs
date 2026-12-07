// The short professional case studies keep their sources (HUB-30, D-028,
// AGENTS.md §6): the same metrics and diagram in PT and EN, every number of
// the text listed in docs/case-sources/<slug>.md, and no client figure Filipe
// ruled out on the projects page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { diagramNames, ledgerNumbers, proseNumbers, splitMdx } from './case-sources.mjs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
// proseNumbers skips "1M" as an identifier; read it as "1 M", like PT's "1 mi".
const numbers = (text) => proseNumbers(text.replace(/(\d)M\b/g, '$1 M'));

const CASES = {
  'fiber-optic-isp': ['26h → 6h', '50+', '200+'],
  'email-marketing-platform': ['5,000+', '1M', '3 GB → 150 MB'],
};

for (const [slug, metrics] of Object.entries(CASES)) {
  const ledger = read(`../../docs/case-sources/${slug}.md`);
  const pt = splitMdx(read(`../content/cases/pt/${slug}.mdx`));
  const en = splitMdx(read(`../content/cases/en/${slug}.mdx`));

  test(`${slug}: published, short, no links, and the metrics Filipe approved`, () => {
    for (const doc of [pt, en]) {
      assert.equal(doc.data.draft ?? false, false);
      assert.equal(doc.data.variant, 'short');
      assert.deepEqual(doc.data.links ?? [], []);
    }
    assert.deepEqual(en.data.metrics.map((m) => m.value), metrics);
  });

  test(`${slug}: PT and EN carry the same metric numbers, source kinds, stack and date`, () => {
    const pick = (d) => ({
      // Sources are translated; both name the CV, Filipe's answer, or both.
      metrics: d.metrics.map((m) => ({ value: numbers(m.value), cv: m.source.startsWith('CV'), answer: /Filipe/.test(m.source) })),
      stack: d.stack,
      date: d.date,
    });
    assert.deepEqual(pick(pt.data), pick(en.data));
  });

  test(`${slug}: one diagram, the same in PT and EN, each in its language`, () => {
    assert.deepEqual(diagramNames(en.body), [`${slug}-architecture-en`]);
    assert.deepEqual(diagramNames(pt.body), [`${slug}-architecture-pt`]);
  });

  test(`${slug}: every number in the text has a source in the ledger`, () => {
    const listed = new Set(ledgerNumbers(ledger));
    for (const [lang, doc] of Object.entries({ pt, en })) {
      const text = [doc.body, doc.data.summary, doc.data.role, ...doc.data.metrics.flatMap((m) => [m.value, m.label])].join('\n');
      const missing = numbers(text).filter((n) => !listed.has(n));
      assert.deepEqual(missing, [], `${lang}: numbers without a source in the ledger`);
    }
  });
}

test('the projects page drops the client figures Filipe ruled out (HUB-30)', () => {
  const yaml = read('../content/projects.yaml');
  const entry = yaml.slice(yaml.indexOf('- id: email-marketing-platform'), yaml.indexOf('- id: construction-company'));
  assert.ok(entry.length > 0);
  // Only the 1M events/day stream may carry a million figure, and no share at all.
  const millions = [...entry.matchAll(/(\d[\d.,]*)\s?(?:M|mi)\b/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(millions)], ['1']);
  assert.doesNotMatch(entry, /%/);
  assert.doesNotMatch(yaml, /5 mi eventos|5M events/);
});
