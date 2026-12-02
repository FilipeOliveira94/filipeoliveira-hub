# open-data-platform case study: sources (I-14)

The sources of every claim and number in `src/content/cases/{pt,en}/open-data-platform.mdx` and its four diagrams (`scripts/diagrams/odp-case.mjs`), as `AGENTS.md` §6 asks. `src/lib/case-sources.test.mjs` fails when the case links to another commit, when PT and EN differ in their metrics, links or cited files, or when the text has a number that the Numbers table below does not list.

Pinned commit: `3d6a482f1830175eb2da6ae5ade14c74c3ef0545` (open-data-platform `main`, 2026-12-01). Every repository link of the case points to this commit, so the case keeps saying what was true on that date while the project moves on. To refresh the case, read the project at a newer commit, update the text and this file, and change the commit in both.

Check that every cited file exists at that commit, with a local checkout of open-data-platform:

```bash
ODP_DIR=~/open-data-platform node scripts/check-odp-sources.mjs
```

## Filipe's answers (I-14 thread, 2026-12-01)

| Question | Filipe's answer |
| --- | --- |
| How to frame the problem | Solve every kind of data engineering case in a fully featured open-source data platform; make complex data processing in varied cases easy, to deliver gold-standard tables for end users, with the focus on delivering value. Combined with the README's thesis ("A number in a report should have a path you can follow, from the source to the person who uses it") and the local, open-source-only build |
| Role | Sole author, working with agentic workflows that optimize value and efficiency; a model case for AI implementation workflows in data engineering |
| Constraints | Local only (Windows 11, WSL2, Docker Compose), open source only, licensed public data kept out of git: all three true. The "15+ hours a week" of the first plan is not true: it was more hours a week, and the project is moving faster than expected; the case may use git for the pace |
| Headline numbers | The 7 Gold domains, the daily gap report and the 76 reader queries, the last stated as "so far", since it will grow with later sources |
| What I would do differently | (1) The withdrawn AWS path: a multi-platform build was too complicated for its value; moving to a cloud needs almost no code change on VMs and little on Kubernetes, while managed-tool builds need drastic changes and suit ground-up projects, so I would split the use cases by the client's cloud needs instead of seeking a silver bullet. (2) Silver full rebuild: an incremental, copy-data-like build of the lakehouse that cuts cost and time, keeps full reconstruction and an audit trail for maintenance; for a ground-up build, since full Silver and Gold rebuilds rarely fit today's fast-arriving and late-arriving data. (3) Not the catalog probe. (4) Source selection: the first sources did not show the platform's potential, so sources with common real-life challenges came later; I would make them core sources from the start, since the code changes a lot to adapt to those edge cases: first a foundation for building pipelines, then the edge cases, then routines as frameworks for maintainability. (5) Business value: more input on use cases for the data before building the Gold layers, to tailor the pipelines to real use; hard in a solo project, so maybe scale it to a team |
| Diagrams | Keep the planned parts dashed. Rebuild the diagrams with the skills; use the 3D architecture of the project's site where possible, or link to it |
| Planned work | Plan all of it, but link only to features that exist; the rest is scaffold, with links to its docs only and a statement that it is still planned |
| Where answers and gaps live | This committed file |
| Publishing | Publish in the I-14 PR (`draft: false`, the cases index and the header link); the site will be indexable soon |

## Claims

