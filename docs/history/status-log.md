# Status log (archive)

**Frozen on 2026-12-02** at the move to the epics framework; it is no longer maintained. Current state: [`PROJECT_STATUS.md`](../../PROJECT_STATUS.md). The roadmap of this period, with its `I-NN` IDs: [`ROADMAP-phases.md`](ROADMAP-phases.md). The project-status file of the same period: [`PROJECT_STATUS-phases.md`](PROJECT_STATUS-phases.md).

Chronological history of the project, newest entry first. Each issue's evidence lived here.

---

### 2026-12-02 — Shared PR-text check

Branch `ci/pr-text`, a prerequisite of the epics migration. `.github/workflows/pr-text.yml` is agent-config's `claude/templates/pr-text.yml`, copied unchanged. Until `AGENTS.md` says `Framework: epics` it checks only that a legacy roadmap ID shaped like `P1-03` in a PR title comes with a `Closes` or `Refs` line; this repo's `I-NN` IDs do not have that shape, so today every PR passes. After the migration it requires `HUB-N` with `Closes #N` (or a `No issue link:` line) and `Part of #<epic>`. Checked locally by running the step's script with sample titles: both pass with exit 0. No script in `scripts/`, `.github/` or the Makefile reads roadmap IDs, labels or milestones.

---

### 2026-12-01 — open-data-platform case study (I-14)

Branch `feat/i-14-odp-case`. Hi risk, Lg size (expected and seen). Plan approved by Filipe with his answers on framing, role, constraints, headline numbers, what he would do differently, diagrams, planned work and publishing, recorded in `docs/case-sources/open-data-platform.md`.

