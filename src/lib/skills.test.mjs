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
// Named in the CV's summary, experience or consulting projects, outside its two
// lists; Filipe asked for all of them (I-16 thread, 2026-11-30).
const CV_TEXT = [
  'Lakehouse / Medallion Architecture', 'Data Contracts', 'Reverse ETL', 'RPA', 'MLOps', 'Dataform', 'Step Functions',
  'Kafka Connect', 'AWS DMS', 'Databricks SQL', 'S3', 'GCS', 'Azure Blob Storage', 'MinIO', 'MySQL', 'MongoDB',
  'SQL Server', 'Lambda', 'Glue', 'SQS', 'Cloud Functions', 'GKE',
];
// Filipe's answers in the I-16 thread (2026-11-29 and 30). Looker Studio is the
// CV's Google Data Studio under its current name.
const FILIPE_ADDED = [
  'Delta Lake', 'Looker Studio', 'Bash', 'Java', 'JavaScript', 'TypeScript', 'Git', 'Spark Structured Streaming',
  'Flink', 'Pandas', 'Polars', 'DuckDB', 'Great Expectations', 'Debezium', 'PostgreSQL', 'Redshift', 'Parquet',
  'Redis', 'GitHub Actions', 'Pub/Sub', 'Cloud Run', 'Helm', 'IAM', 'Microsoft Fabric', 'Grafana', 'Streamlit',
];
const FILIPE_REMOVED = ['Django', 'PHP/Laravel', 'R', 'Google Data Studio'];
const ALLOWED = new Set([...CV_CORE_SKILLS, ...CV_TECHNOLOGIES, ...CV_TEXT, ...FILIPE_ADDED]);

test('every entry passes the schema, cites a source and ids are unique', () => {
  for (const e of entries) {
    const result = skillSchema.safeParse(e);
    assert.equal(result.success, true, JSON.stringify(result.error?.issues));
    // The Fabric certification is newer than the CV: its source is the issued
    // credential, as Filipe gave it in HUB-52 (D-012).
    if (e.id === 'microsoft-fabric-data-engineer') assert.equal(e.source, "Microsoft Learn credential (Filipe's answer in HUB-52)");
    else assert.match(e.source, /^CV\b/);
  }
  assert.equal(new Set(entries.map((e) => e.id)).size, entries.length);
});

test('every skill comes from the CV or Filipe, once, and the removed ones stay off', () => {
  const items = ofType('group').flatMap((g) => g.items);
  for (const item of items) assert.ok(ALLOWED.has(item), `"${item}" is not in the CV or Filipe's answers`);
  for (const item of FILIPE_REMOVED) assert.ok(!items.includes(item), `"${item}" was removed by Filipe`);
  assert.equal(new Set(items).size, items.length, 'a skill is listed twice');
  for (const item of [...CV_TEXT, ...FILIPE_ADDED]) assert.ok(items.includes(item), `"${item}" is missing`);
});

// HUB-54: the order by relevance Filipe approved in the plan (2026-12-04): the
// featured group first, always visible, then the other groups, folded.
const APPROVED_ORDER = [
  ['top', ['Python', 'SQL', 'Apache Spark', 'Apache Airflow', 'dbt', 'Databricks', 'AWS', 'GCP', 'Terraform', 'Kafka',
    'Lakehouse / Medallion Architecture', 'Technical Leadership']],
  ['core', ['Data Engineering', 'Data Pipelines', 'ETL/ELT', 'Data Modeling', 'Data Streaming', 'Data Platforms',
    'Data Ingestion', 'Data Transformation', 'Data Lake / Curated Data Layers', 'Cloud Infrastructure',
    'Self-Service Analytics', 'Data Contracts', 'Reverse ETL', 'Data Automation', 'RPA', 'MLOps']],
  ['processing', ['PySpark', 'Kafka Connect', 'AWS DMS', 'Unity Catalog', 'Databricks SQL', 'Airbyte', 'Step Functions',
    'Dataform', 'Spark Structured Streaming', 'NiFi', 'Debezium', 'Great Expectations', 'Pandas', 'Polars', 'Flink']],
  ['storage', ['BigQuery', 'Athena', 'S3', 'Iceberg', 'Trino', 'Delta Lake', 'Parquet', 'GCS', 'PostgreSQL', 'MySQL',
    'SQL Server', 'MongoDB', 'Redshift', 'DuckDB', 'MinIO', 'Azure Blob Storage', 'Redis']],
  ['cloud', ['EMR', 'Kubernetes', 'Docker', 'Lambda', 'Glue', 'GKE', 'Cloud Functions', 'Azure (Data Factory, Synapse)',
    'SQS', 'Serverless', 'IAM', 'EKS', 'Pub/Sub', 'Cloud Run', 'GitHub Actions', 'Linux', 'EC2', 'RDS', 'EBS', 'VMs',
    'Helm', 'Microsoft Fabric']],
  ['programming', ['APIs', 'Git', 'Bash', 'TypeScript', 'JavaScript', 'Java']],
  ['bi', ['Power BI', 'Looker Studio', 'Metabase', 'Streamlit', 'Grafana']],
];

