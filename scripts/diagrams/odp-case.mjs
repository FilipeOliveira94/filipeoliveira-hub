// The four diagrams of the open-data-platform case study (I-14), drawn with
// the diagram-design skill's rules and the `filipe` profile (D-024): one
// geometry per diagram, labels in PT and EN, the light and dark skins. Every
// label comes from a file of the open-data-platform repository at the commit
// pinned in docs/case-sources/open-data-platform.md (the comment above each
// diagram names it). Planned parts are dashed, as on the project's own cover.
//
// Run: node scripts/diagrams/odp-case.mjs
// It writes src/assets/diagrams/odp-<name>-<pt|en>/{light,dark}.svg. Check the
// output with the skill's verify_geometry.py before committing.
import { fileURLToPath } from 'node:url';
import { LEGEND_BUILT, LEGEND_PLANNED, writeDiagrams } from './lib.mjs';

// The drawing helpers and the `filipe` profile live in ./lib.mjs (HUB-30).

/**
 * Overview: sources to serving, with what runs today and what is planned.
 * Sources: README.md (Core features, Status), docs/sources/README.md,
 * site/src/components/architecture-scene/data.ts (the 3D target map),
 * ROADMAP.md (Phase overview), ADR-0008, ADR-0009, ADR-0010, ADR-0017.
 */
function overview(c) {
  const W = 1112;
  c.eyebrow(108, 40, { en: 'Sources', pt: 'Fontes' });
  c.eyebrow(340, 40, { en: 'Ingest', pt: 'Ingestão' });
  c.eyebrow(548, 40, 'Raw');
  c.eyebrow(772, 40, 'Lakehouse');
  c.eyebrow(1008, 40, { en: 'Serve', pt: 'Consumo' });
  // Sources fan into the ingestion box: attach points 200..280, every 20px.
  c.arrow([[192, 124], [224, 124], [224, 200], [264, 200]]);
  c.arrow([[192, 196], [208, 196], [208, 220], [264, 220]]);
  c.arrow([[192, 268], [208, 268], [208, 240], [264, 240]]);
  c.arrow([[192, 340], [224, 340], [224, 260], [264, 260]], { dashed: true });
  c.arrow([[192, 412], [240, 412], [240, 280], [264, 280]]);
  c.arrow([[416, 240], [480, 240]]);
  c.arrow([[616, 240], [680, 240]], { color: 'accent' });
  c.arrow([[864, 210], [928, 210]]);
  c.arrow([[864, 270], [928, 270]], { dashed: true });
  // Airflow schedules ingestion and the lakehouse refresh.
  c.arrow([[432, 80], [340, 80], [340, 180]], { color: 'link' });
  c.arrow([[632, 80], [772, 80], [772, 180]], { color: 'link' });
  // Planned CDC: PostgreSQL to the lakehouse through Debezium and Kafka.
  c.arrow([[108, 440], [108, 488], [480, 488]], { dashed: true });
  c.arrow([[616, 488], [740, 488], [740, 300]], { dashed: true });

  c.node(24, 96, 168, 56, { name: { en: 'Files', pt: 'Arquivos' }, sub: 'Olist · Kaggle CSV' });
  c.node(24, 168, 168, 56, { name: 'HTTP APIs', sub: 'DummyJSON · IBGE' });
  c.node(24, 240, 168, 56, { name: { en: 'Event log', pt: 'Log de eventos' }, sub: { en: 'storefront clicks', pt: 'cliques da loja' } });
  c.node(24, 312, 168, 56, { name: { en: 'New sources', pt: 'Novas fontes' }, sub: 'BioGuardia · BCB SGS', kind: 'planned' });
  c.node(24, 384, 168, 56, { name: 'PostgreSQL', sub: 'olist-synth-cdc' });
  c.node(264, 180, 152, 120, {
    name: { en: 'Ingestion', pt: 'Ingestão' },
    sub: { en: 'YAML contracts', pt: 'contratos YAML' },
    sub2: { en: 'quarantine', pt: 'quarentena' },
  });
  c.node(480, 212, 136, 56, { name: { en: 'Raw zone', pt: 'Zona raw' }, sub: 'MinIO · S3 API', kind: 'store' });
  c.node(680, 180, 184, 120, {
    name: { en: 'Iceberg lakehouse', pt: 'Lakehouse Iceberg' },
    sub: 'Bronze · Silver · Gold',
    sub2: 'Spark · dbt · Trino',
    kind: 'focal',
  });
  c.node(928, 182, 160, 56, { name: { en: 'Report site', pt: 'Site do relatório' }, sub: 'Astro · GitHub Pages' });
  c.node(928, 242, 160, 56, { name: 'Dashboards', sub: 'Superset · JupyterLab', kind: 'planned' });
  c.node(432, 56, 200, 48, { name: 'Airflow', sub: { en: 'daily · weekly · backfill', pt: 'diário · semanal · backfill' }, kind: 'event' });
  c.node(480, 464, 136, 48, { name: { en: 'CDC stream', pt: 'Stream CDC' }, sub: 'Debezium · Kafka', kind: 'planned' });
  c.node(928, 456, 160, 56, {
    name: { en: 'Observability', pt: 'Observabilidade' },
    sub: { en: 'metrics · lineage', pt: 'métricas · linhagem' },
    kind: 'planned',
  });
  c.legend(568, W, [
    LEGEND_BUILT,
    LEGEND_PLANNED,
    { kind: 'event', text: { en: 'Orchestration', pt: 'Orquestração' } },
    { kind: 'focal', text: { en: 'Core', pt: 'Núcleo' } },
  ]);
  return c.render(
    W,
    596,
    { en: 'open-data-platform overview', pt: 'Visão geral da open-data-platform' },
    {
      en: 'Six sources of four kinds feed contract-checked ingestion into a MinIO raw zone and an Iceberg lakehouse scheduled by Airflow; CDC, new sources, dashboards and observability are planned.',
      pt: 'Seis fontes de quatro tipos passam pela ingestão com contratos até a zona raw no MinIO e o lakehouse Iceberg, agendados pelo Airflow; CDC, novas fontes, dashboards e observabilidade estão planejados.',
    },
  );
}

