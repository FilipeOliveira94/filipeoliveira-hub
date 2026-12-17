# Project status

Current state only; no history (that is in PRs, [`CHANGELOG.md`](CHANGELOG.md) and [`docs/history/`](docs/history/)). Updated by the PR that changes the state.

| Project | Current |
| --- | --- |
| Last updated | 2026-12-07 (America/Sao_Paulo). Old portfolio unpublished and archived (HUB-39) |

## Now

- **Open milestones:** [v0.4.0 Found and measured](https://github.com/FilipeOliveira94/filipeoliveira-hub/milestone/2) (current). v0.3.0 Portfolio ready to share is delivered ([`CHANGELOG.md`](CHANGELOG.md)).
- **Live:** `https://filipeoliveira-hub.com.br` (PT at the root, EN under `/en/`), deployed from `main` by `deploy.yml`: the home page with the hero, the photos, the years in data and in data engineering (D-030), the experience with its CV details, the case highlight and the skills by relevance; the CV PDF in PT and EN, linked from the hero and the footer (D-031); the projects page; the cases index with the open-data-platform case and two short professional cases (Databricks migration, customer-profiling lakehouse). Every page but the brand sample is indexable since the release (HUB-31).
- **Old portfolio:** its GitHub Pages site is unpublished and the `filipe-portfolio` repository is archived (HUB-39). The repository stays public as a content source (D-007).
- **In progress:** none.
- **Next:** the rest of v0.4.0: [HUB-37](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/37) (Search Console), [HUB-36](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/36) (analytics), [HUB-38](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/38) (per-page Open Graph image).

## Health

| Area | State | Note |
| --- | --- | --- |
| CI | green | The `build` job of `deploy.yml` and `pr-text` on every PR; the last three runs on `main` passed (2026-12-02) |
| Deploy | automatic | Every push to `main` and a weekly rebuild on Mondays at 09:00 UTC for the Fi grid |
| Domain | live | `make domain` checks it; it reads the live site and is not in CI |

## Waiting on Filipe

- [HUB-34](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/34): links and material for the A Conta and PedsLetter cases.
- [HUB-51](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/51): reconnect the Data Studio source of the Course Sales and IT Management dashboards.
- [PR #26](https://github.com/FilipeOliveira94/filipeoliveira-hub/pull/26): close it unmerged; its evidence is now in `docs/history/status-log.md`.

## Known limits

- CLS on the PT cases index measured 0.107 at the release, over the 0.1 budget, from the web font swap ([HUB-61](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/61)). Core Web Vitals so far are Lighthouse lab values; field data comes with HUB-37.
- `ASSETS_RELEASE_TOKEN` (hero videos) is a fine-grained token with an expiry date; when it expires, the build fails until Filipe renews it (ADR-0001 addendum).
- The image check guards paths and file contents, not intent: a photo saved in an allowed directory passes it. Review stays the guard there.
- The repository is public: drafts, and anything written in an issue, are visible even with `draft: true`.
- A new CV needs a PR that changes its SHA-256 pin in `src/lib/cv.mjs`; until it merges, the build fails on the new file in the assets repository (D-031).