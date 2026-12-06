// The diagrams of the short professional case studies (HUB-30, D-028), drawn
// with the diagram-design rules and the `filipe` profile (D-024). Every label
// comes from Filipe's CV or his answer in the HUB-30 thread, as listed in
// docs/case-sources/<slug>.md, in generic market terms: no client, table or
// source system names (client-confidentiality).
//
// Run: node scripts/diagrams/pro-cases.mjs [out-dir]
// It writes <slug>-architecture-<pt|en>/{light,dark}.svg under out-dir, by
// default src/assets/diagrams/. Drafts go to a directory outside the
// repository until Filipe approves the case (D-027).
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { OUT, writeDiagrams } from './lib.mjs';

const LEGEND = [
  { kind: 'line', color: 'muted', text: { en: 'Data', pt: 'Dados' } },
  { kind: 'line', color: 'link', text: { en: 'Orchestration', pt: 'Orquestração' } },
  { kind: 'store', text: { en: 'Storage', pt: 'Armazenamento' } },
  { kind: 'focal', text: { en: 'Served layer', pt: 'Camada servida' } },
];

/** The four medallion steps in a row at centre y = 240, joined by arrows. */
function medallion(c, xs, widths, nodes) {
  nodes.forEach((n, i) => {
    c.node(xs[i], 212, widths[i], 56, n);
    if (i > 0) c.arrow([[xs[i - 1] + widths[i - 1], 240], [xs[i], 240]], i === nodes.length - 1 ? { color: 'accent' } : {});
  });
}

/**
 * fiber-optic-isp: batch and streaming sources into a Databricks medallion
 * lakehouse under Unity Catalog, served by Databricks SQL.
 * Sources: CV (10+ SQL Server databases, SQS 6M events/day, PySpark, dbt, Unity
 * Catalog, Databricks SQL 200+ tables for 3 teams); Filipe's answer (sources,
 * landing, append-only Bronze with window tracking, Silver views, Gold tables,
 * Airflow and Databricks Jobs, Teams alerts, SQS read by PySpark streaming).
 */
function databricks(c) {
  const W = 1232;
  c.eyebrow(104, 128, { en: 'Sources', pt: 'Fontes' });
  c.eyebrow(316, 128, { en: 'Ingest', pt: 'Ingestão' });
  c.eyebrow(1124, 128, { en: 'Serve', pt: 'Consumo' });
  c.zone(432, 132, 568, 300, 'DATABRICKS · UNITY CATALOG');
  // Sources into batch ingestion: attach points 220, 240, 260.
  c.arrow([[184, 176], [208, 176], [208, 220], [232, 220]]);
  c.arrow([[184, 240], [232, 240]]);
  c.arrow([[184, 304], [208, 304], [208, 260], [232, 260]]);
  c.arrow([[184, 384], [232, 384]]);
  c.arrow([[400, 240], [456, 240]]);
  c.arrow([[400, 384], [512, 384], [512, 268]]);
  c.arrow([[656, 268], [656, 340]], { color: 'link' });
  c.arrow([[976, 240], [1040, 240]], { color: 'accent' });
  // Orchestration.
  c.arrow([[560, 80], [376, 80], [376, 176]], { color: 'link' });
  c.arrow([[680, 104], [680, 132]], { color: 'link' });

  c.node(24, 148, 160, 56, { name: 'SQL Server', sub: { en: '10+ databases', pt: '10+ bancos' } });
  c.node(24, 212, 160, 56, { name: 'APIs', sub: 'HTTP' });
  c.node(24, 276, 160, 56, { name: { en: 'CSV files', pt: 'Arquivos CSV' } });
  c.node(24, 356, 160, 56, { name: { en: 'Event queue', pt: 'Fila de eventos' }, sub: { en: 'SQS · 6M events/day', pt: 'SQS · 6 mi eventos/dia' } });
  c.node(232, 176, 168, 128, {
    name: { en: 'Batch ingestion', pt: 'Ingestão batch' },
    sub: { en: '100+ tables', pt: '100+ tabelas' },
    sub2: { en: 'in parallel', pt: 'em paralelo' },
  });
  c.node(232, 356, 168, 56, { name: { en: 'Stream readers', pt: 'Leitura stream' }, sub: 'PySpark streaming' });
  medallion(c, [456, 600, 744, 880], [112, 112, 112, 96], [
    { name: 'Landing', sub: { en: 'raw copy', pt: 'cópia bruta' }, kind: 'store' },
    { name: 'Bronze', sub: { en: 'append only', pt: 'só append' } },
    { name: 'Silver', sub: { en: 'dbt views', pt: 'views dbt' } },
    { name: 'Gold', sub: { en: 'dbt tables', pt: 'tabelas dbt' }, kind: 'focal' },
  ]);
  c.node(576, 340, 160, 56, { name: { en: 'Window tracking', pt: 'Janelas' }, sub: { en: 'loaded windows', pt: 'janelas carregadas' }, kind: 'store' });
  c.node(1040, 212, 168, 56, { name: 'Databricks SQL', sub: { en: '200+ tables · 3 teams', pt: '200+ tabelas · 3 times' } });
  c.node(560, 56, 240, 48, { name: 'Airflow · Databricks Jobs', sub: { en: 'Teams alerts', pt: 'alertas no Teams' }, kind: 'event' });
  c.legend(480, W, LEGEND);
  return c.render(
    W,
    504,
    { en: 'Databricks migration: architecture', pt: 'Migração para Databricks: arquitetura' },
    {
      en: 'Batch and streaming sources land in Databricks, move through append-only Bronze, dbt views in Silver and dbt tables in Gold, and are served by Databricks SQL; Airflow and Databricks Jobs orchestrate it.',
      pt: 'Fontes batch e streaming chegam ao Databricks, passam por Bronze só append, views dbt na Silver e tabelas dbt na Gold, e são servidas pelo Databricks SQL; Airflow e Databricks Jobs orquestram tudo.',
    },
  );
}