/**
 * Lakehouse: raw to Gold. Sources: docs/architecture/phase-2-lakehouse.md,
 * ADR-0004 (JDBC catalog, Trino), ADR-0005 (Spark writes, dbt builds Gold),
 * ADR-0012 (layers, seven Gold schemas), ADR-0024 (promotion registry,
 * Bronze MERGE of new objects, Silver per dataset), ADR-0020 (raw layout).
 */
function lakehouse(c) {
  const W = 1040;
  c.eyebrow(472, 72, { en: 'Spark writes', pt: 'Spark escreve' });
  c.eyebrow(764, 72, { en: 'dbt builds', pt: 'dbt constrói' });
  c.eyebrow(960, 72, { en: 'Trino reads', pt: 'Trino lê' });
  c.arrow([[168, 136], [232, 136]]);
  c.label(200, 122, { en: 'new', pt: 'novos' });
  c.arrow([[392, 136], [456, 136]], { color: 'accent' });
  c.label(424, 122, { en: 'gate', pt: 'gate' }, { color: 'accent' });
  c.arrow([[616, 136], [680, 136]], { color: 'accent' });
  c.label(648, 122, { en: 'gate', pt: 'gate' }, { color: 'accent' });
  c.arrow([[848, 136], [904, 136]]);
  c.arrow([[960, 168], [960, 232]]);
  c.arrow([[312, 168], [312, 232]], { color: 'link', dashed: true });
  c.label(320, 200, { en: 'register', pt: 'registra' }, { anchor: 'start' });

  c.node(24, 104, 144, 64, { name: { en: 'Raw zone', pt: 'Zona raw' }, sub: { en: 'one object per run', pt: 'um objeto por run' }, kind: 'store' });
  c.node(232, 104, 160, 64, { name: 'Bronze', sub: { en: 'as landed + lineage', pt: 'como chegou + linhagem' } });
  c.node(456, 104, 160, 64, { name: 'Silver', sub: { en: 'typed · deduplicated', pt: 'tipado · deduplicado' } });
  c.node(680, 104, 168, 64, { name: 'Gold', sub: { en: '7 business schemas', pt: '7 schemas de negócio' }, kind: 'focal' });
  c.node(904, 104, 112, 64, { name: 'Trino', sub: { en: 'SQL engine', pt: 'motor SQL' } });
  c.node(896, 232, 128, 56, { name: { en: 'Readers', pt: 'Leitores' }, sub: { en: 'report site', pt: 'site do relatório' } });
  c.node(232, 232, 160, 56, { name: { en: 'Registry', pt: 'Registro' }, sub: { en: 'ETag per object', pt: 'ETag por objeto' }, kind: 'event' });
  c.node(232, 328, 616, 48, {
    name: { en: 'Iceberg catalog', pt: 'Catálogo Iceberg' },
    sub: { en: 'JDBC on PostgreSQL · shared by Spark and Trino', pt: 'JDBC no PostgreSQL · compartilhado por Spark e Trino' },
    kind: 'store',
  });
  c.legend(428, W, [
    { kind: 'box', text: { en: 'Iceberg table', pt: 'Tabela Iceberg' } },
    { kind: 'store', text: { en: 'Storage', pt: 'Armazenamento' } },
    { kind: 'event', text: { en: 'Run state', pt: 'Estado das execuções' } },
    { kind: 'line', color: 'accent', text: { en: 'Quality gate', pt: 'Gate de qualidade' } },
  ]);
  return c.render(
    W,
    456,
    { en: 'Lakehouse layers', pt: 'Camadas do lakehouse' },
    {
      en: 'Spark merges only new raw objects into Bronze and rebuilds Silver, dbt builds seven Gold schemas through Trino, and a quality gate sits between the layers.',
      pt: 'O Spark mescla só os objetos raw novos no Bronze e reconstrói o Silver, o dbt constrói sete schemas Gold pelo Trino, e um gate de qualidade fica entre as camadas.',
    },
  );
}

