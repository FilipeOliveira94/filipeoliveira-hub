# Sources: Databricks migration for a fiber-optic ISP

The sources of every claim and number in `src/content/cases/{pt,en}/fiber-optic-isp.mdx` and its diagram (`scripts/diagrams/pro-cases.mjs`). A short professional case study (HUB-30, D-028): no repository to pin, so each claim comes from Filipe's CV or his answer in the HUB-30 T3 thread (2026-12-06). His answers were given in the thread, not on the public issue; this file records only what the case publishes.

## Confidentiality

Filipe's rule for this case (HUB-30 thread): no company numbers, only metrics about the data engineering work; no table names, source names, company name or what the process was for; generic market terms only. Stack Tecnologias has approved being named.

## Claims

| Claim | Source |
| --- | --- |
| Role: Data Engineer at Stack Tecnologias, May 2024 to January 2025 | CV; projects page (`src/content/projects.yaml`) |
| Joined after the initial migration, in a small team; consolidated ingestion, DAGs and dbt models and macros into templates and built each area's pipeline from them | Filipe's answer |
| Context: operational areas on metrics from several sources, mainly SQL Server; SQL Server processing on the same host machine took over 26 hours for data needed at 9 AM; processes failing and being retired | Filipe's answer |
| Sources: SQL Server (10+ databases), APIs, CSV files; SQS read by PySpark streaming consumers into Landing | CV (SQL Server, SQS); Filipe's answer (APIs, CSV, consumers, Landing) |
| Ingestion of 100+ tables in parallel into Landing; append-only Bronze with window-tracking tables; Silver as dbt views; Gold as dbt tables | Filipe's answer |
| Unity Catalog for the whole lakehouse; Databricks SQL serving 200+ tables to 3 teams | CV; Filipe's answer |
| Airflow and Databricks Jobs orchestration, alerts in Teams | Filipe's answer |
| Decisions: window tracking for missing windows; large general-purpose clusters first, then job clusters, smaller stop/start clusters and spot with at least one on-demand node; OPTIMIZE and VACUUM rules per table, keeping history where auditability needs it | Filipe's answer |

## Numbers

| Number | Claim | Source |
| --- | --- | --- |
| 26 | hours of the daily batch before (total SQL Server processing time) | CV; measurement: Filipe's answer |
| 6 | hours after (Airflow DAGs from the first ingestion start to the last Gold job end); also the SQS stream, 6M events/day | CV; Filipe's answer (the SQS stream is 6M a day, not the 5M first on the projects page) |
| 77 | percent cut of the daily batch | CV |
| 9 | AM, when the data is needed | Filipe's answer |
| 10 | SQL Server databases, at least | CV |
| 100 | tables ingested in parallel, at least | Filipe's answer |
| 50 | Airflow DAGs migrated, at least | CV |
| 200 | tables served through Databricks SQL, at least | CV |
| 3 | teams served | CV |

## Gaps

- No cost figure: the before-and-after time is the only measured result (Filipe's answer).
- No public link (Filipe's answer).
