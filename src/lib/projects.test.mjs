// projects.yaml matches I-15 and D-029: the agreed list, the two groups, no
// private repo link, the old links kept, and every image file present.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { z } from 'astro/zod';
import { projectSchema } from './content-schemas.ts';

const ARCHIVED = ['airflow-covid-vaccines-etl'];
const file = new URL('../content/projects.yaml', import.meta.url);
const entries = parse(readFileSync(file, 'utf8'));
const byId = Object.fromEntries(entries.map((p) => [p.id, p]));

const CURRENT = ['open-data-platform', 'aconta', 'pedsletter', 'plantao', 'agent-config', 'dra-victoria-laufer'];
const CONSULTING = [
  'b2b-marketing-platform',
  'fiber-optic-isp',
  'procurement-price-intelligence',
  'email-marketing-platform',
  'construction-company',
  'tv-broadcaster',
  'media-agency',
  'financial-notary-services',
  'brand-analytics',
  'freight-carrier',
];
const EARLIER = [
  'airflow-covid-vaccines-etl',
  'nps-nlp-script',
  'kaggle-talking-data-ad-fraud',
  'kaggle-grupo-bimbo-inventory-demand',
  'kaggle-santander-customer-satisfaction',
  'telecom-company-churn',
  'refund-analysis',
  'course-sales-dashboard',
  'it-management-dashboard',
];

test('every entry passes the schema and ids are unique', () => {
  for (const p of entries) {
    const result = projectSchema(z.string()).safeParse(p);
    assert.equal(result.success, true, `${p.id}: ${JSON.stringify(result.error?.issues)}`);
  }
  assert.equal(new Set(entries.map((p) => p.id)).size, entries.length);
});

test('the published projects are the agreed ones, in their groups', () => {
  const published = entries.filter((p) => !p.draft);
  assert.deepEqual(published.filter((p) => p.group === 'current').map((p) => p.id).sort(), [...CURRENT].sort());
  assert.deepEqual(published.filter((p) => p.group === 'consulting').map((p) => p.id).sort(), [...CONSULTING].sort());
  assert.deepEqual(published.filter((p) => p.group === 'earlier').map((p) => p.id).sort(), [...EARLIER].sort());
});

test('consulting projects come from the CV, named in both languages, with no link', () => {
  for (const id of CONSULTING) {
    const p = byId[id];
    assert.equal(p.kind, 'client', id);
    assert.equal(p.descriptionSource, 'cv', id);
    assert.equal(typeof p.title, 'object', id);
    assert.match(p.start, /^\d{4}-\d{2}$/, id);
    assert.match(p.end, /^\d{4}-\d{2}$/, id);
    assert.ok(p.title.pt && p.title.en, id);
    assert.equal(p.links, undefined, id);
  }
});

test('the archived projects are the ones Filipe named', () => {
  assert.deepEqual(entries.filter((p) => p.archived).map((p) => p.id).sort(), ARCHIVED);
});

test('current projects are in progress, or finished and maintained; the others are not', () => {
  for (const id of CURRENT) assert.ok(byId[id].inProgress || byId[id].maintained, id);
  assert.deepEqual(entries.filter((p) => p.maintained).map((p) => p.id), ['dra-victoria-laufer']);
  for (const id of [...CONSULTING, ...EARLIER]) assert.notEqual(byId[id].inProgress, true, id);
});

test('left-out projects do not appear', () => {
  for (const id of ['opendatasus_flu_analysis', 'opendatasus-flu-analysis', 'filipe-portfolio']) {
    assert.equal(byId[id], undefined, id);
  }
});

test('dra-victoria-laufer is a published client project (Filipe, I-15)', () => {
  assert.equal(byId['dra-victoria-laufer'].kind, 'client');
  assert.notEqual(byId['dra-victoria-laufer'].draft, true);
});

test('A Conta is private and publishes no link', () => {
  assert.equal(byId.aconta.private, true);
  assert.equal(byId.aconta.links, undefined);
});

test('the four diverging old links stay in legacyLinks', () => {
  const legacy = entries.filter((p) => p.legacyLinks?.length).map((p) => p.id).sort();
  assert.deepEqual(legacy, [
    'kaggle-grupo-bimbo-inventory-demand',
    'kaggle-santander-customer-satisfaction',
    'kaggle-talking-data-ad-fraud',
    'telecom-company-churn',
  ]);
});

test('every image path points to a file in src/assets/projects/ (D-027)', () => {
  for (const p of entries.filter((e) => e.image)) {
    assert.match(p.image, /^\.\.\/assets\/projects\/[a-z0-9-]+\.webp$/, p.id);
    assert.ok(existsSync(new URL(p.image, file)), `${p.id}: ${p.image} is missing`);
  }
});