/**
 * Orchestration: Airflow DAGs to the lakehouse refresh. Sources:
 * docs/architecture/phase-3-orchestration.md (Schedules, Catchup, gaps and
 * backfill), ADR-0006, ADR-0007, ADR-0024 (Asset trigger), ADR-0025.
 */
function orchestration(c) {
  const W = 1204;
  c.eyebrow(24, 56, 'Airflow 3.4 · LocalExecutor', 'start');
  c.zone(448, 96, 732, 132, 'transform_lakehouse · max_active_runs=1');
  c.arrow([[200, 108], [216, 108], [216, 158], [264, 158]]);
  c.arrow([[200, 180], [264, 180]]);
  c.arrow([[200, 252], [216, 252], [216, 202], [264, 202]]);
  c.arrow([[392, 180], [448, 180]], { color: 'link' });
  // The six steps of the refresh, 100 wide and 20 apart.
  const steps = [
    ['Bronze', 'step'],
    [{ en: 'checks', pt: 'checks' }, 'gate'],
    ['Silver', 'step'],
    [{ en: 'checks', pt: 'checks' }, 'gate'],
    [{ en: 'quarantine', pt: 'quarentena' }, 'step'],
    ['dbt build', 'step'],
  ];
  steps.forEach(([name, kind], i) => {
    const x = 464 + i * 120;
    if (i < steps.length - 1) c.arrow([[x + 100, 180], [x + 120, 180]], { color: kind === 'gate' ? 'accent' : 'muted' });
    c.node(x, 156, 100, 48, { name, kind });
  });
  c.arrow([[120, 280], [120, 336]]);
  c.arrow([[200, 364], [264, 364]]);
  c.arrow([[1114, 204], [1114, 336]]);

  c.node(24, 80, 176, 56, { name: { en: 'Source refreshes', pt: 'Atualizações' }, sub: { en: 'APIs · manual loads', pt: 'APIs · cargas manuais' } });
  c.node(24, 152, 176, 56, { name: { en: 'Daily extract', pt: 'Extração diária' }, sub: '[D-1, D) · settle' });
  c.node(24, 224, 176, 56, { name: { en: 'Weekly re-extract', pt: 'Reextração semanal' }, sub: '[W-8, W-1)' });
  c.node(264, 136, 128, 88, {
    name: 'Raw Asset',
    sub: 'odp-raw://…',
    sub2: { en: 'on success', pt: 'só se der certo' },
    kind: 'event',
  });
  c.node(24, 336, 176, 56, { name: { en: 'Coverage ledger', pt: 'Ledger de cobertura' }, sub: { en: 'window · rows', pt: 'janela · linhas' }, kind: 'store' });
  c.node(264, 336, 192, 56, { name: { en: 'Gap report', pt: 'Relatório de lacunas' }, sub: { en: 'gaps · overlaps', pt: 'lacunas · sobreposições' } });
  c.node(1040, 336, 148, 56, { name: 'reconcile_gold', sub: { en: 'weekly checks', pt: 'checks semanais' } });
  c.legend(444, W, [
    { kind: 'box', text: { en: 'DAG or step', pt: 'DAG ou etapa' } },
    { kind: 'event', text: { en: 'Airflow Asset', pt: 'Asset do Airflow' } },
    { kind: 'focal', text: { en: 'Quality gate', pt: 'Gate de qualidade' } },
    { kind: 'store', text: { en: 'State table', pt: 'Tabela de estado' } },
  ]);
  return c.render(
    W,
    472,
    { en: 'Orchestration with Airflow', pt: 'Orquestração com Airflow' },
    {
      en: 'Daily, weekly and source refresh DAGs emit a raw Asset on success, which triggers one lakehouse refresh whose checks block the next layer; a coverage ledger feeds the gap report.',
      pt: 'As DAGs diária, semanal e de atualização emitem um Asset raw quando dão certo, o que dispara um refresh do lakehouse cujos checks bloqueiam a camada seguinte; um ledger de cobertura alimenta o relatório de lacunas.',
    },
  );
}