| Claim | Source |
| --- | --- |
| The thesis: a number in a report has a path back to its source; sources, idempotency, retention, contracts, modeling, reconciliation | [`README.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/README.md) |
| Phases 0 to 3 and the report site (Phase 9) are in place; Phase 4 (CDC) has not started | [`README.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/README.md), [`ROADMAP.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/ROADMAP.md) (Phase overview) |
| Agentic workflow: plan, implement and close prompts per issue, `AGENTS.md` as the rules | [`docs/agent-workflow.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/agent-workflow.md), [`AGENTS.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/AGENTS.md) |
| Local build: Windows 11, WSL2, Docker Compose; every component open source | [`README.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/README.md) |
| Open source only, no cloud deployment path, S3 API kept for MinIO | [ADR-0029](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/decisions/0029-open-source-only-platform.md) |
| Olist datasets fetched from source, not stored in git, CC BY-NC-SA 4.0 | [ADR-0018](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/decisions/0018-historical-dataset-redistribution.md), [`docs/sources/olist-brazilian-ecommerce.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/sources/olist-brazilian-ecommerce.md) |
| The six sources (two Olist file sets, DummyJSON, IBGE, a PostgreSQL window, the storefront event log) | [`docs/sources/README.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/sources/README.md) |
| Raw layout `raw/{source_id}/{dataset}/dt=…/execution_id=…/`, same execution overwrites its object, metadata per object | [ADR-0020](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/decisions/0020-raw-storage-layout.md) |
| Contracts in YAML; invalid records quarantined or flagged, never dropped silently | [ADR-0013](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/decisions/0013-data-contracts.md), [`docs/architecture/data-contracts.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/architecture/data-contracts.md) |
| Bronze, Silver, Gold; Gold by business audience, one schema each | [ADR-0012](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/decisions/0012-medallion-layers.md), [`docs/architecture/gold-model-design.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/architecture/gold-model-design.md) |
| Parquet with Iceberg after a compatibility PoC; Delta Lake, Hudi and Hive-style Parquet ruled out or deferred | [ADR-0003](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/decisions/0003-table-format-parquet-iceberg.md) |
| Iceberg JDBC catalog on PostgreSQL, Trino reads; Hive Metastore, Nessie and Polaris not selected | [ADR-0004](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/decisions/0004-table-catalog-and-sql-engines.md) |
| Spark writes Bronze and Silver, dbt-trino builds Gold; dbt-only and Spark-only rejected | [ADR-0005](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/decisions/0005-compute-and-transform.md) |
| Airflow with LocalExecutor, thin DAGs; CeleryExecutor, Redis and Flower ruled out | [ADR-0006](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/decisions/0006-orchestration.md) |
| One PostgreSQL extract driven by a daily and a weekly schedule; CDC complements it | [ADR-0007](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/decisions/0007-daily-weekly-batch.md) |
| Schedules, Asset trigger, catchup, gap report up to the last window due, backfill, quality gate, quarantine, volume guard | [`docs/architecture/phase-3-orchestration.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/architecture/phase-3-orchestration.md) |
| Coverage ledger of each extract window | [ADR-0025](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/decisions/0025-extract-window-coverage-ledger.md) |
| Incremental refresh: promotion registry, Bronze `MERGE` of new objects only, Silver rebuilt per pending dataset, `MERGE` into Silver deferred, full rebuild only for recovery | [ADR-0024](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/decisions/0024-incremental-lakehouse-refresh.md) |
| The review of verified issues, and its finding R11 (Silver rebuilt from all Bronze) | [`docs/reviews/2026-11-21-verified-issues-review.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/reviews/2026-11-21-verified-issues-review.md) |
| Silver quality counts | [`docs/architecture/silver-layer.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/architecture/silver-layer.md) |
| Lakehouse write path and atomic replace | [`docs/architecture/phase-2-lakehouse.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/architecture/phase-2-lakehouse.md) |
| The live orchestration run and its results | [`docs/architecture/phase-3-live-run.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/architecture/phase-3-live-run.md) |
| The withdrawn AWS path (Phase 7) | [ADR-0029](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/decisions/0029-open-source-only-platform.md), [`ROADMAP.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/ROADMAP.md) |
| Planned: CDC with Debezium, Kafka and Spark Structured Streaming | [ADR-0008](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/decisions/0008-streaming-cdc.md) |
| Planned: observability and lineage | [ADR-0009](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/decisions/0009-observability.md), [ADR-0010](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/decisions/0010-lineage.md) |
| Planned: JupyterLab and Superset over Gold | [ADR-0017](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/decisions/0017-dataviz.md) |
| Planned: BioGuardia Atlantic sources (Phase 11) and ODCS contracts with the BCB SGS source (Phase 10) | [ADR-0027](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/decisions/0027-bioguardia-synthetic-sources.md), [`ROADMAP.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/ROADMAP.md) (Phase overview) |
| The interactive 3D map of the target architecture | The report site's home page, built from [`site/src/components/architecture-scene/data.ts`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/site/src/components/architecture-scene/data.ts); checked live on 2026-12-01 (the page serves the "Sources to insight" scene and the "What runs today" table) |
| Versions: Airflow 3.4.0, Spark 3.5.8, PostgreSQL 16, Trino 484 | [`docs/architecture/phase-3-live-run.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/architecture/phase-3-live-run.md) (Versions) |

