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
- 2026-12-04: each experience entry opens to its CV description and bullets, word for word (the two internships: Filipe's LinkedIn text), with one CV number before it opens and links to the projects page (HUB-54).
- 2026-12-04: the case highlight comes before the skills; the skills follow the relevance order Filipe approved, 12 featured and the rest in one closed "More skills" block (HUB-54).
- 2026-12-02: the CV goes on the site as a PDF in PT and EN, linked from the hero and the footer, from the private assets repository with a SHA-256 pin per file (D-031, HUB-55). D-006 is superseded for the PDF; the HTML résumé page stays out.
- 2026-12-18: the Microsoft Fabric Data Engineer Associate certification (2026, issuer Microsoft) joins the four CV ones; its source is the issued Microsoft Learn credential, as Filipe gave it, since the CV predates it (D-012, HUB-52).
- 2026-12-18: each certification's name, and English, link to the public credential that verifies it (Credly, Microsoft Learn, EF SET), with the URLs Filipe gave from his LinkedIn profile; the page still shows only the year obtained (HUB-71).

## Reports

None yet.

## User feedback

None yet.

## Contributing factors

- The CV, only in Portuguese: the English is a translation that Filipe reviews at the release. HUB-55 added Filipe's own English CV PDF, which the site links but does not quote.
- The photos and the CV PDFs live in the private assets repository (D-021, D-031).

## Limitations

- The CV PDF is Filipe's document as he gave it, minus the phone line: it lists the certifications' expiry and the Hadoop/Spark and Django courses, which the site pages leave out (D-012).
- Updating the CV takes two steps: the new files in the assets repository's `cv/`, then a PR here that changes their pins in `src/lib/cv.mjs`. Until that PR merges, the build fails on the new files.
- A PDF cannot carry `noindex`, so search engines may index the CV before HUB-31 removes `noindex` from the pages (Filipe's choice in HUB-55).

## Risks

- A photo, a phone number, or a CV file other than the pinned ones published (`hi:personal-data`).
- A claim beyond the CV or Filipe's answer (`hi:content-claims`).
