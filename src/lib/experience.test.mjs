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
    assert.match(e.source, /^CV\b/);
    assert.notEqual(e.end, null);
  }
});

// HUB-54: the description and bullets of each entry, word for word from the CV
// (PT and EN versions, I-10 thread, 2026-11-28). An entry the CV gives no text
// for has none here.
const CV_TEXT = {
  'stack-data-engineer': {
    pt: [
      'Consultoria em Engenharia de Dados para 9 clientes de 8 setores, com vários projetos em paralelo.',
      'Processamento diário reduzido de 26h para 6h (-77%) com 50+ DAGs migrados para Databricks.',
      'Lakehouses em camadas medalhão na AWS (EMR, Step Functions, Athena), no Azure (Synapse) e on-premises open source (Iceberg, Trino).',
      'Streaming de mais de 6 mi eventos/dia (SQS e Kafka Connect) e replicação de 5.000+ tabelas MySQL e MongoDB via DMS.',
      'Padronização de 200+ bots de RPA para 150+ fontes, reduzindo a criação de um bot de 3 dias úteis para 6h.',
      'Infraestrutura AWS ou GCP provisionada via Terraform e pipelines orquestrados com Airflow e dbt.',
    ],
    en: [
      'Data engineering consulting for 9 clients across 8 industries, with several engagements in parallel.',
      'Cut a daily batch from 26h to 6h (-77%) by migrating 50+ DAGs to Databricks.',
      'Built medallion lakehouses on AWS (EMR, Step Functions, Athena), Azure (Synapse), and open-source on-prem (Iceberg, Trino).',
      'Streamed 6M+ events/day (SQS and Kafka Connect) and replicated 5,000+ MySQL and MongoDB tables via DMS.',
      'Standardized 200+ RPA bots across 150+ sources, cutting time to ship a new bot from 3 business days to 6h.',
      'Provisioned AWS or GCP infrastructure with Terraform and orchestrated pipelines with Airflow and dbt.',
    ],
  },
  'stack-tech-lead': {
    pt: [
      'Tech lead do projeto de uma plataforma de marketing B2B em GCP, referência técnica para um time de 5 pessoas.',
      'Relatório Power BI monolítico migrado para BigQuery + Power BI a 20% do custo, e API migrada de Java para Python no GKE (-R$ 2 mil/mês).',
      'Ingestão de 7 fontes via Cloud Functions e GKE e padronização de 20+ bases em camadas curadas para self-service.',
      'Infraestrutura no GCP com Terraform, com deploy em VMs, funções serverless, Kubernetes e Apache Airflow.',
    ],
    en: [
      'Tech lead for a B2B marketing platform project on GCP, technical reference for a five-person team.',
      'Moved a monolithic Power BI report to BigQuery + Power BI at 20% of the cost, and migrated an API from Java to Python on GKE (-BRL 2k/month).',
      'Ingested 7 sources via Cloud Functions and GKE and standardized 20+ data sources into curated layers for self-service.',
      'Built GCP infrastructure with Terraform, deploying workloads on VMs, serverless functions, Kubernetes, and Apache Airflow.',
    ],
  },
  'dnc-data-lead': {
    pt: [
      'Liderança de equipe de 5 profissionais com foco em Engenharia de Dados e infraestrutura Cloud.',
      'Estruturação da área de Data Engineering desde a base.',
      'Desenvolvimento de Data Lakes, pipelines de dados e infraestrutura Apache Spark.',
      'Estruturação inicial dos processos de Data Science e MLOps.',
    ],
    en: [
      'Led a five-person team focused on Data Engineering and cloud infrastructure.',
      'Built the Data Engineering function from the ground up.',
      'Developed data lakes, data pipelines, and Apache Spark infrastructure.',
      'Established initial Data Science and MLOps processes.',
    ],
  },
  'dnc-business-analytics': {
    pt: [
      'Manutenção e evolução de bancos de dados.',
      'Definição de KPIs e OKRs para diferentes áreas da empresa.',
      'Análises estratégicas para Marketing, Sales, Customer Experience e Product.',
    ],
    en: [
      'Maintained and enhanced databases.',
      'Defined KPIs and OKRs for multiple business functions.',
      'Delivered strategic analyses for Marketing, Sales, Customer Experience, and Product.',
    ],
  },
};
// The two internships have no text in the CV; their bullets are Filipe's
// LinkedIn text, his answer in HUB-54 (2026-12-04).
const LINKEDIN_TEXT = {
  'dnc-bi-intern': {
    pt: ['Estruturação da área de BI da empresa', 'Projeto de elaboração de todos os indicadores da empresa'],
    en: ["Set up the company's BI function", 'Built dashboards for all company KPIs in Google Data Studio'],
  },
  'suzano-forestry-intern': {
    pt: ['Manutenção de indicadores de colheita florestal', 'Projeto de dashboard da base florestal'],
    en: ['Maintained forest harvesting KPIs', "Designed a dashboard for the company's forest base"],
  },
};
const NUMBER = /\d[\d.,]*/g;
const texts = (e) => [e.description, ...(e.highlights ?? [])].filter(Boolean);

test('descriptions and bullets are CV or LinkedIn lines, in PT and EN, and every entry has some (HUB-54)', () => {
  for (const e of entries) {
    const cv = CV_TEXT[e.id] ?? LINKEDIN_TEXT[e.id] ?? { pt: [], en: [] };
    assert.ok(texts(e).length > 0, `${e.id} has no description or bullets`);
    if (LINKEDIN_TEXT[e.id]) assert.match(e.source, /LinkedIn, his answer in HUB-54/);
    for (const lang of ['pt', 'en']) {
      for (const t of texts(e)) assert.ok(cv[lang].includes(t[lang]), `${e.id} (${lang}): "${t[lang]}" is not a source line`);
      assert.equal(texts(e).length, cv[lang].length, `${e.id} (${lang}): every CV line, once`);
    }
  }
});

test('every number of a summary stat is in that entry\'s CV text (HUB-54)', () => {
  for (const e of entries.filter((x) => x.stat)) {
    for (const lang of ['pt', 'en']) {
      const allowed = new Set((CV_TEXT[e.id]?.[lang] ?? []).join(' ').match(NUMBER) ?? []);
      for (const n of e.stat[lang].match(NUMBER) ?? []) assert.ok(allowed.has(n), `${e.id} (${lang}): ${n} is not in the CV text`);
    }
  }
});

test('a stat with a number outside the CV fails', () => {
  const allowed = new Set(CV_TEXT['stack-data-engineer'].en.join(' ').match(NUMBER));
  assert.ok(!['26h → 5h'.match(NUMBER)].flat().every((n) => allowed.has(n)));
});

test('experience links point to a projects group or a project that exists (HUB-54)', () => {
  const projects = new Set(parse(readFileSync(new URL('../content/projects.yaml', import.meta.url), 'utf8')).map((p) => p.id));
  for (const e of entries) {
    for (const l of e.links ?? []) {
      if (l.project) assert.ok(projects.has(l.project), `${e.id}: no project ${l.project}`);
    }
  }
});