/**
 * Quality gate and quarantine. Sources: docs/architecture/data-contracts.md,
 * docs/architecture/phase-3-orchestration.md (Quality gate and quarantine),
 * ADR-0013 (never drop silently), docs/architecture/silver-layer.md.
 */
function qualityGate(c) {
  const W = 1040;
  c.eyebrow(216, 64, { en: 'Ingestion', pt: 'Ingestão' });
  c.eyebrow(740, 64, 'Lakehouse');
  c.arrow([[192, 128], [248, 128]]);
  c.arrow([[408, 128], [464, 128]]);
  c.arrow([[624, 128], [680, 128]], { color: 'accent' });
  c.label(652, 114, { en: 'gate', pt: 'gate' }, { color: 'accent' });
  c.arrow([[848, 128], [904, 128]], { color: 'accent' });
  c.label(876, 114, { en: 'gate', pt: 'gate' }, { color: 'accent' });
  c.arrow([[108, 160], [108, 272], [248, 272]], { color: 'link' });
  c.label(116, 216, { en: 'findings', pt: 'achados' }, { color: 'link', anchor: 'start' });
  c.arrow([[392, 240], [392, 200], [544, 200], [544, 160]], { color: 'link' });
  c.label(468, 186, { en: 'reasons', pt: 'motivos' }, { color: 'link' });
  c.arrow([[408, 272], [680, 272]], { color: 'link' });
  c.arrow([[848, 272], [904, 272]], { color: 'link' });

  c.node(24, 96, 168, 64, { name: { en: 'Contract check', pt: 'Check de contrato' }, sub: { en: 'YAML · per record', pt: 'YAML · por registro' } });
  c.node(248, 96, 160, 64, { name: { en: 'Raw object', pt: 'Objeto raw' }, sub: { en: 'stored whole', pt: 'guardado inteiro' }, kind: 'store' });
  c.node(464, 96, 160, 64, { name: 'Bronze', sub: { en: '+ finding reasons', pt: '+ motivos dos achados' } });
  c.node(680, 96, 168, 64, {
    name: 'Silver',
    sub: { en: 'exclude or flag', pt: 'exclui ou marca' },
    sub2: { en: 'counts · volume guard', pt: 'contagens · volume' },
  });
  c.node(904, 96, 112, 64, { name: 'Gold', sub: 'marts', kind: 'focal' });
  c.node(248, 240, 160, 64, { name: { en: 'Quarantine', pt: 'Quarentena' }, sub: { en: 'sidecar .jsonl', pt: 'sidecar .jsonl' }, kind: 'store' });
  c.node(680, 240, 168, 64, { name: 'stage_quarantine', sub: { en: 'loads the findings', pt: 'carrega os achados' } });
  c.node(904, 240, 112, 64, { name: { en: 'Quality', pt: 'Qualidade' }, sub: { en: 'Gold facts', pt: 'fatos Gold' } });
  c.legend(364, W, [
    { kind: 'line', color: 'muted', text: { en: 'Records', pt: 'Registros' } },
    { kind: 'line', color: 'link', text: { en: 'Findings', pt: 'Achados' } },
    { kind: 'line', color: 'accent', text: { en: 'Check must pass', pt: 'Check precisa passar' } },
    { kind: 'store', text: { en: 'Kept as written', pt: 'Guardado como chegou' } },
  ]);
  return c.render(
    W,
    392,
    { en: 'Quality gate and quarantine', pt: 'Gate de qualidade e quarentena' },
    {
      en: 'Each record is checked against its contract; the raw object is kept whole, findings go to a quarantine sidecar that Bronze, Silver and Gold carry forward, and a failed check blocks the next layer.',
      pt: 'Cada registro é checado contra o seu contrato; o objeto raw fica inteiro, os achados vão para um sidecar de quarentena que Bronze, Silver e Gold levam adiante, e um check que falha bloqueia a camada seguinte.',
    },
  );
}

export const DIAGRAMS = { overview, lakehouse, orchestration, 'quality-gate': qualityGate };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const count = writeDiagrams('odp', DIAGRAMS);
  console.log(`Wrote ${count} SVG files under src/assets/diagrams/odp-*`);
}