- `src/content/cases/{pt,en}/open-data-platform.mdx`: the full case, published, in PT and EN. Every repository link points to open-data-platform commit `3d6a482f1830175eb2da6ae5ade14c74c3ef0545` (2026-12-01). The metrics are the three Filipe chose: 7 Gold domains, 0 gaps over 8 daily windows, and 76 reader queries per refresh, stated as "so far". Planned parts (CDC, observability, dashboards, BioGuardia, table contracts) link only to their ADRs and the roadmap.
- `docs/case-sources/open-data-platform.md`: the source of each claim and number, Filipe's answers and the gaps. The hours spent are not in the repository; the case gives the dates instead.
- Four diagrams from `scripts/diagrams/odp-case.mjs` (`make diagrams`), drawn with the `diagram-design` rules and the `filipe` profile, in a PT and an EN version (16 SVG files): overview (planned parts dashed; the project site's 3D map is linked), lakehouse, orchestration, quality gate. `verify_geometry.py` and `self_check.py --offline` pass on all 16.
- Tests: `src/lib/case-sources.test.mjs` fails on a link off the pinned commit, a PT/EN difference in metrics, links, stack or cited files, fewer than four diagrams, or a number in the text that the sources file does not list. `scripts/check-cases.mjs` (`npm run cases`, a new CI step) checks every published case page in `dist/`: the sections of its variant, at least two diagrams (four for this case), each with both themes and a summary, no repeated element id, and a link from the cases index. `scripts/check-odp-sources.mjs` (`make odp-sources`) checks with a local clone that the 33 cited files exist at the pinned commit.
- `/cases/` and `/en/cases/` list the published cases; the header gains "Estudos de caso" / "Case studies"; the home highlight and the projects card now link to the case. Metric sources render as links labelled by file path, diagrams take up to 72rem, and inline code wraps.

Checked: `make verify` passes (ESLint, `astro check` 0 errors, 212 unit tests, docs-lint, image check, links in both base path modes, pairs, cases, home, SEO, axe on 10 pages in light and dark, Lighthouse). Lighthouse: the PT case page 100 in all four categories; LHCI did not collect `/en/cases/open-data-platform/` (it collected 9 of the 10 pages). `make odp-sources`: all 33 cited files exist. The project report site serves its 3D scene and status table (fetched 2026-12-01). Browser proof (Chromium 1255, `astro preview`, 34 statements passed, evidence in `~/evidence/filipeoliveira-hub/I-14/`): both case pages show the eight sections and four diagrams in the theme of the page at 1440 px with no scroll, the diagrams scroll inside their frame at 390 px with no page scroll, the indexes and home highlights link to the case, Tab reaches the diagram frames, and no console error or third-party request.

---

### 2026-11-30 — Home and projects layout fixes on mobile and wide screens

Branch `fix/home-mobile-layout`. Lo risk, Sm size (expected and seen). Four issues Filipe found on the live pages:

- Skills too long on mobile: below 48rem each skill group, and the certifications, education and languages blocks, is a `<details>`; only the core skills start open, and each group shows its item count. The HTML ships every block open, so without JS nothing is hidden; an inline script folds them on narrow screens. On wide screens the blocks stay open. The skills section on a 390 px screen went from about 2,100 px to about 870 px.
- Projects too long on mobile: below 48rem each group is one row of cards that scrolls sideways with scroll snap and the next card peeking in. `/projetos/` on a 390 px screen went from about 13,600 px to about 2,760 px, with no sideways page scroll.
- Language switcher over the location on mobile: with "Projetos" in the navigation the header wrapped to two rows (122 px) over the hero text. Below 30rem the logo shows the Fi grid alone (the wordmark is cropped with `preserveAspectRatio="xMinYMid slice"`), so the header keeps one row (68 px).
- Header not aligned with the hero on wide screens: the home page header now spans the width with 6vw side padding, the hero text's margin; at 1920 px the logo and the hero text both start at 115 px.
- Checks: `make check` (0 errors), `lint`, `test`, `docs-lint`, `build`, `links`, `pairs`, `home`, `seo` and `axe` pass. Browser check at 390 px and 1920 px (light): header height, positions and page heights measured as above. Lighthouse was not run locally; CI runs it.

---

### 2026-11-30 — Skills, certifications, education and languages (I-16)

Branch `feat/i-16-skills`. Hi risk, Md size (expected and seen). Plan approved by Filipe: the CV's technologies in groups, without Django, PHP/Laravel and R; he added Delta Lake, every tool the CV names in its summary, experience and projects, and 24 tools from a list (Bash, Java, JavaScript, TypeScript, Git, Spark Structured Streaming, Flink, Pandas, Polars, DuckDB, Great Expectations, Debezium, PostgreSQL, Redshift, Parquet, Redis, GitHub Actions, Pub/Sub, Cloud Run, Helm, IAM, Microsoft Fabric, Grafana, Streamlit); Google Data Studio shows as Looker Studio; Data Scientist Training ended in 2021; language levels capitalized.

- `src/content/skills.yaml`: six skill groups, the four CV certifications with only the year obtained (D-012), three education entries and two languages, PT and EN. Each group's `source` names the items that come from Filipe's answer.
- `src/lib/skills.test.mjs` pins the file to its sources: every skill is in the CV or Filipe's answers, the removed ones stay off, no Hadoop/Spark or Django course and no Fabric certification, and the certifications, education and languages match the CV.
- `SkillsSummary.astro`: items as tags; certifications, education and languages in three columns from 48rem. It keeps the file's order (`getCollection` sorts by id).
- `scripts/check-home.mjs` now requires the skills section, its three headings and each certification with its year in the file's order, and fails on an expiry, a link to a document (`.pdf`, `.doc(x)`, `.odt`, `.rtf`) or such a file in `dist/` (no CV file, AGENTS.md §6).
- Checks: `make check` (0 errors) and `make verify` pass (192 tests, image, links in both base path modes, pairs, home, SEO, axe on 6 pages in light and dark, Lighthouse assertions). Browser check (PT and EN, 1440 and 390 px, light and dark): 9 statements passed, evidence in `~/evidence/filipeoliveira-hub/I-16/`.

---

### 2026-11-29 — Projects page (I-15)

Branch `feat/i-15-projects`. Med risk, Md size (expected and seen). Plan approved by Filipe, who added `agent-config` and any other missing public repo, report links for every repo with a GitHub Pages report, the private label for A Conta, improved dashboard screenshots and the `/en/projects/` route.

- `src/content/projects.yaml`: 15 entries. Current group: open-data-platform, A Conta (private, no link), PedsLetter, Plantão and agent-config, all in progress. Earlier group: the nine projects of the old gallery and airflow-covid-vaccines-etl. `dra-victoria-laufer` is `kind: client`, `draft: true`. Descriptions come from the old gallery or the GitHub description; the other language is a translation for Filipe's review (I-18). A new optional `order` field sets the card order inside a group.
- `/projetos/` and `/en/projects/` (`Projects.astro`, `ProjectCard.astro`): image or brand mark, tag, "in progress" and "private repository" badges, description and links; the intro keeps the old gallery's fictitious-data notice and links this site's repo. The header gains "Projetos / Projects".
- `src/lib/lang.ts` translates first segments through `SLUGS` (`projetos` ↔ `projects`), used by the language switcher, `hreflang` and `scripts/check-pairs.mjs`.
- Images in `src/assets/projects/` (D-027), WebP. URL results, broken links and image-less projects are listed under "I-15 projects" in `ROADMAP.md`: both Data Studio dashboards fail on their data source; their cards keep the old links at Filipe's request.
- In review Filipe added a third group, "Projetos de consultoria / Consulting projects": the ten client projects of the CV (PT and EN versions), anonymized by industry, with duration and role, no link and the CV's text and numbers. The schema gains a `consulting` group, a PT/EN `title` for these cards, `meta`, `descriptionSource: cv` and `archived`; airflow-covid-vaccines-etl is archived and listed last in the earlier group. The fictitious-data notice moved under the earlier group.
- The consulting cards take their titles, months and order from Filipe's LinkedIn projects (EN; PT titles translated for I-18), and show the period and role. `projectLinks` (`src/lib/projects.ts`) puts a "Estudo de caso / Case study" link first on a card whose id names a published case; `docs/case-template.md` says to use the project id as the case slug. Images generated by Filipe for A Conta, PedsLetter, agent-config, the two dashboards and the ten consulting cards.
- At Filipe's request `dra-victoria-laufer` is published as a current client project (it was a draft reserved for I-20), marked "Concluído, em manutenção / Completed, maintained" (new `maintained` flag), with Filipe's LinkedIn project text (`descriptionSource: linkedin`, PT translated), repo and live links, and a screenshot of the live hero that Filipe supplied.
- Checks: `astro check` (0 errors), `npm run lint`, `make verify` (160 tests pass, `projects.test.mjs` and the new `lang` cases included), `make build`, `links`, `pairs`, `home`, `make axe` (6 pages, light and dark), `photos` and `docs-lint` pass. Browser check on `astro preview` (PT and EN, 1440 px light and 390 px dark): 57 statements passed, evidence in `~/evidence/filipeoliveira-hub/I-15/`.

---

### 2026-11-29 — Basic SEO live check (I-17)

Recorded in PR #26, which was closed unmerged at the epics migration; this entry carries its evidence.

After PR #23 merged, the `deploy.yml` run of `d98f471` passed (`pages-config`, `build`, `deploy`).

- validator.schema.org on `https://filipeoliveira-hub.com.br/` and `/en/`: 0 errors and 0 warnings on each. It reads one object per page, the `WebSite` (`name`, `url`, `inLanguage`) with the `Person` as its author.
- The live pages carry the canonical and `og:url` on the domain (`/` and `/en/`), `og:image` at `/og.png` and `/en/og.png` (both answer 200 `image/png`), `noindex, nofollow` until I-18, and the JSON-LD with the D-022 title in each language.
- `https://filipeoliveira-hub.com.br/sitemap.xml` lists `/` and `/en/` with their hreflang alternates; `robots.txt` has `Allow: /` and `Sitemap: https://filipeoliveira-hub.com.br/sitemap.xml`.
- Google's Rich Results Test was not run: it has no API, and `WebSite` and `Person` are not rich result types it reports on. The acceptance names "the structured-data validator", which validator.schema.org covers.

---

### 2026-11-29 — Basic SEO (I-17)

Branch `feat/i-17-seo`. Med risk, Md size (expected and seen). Plan approved by Filipe with one answer: the `/brand/` sample pages get a permanent `noindex` and stay out of the sitemap.

- `src/components/BaseHead.astro` writes on every page a canonical link, the Open Graph tags (type, site name, title, description, url, locale and its alternate, image with type, size and alt), `twitter:card` and a JSON-LD `@graph` with the `WebSite` and the `Person` (name, the D-022 title in the page's language, the LinkedIn and GitHub links; the person's `@id` is on the PT home page). Every URL is absolute on `SITE_URL` and `BASE_PATH`. The rules live in `src/lib/seo.mjs`: `RELEASED = false` keeps every page `noindex` until I-18, and `NOINDEX_PATHS` keeps `/brand/` and `/en/brand/` out for good.
- `src/lib/og-image.ts` renders a 1200×630 Open Graph image per language at build time with `sharp`, the logo lockup on the dark theme background: `og.png` from `fi-logo-dark.svg` and `en/og.png` from `fi-logo-dark-en.svg`. No binary is committed and no photo is used.
- In review Filipe asked for the EN image to carry the EN tagline. The assets repository's generator (`tools/brand/build.mjs`) now also writes `fi-logo-{light,dark}-en.svg` with "Data & Software Engineer" (assets PR #10); the two SVGs are copied into `src/assets/brand/logo/`. The `/en/` header uses `fi-logo-light-en.svg`, which closes the phase 1 exit gap where it read "Engenheiro de Dados & Software"; `check-seo` fails when an EN page points to the PT image.
- `src/integrations/seo-files.mjs` writes `sitemap.xml` (every HTML page of the build except `404.html` and `NOINDEX_PATHS`, with hreflang alternates) and `robots.txt` (`Allow: /` and the absolute sitemap URL) after the build. No new dependency.
- `scripts/check-seo.mjs` (`npm run seo`, `make seo`) fails on a missing or foreign canonical, an `og:url` that differs from it, a missing Open Graph tag or Twitter card, an `og:image` not in the build, JSON-LD that does not parse or lacks `@context`/`@type`, a brand page without `noindex`, a sitemap that does not list exactly the indexable pages, or a `robots.txt` without the sitemap line. CI runs it on the root, project-path and published builds; the published one carries the domain from `configure-pages`.
- Checks: `npm run lint`, `astro check` (0 errors), `npm test` (155 pass), `npm run build`, `links`, `pairs`, `home`, `seo`, `make axe` (4 pages, light and dark) and Lighthouse (100 in every category on the 4 pages, `canonical` audit included) pass at the root; `build`, `links` and `seo` pass with `BASE_PATH=/filipeoliveira-hub` and with `SITE_URL=https://filipeoliveira-hub.com.br`, where the sitemap and canonical carry the domain. Running `seo` against the domain build with the default `SITE_URL` fails on the sitemap and `robots.txt` lines, as it should.
- Browser check on the built `/en/brand/` header in light and dark: the lockup reads "Data & Software Engineer" at the header's 40 px height.
- Pending: the structured-data validator needs the live URL; it runs after the merge and deploy. Per-page images are I-26.

---

### 2026-11-29 — Case study template (I-13)

Branch `feat/i-13-case-template`. Lo risk, Md size (expected and seen; about 530 lines of code, tests and config).

- The eight sections come from the PO plan (v3, §7), which lived outside the repository; `docs/case-template.md` now records them with the frontmatter and the authoring rules.
- `caseSchema` gains `role`, `stack` (at least one) and `links` (`repo`, `report`, `live`); a full case needs at least one link, a short one (I-32) may have none.
- `src/components/CaseStudy.astro` renders the summary block (section 1: summary, role, stack, metrics with their source) and the links (section 8) from the frontmatter, and the body's `##` sections between them. `src/lib/case-sections.ts` breaks the build when the `##` headings are not exactly those of the variant, in order, in the page's language (full: sections 2-7; short: context, architecture, results). Routes: `/cases/<slug>/` and `/en/cases/<slug>/`.
- Drafts (Filipe chose option A): `draft: true` cases are built only by `astro dev` or with `SHOW_DRAFTS=true`, into `OUT_DIR` (`dist-drafts/`). `make case-sample` builds the draft sample (`src/content/cases/{pt,en}/sample.mdx`, placeholder text and the I-12 `deploy-flow` diagram) and runs `scripts/check-case-sample.mjs`, links, pairs and axe on it. CI covers the template once I-14 publishes a case; `deploy.yml` is unchanged.
- The home case highlight links to the case page (`withBase`), and still shows nothing while no case is published.
- Checks: `make verify` passes (143 unit tests, 3 skipped). `make case-sample` passes (6 pages in axe). Renaming `## Constraints` in the EN sample makes the drafts build exit 1 with `missing section "## Constraints"`. The published build has no `/cases/` page and no highlight. Browser proof with puppeteer on the drafts build: PT and EN, light and dark, 1440 and 390 px; evidence in `~/evidence/filipeoliveira-hub/I-13/`.

---

### 2026-11-29 — Branded diagram component (I-12)

Branch `feat/i-12-diagram`. Lo risk, Sm size (expected and seen).

- `src/components/Diagram.astro` takes a diagram name, a title, a description and a text summary. It inlines `src/assets/diagrams/<name>/light.svg` and `dark.svg` and shows the one of the current theme with CSS only (the same `prefers-color-scheme` and `data-theme` rules as `tokens.css`), so a page with a diagram loads no diagram JS. The page's title and description replace the SVG's `<title>` and `<desc>`, so the accessible name follows the page language; the title and description sit above the diagram and the summary below it. A wide diagram scrolls inside a focusable region instead of shrinking past 70% of its width.
- `src/lib/diagrams.ts` breaks the build when a diagram lacks its light or dark version, its title, description or summary, a `role="img"`, a valid `viewBox`, a `<title>` or `<desc>`, or carries a `<script>` or an event handler. Unit tests in `src/lib/diagrams.test.mjs`.
- Sample on `/brand/` and `/en/brand/`: `deploy-flow`, the `deploy.yml` flow (checks, build, page checks, deploy only from `main`), drawn with the `diagram-design` skill and the `filipe` profile, exported with `export_svg.py --system-fonts`; `verify_geometry.py` and `self_check.py` pass on both versions. The labels are command and product names, the same in PT and EN.
- Checks: `npm run lint`, `astro check` (0 errors), `npm test` (131 pass), `npm run build`, `links`, `pairs`, `home`, `make axe` (4 pages, light and dark), `photos` and `docs-lint` pass. Removing `dark.svg` or blanking the summary makes `npm run build` exit 1 with the diagram's error. Browser check on `astro preview`: the light SVG shows in light and the dark one in dark; the brand page has only its two existing scripts (language switcher and footer).

---

### 2026-11-29 — Agent docs aligned with agent-config #15 to #21

Branch `docs/agent-config-sync`, docs only, not a roadmap issue. Lo risk, Sm size.

- `AGENTS.md`: the roadmap changes only at a phase's start and end (§4.1 and the §10 checklist); one git worktree per issue thread (§4 and §5); the "Agent workflow" block gains a Shared resources line (the `make dev` port).
- `ROADMAP.md` (header only) and `docs/agent-workflow.md` follow the same rule; the plan prompt adds the `issue-cycle` step 1 checklist.
- Checks: `make docs-lint` passes. `change-ledger lesson --list --project filipeoliveira-hub` shows no open lessons.

---

### 2026-11-29 — Home page (I-11)

Branch `feat/i-11-home`. Hi risk, Md size. Plan approved by Filipe with three answers: the counter goes beside the photo, skills and the case study highlight stay hidden while their collections are empty, and the photo has its background removed. In review he replaced the cutout with a 2x2 grid of four photos.

- `src/components/Home.astro` replaces `PlaceholderPage.astro` on the PT and EN home pages. The hero adds the D-011 location above the name and the e-mail, LinkedIn and GitHub links (from `src/lib/site.ts`) below the title, as in the assets repository's `brand/hero/flow/4/preview.html`. The hero fills the viewport and `SiteHeader` overlays it on the home page only, with a band of the page color behind the links.
- The next section has `PhotoGrid.astro`, the years counter (`YearsCounter`, D-009) and the experience list (I-10). `SkillsSummary.astro` and `CaseHighlight.astro` read the `skills` and `cases` collections and render nothing while they are empty (I-16, I-14); the highlight gets its link when I-13 adds the case route.
- Photos: `photos/portrait.jpg` plus `dnc-conference-2022.jpg`, `dunes.jpg` and `stage.jpg`, which Filipe sent in the thread and which assets PR #9 adds. `src/lib/photos.mjs` lists them in grid order with where each square is cut. `scripts/prepare-assets.mjs` crops each into an 800 px square with `sharp` (now a pinned direct dependency, 0.35.5, the version Astro already installed) into the gitignored `src/assets/generated/photos/`; Astro's `<Picture>` makes AVIF and WebP with PT/EN alt text. Without the complete set, the grid shows neutral tiles.
- `deploy.yml`: with the deploy key, `REQUIRE_PHOTOS=true` fails the build when a photo is missing, and the new "Check the home pages" step (`scripts/check-home.mjs`, `make home`) requires the four photos as AVIF and WebP in the page and in `dist/`. Without the key, the step still checks the location, the contact links, the years against `yearsSince`, and that there is no phone number and no job-seeking sentence.
- Checks: `ASSETS_DIR=<assets checkout with PR #9> make verify` passes (127 unit tests, the home check, axe light and dark, links in both base path modes, Lighthouse 100 in every category on 4 pages). Without assets the home check passes and `--require-photos` fails as expected; `REQUIRE_PHOTOS=true` without assets exits 1. Browser proof: 7 statements passed, 1 untested (the CI photo check).

---

### 2026-11-29 — Fi grid with real activity (I-31)

Branch `feat/i-31-fi-grid`. Risk raised from Med to Hi in the plan because of the `deploy.yml` schedule; Md size. Plan approved by Filipe with the grid in the header logo.

- `src/assets/brand/fi-grid.mjs` is an unchanged copy of the assets repository's `brand/fi-grid.mjs`; a test compares the two when `ASSETS_DIR` or `.assets/` exists, and another checks that its fixed frame is the grid of the published `fi-logo-light.svg`.
- `scripts/fetch-activity.mjs` (`make activity`) makes one GitHub GraphQL query, plus extra pages of PRs, for `FilipeOliveira94` over the grid window and writes the gitignored `src/generated/activity.json`. It drops private repositories even when the token sees them. Without a token, or on any API error, it removes the file and exits 0.
- `src/lib/activity.mjs` maps days onto the grid on the São Paulo calendar: column 5 is the current week, row 0 is Sunday, future days count zero. `src/lib/fi-logo.mjs` turns the counts into tones with `levelsFromCounts()` and builds the logo SVG with `--fi-*` fills.
- `SiteHeader.astro` inlines the logo SVG (0 KB of JS). With activity, the link's accessible name and tooltip add "Grade Fi: N commits e M PRs em repositórios públicos do GitHub nas últimas 6 semanas" (EN pair in `ui.ts`); without it, the logo is the fixed frame.
- `deploy.yml`: weekly `schedule`, Mondays at 09:00 UTC (Filipe's choice in review), and `workflow_dispatch`; the deploy runs on any non-PR event on `main`. "Fetch the GitHub activity" passes the job's `GITHUB_TOKEN` to that step only. The image check skips `--range` on scheduled and manual runs, which add no commit.
- Checks: `ASSETS_DIR=<assets checkout> make verify` passes (116 unit tests, axe light and dark, links in both base path modes, Lighthouse 100 in every category on 4 pages). A local fetch with Filipe's token found 730 public commits and 189 PRs. Browser proof: 6 statements passed, 1 untested (the scheduled run, only on `main`).

---

### 2026-11-28 — Hero video and the if/fi moment (I-30)

Branch `feat/i-30-hero`. Hi risk, Md size; plan approved by Filipe with two answers: a read-only fine-grained token for the videos, and the if/fi moment in the footer instead of the hero.

- `src/components/Hero.astro` rebuilds the assets repository's `brand/hero/flow/4/preview.html` on the PT and EN home pages: name and the D-022 title over the v4 flow video, poster as LCP, scrim and text zone from `tools/hero-video/4/scrim.mjs` (measured there: worst case ink 9.2:1, muted 4.7:1). The theme follows the system setting only (D-023), so the reference's `data-theme` code is dropped. Pause button labels are in `ui.ts`.
- `BaseLayout` gains a `hero` slot at full width; page content moves into a `.page` column with the same width and padding as before.
- `scripts/prepare-assets.mjs` (pre-scripts of `build` and `dev`) copies complete sets of posters and videos from `.assets/` or `ASSETS_DIR` into the gitignored `public/generated/hero/`; without them it writes nothing and the hero shows a neutral background. `REQUIRE_HERO_ASSETS=true` fails on an incomplete set.
- `deploy.yml`: "Fetch the hero videos" runs `gh release download hero-flow-v4` with `ASSETS_RELEASE_TOKEN` on that step only, when both secrets exist; with both, the build requires the full set (ADR-0001 addendum).
- `src/components/IfFi.astro` in the footer: "if" swaps into "fi" once each time it comes into view, under 5 s, and stays still with reduced motion. The slogan stays visible.
- Checks: `ASSETS_DIR=<assets checkout> make verify` passes (101 unit tests, axe light and dark, links in both base path modes, Lighthouse 100 in every category on 4 pages, home LCP 1.2 s, CLS 0). `REQUIRE_HERO_ASSETS=true` without assets fails the build (exit 1). Browser proof: 16 statements passed, 3 untested (Safari's HEVC/H.264, Save-Data, the CI download before the secret exists).
- Pending on Filipe: create `ASSETS_RELEASE_TOKEN`. Until then CI builds with the posters only.

---

### 2026-11-28 — Experience summary (I-10)

Branch `feat/i-10-experience`. Hi risk, plan approved by Filipe with the company as a name only.

- Source: Filipe's CV in PT and EN, attached in the I-10 thread (the files stay outside the repository). The six entries, periods and roles match it; the EN roles come from the EN CV.
- `src/content/experience.yaml`: six entries, `start`/`end` as YYYY-MM, `role` as a PT/EN pair, `company` as the name only ("Stack Tecnologias" for both Stack entries, Filipe's answer) and `source: CV`. No location and no description.
- `src/lib/months.ts`: `formatMonth` writes "mai/2024" in PT and "May 2024" in EN, with fixed month names.
- `src/components/ExperienceList.astro`: an ordered list, newest first, with role, company and `<time>` periods under an "Experiência" / "Experience" heading (new `experience` and `present` keys in `ui.ts`). The placeholder home pages show it; I-11 places it in the real home page.
- `experience.test.mjs` pins each entry's dates, PT and EN roles and company to the CV and checks the schema and `source`. It parses the YAML with `yaml` 2.9.1, added as a dev dependency at the version already in the lockfile.
- Browser, `astro preview` with Chromium at 390 and 1440 px, light and dark: `/` and `/en/` show the six entries, no horizontal scroll, no console errors or failed requests.
- Checks: `make verify` passes (ESLint, `astro check`, 94 unit tests, docs-lint, image check, links in both base path modes, pairs, axe light and dark on 4 pages, Lighthouse assertions). Seen rating: Hi risk, Sm size.

---

### 2026-11-28 — Years counter (I-09)

Branch `feat/i-09-years-counter`. Sm + Lo, implemented straight through (D-009).

- `src/lib/years.ts`: `CAREER_START = '2019-09-01'` and `yearsSince(start, today)`, full years that turn on the anniversary day. It takes YYYY-MM-DD strings or a `Date` read in local time, so the browser uses the visitor's date.
- `src/components/YearsCounter.astro`: renders `yearsSince(CAREER_START)` at build time in a `data-years-since` span; a small script, inlined by Astro, recomputes it on load. The placeholder home pages show it with "anos de experiência" / "years of experience" (new `yearsExperience` key in `ui.ts`). I-11 places it in the real home page.
- `years.test.mjs`: 2026-08-31 → 6, 2026-09-01 → 7, 2026-11-15 → 7, plus edge cases, local-time `Date` input and a malformed date. Another test scans `src/content`, `pages`, `components`, `i18n` and `layouts` for a number followed by "anos" or "years" and finds none.
- Browser, with `astro preview` and Chromium: `/` shows 7 with the real date and 8 with the clock set to 2027-09-02; `/en/` shows 7 at 2027-08-31.
- Checks: `make verify` passes (ESLint, `astro check`, 88 unit tests, docs-lint, image check, links at `/` and `/filipeoliveira-hub`, pairs, axe light and dark on 4 pages, Lighthouse assertions). Seen rating: Lo risk, Sm size.

---

### 2026-11-28 — Collections and schemas (I-08)

Branch `feat/i-08-collections`. Plan approved by Filipe as proposed.

- `src/lib/content-schemas.ts`: strict Zod schemas, so an unknown key fails too. `caseSchema` covers title, summary, `variant` (`full`, or `short` for I-32), date, tags, `metrics[]` with a required `source`, and `draft`. `projectSchema` follows D-029: `group`, `kind`, a `{pt,en}` `tag`, a `description` only together with `descriptionSource`, `links` and `legacyLinks` as https URLs or site paths, `image`, `inProgress`, and `private`, which forbids a repo link. `experienceSchema` has `YYYY-MM` dates, `end: null` for the current job, an end not before the start, and a required `source`. `skillSchema` is one union by `type`: `group`, `certification` (year only), `education` and `language`. Every text a reader sees in the YAML collections is a `{pt,en}` pair with both keys required. `missingPairs()` lists case ids without their pair.
- `src/content.config.ts`: `cases` loads `src/content/cases/{pt,en}/**` with a loader that fails when `missingPairs` finds an unpaired case. `projects`, `experience` and `skills` load from `src/content/*.yaml`, which are empty lists for I-15, I-10 and I-16. Astro's file loader only logs a YAML parse error or an entry without an `id`, so a wrapper turns its logged errors into a failed build.
- `content-schemas.test.mjs`: 9 tests covering valid entries and each failure case.
- Build failures, run with temporary fixtures that were then removed: a bad `variant` (`InvalidContentEntryDataError`), a case without its EN pair ("PT/EN pair missing (D-003)"), a metric without `source`, a project `tag` without `en`, an entry without `id`, and invalid YAML. A valid case pair and a project with an `image` built.
- Limit: Astro's `image()` resolves the file only when a page uses the entry, so a wrong image path in `projects.yaml` passes until I-15 renders the cards.
- Checks: `make verify` passes (ESLint, `astro check`, 83 unit tests, docs-lint, image check, links at `/` and `/filipeoliveira-hub`, pairs, axe light and dark on 4 pages, Lighthouse assertions). Seen rating: Med risk, Sm size.

---

### 2026-11-28 — PT/EN routing (I-07), I-06 verified

Branch `feat/i-07-pt-en-routing`. Plan approved by Filipe as proposed. I-06 had already built the `/x` ↔ `/en/x` mirror, `lang` per page and the switcher; I-07 adds the dictionary and `hreflang`.

- `src/i18n/ui.ts`: the interface strings, one dictionary per language, with the EN one typed against the PT one; `t(lang)` returns a language's strings. `ui.test.mjs` checks key parity and that no string is empty. The header, footer, layout and switcher read from it. The contact links moved to `src/lib/site.ts`.
- `src/lib/lang.ts`: `pathIn(lang, sitePath)` and `alternates(sitePath)`, which gives pt-BR, en and x-default (PT) for either page of a pair, with unit tests.
- `BaseHead.astro` writes the three `<link rel="alternate" hreflang>` tags as absolute URLs on Astro's `site`. A build without `SITE_URL` (local and the CI check builds) now uses `http://localhost:4321` as `site`: Lighthouse's SEO audit failed the relative `hreflang` hrefs ("Relative href value", SEO 0.86). The published build keeps `SITE_URL` from `actions/configure-pages`.
- `scripts/check-pairs.mjs` also reads each page's alternates, strips the origin and `BASE_PATH`, and fails when pt-BR, en or x-default is missing or points to the wrong page. Both pages of a pair are checked, so the links are reciprocal. Four tests cover a pass, missing and wrong links, and the base path.
- Checks: `make verify` passes (ESLint, `astro check`, 72 unit tests, docs-lint, image check, links at `/` and `/filipeoliveira-hub`, pairs, axe light and dark on 4 pages, Lighthouse assertions). The pair check also passes on a build with `SITE_URL=https://filipeoliveira-hub.com.br BASE_PATH=/filipeoliveira-hub`.
- Browser proof (commit 9ba3483, `astro preview`, T3 preview, evidence in `~/evidence/filipeoliveira-hub/I-07/`): on `/` the switcher reaches `/en/` with `lang="en"` and the EN skip link; on `/en/brand/` it reaches `/brand/` with `lang="pt-BR"`; both pages of each pair list the same three alternates; `/brand/` has no sideways scroll at 390 px; no console errors or failed requests.
- I-06 verified: PR #12 merged.

---

### 2026-11-26 — Base layout (I-06), I-05 verified

Branch `feat/i-06-base-layout`. Plan approved by Filipe with his answers: navigation links only to pages that exist; footer with e-mail, LinkedIn and GitHub; the language switcher as a globe button that shows the current language and opens a menu with both; `/brand/` stays as the component sample.

- `src/layouts/BaseLayout.astro` wraps every page: `lang` from the path, `BaseHead`, a skip link (hidden until focused) to `<main id="main">`, the header and the footer. The placeholder pages and `/brand/` use it.
- `SiteHeader.astro`: the logo (light or dark file by system setting) linking to the home page of the current language, and a `<nav>` built from `NAV` in `src/lib/lang.ts`, which holds only Home for now, with `aria-current="page"`.
- `LangSwitcher.astro`: a `<details>` button with a globe icon and `PT` or `EN`; its accessible name is "Idioma: Português" or "Language: English". The menu marks the current language and links the other one, with `lang` and `hreflang`, to the mirrored page. It works without JS; a 300-byte inline script closes it with Esc (focus back on the button) or a click outside.
- `SiteFooter.astro`: the year, then e-mail, LinkedIn and GitHub (Filipe's answer in I-06).
- `src/lib/lang.ts`: `langOf()`, `alternatePath()` (`/x` ↔ `/en/x`, so `/english/` is not taken for EN) and `sitePathOf()` with unit tests, plus the layout's interface strings, which I-07 moves into its dictionary.

Checked: `astro check` 0 errors, ESLint, 66 unit tests pass (2 axe tests skipped without `CHROME_PATH`), link check with `BASE_PATH=/` and `/filipeoliveira-hub`, PT/EN pairs, axe on 4 pages in light and dark, docs-lint and the image check pass. Lighthouse CI: 100 in all four categories on the 4 pages. Browser proof (Chromium, `astro preview`, 34 statements passed): header and footer on every page in light and dark at 1440 and 390 px with no horizontal scroll and no console error; Tab order skip link → logo → Início → language button, each with the 3px outline; Enter on the skip link focuses `main`; Enter or Space opens the menu, Tab reaches the other language, Esc closes it and returns focus, a click outside closes it; the links reach `/en/brand/` and back; axe finds no violation with the menu open, in light and dark, at both widths. Seen rating: Lo risk, Md size.

I-05 verified: Filipe approved the sample and asked for the rounded box favicons, and PR #11 merged. Implemented filled for D-023.

---

### 2026-11-26 — Brand tokens and component sample (I-05)

Branch `feat/i-05-brand-tokens`. The brand comes from the private assets repository at commit `358a354` (D-023), copied unchanged into the D-027 places and listed in `src/assets/brand/README.md`: `tokens.css`, the four logo SVGs, Urbanist 500 and 700 (woff2, with `OFL.txt`), and `favicon.ico`, `icon-192-rounded.png` and `apple-touch-icon-rounded.png` at the root of `public/`. Filipe preferred the rounded dark box icons to the transparent `favicon.svg`, so the pages link those. No photo was copied.

- `src/styles/global.css` imports the tokens and adds the local `@font-face` rules, color roles (`--color-*` over `--fi-*`), a 1.25 type scale, a nine-step spacing scale, radii, visible focus (3px accent outline), reduced motion, and the base components (button, secondary button, tag, card). `--fi-dot` is decorative only: 3.78:1 on the light background.
- `src/components/BaseHead.astro` holds the shared meta, the favicon links and the global styles; the placeholder pages use it, so they show the brand font and colors in both themes.
- `src/lib/contrast.mjs` lists every text/background pair the roles use; its test parses `tokens.css` and fails below 4.5:1 in light or dark, and checks that the `prefers-color-scheme` block matches `[data-theme="dark"]`. Lowest pair: `--fi-muted` on `--fi-b1`, 5.17:1 light and 6.75:1 dark.
- `/brand/` and `/en/brand/` show the logo, colors with the contrast table, type and spacing scales and the components, `noindex` like every page.
- `scripts/check-links.mjs` now parses `srcset` as the HTML spec does: Vite inlines the small Fi mark as a `data:` URL, whose commas the old split broke into a false broken link.

Checked: `astro check` 0 errors, ESLint, 62 unit tests pass (2 axe tests skipped without `CHROME_PATH`), link check with `BASE_PATH=/` and `/filipeoliveira-hub`, PT/EN pairs, axe on 4 pages in light and dark, docs-lint and the image check pass. Lighthouse CI on the 4 pages: 100 in all four categories; best practices was 96 before, from the `favicon.ico` 404. Browser proof on the preview build (Chromium, 1440 and 390 px, light and dark, PT and EN): Urbanist 500 and 700 load from the site, no third-party request, no console error or failed request, no horizontal scroll, the logo switches to its dark file in dark, and Tab shows the 3px focus outline on each link and button. Seen rating: Lo risk, Md size (about 700 hand-written lines). Filipe approved the sample on 2026-11-26.

---

### 2026-11-26 — Custom domain (I-23), I-04 verified, phase 0 verified

Branch `feat/i-23-custom-domain`. Filipe verified `filipeoliveira-hub.com.br` on the GitHub account (TXT `_github-pages-challenge-FilipeOliveira94`), created the four A and four AAAA apex records and the `www` CNAME to `filipeoliveira94.github.io` in the Registro.br DNS, set the domain in Settings → Pages and ticked Enforce HTTPS. No `public/CNAME`: GitHub ignores it when an Actions workflow publishes the site. No code change for `SITE_URL` and `BASE_PATH`: `configure-pages` now reports the domain and an empty base path.

- `scripts/check-domain.mjs` (`make domain SITE_URL=… PAGES_URL=…`) follows each redirect by hand and fails unless the PT and EN home pages answer 200 over HTTPS (Node rejects an invalid certificate) and `http://`, `https://www.` and the `github.io` URL (PT and EN) end on the matching page of the domain. It reads the network, so it is not in CI. Ten unit tests with a stubbed `fetch` cover the passing case, a redirect chain, a certificate error, HTTP served without a redirect, `www` without DNS, `github.io` still serving, a redirect that drops the path, a 404, a redirect loop and an invalid `--site`.
- The domain steps in `ROADMAP.md` gain the AAAA values and the order (DNS before the Pages setting), and drop `public/CNAME`.

Checked: the Pages API reports `cname: filipeoliveira-hub.com.br`, `protected_domain_state: verified`, `https_enforced: true` and an approved certificate for the apex and `www`. Public DNS (dns.google) returns the four A and four AAAA records and the `www` CNAME. Run 45849859303 on `main`, re-run after the setting, succeeds in all three jobs; its published build logs `SITE_URL: https://filipeoliveira-hub.com.br` and `BASE_PATH: /`, and its link check passes. `make domain` passes; before the DNS records it failed on `ENOTFOUND` and on the `github.io` URL still serving the site. `https://filipeoliveira-hub.com.br/` serves the placeholder (`lang="pt-BR"`, its link at `/`) with a Let's Encrypt certificate (CN `filipeoliveira-hub.com.br`, expires 2027-02-24). Locally: ESLint, 40 unit tests pass (2 axe tests skipped without `CHROME_PATH`), docs-lint and the image check pass. Seen rating: Hi risk, Sm size.

I-04 verified: the same run on `main` (first run 2026-11-26 15:30, the merge of PR #9) passes the image, pair, axe and Lighthouse checks on GitHub's runner. Implemented filled for D-014, D-015 and D-027. With I-01, I-04, I-23 and I-29 verified, phase 0 meets its exit criteria.

---

### 2026-11-26 — PR checks (I-04) and I-01 verified

Branch `feat/i-04-pr-checks`. Rating raised from Med/Md to Hi/Md in the plan, approved by Filipe: the change edits the deploy workflow and builds the guard for the no-photos rule.

- `scripts/check-no-photos.mjs` fails on an image file outside the D-027 places (`src/assets/{brand,diagrams,projects}/` and the 12 favicon names of the assets repository's `brand/favicon/` at the root of `public/`). It checks the index and, with `--range`, every file each commit adds or changes, including what a merge commit brings in, so an image deleted by a later commit still fails. An image is found by its extension or by its first bytes (JPEG, PNG, GIF, WebP, AVIF/HEIF, TIFF and RAW, JPEG XL, JPEG 2000, PSD, BMP). Only git objects are read, so `.assets/` is never looked at. CI passes the PR's `base..head`, or the pushed range on `main`.
- `scripts/check-pairs.mjs` fails when a page in `dist/` lacks its mirror under `en/` (or the reverse; `404.html` exempt) or when a file under `src/content/<collection>/pt/` lacks its `en/` pair (or the reverse).
- `scripts/check-axe.mjs` serves `dist/` under `BASE_PATH` and runs axe-core 4.14.0 (every non-experimental rule) through `puppeteer-core` 25.18.0 on every page, in light and dark.
- `lighthouserc.cjs` runs Lighthouse CI (`@lhci/cli` 0.16.1, Lighthouse 13.6.0) on every page of the root build: accessibility, best practices or SEO below 0.95 fail; `is-crawlable` is skipped while the site is `noindex` (I-18 removes both). `scripts/lighthouse-summary.mjs` writes the four scores to the job summary; the reports are an Actions artifact for 14 days. Nothing is uploaded to a public host.
- `deploy.yml`: the image check runs right after checkout, before `npm ci`; pairs, axe and Lighthouse run after the root build and also gate the deploy of `main`. The `deploy` job, the permissions and the assets key step are unchanged.
- `scripts/lib/dist.mjs` holds the `dist/` helpers that `check-links.mjs`, axe and the pair check share. New placeholder component; `src/pages/en/index.astro` is the EN pair with the D-022 English title, and both pages have a meta description made of the name and that title. The axe run found the placeholder link below 3:1 in dark, because `body` had no background and axe measured against white; `body` now uses `Canvas` and `CanvasText`.

Checked locally with Playwright Chromium 1255 as `CHROME_PATH`: `make verify` passes (ESLint, `astro check` 0 errors, 32 unit tests, docs-lint, image check, both base path builds and link checks, pairs, axe, Lighthouse). The image check over the whole history (`--range HEAD`, 27 commits) passes. Lighthouse on both pages: performance 100, accessibility 100, best practices 96 (`favicon.ico` 404 in the console), SEO 100. Before the fixes, `npm run pairs` failed on `index.html` without an EN pair, and SEO scored 50 (`noindex`, no meta description). A throwaway page outside the repository with an image without `alt`, no `lang` and no `main` fails axe (10 violations across light and dark) and Lighthouse (accessibility 71, SEO 71, exit 1). Unit tests cover the failing cases of the image check (renamed JPEG, image added then deleted, image moved out of an allowed directory, text overwritten with image bytes, merge commit) with bytes generated in temporary repositories. Not verified yet: the run on GitHub's runner with its Google Chrome; that is read on the PR. Seen rating: Hi risk, Md size.

I-01 verified: run 45817084985 on `main` built and deployed; the Pages API reports `build_type: workflow`; `https://filipeoliveira94.github.io/filipeoliveira-hub/` answers 200 with the placeholder, its link under `/filipeoliveira-hub/` and its inline CSS.

---

### 2026-11-26 — Astro structure, base path and deploy (I-01)

Branch `feat/i-01-astro-deploy`. New Astro 7.4.13 project with `@astrojs/mdx` 8.1.6, strict TypeScript 6.0.3 (the newest `@astrojs/check` 0.9.12 accepts), ESLint 10 with `eslint-plugin-astro` and `typescript-eslint`, all pinned, on Node 22.23.4 (`.nvmrc`). `astro.config.mjs` reads `site` from `SITE_URL` and `base` from `BASE_PATH`; the URL is not written in code. `src/lib/paths.ts` holds the single helper, `withBase`, over a pure `joinBase` that the unit tests cover. `src/pages/index.astro` is a placeholder with the name and the D-022 title, `lang="pt-BR"` and `noindex` until I-18. `scripts/check-links.mjs` fails on any `href`, `src`, `srcset` or CSS `url()` in `dist/` that is outside the base path, has no file, or names a missing `#id`.

`.github/workflows/deploy.yml` runs on pushes to `main` and on PRs. A `pages-config` job (only `pages: read`) reads the Pages origin and base path with `configure-pages`. The `build` job (`contents: read`) checks out with `fetch-depth: 0`, fetches `filipeoliveira-hub-assets` into `.assets/` with `ASSETS_DEPLOY_KEY` and `persist-credentials: false` only when the secret exists, runs lint, `astro check` and the unit tests, then builds and checks links with `BASE_PATH=/`, with `BASE_PATH=/filipeoliveira-hub`, and with the Pages values. Only a push to `main` uploads the artifact and runs the `deploy` job, the only one with `pages: write` and `id-token: write`.

Checked locally: `make verify` passes (ESLint, `astro check` with 0 errors, 11 unit tests, `make docs-lint`, build and link check in both modes). A root build checked with `BASE_PATH=/filipeoliveira-hub` fails the link check. No image file was added. Not verified yet: the deploy itself and the Pages URL serving the new version, which need the merge; on 2026-11-26 the Pages API reported `build_type: legacy`, so Filipe sets Source = GitHub Actions first. Seen rating: Hi risk, Md size.

---

### 2026-11-25 — Roadmap revision

Branch `docs/roadmap-revision`, docs only. A review of the roadmap found that the MVP left out most of what the site is for: the professional work was in phase 3, the plan asked for two diagrams, the project cards had no images, and the identity was still "created from scratch" although the brand was approved on 2026-11-18 in the assets repository. Filipe answered five questions in the thread and agreed with the rest of the review.

Decisions D-022 to D-029: the home page title is "Engenheiro de Dados & Software"; the site uses the approved brand in light and dark by system setting; diagrams are branded SVG files, not Mermaid; the hero uses video version 4, the if/fi moment and the Fi grid; the domain is bought and is set in phase 0; work images are allowed in listed directories; the MVP has two or three short professional case studies; the projects page groups current and earlier projects, with images. D-004, D-005, D-010, D-013 and D-017 are superseded. D-014 no longer fails a PR on the Lighthouse performance score.

Roadmap: I-02 and I-03 are merged into I-01, and I-27 into I-05, I-06 and I-12. I-23 moves to phase 0. New issues I-30 (hero), I-31 (Fi grid) and I-32 (short professional case studies). `AGENTS.md` §1 and the README no longer say the site supports a job search, and `AGENTS.md` §6 points to D-027 for images.

Checked: `make docs-lint` passes. No site code was written. Hosting stays on GitHub Pages (D-002).

---

### 2026-11-25 — Agent workflow, ratings and English docs (I-29)

Branch `chore/agent-workflow` (PR #6), docs only. The project adopts the agent workflow in `~/.agents/claude/workflow.md` (repo `FilipeOliveira94/agent-config`) with profile `solo`: Claude Opus 5.5 plans and implements, with no PO or Reviewer bots and no review subagents. Size and risk replace the small or large task rule (`AGENTS.md` §4.1). Every issue in `ROADMAP.md` has Expected/Seen Risk and Size columns; all of them were open, so they have only the expected half. `verified` no longer needs double approval. D-019 revised. New issue I-29.

I-29: `ROADMAP.md`, `PROJECT_STATUS.md`, `DECISIONS.md`, `README.md`, ADR-0001, this log and the Makefile messages are rewritten in English; `AGENTS.md` and `docs/agent-workflow.md` already were. Site content quoted in the docs (the home page title, the location, the gallery group names) keeps its Portuguese text, as do proper names, branch names and commit messages. Checked: `make docs-lint` passes; a search for Portuguese words finds only those exceptions; the issue IDs (I-01 to I-29) and decision IDs (D-001 to D-021) match the Portuguese version. Seen rating: Lo risk, Sm size (docs only, one session).

---

### 2026-11-20 — Small or large task

Branch `chore/fluxo-pequena-grande`, docs only. New rule from Filipe: for a small task (docs, text, config, a patch bump, or a contained bugfix of up to ~50 lines in up to 3 files, without touching architecture, schema, security, infra, public API or pipeline), Claude plans and implements straight through to the PR; for a large task, or when in doubt, Claude plans and waits for Filipe's approval in the thread. The issue prompt states the mode; Claude may reclassify a task as large. Updated `AGENTS.md` (§4 step 3 and a new §4.1) and `docs/agent-workflow.md`. `make docs-lint` passed.

---

### 2026-11-20 — Simplified development flow

Branch `chore/fluxo-dev-simplificado`, docs only. Claude in T3 Code plans, implements on a new branch, runs the checks, pushes the branch and opens the PR with a summary, without merging. Filipe reviews, merges and deletes the branch. The PO de Projetos and Reviewer de Projetos bots act only when Filipe asks and never merge. The PO and Reviewer double approval is dropped. Updated `AGENTS.md` (§3 to §5), `docs/agent-workflow.md`, D-019 in `DECISIONS.md`, `ROADMAP.md`, `PROJECT_STATUS.md` and `README.md`. The older entries of this log stay as they were.

---

### 2026-11-17 — Markdown tables with named headers

Four key-value tables had an empty header row (`| | |`), which GFM shows as a blank row at the top. The pattern came from another project's planning documents, used as a template, and spread by copying. Each table now has a header taken from its context (today `Project | Current`, `Validation | Detail`, `Roadmap | Current` and `Record | Reference`). `scripts/check_markdown_tables.py` fails if any tracked Markdown file has an empty header outside code blocks; it runs with `make docs-lint`. The rule is in `AGENTS.md` §8.

---

### 2026-11-17 — Original photos in a private repository (D-021)

Branch `docs/private-assets`, docs only. At Filipe's request, the home page photo follows the model already validated in `dra-victoria-laufer` (its ADR-0010): originals in the private repository `FilipeOliveira94/filipeoliveira-hub-assets`, fetched in the Actions build with a read-only deploy key (`ASSETS_DEPLOY_KEY`), without Git LFS, at web size.

`docs/decisions/0001-private-assets-repository.md` (ADR-0001) records the context, the alternatives and Filipe's manual steps; `DECISIONS.md` gains the D-021 row pointing to it. `ROADMAP.md` adjusts the acceptance of I-03 (assets checkout in the workflow, on PRs too), I-04 (`check-no-photos`) and I-11 (the photo comes from `.assets/` and is not copied into the repository). `AGENTS.md` §6 gains the rule against committing photos.

Verified in this checkout: `git ls-files` lists no image, and `git log --all --diff-filter=A` for jpg, jpeg, png, webp, avif, heic, gif and tif returns nothing. There is no history to rewrite. No code, workflow or dependency was created; that is left to I-03, I-04 and I-11.

### 2026-11-15 — Initial project structure

One commit on local `main`, `chore: estrutura inicial do projeto`, on top of `45de9b0` (`docs: add README`). It was the exception Filipe authorized to the branch + PR flow, which applies from phase 0. There was no push; pushing `main` was the Reviewer's job.

The commit creates `AGENTS.md`, `CLAUDE.md` (only `@AGENTS.md`), `DECISIONS.md`, `ROADMAP.md`, `PROJECT_STATUS.md`, `LICENSE` (MIT), `Makefile`, `docs/status-log.md` and `docs/agent-workflow.md`, and rewrites `README.md`. The format follows open-data-platform's, adapted to the site. The phases, issues I-01 to I-28 and decisions D-001 to D-018 come from the PO's final plan. D-019 (workflow) and D-020 (license) come from Filipe's instructions for this structure.

The previous README mentioned a technical blog and a PT/EN résumé. The résumé was removed from the plan (D-006) and the blog is I-22, in phase 3; the new README promises neither for the MVP.

No site code was written. There is no `package.json`, `src/`, `public/`, CI workflow or Node dependency. The Makefile has the targets `help`, `install`, `dev`, `build`, `check` and `clean`. Verified in this checkout: `make help` lists the six targets; `make build` without `package.json` prints the message that the Astro project has not been generated and exits with code 2.

Phase 0 has not started. Every issue is `not started`. The next one is I-01.
