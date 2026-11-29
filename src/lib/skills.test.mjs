// The skills section matches the CV and Filipe's answers (I-16, D-007, D-012).
// A later edit to skills.yaml that adds a skill, a certification or a course
// from outside these sources fails here, not in review.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { skillSchema } from './content-schemas.ts';

const entries = parse(readFileSync(new URL('../content/skills.yaml', import.meta.url), 'utf8'));
const ofType = (type) => entries.filter((e) => e.type === type);

// From Filipe's CV, PT and EN versions (received in the I-10 thread,
// 2026-11-28): the "Core skills" and "Technologies" lists, then the tools the
// CV names in its summary, experience and consulting projects.
const CV_CORE_SKILLS = [
  'Data Engineering', 'Data Pipelines', 'ETL/ELT', 'Data Ingestion', 'Data Transformation', 'Data Streaming',
  'Data Platforms', 'Data Lake / Curated Data Layers', 'dbt', 'Apache Airflow', 'Python', 'SQL', 'AWS', 'GCP',
  'Databricks', 'Terraform', 'Kubernetes', 'Serverless', 'Cloud Infrastructure', 'APIs', 'Data Automation',
  'Data Modeling', 'Self-Service Analytics', 'Technical Leadership',
];
const CV_TECHNOLOGIES = [
  'Python', 'SQL', 'Apache Airflow', 'Databricks', 'dbt', 'Apache Spark', 'PySpark', 'BigQuery', 'Athena', 'EMR',
  'Unity Catalog', 'Kafka', 'Airbyte', 'NiFi', 'Trino', 'Iceberg', 'AWS', 'GCP', 'Azure (Data Factory, Synapse)',
  'Terraform', 'Kubernetes', 'Docker', 'Linux', 'VMs', 'Serverless', 'RDS', 'EC2', 'EBS', 'EKS', 'APIs', 'R',
  'Django', 'PHP/Laravel', 'Power BI', 'Metabase', 'Google Data Studio',
];
// Filipe's answers in the I-16 thread (2026-11-29).
const FILIPE_ADDED = ['Delta Lake'];
const FILIPE_REMOVED = ['Django', 'PHP/Laravel', 'R'];
const ALLOWED = new Set([...CV_CORE_SKILLS, ...CV_TECHNOLOGIES, ...FILIPE_ADDED]);

test('every entry passes the schema, cites a source and ids are unique', () => {
  for (const e of entries) {
    const result = skillSchema.safeParse(e);
    assert.equal(result.success, true, JSON.stringify(result.error?.issues));
    assert.match(e.source, /^CV\b/);
  }
  assert.equal(new Set(entries.map((e) => e.id)).size, entries.length);
});

test('every skill comes from the CV or Filipe, once, and the removed ones stay off', () => {
  const items = ofType('group').flatMap((g) => g.items);
  for (const item of items) assert.ok(ALLOWED.has(item), `"${item}" is not in the CV or Filipe's answers`);
  for (const item of FILIPE_REMOVED) assert.ok(!items.includes(item), `"${item}" was removed by Filipe`);
  assert.equal(new Set(items).size, items.length, 'a skill is listed twice');
  for (const item of FILIPE_ADDED) assert.ok(items.includes(item), `"${item}" is missing`);
});

test('the skill groups, in PT and EN', () => {
  assert.deepEqual(
    ofType('group').map((g) => [g.name.pt, g.name.en]),
    [
      ['Competências principais', 'Core skills'],
      ['Programação', 'Programming'],
      ['Processamento e orquestração', 'Processing and orchestration'],
      ['Armazenamento e consulta', 'Storage and query'],
      ['Cloud e infraestrutura', 'Cloud and infrastructure'],
      ['BI e visualização', 'BI and visualization'],
    ],
  );
  const storage = ofType('group').find((g) => g.name.en === 'Storage and query');
  assert.match(storage.source, /Filipe/, 'Delta Lake cites Filipe\'s answer');
});

test('the four CV certifications, with only the year obtained (D-012)', () => {
  assert.deepEqual(
    ofType('certification').map((c) => [c.name, c.issuer, c.year]),
    [
      ['AWS Certified Cloud Practitioner', 'AWS', 2023],
      ['Professional Cloud Architect', 'Google Cloud', 2024],
      ['Associate Cloud Engineer', 'Google Cloud', 2023],
      ['Cloud Digital Leader', 'Google Cloud', 2023],
    ],
  );
});

test('no course from the certifications list and no Fabric certification (D-012)', () => {
  const all = JSON.stringify(entries);
  for (const banned of ['Hadoop', 'Django Formation', 'Django Training', 'Alura', 'Fabric']) {
    assert.ok(!all.includes(banned), `"${banned}" must stay off the site`);
  }
});

test('education from the CV, in PT and EN', () => {
  assert.deepEqual(
    ofType('education').map((e) => [e.course.pt, e.course.en, e.institution, e.start, e.end]),
    [
      ['Formação em Dados', 'Data Specialization', 'Escola DNC', 2021, 2022],
      ['Engenharia de Produção Mecânica', 'B.Sc. in Mechanical Production Engineering', 'UNESP', 2015, 2021],
    ],
  );
});

test('languages from the CV, levels capitalized (Filipe, I-16)', () => {
  assert.deepEqual(
    ofType('language').map((l) => [l.name.pt, l.name.en, l.level.pt, l.level.en]),
    [
      ['Português', 'Portuguese', 'Nativo', 'Native'],
      ['Inglês', 'English', 'Avançado', 'Advanced'],
    ],
  );
});
