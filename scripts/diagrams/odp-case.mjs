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
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const OUT = fileURLToPath(new URL('../../src/assets/diagrams/', import.meta.url));

// The `filipe` profile of diagram-design (~/.diagram-design/profiles/filipe.md),
// as used by the I-12 deploy-flow diagram.
const THEMES = {
  light: {
    bg: '#F3F0F9', node: '#FFFFFF', zone: '#E2D8F6', ink: '#241A3D', muted: '#5E5470', soft: '#6A6080',
    rule: 'rgba(36,26,61,0.12)', accent: '#CC1F63', accentFill: 'rgba(240,55,127,0.07)', link: '#5B2BB8',
  },
  dark: {
    bg: '#1A1229', node: '#120B20', zone: '#2B1E4A', ink: '#F1ECFA', muted: '#B3A8C9', soft: '#A397BB',
    rule: 'rgba(241,236,250,0.12)', accent: '#FF6FA6', accentFill: 'rgba(255,111,166,0.10)', link: '#C9ADFF',
  },
};
const SANS = "'Urbanist', system-ui, sans-serif";
const MONO = 'ui-monospace, Menlo, Consolas, monospace';
// Width budget per character (diagram-design style guide: 0.60em sans, 0.62em mono).
const SANS_W = 14 * 0.6;
const MONO_W = 10 * 0.62;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** An orthogonal path through points, each bend a quarter turn of radius r. */
export function elbow(points, r = 8) {
  let d = `M${points[0][0]},${points[0][1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i - 1];
    const [cx, cy] = points[i];
    const [nx, ny] = points[i + 1];
    const inX = Math.sign(cx - px), inY = Math.sign(cy - py);
    const outX = Math.sign(nx - cx), outY = Math.sign(ny - cy);
    d += ` L${cx - inX * r},${cy - inY * r} Q${cx},${cy} ${cx + outX * r},${cy + outY * r}`;
  }
  const [lx, ly] = points.at(-1);
  return `${d} L${lx},${ly}`;
}

/** Builds one diagram in one language and skin. */
function canvas(id, t, lang) {
  const parts = { arrows: [], labels: [], nodes: [], top: [] };
  const L = (v) => (typeof v === 'string' ? v : v[lang]);
  const fits = (text, size, w, where) => {
    const need = text.length * size;
    if (need > w) throw new Error(`${id}: "${text}" needs ${Math.round(need)}px, ${where} has ${w}`);
  };
  const api = {
    L,
    /** kind: built | planned | focal | store | event | step | gate */
    node(x, y, w, h, { name, sub, sub2, kind = 'built' }) {
      const n = L(name);
      const lines = [sub, sub2].filter(Boolean).map(L);
      fits(n, SANS_W, w - 16, `node ${n}`);
      for (const s of lines) fits(s, MONO_W, w - 16, `node ${n}`);
      const styles = {
        built: { fill: t.node, stroke: t.ink, text: t.ink, subText: t.soft, dash: '' },
        planned: { fill: t.bg, stroke: t.soft, text: t.soft, subText: t.soft, dash: ' stroke-dasharray="5,4"' },
        focal: { fill: t.accentFill, stroke: t.accent, text: t.ink, subText: t.soft, dash: '', width: 1.4 },
        store: { fill: t.zone, stroke: t.muted, text: t.ink, subText: t.soft, dash: '' },
        event: { fill: t.zone, stroke: t.link, text: t.ink, subText: t.soft, dash: '', rx: 20 },
        step: { fill: t.node, stroke: t.ink, text: t.ink, subText: t.soft, dash: '' },
        gate: { fill: t.accentFill, stroke: t.accent, text: t.ink, subText: t.soft, dash: '', width: 1.4 },
      };
      const s = styles[kind];
      const rx = s.rx ?? 6;
      const cx = x + w / 2;
      const total = 14 + lines.length * 15;
      let ty = y + h / 2 - total / 2 + 12;
      let out = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${t.bg}"/>`;
      out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${s.fill}" stroke="${s.stroke}" stroke-width="${s.width ?? 1}"${s.dash}/>`;
      out += `<text x="${cx}" y="${ty}" fill="${s.text}" font-size="14" font-weight="700" font-family="${SANS}" text-anchor="middle">${esc(n)}</text>`;
      for (const line of lines) {
        ty += 15;
        out += `<text x="${cx}" y="${ty}" fill="${s.subText}" font-size="10" font-family="${MONO}" text-anchor="middle">${esc(line)}</text>`;
      }
      parts.nodes.push(out);
    },
    /** A container drawn before the arrows, with an eyebrow at its top left. */
    zone(x, y, w, h, eyebrow) {
      const e = L(eyebrow);
      parts.arrows.unshift(
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${t.zone}" fill-opacity="0.45" stroke="${t.rule}" stroke-width="1"/>` +
          `<text x="${x + 12}" y="${y + 18}" fill="${t.muted}" font-size="10" font-family="${MONO}" letter-spacing="0.12em">${esc(e)}</text>`,
      );
    },
    /** color: muted | accent | link; dashed for planned or passive paths. */
    arrow(points, { color = 'muted', dashed = false } = {}) {
      const stroke = { muted: t.muted, accent: t.accent, link: t.link }[color];
      const marker = { muted: 'arrow', accent: 'arrow-accent', link: 'arrow-link' }[color];
      const dash = dashed ? ' stroke-dasharray="5,4"' : '';
      const d = points.length === 2 ? null : elbow(points);
      parts.arrows.push(
        d
          ? `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${color === 'accent' ? 1.4 : 1.2}"${dash} marker-end="url(#${id}-${marker})"/>`
          : `<line x1="${points[0][0]}" y1="${points[0][1]}" x2="${points[1][0]}" y2="${points[1][1]}" stroke="${stroke}" stroke-width="${color === 'accent' ? 1.4 : 1.2}"${dash} marker-end="url(#${id}-${marker})"/>`,
      );
    },
    /** A masked arrow label centred at (x, y): the mask spans y-7 to y+7. */
    label(x, y, text, { color = 'soft', anchor = 'middle' } = {}) {
      const s = L(text).toUpperCase();
      const w = Math.ceil((s.length * MONO_W + 8) / 2) * 2;
      const left = anchor === 'start' ? x : x - w / 2;
      const tx = anchor === 'start' ? x + 4 : x;
      parts.labels.push(
        `<rect x="${left}" y="${y - 7}" width="${w}" height="14" rx="2" fill="${t.bg}"/>` +
          `<text x="${tx}" y="${y + 3.5}" fill="${t[color]}" font-size="10" font-family="${MONO}" text-anchor="${anchor}" letter-spacing="0.06em">${esc(s)}</text>`,
      );
    },
    /** An unmasked eyebrow over a column. */
    eyebrow(x, y, text, anchor = 'middle') {
      parts.top.push(
        `<text x="${x}" y="${y}" fill="${t.muted}" font-size="10" font-family="${MONO}" text-anchor="${anchor}" letter-spacing="0.12em">${esc(L(text).toUpperCase())}</text>`,
      );
    },
    /** The legend strip: items of { kind: box | dashed | focal | line, color, text }. */
    legend(y, width, items) {
      let out = `<line x1="24" y1="${y - 16}" x2="${width - 24}" y2="${y - 16}" stroke="${t.rule}" stroke-width="0.8"/>`;
      let x = 24;
      for (const item of items) {
        const text = L(item.text);
        if (item.kind === 'line') {
          const stroke = t[item.color];
          out += `<line x1="${x}" y1="${y}" x2="${x + 24}" y2="${y}" stroke="${stroke}" stroke-width="1.2"${item.dashed ? ' stroke-dasharray="5,4"' : ''}/>`;
        } else {
          const style = {
            box: `fill="${t.node}" stroke="${t.ink}"`,
            dashed: `fill="${t.bg}" stroke="${t.soft}" stroke-dasharray="4,3"`,
            focal: `fill="${t.accentFill}" stroke="${t.accent}"`,
            store: `fill="${t.zone}" stroke="${t.muted}"`,
            event: `fill="${t.zone}" stroke="${t.link}"`,
          }[item.kind];
          out += `<rect x="${x}" y="${y - 7}" width="24" height="14" rx="3" ${style} stroke-width="1"/>`;
        }
        out += `<text x="${x + 32}" y="${y + 3.5}" fill="${t.muted}" font-size="10" font-family="${MONO}">${esc(text)}</text>`;
        x += 32 + Math.ceil(text.length * MONO_W) + 28;
      }
      parts.top.push(out);
    },
    render(w, h, title, desc) {
      const head =
        `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="${id}-title ${id}-desc" id="${id}-root">\n` +
        `  <title id="${id}-title">${esc(L(title))}</title>\n` +
        `  <desc id="${id}-desc">${esc(L(desc))}</desc>\n` +
        `  <defs>\n` +
        `    <style>#${id}-root { font-family: ${SANS}; }</style>\n` +
        ['arrow:muted', 'arrow-accent:accent', 'arrow-link:link']
          .map((pair) => {
            const [name, color] = pair.split(':');
            return `    <marker id="${id}-${name}" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="${t[color]}"/></marker>\n`;
          })
          .join('') +
        `  </defs>\n`;
      const body = [
        `<rect width="100%" height="100%" rx="8" fill="${t.bg}"/>`,
        '<!-- Zones and arrows -->',
        ...parts.arrows,
        '<!-- Arrow labels -->',
        ...parts.labels,
        '<!-- Nodes -->',
        ...parts.nodes,
        '<!-- Eyebrows and legend -->',
        ...parts.top,
      ].map((line) => `  ${line}`);
      return `${head}${body.join('\n')}\n</svg>\n`;
    },
  };
  return api;
}

const LEGEND_BUILT = { kind: 'box', text: { en: 'Running today', pt: 'Em operação' } };
const LEGEND_PLANNED = { kind: 'dashed', text: { en: 'Planned', pt: 'Planejado' } };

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
  for (const [name, draw] of Object.entries(DIAGRAMS)) {
    for (const lang of ['en', 'pt']) {
      const folder = path.join(OUT, `odp-${name}-${lang}`);
      mkdirSync(folder, { recursive: true });
      for (const [skin, tokens] of Object.entries(THEMES)) {
        const id = `odp-${name}-${lang}-${skin}`;
        writeFileSync(path.join(folder, `${skin}.svg`), draw(canvas(id, tokens, lang)));
      }
    }
  }
  console.log(`Wrote ${Object.keys(DIAGRAMS).length * 4} SVG files under src/assets/diagrams/odp-*`);
}