/**
 * email-marketing-platform: MySQL, MongoDB and Kafka into an S3 lakehouse
 * built by Spark on EMR with Delta tables, served by Athena.
 * Sources: CV (5,000+ MySQL and MongoDB tables via DMS, Kafka Connect at 1M
 * events/day as on the projects page, EMR, Step Functions, Athena); Filipe's answer (landing via DMS,
 * MSK Connect, append-only Bronze, Silver unions on Delta, Gold profiles,
 * customer-key partitioning, Slack alerts).
 */
function emr(c) {
  const W = 1280;
  c.eyebrow(104, 128, { en: 'Sources', pt: 'Fontes' });
  c.eyebrow(316, 128, { en: 'Ingest', pt: 'Ingestão' });
  c.eyebrow(1180, 128, { en: 'Serve', pt: 'Consumo' });
  c.zone(432, 132, 632, 220, 'AMAZON S3 · EMR SPARK · DELTA');
  c.arrow([[184, 176], [208, 176], [208, 230], [232, 230]]);
  c.arrow([[184, 268], [208, 268], [208, 250], [232, 250]]);
  c.arrow([[184, 384], [232, 384]]);
  c.arrow([[400, 240], [456, 240]]);
  c.arrow([[400, 384], [512, 384], [512, 268]]);
  c.arrow([[1040, 240], [1104, 240]], { color: 'accent' });
  c.arrow([[560, 80], [376, 80], [376, 196]], { color: 'link' });
  c.arrow([[680, 104], [680, 132]], { color: 'link' });

  c.node(24, 148, 160, 56, { name: 'MySQL', sub: { en: '5,000+ tables', pt: '5.000+ tabelas' } });
  c.node(24, 240, 160, 56, { name: 'MongoDB' });
  c.node(24, 356, 160, 56, { name: 'Kafka', sub: { en: 'event streams', pt: 'streams de eventos' } });
  c.node(232, 196, 168, 88, { name: 'AWS DMS', sub: { en: 'batch replication', pt: 'replicação batch' } });
  c.node(232, 356, 168, 56, { name: 'MSK Connect', sub: { en: '1M events/day', pt: '1 mi eventos/dia' } });
  medallion(c, [456, 592, 728, 880], [112, 112, 128, 160], [
    { name: 'Landing', sub: { en: 'raw copy', pt: 'cópia bruta' }, kind: 'store' },
    { name: 'Bronze', sub: { en: 'append only', pt: 'só append' } },
    { name: 'Silver', sub: { en: 'same-shape unions', pt: 'uniões por formato' } },
    {
      name: 'Gold',
      sub: { en: 'customer profiles', pt: 'perfis de clientes' },
      sub2: { en: 'by customer key', pt: 'por chave de cliente' },
      kind: 'focal',
    },
  ]);
  c.node(1104, 212, 152, 56, { name: 'Athena', sub: { en: 'pay per query', pt: 'pago por consulta' } });
  c.node(560, 56, 240, 48, { name: 'Step Functions', sub: { en: 'Slack alerts', pt: 'alertas no Slack' }, kind: 'event' });
  c.legend(464, W, LEGEND);
  return c.render(
    W,
    488,
    { en: 'Customer-profiling lakehouse: architecture', pt: 'Lakehouse de perfilamento de clientes: arquitetura' },
    {
      en: 'MySQL and MongoDB tables replicated by DMS and Kafka events through MSK Connect land in S3; Spark on EMR builds append-only Bronze, Silver unions and Gold customer profiles on Delta, partitioned by customer key and served by Athena; Step Functions orchestrates it.',
      pt: 'Tabelas MySQL e MongoDB replicadas pelo DMS e eventos Kafka via MSK Connect chegam ao S3; Spark no EMR monta Bronze só append, uniões na Silver e perfis de clientes na Gold em Delta, particionados por chave de cliente e servidos pelo Athena; Step Functions orquestra tudo.',
    },
  );
}

export const CASES = { 'fiber-optic-isp': { architecture: databricks }, 'email-marketing-platform': { architecture: emr } };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = process.argv[2] ? path.resolve(process.argv[2]) : OUT;
  let count = 0;
  for (const [slug, diagrams] of Object.entries(CASES)) count += writeDiagrams(slug, diagrams, out);
  console.log(`Wrote ${count} SVG files under ${out}`);
}
