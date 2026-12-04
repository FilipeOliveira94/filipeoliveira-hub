# Project status

Current state only; no history (that is in PRs, [`CHANGELOG.md`](CHANGELOG.md) and [`docs/history/`](docs/history/)). Updated by the PR that changes the state.

| Project | Current |
| --- | --- |
| Last updated | 2026-12-04 (America/Sao_Paulo). CV PDF in PT and EN on the hero and footer (HUB-55, D-031); home storytelling (HUB-54) |

## Now

- **Open milestones:** [v0.3.0 Portfolio ready to share](https://github.com/FilipeOliveira94/filipeoliveira-hub/milestone/1) (current), [v0.4.0 Found and measured](https://github.com/FilipeOliveira94/filipeoliveira-hub/milestone/2).
- **Live:** `https://filipeoliveira-hub.com.br` (PT at the root, EN under `/en/`), deployed from `main` by `deploy.yml`: the home page with the hero, the photos, the years in data and in data engineering (D-030), the experience with its CV details, the case highlight and the skills by relevance; the CV PDF in PT and EN, linked from the hero and the footer (D-031); the projects page; the cases index with the open-data-platform case. Every page is `noindex` until [HUB-31](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/31).
- **In progress:** none.
- **Next:** [HUB-30](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/30) (short professional cases, waiting on Filipe's answers), then [HUB-31](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/31) (MVP release).

## Health

| Area | State | Note |
| --- | --- | --- |
| CI | green | The `build` job of `deploy.yml` and `pr-text` on every PR; the last three runs on `main` passed (2026-12-02) |
| Deploy | automatic | Every push to `main` and a weekly rebuild on Mondays at 09:00 UTC for the Fi grid |
| Domain | live | `make domain` checks it; it reads the live site and is not in CI |

## Waiting on Filipe

- [HUB-30](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/30): which two or three engagements, and what each employer allows.
- [HUB-34](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/34): links and material for the A Conta and PedsLetter cases.
- [HUB-51](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/51): reconnect the Data Studio source of the Course Sales and IT Management dashboards.
- [PR #26](https://github.com/FilipeOliveira94/filipeoliveira-hub/pull/26): close it unmerged; its evidence is now in `docs/history/status-log.md`.

## Known limits

- The Lighthouse `is-crawlable` audit is skipped while the site is `noindex`, so a `noindex` left by mistake is not caught by CI until [HUB-31](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/31) removes both.
- `ASSETS_RELEASE_TOKEN` (hero videos) is a fine-grained token with an expiry date; when it expires, the build fails until Filipe renews it (ADR-0001 addendum).
- The image check guards paths and file contents, not intent: a photo saved in an allowed directory passes it. Review stays the guard there.
- The repository is public: drafts, and anything written in an issue, are visible even with `draft: true`.
- A new CV needs a PR that changes its SHA-256 pin in `src/lib/cv.mjs`; until it merges, the build fails on the new file in the assets repository (D-031). The CV PDF can be indexed before HUB-31, since a PDF cannot carry `noindex`.
