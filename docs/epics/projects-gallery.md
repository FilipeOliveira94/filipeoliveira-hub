# Projects gallery

Epic issue: [HUB-49](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/49) · Slug: `projects-gallery`
Its issues are the epic issue's sub-issues on GitHub; this doc does not list them.

## Definition

The projects page, whose cards show each project with a sourced description, an image and working links.

## Decisions

- 2026-11-25: groups of current and earlier projects, each card with an image from the project's repository, report or page (D-029, PR #7).
- 2026-11-15: a description goes in only with a source (the old gallery or the repository description on GitHub); without one, the card shows only title, tag and link (D-013, superseded in grouping by D-029).
- 2026-11-29: a consulting group with the CV's anonymized client projects, an Archived badge with archived projects last, and generated images for cards without one (Filipe's review of I-15, PR #24).
- 2026-12-02: the Course Sales and IT Management cards keep their old Data Studio links at Filipe's request (PR #41).

## Reports

- 2026-11-29: every link tested in I-15; both Data Studio dashboards answer HTTP 200 but show a credentials error on every chart (`docs/history/ROADMAP-phases.md`, "I-15 results").
- 2026-12-18: Filipe reconnected both dashboards' data source in Data Studio; opened logged out, every chart of Course Sales and IT Management loads, with no credentials error (HUB-51).

## User feedback

None yet.

## Contributing factors

- Each linked repository and report: a renamed or deleted repository breaks a card's link.

## Limitations

- `airflow-covid-vaccines-etl` keeps the brand placeholder image.
- A private repository (A Conta) is described from its GitHub description and has no link.

## Risks

- A link that breaks silently when a project moves; the link check covers internal links only.
