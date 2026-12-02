# Project Status

**Frozen on 2026-12-02** at the move to the epics framework; it is no longer maintained. Current files: [`ROADMAP.md`](../../ROADMAP.md) and [`PROJECT_STATUS.md`](../../PROJECT_STATUS.md). Relative links below point to where the files were then.

Operational ledger of the **current phase**. The issue backlog and the acceptance text are in [`ROADMAP.md`](ROADMAP.md). Decision index: [`DECISIONS.md`](DECISIONS.md). History: [`docs/status-log.md`](docs/status-log.md).

| Project | Current |
| --- | --- |
| Repository | [FilipeOliveira94/filipeoliveira-hub](https://github.com/FilipeOliveira94/filipeoliveira-hub) |
| Last updated | 2026-12-01 (America/Sao_Paulo). I-14 delivered: the open-data-platform case study in PT and EN, with four diagrams, the cases index and the header link |
| Current phase | Phase 1 — Identity and home |
| Phase status | In progress |

**Status:** not started · in progress · delivered · verified · blocked

**Verified** means the acceptance criterion was checked and the evidence is in `docs/status-log.md`. Do not treat what is planned as done.

**What goes here:** current objective, progress of the current phase's issues, phase acceptance, latest validation, decisions that block this work, active risks, blockers and next work.

**What does not:** the inventory of every issue (use `ROADMAP.md`), the full decision table (use `DECISIONS.md`) and long history (use `docs/status-log.md`).

---

## Current objective

**Phase 1 — Identity and home.** Phase 0 is verified: `https://filipeoliveira-hub.com.br` serves the placeholder over HTTPS (Let's Encrypt), `http`, `www` and the `github.io` URL redirect to it, and the `build` job of `deploy.yml` gates every PR and deploy with the image, link, PT/EN pair, axe and Lighthouse checks.

## Next work

1. **I-31 scheduled run** — Monday 2026-11-30, 09:00 UTC: check that the first scheduled run of `deploy.yml` fetched the activity ("Fetch the GitHub activity" step) and deployed. The push runs already fetch it (799 commits and 217 PRs on 2026-11-29).
2. **Phase 1 exit** — checked live on 2026-11-29: the PT and EN home pages serve the hero, the four photos, the counter and the experience in light and dark. The one gap, the `/en/` header logo reading "Engenheiro de Dados & Software", is fixed in the I-17 PR with the EN lockup of assets PR #10; check it live after that merge, then close the phase.
3. **Phase 2** — I-12 (diagram component), I-13 (case study template, `docs/case-template.md`), I-14 (open-data-platform case, the cases index and the header link), I-15 (projects page), I-16 (skills) and I-17 (SEO) delivered. After the I-14 merge, check the live case pages in light and dark. Open: I-32 and I-18.
4. **I-17 after merge** — run the structured-data validator (validator.schema.org and Google's Rich Results Test) on the live `/` and `/en/`, and record the result in `docs/status-log.md`.
5. **Filipe: Data Studio dashboards and project images** — reconnect the data source of Course Sales and IT Management, so their cards get their links back; generate the consulting cards' images from the I-15 prompts (I-15).
6. **I-32 questions** — the short professional case studies start with questions to Filipe; they can be answered at any time. A case written there is linked from its consulting card on the projects page (I-15).

---

## Phase 1 progress

| ID | Title | Status | Evidence |
| --- | --- | --- | --- |
| I-05 | Brand tokens and component sample | Verified | `docs/status-log.md` 2026-11-26; Filipe approved the sample at `/brand/`; PR #11 merged |
| I-06 | Base layout | Verified | `docs/status-log.md` 2026-11-26 (base layout); PR #12 merged |
| I-07 | PT/EN routing | Delivered | `docs/status-log.md` 2026-11-28 (PT/EN routing) |
| I-08 | Collections and schemas | Delivered | `docs/status-log.md` 2026-11-28 (collections and schemas) |
| I-09 | Dynamic years counter in data | Delivered | `docs/status-log.md` 2026-11-28 (years counter) |
| I-10 | Experience summary | Delivered | `docs/status-log.md` 2026-11-28 (experience summary) |
| I-30 | Hero: video and if/fi moment | Delivered | `docs/status-log.md` 2026-11-28 (hero video) |
| I-31 | Fi grid with real activity | Delivered | `docs/status-log.md` 2026-11-29 (Fi grid) |
| I-11 | Home page | Delivered | `docs/status-log.md` 2026-11-29 (home page) |

Acceptance text of each issue: `ROADMAP.md` → Phase 1. Phase 0 evidence: `docs/status-log.md` (2026-11-25 and 2026-11-26).

### Phase 1 acceptance

- [ ] PT/EN home page live with the brand, in light and dark.
- [ ] Hero, photo and experience from the CV on the home page.

---

## Latest validation

| Validation | Detail |
| --- | --- |
| Date | 2026-11-29 |
| Environment | WSL2, Node 22.23.4, Playwright Chromium 1255 |
| Checks | `make verify` passes: ESLint, `astro check` (0 errors), 143 unit tests (3 skipped), docs-lint, the image check, links in both base path modes, PT/EN pairs, the home check, axe in light and dark on 4 pages and the Lighthouse assertions. `make case-sample` passes: the drafts build renders the eight sections in order on `/cases/sample/` and `/en/cases/sample/`, and its links, pairs and axe (6 pages, light and dark) pass |
| Result | I-13 browser proof: 7 statements passed (eight sections in PT and EN, summary block with sources, diagram per theme, 390 px without sideways scroll, home highlight link with drafts on, no case in the published build, no console errors, failed or third-party requests). Evidence in `~/evidence/filipeoliveira-hub/I-13/` |

--- | --- |
| Date | 2026-11-26 |
| Environment | WSL2, Node 22.23.4; GitHub Actions run 45849859303 on `main` (re-run after the domain was set) |
| Checks | Run 45849859303: `pages-config`, `build` and `deploy` succeed; the published build used `SITE_URL=https://filipeoliveira-hub.com.br` and `BASE_PATH=/`, and its link check passed. `make domain` passes. Locally: ESLint, 40 unit tests (2 axe tests skipped without Chrome), docs-lint and the image check pass |
| Result | The domain serves the PT and EN pages with HTTP 200 and a Let's Encrypt certificate for the apex and `www` (expires 2027-02-24); `http://`, `https://www.` and `https://filipeoliveira94.github.io/filipeoliveira-hub/` (PT and EN) redirect to the matching page |

---

## Active decisions for this phase

Full index: [`DECISIONS.md`](DECISIONS.md). Only the ones that block the current work are listed here.

| ID | Relevance | State |
| --- | --- | --- |
| D-003 | I-07 puts PT at the root and EN under `/en/` | `approved` |
| D-021 | I-11 fetches the photo from the private assets repository; I-30 added the hero videos with a read-only token | `approved` |
| D-022 | I-11 uses the approved title | `approved` |
| D-023 | I-05 and I-06 use the approved brand in light and dark | `approved` |
| D-025 | I-30 built the hero; I-31 adds the Fi grid | `approved` |
| D-027 | I-05 copies the brand files only into the allowed directories | `approved` |
| D-019 | Branch + PR per issue; Claude in T3 opens the PR and Filipe merges | `approved` |

---

## Program

| Phase | Scope | Status |
| --- | --- | --- |
| 0 | Astro structure, deploy, domain and PR checks | Verified |
| 1 | Brand, layout in both themes, i18n, collections, counter, experience, hero, home page | In progress |
| 2 | Diagrams, case studies, projects page, skills, SEO and MVP release | Not started |
| 3 | Future content: detailed experience, client sheets, new case studies, blog | Not started |
| 4 | Analytics, Search Console | Not started |
| 5 | Per-page OG, archive the old portfolio | Not started |

---

## Risks and limitations

- The Lighthouse `is-crawlable` audit is skipped while the site is `noindex`. I-18 removes both; until then a `noindex` left by mistake is not caught by CI.
- Best practices sits at 96 because `favicon.ico` returns 404; one more failing audit would drop it below 95. The favicons of I-05 remove the 404.
- The image check guards paths and file contents, not intent: a photo saved in an allowed directory (for example `src/assets/projects/`) passes it. Review stays the guard there.
- An internal link written without the base path helper would break only under a project path. The site now serves at the root, but CI still builds and runs `scripts/check-links.mjs` for both values of `BASE_PATH` (D-008).
- The domain check (`make domain`) reads the live site and is not in CI. A broken DNS record or a dropped custom domain in Settings → Pages is caught only when someone runs it.
- The repository is public. Drafts are visible in it, even with `draft: true`.
- The photo and the CV were received in the T3 thread and are not in the repository. I-11 and I-16 depend on them. The photo never enters this repository: it goes to the private `filipeoliveira-hub-assets` repository, which needs the deploy key and the secret before I-11 (D-021).
- The hero videos come with `ASSETS_RELEASE_TOKEN`, a fine-grained token with an expiry date. Until Filipe sets it, CI builds the hero with the poster only; once set, an expired token fails the build until it is renewed.
- The final plan left the push and the creation of the repository to Filipe. Under the current flow, the merge into `main` is Filipe's (D-019).

## Blockers

None.

---

## Log

Recent entries only. Full history: [`docs/status-log.md`](docs/status-log.md).

### 2026-11-26 — PR checks (I-04) and I-01 verified

Branch `feat/i-04-pr-checks`. Image, PT/EN pair, axe and Lighthouse checks in the `build` job; EN placeholder at `/en/`. I-01 verified after the first deploy. Detail in `docs/status-log.md`.

### 2026-11-26 — Astro structure, base path and deploy (I-01)

Branch `feat/i-01-astro-deploy`. Astro project, `withBase` helper, link check in both base path modes and the Pages workflow. Delivered; the deploy is checked after the merge. Detail in `docs/status-log.md`.

### 2026-11-25 — Roadmap revision

Branch `docs/roadmap-revision`, docs only. Review of the roadmap against the approved brand and Filipe's goals; decisions D-022 to D-029. Detail in `docs/status-log.md`.

### 2026-11-25 — Agent workflow, ratings and English docs (I-29)

Branch `chore/agent-workflow` (PR #6), docs only. The project follows the agent workflow with profile `solo`; every issue in `ROADMAP.md` has Expected/Seen Risk and Size; I-29 rewrote the repository docs in English. Evidence in `docs/status-log.md`.

### 2026-11-17 — Photos in a private repository (D-021)

Decision recorded in `DECISIONS.md`, and the acceptance of I-03, I-04 and I-11 adjusted in `ROADMAP.md`. No code written. Verified: no image is tracked or in the history.

### 2026-11-15 — Initial project structure

One commit on local `main`, `chore: estrutura inicial do projeto`, creates `AGENTS.md`, `CLAUDE.md`, `DECISIONS.md`, `ROADMAP.md`, `PROJECT_STATUS.md`, `LICENSE`, `Makefile`, `docs/status-log.md` and `docs/agent-workflow.md`, and updates `README.md`. It was the exception Filipe authorized to the branch + PR flow. There was no push. Phase 0 had not started; the next issue was I-01.
