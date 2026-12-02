# Profile

Epic issue: [HUB-50](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/50) · Slug: `profile`
Its issues are the epic issue's sub-issues on GitHub; this doc does not list them.

## Definition

Filipe's CV-derived profile on the home page: experience, skills, education, certifications and languages.

## Decisions

- 2026-11-15: no CV PDF, no downloadable résumé and no résumé page (D-006); no phone number (D-011).
- 2026-11-15: the years of experience come from `yearsSince('2019-09-01', today)`, never written by hand (D-009, I-09 PR #16).
- 2026-11-15: the four certifications appear with only the year obtained; the Hadoop/Spark and Django courses stay off (D-012).
- 2026-11-25: the title is "Engenheiro de Dados & Software" / "Data & Software Engineer" (D-022).

## Reports

None yet.

## User feedback

None yet.

## Contributing factors

- The CV, only in Portuguese: the English is a translation that Filipe reviews at the release.
- The photos live in the private assets repository (D-021).

## Limitations

- The Microsoft Fabric certification goes in only once it is issued.

## Risks

- A photo, a phone number or a CV file published (`hi:personal-data`).
- A claim beyond the CV or Filipe's answer (`hi:content-claims`).
