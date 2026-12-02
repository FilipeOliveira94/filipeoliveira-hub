# Project case studies

Epic issue: [HUB-44](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/44) · Slug: `project-cases`
Its issues are the epic issue's sub-issues on GitHub; this doc does not list them.

## Definition

Case studies of Filipe's own projects, where every claim cites a file in a public repository.

## Decisions

- 2026-11-15: content comes only from the CV, the old portfolio or Filipe's recorded answer; every number has a source (D-007, `DECISIONS.md`).
- 2026-11-25: diagrams are branded SVG files in a light and a dark version, each with a title, a description and a text summary; no Mermaid (D-024, PR #7).
- 2026-11-29: a case follows the eight sections of [`docs/case-template.md`](../case-template.md) (I-13, PR #25).
- 2026-12-01: a case pins its repository links to one commit, and its numbers are listed with their source in `docs/case-sources/<case>.md` (I-14, PR #42).

## Reports

- 2026-12-01: the open-data-platform case shipped with four diagrams, three metrics Filipe picked, and every claim linked to open-data-platform at one pinned commit (`docs/case-sources/open-data-platform.md`, PR #42).

## User feedback

None yet.

## Contributing factors

- The cases depend on the source repositories: a claim must point to a file there, so a private repository (A Conta) limits what a case can say.

## Limitations

- A diagram with text labels is drawn once per language, since an SVG carries one language.
- `make odp-sources` needs a local open-data-platform checkout (`ODP_DIR`) and is not in CI.

## Risks

- A claim or number without a source (`hi:content-claims`).
- A link to a moving branch instead of a pinned commit, which drifts as the project changes.
