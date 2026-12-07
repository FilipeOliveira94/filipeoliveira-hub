# Sources: customer-profiling lakehouse for an email marketing platform

The sources of every claim and number in `src/content/cases/{pt,en}/email-marketing-platform.mdx` and its diagram (`scripts/diagrams/pro-cases.mjs`). A short professional case study (HUB-30, D-028): no repository to pin, so each claim comes from Filipe's CV or his answer in the HUB-30 T3 thread (2026-12-06). His answers were given in the thread, not on the public issue; this file records only what the case publishes.

## Confidentiality

Filipe's rule for this case (HUB-30 thread): no company numbers, only metrics about the data engineering work; no table names, source names, company name or what the process was for; generic market terms only. Stack Tecnologias has approved being named. The count of customers profiled is a company number and stays out; for the same reason HUB-30 removed the record count and the skew share from this project's card.

## Claims

| Claim | Source |
| --- | --- |
| Role: Engineer at Stack Tecnologias, October 2024 to June 2025 (the case drops "Lead" at Filipe's request) | CV; projects page (`src/content/projects.yaml`); Filipe's feedback on PR #60 |
| Worked with a Stack product owner and an internal product owner at the client | Filipe's feedback on PR #60 |
| The AWS infrastructure: all the AWS infrastructure except networking, the PySpark code on EMR, the DMS and MSK Connect configuration and the Athena setup | Filipe's answer |
| Context: 5,000+ MySQL tables with the same data had to be combined before profiling was possible; MongoDB and Kafka data not yet used | CV (5,000+ tables); Filipe's answer |
| DMS batch replication of MySQL and MongoDB into Landing; MSK Connect streaming of Kafka events, 1M a day | CV; projects page (1M); Filipe's answer (MSK Connect, Landing) |
| EMR Spark: append-only Bronze; Silver on Delta unions tables of the same structure; Gold on Delta with aggregated views and the profiles table, partitioned by customer key | Filipe's answer |
| Athena serving; Step Functions orchestration with Slack alerts | CV; Filipe's answer |
| Decisions: Step Functions for cost on a daily run in an all-AWS stack; Athena pay per query; partitioning by customer key because of skew | Filipe's answer |
| Customer profiles could not be built before; Gold now holds them | Filipe's answer |

## Numbers

| Number | Claim | Source |
| --- | --- | --- |
| 5,000 | MySQL tables, at least | CV; Filipe's answer |
| 1 | million Kafka events a day | CV (projects page); Filipe's answer (this client's stream) |
| 3 | GB scanned per Athena query on average, before partitioning | Filipe's answer (Athena's data scanned) |
| 150 | MB scanned per Athena query on average, after | Filipe's answer (Athena's data scanned) |

## Gaps

- No public link (Filipe's answer).
