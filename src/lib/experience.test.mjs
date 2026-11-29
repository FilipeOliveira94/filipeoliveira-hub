// The experience summary matches the CV (I-10, D-007). A later edit to
// experience.yaml that drifts from the CV fails here, not in review.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { experienceSchema } from './content-schemas.ts';

const entries = parse(readFileSync(new URL('../content/experience.yaml', import.meta.url), 'utf8'));

// From Filipe's CV, PT and EN versions (received in the I-10 thread, 2026-11-28).
const CV = [
  ['2024-05', '2026-05', 'Engenheiro de Dados', 'Data Engineer', 'Stack Tecnologias'],
  ['2023-02', '2024-04', 'Tech Lead em Engenharia de Dados', 'Data Engineering Tech Lead', 'Stack Tecnologias'],
  ['2022-01', '2023-01', 'Data Lead', 'Data Lead', 'Escola DNC'],
  ['2021-03', '2021-12', 'Business Analytics Specialist', 'Business Analytics Specialist', 'Escola DNC'],
  ['2020-09', '2021-02', 'Business Intelligence Intern', 'Business Intelligence Intern', 'Escola DNC'],
  ['2019-09', '2020-03', 'Estagiário de Planejamento Estratégico Florestal', 'Forestry Strategic Planning Intern', 'Suzano Papel e Celulose'],
];

test('every entry passes the schema and ids are unique', () => {
  for (const e of entries) {
    const result = experienceSchema.safeParse(e);
    assert.equal(result.success, true, JSON.stringify(result.error?.issues));
  }
  assert.equal(new Set(entries.map((e) => e.id)).size, entries.length);
});

test('the six CV entries, with their periods, roles and companies', () => {
  const seen = entries.map((e) => [e.start, e.end, e.role.pt, e.role.en, e.company]);
  assert.deepEqual(seen, CV);
});

test('every entry cites the CV and none is open-ended', () => {
  for (const e of entries) {
    assert.equal(e.source, 'CV');
    assert.notEqual(e.end, null);
  }
});
