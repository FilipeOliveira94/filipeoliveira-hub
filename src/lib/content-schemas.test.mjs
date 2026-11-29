// Plain JS so astro check needs no @types/node; Node strips the types of content-schemas.ts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { z } from 'astro/zod';
import {
  caseSchema,
  experienceSchema,
  missingPairs,
  projectSchema,
  skillSchema,
} from './content-schemas.ts';

const ok = (schema, data) => assert.equal(schema.safeParse(data).success, true, JSON.stringify(schema.safeParse(data).error?.issues));
const fails = (schema, data, pathText) => {
  const result = schema.safeParse(data);
  assert.equal(result.success, false, 'expected a schema error');
  if (pathText) assert.ok(result.error.issues.some((i) => i.path.join('.') === pathText), JSON.stringify(result.error.issues));
};

const pair = { pt: 'Dados', en: 'Data' };
const kase = {
  title: 'T',
  summary: 'S',
  variant: 'full',
  date: '2026-11-28',
  role: 'Data engineer',
  stack: ['dbt'],
  links: [{ kind: 'repo', url: 'https://github.com/x/y' }],
};
const project = projectSchema(z.string());
const proj = { id: 'demo', title: 'Demo', group: 'earlier', kind: 'personal', tag: pair };
const job = { id: 'acme', company: 'Acme', role: pair, start: '2024-05', end: null, source: 'CV' };

test('a case study with valid frontmatter parses, with defaults', () => {
  const data = caseSchema.parse({ ...kase, metrics: [{ value: '40%', label: 'faster', source: 'docs/x.md' }] });
  assert.equal(data.draft, false);
  assert.deepEqual(data.tags, []);
  assert.ok(data.date instanceof Date);
});

test('a metric without source, or with an empty one, fails', () => {
  fails(caseSchema, { ...kase, metrics: [{ value: '40%', label: 'faster' }] }, 'metrics.0.source');
  fails(caseSchema, { ...kase, metrics: [{ value: '40%', label: 'faster', source: ' ' }] }, 'metrics.0.source');
});

test('invalid case frontmatter fails: bad variant, missing title, unknown key, bad date', () => {
  fails(caseSchema, { ...kase, variant: 'long' }, 'variant');
  fails(caseSchema, { ...kase, title: undefined }, 'title');
  fails(caseSchema, { ...kase, titel: 'typo' });
  fails(caseSchema, { ...kase, date: 'yesterday' }, 'date');
});

test('a case study needs a role and a non-empty stack', () => {
  fails(caseSchema, { ...kase, role: undefined }, 'role');
  fails(caseSchema, { ...kase, stack: [] }, 'stack');
});

test('a full case study needs a link; a short one may have none', () => {
  fails(caseSchema, { ...kase, links: [] }, 'links');
  fails(caseSchema, { ...kase, links: undefined }, 'links');
  ok(caseSchema, { ...kase, variant: 'short', links: undefined });
  fails(caseSchema, { ...kase, links: [{ kind: 'case', url: '/cases/x/' }] }, 'links.0.kind');
  fails(caseSchema, { ...kase, links: [{ kind: 'repo', url: 'http://x.y' }] }, 'links.0.url');
});

test('a project parses and needs both languages in its texts', () => {
  ok(project, proj);
  fails(project, { ...proj, tag: { pt: 'Dados' } }, 'tag.en');
  fails(project, { ...proj, group: 'old' }, 'group');
  fails(project, { ...proj, id: 'Not A Slug' }, 'id');
});

test('a project description needs its source, and the reverse', () => {
  ok(project, { ...proj, description: pair, descriptionSource: 'github' });
  fails(project, { ...proj, description: pair }, 'descriptionSource');
  fails(project, { ...proj, descriptionSource: 'github' }, 'descriptionSource');
});

test('project links are https URLs or site paths; a private project has no repo link', () => {
  ok(project, { ...proj, links: [{ kind: 'case', url: '/cases/odp/' }, { kind: 'repo', url: 'https://github.com/x/y' }] });
  fails(project, { ...proj, links: [{ kind: 'repo', url: 'http://github.com/x/y' }] }, 'links.0.url');
  fails(project, { ...proj, private: true, links: [{ kind: 'repo', url: 'https://github.com/x/y' }] }, 'links');
  ok(project, { ...proj, private: true, links: [] });
});

test('an experience entry has month dates, a source and an end after its start', () => {
  ok(experienceSchema, job);
  ok(experienceSchema, { ...job, end: '2026-05' });
  fails(experienceSchema, { ...job, start: '2024-5' }, 'start');
  fails(experienceSchema, { ...job, start: '2024-13' }, 'start');
  fails(experienceSchema, { ...job, end: '2024-04' }, 'end');
  fails(experienceSchema, { ...job, source: undefined }, 'source');
  fails(experienceSchema, { ...job, role: { en: 'Engineer' } }, 'role.pt');
});

test('skills entries: group, certification with only a year, education, language', () => {
  ok(skillSchema, { id: 'data', type: 'group', name: pair, items: ['Spark'], source: 'CV' });
  ok(skillSchema, { id: 'aws', type: 'certification', name: 'AWS', issuer: 'Amazon', year: 2023, source: 'CV' });
  fails(skillSchema, { id: 'aws', type: 'certification', name: 'AWS', issuer: 'Amazon', year: '2023-05-01', source: 'CV' }, 'year');
  ok(skillSchema, { id: 'bsc', type: 'education', institution: 'U', course: pair, start: 2013, end: 2018, source: 'CV' });
  fails(skillSchema, { id: 'bsc', type: 'education', institution: 'U', course: pair, start: 2018, end: 2013, source: 'CV' }, 'end');
  ok(skillSchema, { id: 'en', type: 'language', name: pair, level: pair, source: 'CV' });
  fails(skillSchema, { id: 'en', type: 'language', name: pair, level: { pt: 'Fluente' }, source: 'CV' }, 'level.en');
  fails(skillSchema, { id: 'x', type: 'hobby', source: 'CV' });
});

test('missingPairs finds a case study without its PT/EN pair', () => {
  assert.deepEqual(missingPairs(['pt/odp', 'en/odp', 'pt/sub/x', 'en/sub/x']), []);
  assert.deepEqual(missingPairs(['pt/odp']), ['case pt/odp has no EN pair (en/odp)']);
  assert.deepEqual(missingPairs(['en/odp']), ['case en/odp has no PT pair (pt/odp)']);
  assert.deepEqual(missingPairs(['odp']), ['case odp is not under pt/ or en/']);
});