test('skills in the approved relevance order, the top 12 featured (HUB-54)', () => {
  assert.deepEqual(ofType('group').map((g) => [g.id, g.items]), APPROVED_ORDER);
  assert.deepEqual(ofType('group').filter((g) => g.featured).map((g) => g.id), ['top']);
});

test('the skill groups, in PT and EN', () => {
  assert.deepEqual(
    ofType('group').map((g) => [g.name.pt, g.name.en]),
    [
      ['Destaques', 'Top skills'],
      ['Competências principais', 'Core skills'],
      ['Processamento e orquestração', 'Processing and orchestration'],
      ['Armazenamento e consulta', 'Storage and query'],
      ['Cloud e infraestrutura', 'Cloud and infrastructure'],
      ['Programação', 'Programming'],
      ['BI e visualização', 'BI and visualization'],
    ],
  );
  // A group holding an item from Filipe's answers cites them, naming the item.
  for (const g of ofType('group')) {
    for (const item of g.items.filter((i) => FILIPE_ADDED.includes(i))) {
      assert.match(g.source, /Filipe's answer/, `${g.id} cites Filipe's answer`);
      assert.ok(g.source.includes(item), `${g.id} source names ${item}`);
    }
  }
});

test('the four CV certifications and the issued Fabric one, with only the year obtained (D-012, HUB-52)', () => {
  assert.deepEqual(
    ofType('certification').map((c) => [c.name, c.issuer, c.year]),
    [
      ['AWS Certified Cloud Practitioner', 'AWS', 2023],
      ['Professional Cloud Architect', 'Google Cloud', 2024],
      ['Associate Cloud Engineer', 'Google Cloud', 2023],
      ['Cloud Digital Leader', 'Google Cloud', 2023],
      ['Fabric Data Engineer Associate', 'Microsoft', 2026],
    ],
  );
});

test('each certification and English link to their public credential (HUB-71)', () => {
  assert.deepEqual(
    entries.filter((e) => e.url).map((e) => [e.id, e.url]),
    [
      ['aws-cloud-practitioner', 'https://www.credly.com/badges/a4ffdbcb-9501-42db-b283-34a870bbd373/public_url'],
      ['gcp-professional-cloud-architect', 'https://www.credly.com/badges/34b8311a-5aee-4f3c-a94e-6bf7b8ce8842/public_url'],
      ['gcp-associate-cloud-engineer', 'https://www.credly.com/badges/0553aa29-6446-42dc-a819-b5feb0de953c/public_url'],
      ['gcp-cloud-digital-leader', 'https://www.credly.com/badges/96c4333c-2c63-46f8-a1ac-a596b23d40d3/public_url'],
      ['microsoft-fabric-data-engineer', 'https://learn.microsoft.com/users/filipeoliveira-94/credentials/6d96cc8c6faac023'],
      ['english', 'https://cert.efset.org/en/Jhz68a'],
    ],
  );
  for (const e of entries) assert.ok(!e.url?.includes('linkedin'), `${e.id}: drop the LinkedIn tracking from the URL`);
});

test('no course from the certifications list (D-012)', () => {
  const all = JSON.stringify(entries.filter((e) => e.type !== 'group'));
  for (const banned of ['Hadoop', 'Django', 'Alura']) {
    assert.ok(!all.includes(banned), `"${banned}" must stay off the site`);
  }
});

test('education from the CV, in PT and EN', () => {
  assert.deepEqual(
    ofType('education').map((e) => [e.course.pt, e.course.en, e.institution, e.start, e.end]),
    [
      ['Formação em Dados', 'Data Specialization', 'Escola DNC', 2021, 2022],
      ['Data Scientist Training', 'Data Scientist Training', 'Data Science Academy', 2021, 2021],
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
