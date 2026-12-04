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
- 2026-12-04: the years line is "N anos em dados · M em engenharia de dados", from `yearsSince('2020-09-01')` and `yearsSince('2022-01-01')` (D-030, supersedes D-009; HUB-54).
- 2026-12-04: each experience entry opens to its CV description and bullets, word for word, with one CV number before it opens and links to the projects page (HUB-54).
- 2026-12-04: the case highlight comes before the skills; the skills follow the relevance order Filipe approved, 12 featured and the rest in one closed "More skills" block (HUB-54).

## Reports

None yet.

## User feedback

None yet.

## Contributing factors

- The CV, only in Portuguese: the English is a translation that Filipe reviews at the release.
- The photos live in the private assets repository (D-021).

## Limitations

- The Microsoft Fabric certification goes in only once it is issued.
- The CV gives no description for the BI internship or the forestry internship; their text comes from LinkedIn once Filipe supplies it (HUB-54).

## Risks

- A photo, a phone number or a CV file published (`hi:personal-data`).
- A claim beyond the CV or Filipe's answer (`hi:content-claims`).
