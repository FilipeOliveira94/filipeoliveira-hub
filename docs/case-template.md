# Case study template

How a case study is written (I-13). The model comes from the PO plan (v3, §7) and is the template of I-14, I-21 and I-32 (D-028). The content rules of `AGENTS.md` §6 apply to every case: each technical claim points to a file or document in the project's repository or to Filipe's answer recorded in the issue, each number has a source, and a gap is recorded in the issue, not filled.

## Files and routes

- One MDX file per language: `src/content/cases/pt/<slug>.mdx` and `src/content/cases/en/<slug>.mdx`. A file without its pair breaks the build (I-08).
- The pages are `/cases/<slug>/` and `/en/cases/<slug>/` (`src/pages/cases/[slug].astro`, `src/pages/en/cases/[slug].astro`), laid out by `src/components/CaseStudy.astro`.
- Use the project's `id` from `src/content/projects.yaml` as the slug (`open-data-platform`, `fiber-optic-isp`): once the case is published, its card on the projects page links to it first, with no edit to the YAML (`projectLinks` in `src/lib/projects.ts`, I-15).
- `draft: true` keeps a case out of the published build. Drafts are built by `astro dev` and by `make case-sample`, which writes `dist-drafts/`.

## The eight sections

| Section | Where it comes from | Variant |
| --- | --- | --- |
| 1. Summary: role, stack and results | Frontmatter `summary`, `role`, `stack` and `metrics`; the template renders it | full, short |
| 2. Context and problem | `## Contexto e problema` / `## Context and problem` in the body | full, short |
| 3. Constraints | `## Restrições` / `## Constraints` | full |
| 4. Architecture, with a context diagram and a flow diagram | `## Arquitetura` / `## Architecture`, with `<Diagram>` (I-12) | full, short (one diagram) |
| 5. Decisions and trade-offs, with the alternatives ruled out | `## Decisões e trade-offs` / `## Decisions and trade-offs`; one `###` per decision | full |
| 6. Results, each number with its source | `## Resultados` / `## Results`; the numbers are `metrics`, each with `source` | full, short |
| 7. What I would do differently | `## O que eu faria diferente` / `## What I would do differently` | full |
| 8. Links | Frontmatter `links` (`repo`, `report`, `live`); the template renders it | full (at least one), short (when there is one) |

The body's `##` headings must be exactly the ones of its variant, in this order; anything else inside a section is a `###`. A case whose headings differ breaks the build (`src/lib/case-sections.ts`). The short variant is the professional case study of I-32: context, role (in the summary), one architecture diagram and the results.

## Frontmatter

```yaml
title: …
summary: … # one or two sentences: the problem and the result
variant: full # or short
date: 2026-11-29
role: …
stack: [ … ]
metrics:
  - value: '…'
    label: …
    source: … # a repository file, a URL, "CV" or the issue with Filipe's answer
links:
  - kind: repo # repo, report or live
    url: https://…
draft: true # until Filipe approves the case
```

## Sources and checks

- Each case keeps a sources file, `docs/case-sources/<slug>.md`: the pinned commit of the project's repository, Filipe's answers, a table of claims with their files, a `## Numbers` table with every number the text shows, and the gaps. `src/lib/case-sources.test.mjs` holds the checks of the open-data-platform case (I-14); a new case adds its own.
- `npm run cases` (`scripts/check-cases.mjs`, in CI) checks every published case page: the sections of its variant, at least two diagrams for a full case and one for a short one, each with its light and dark version and a summary, no repeated element id, and a link from the cases index (`/cases/`, `/en/cases/`).
- A diagram whose labels are text has a PT and an EN version, named `<name>-pt` and `<name>-en`.

## Sample

`src/content/cases/{pt,en}/sample.mdx` is a draft that fills every section with placeholder text. `make case-sample` builds it and checks that both pages render the eight sections in order, their links, the PT/EN pair and axe in light and dark.