## Numbers

| Number | Claim | Source |
| --- | --- | --- |
| `7` | Gold domains, each in its own schema | [ADR-0012](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/decisions/0012-medallion-layers.md) (Gold schemas table); the README lists the same seven |
| `0` | Gaps (and overlaps) in the daily gap report of the live run, after the daily DAG was paused over a midnight | [`docs/architecture/phase-3-live-run.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/architecture/phase-3-live-run.md) (Results, "Missed day") |
| `8` | Expected daily windows in that gap report | Same row |
| `76` | Trino reader queries during each refresh of the live run; none failed, none saw an empty table | [`docs/architecture/phase-3-live-run.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/architecture/phase-3-live-run.md) (Results, "Reader view") |
| `6` | Sources running today; also the weeks the first plan gave Phases 0 to 3 (weeks 1 to 6 in [`docs/project-genesis.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/project-genesis.md)) | [`docs/sources/README.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/sources/README.md): the two Olist file sets, DummyJSON, olist-synth-cdc, the storefront clickstream and IBGE (BrasilAPI CEP withdrawn; BioGuardia not built into the lakehouse) |
| `4` | The four diagrams of the case | This case |
| `16` | Weeks the first plan gave the whole roadmap; also the PostgreSQL major version (`postgres:16.15-bookworm`, [`docs/architecture/phase-3-live-run.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/architecture/phase-3-live-run.md), Versions) | [`docs/project-genesis.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/project-genesis.md) ("Estimativa inicial: 16 semanas") |
| `2026-10-14` | First commit | `git log --reverse --format=%cs 3d6a482f1830175eb2da6ae5ade14c74c3ef0545 \| head -1` in open-data-platform |
| `2026-11-27` | Phase 3 verified; also the date of the live orchestration run | [`docs/status-log.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/status-log.md) ("P3-15 Phase 3 documentation and status; Phase 3 verified"), [`README.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/README.md) (Status) |
| `2026-11-28` | Report site (Phase 9) verified | [`docs/status-log.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/status-log.md) ("P9-07 … Phase 9 verified") |
| `44` | Days from the first commit to Phase 3 verified (2026-10-14 to 2026-11-27) | The two dates above |
| `24` | About 24 million rows a day in the planned BioGuardia daily export | [`ROADMAP.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/ROADMAP.md) (Phase overview, Phase 11) |
| `1` | 1 million telemetry events an hour, planned | Same row |
| `3.4` | Airflow version | [`docs/architecture/phase-3-live-run.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/architecture/phase-3-live-run.md) (Versions) |
| `3.5.8` | Spark version | Same table |
| `11` | Windows 11, the host system | [`README.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/README.md) ("Local work uses Windows 11, WSL2, and Docker Compose") |
| `4.0` | The Olist license, CC BY-NC-SA 4.0 | [`README.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/README.md) (Ingestion), [`docs/sources/olist-brazilian-ecommerce.md`](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/sources/olist-brazilian-ecommerce.md) |
| `7.2` | Redis after 7.2 is not OSI-licensed | [ADR-0006](https://github.com/FilipeOliveira94/open-data-platform/blob/3d6a482f1830175eb2da6ae5ade14c74c3ef0545/docs/decisions/0006-orchestration.md) |
| `2026-12-01` | Date of the pinned commit and of this case | `git log -1 --format=%cs 3d6a482f1830175eb2da6ae5ade14c74c3ef0545` |

## Gaps

| Gap | State |
| --- | --- |
| Hours spent | Not in the repository, and git commit times do not measure hours. The case states the dates instead. Filipe says the project moved faster than expected: by the dates, Phase 3 was verified 44 days after the first commit, against the 6 weeks the first plan gave Phases 0 to 3, and the report site, which that plan placed after Phases 7 and 8, was verified the next day; a review of the verified issues and its fixes came in between. The case gives these dates and does not say "faster"; Filipe kept this wording on 2026-12-02 |
| Results with large data | The live runs used small sources (the run notes at most five OLTP rows on any day). The case says the numbers are "so far" and names the planned Phase 11 volumes; no throughput figure is claimed |
| Phase 4 to 11 results | Planned. The case links only to their ADRs and the roadmap, and says they are planned |
