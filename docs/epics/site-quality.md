# Site quality gates

Epic issue: [HUB-46](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/46) · Slug: `site-quality`
Its issues are the epic issue's sub-issues on GitHub; this doc does not list them.

## Definition

The checks that a page must pass on accessibility, performance, links and PT/EN pairs before it is public.

## Decisions

- 2026-11-25: Lighthouse accessibility, best practices and SEO at 95 or more, zero axe violations and zero broken internal links fail a PR; the performance score is reported and does not fail it (D-014, PR #7).
- 2026-11-15: the PR runs `astro check`, the build, the link check, axe and Lighthouse CI; `main` publishes (D-015).
- 2026-11-17: no photo enters the repository; `scripts/check-no-photos.mjs` checks the tracked files and every commit of a PR (D-021, D-027, I-04 PR #9).
- 2026-12-02: the `pr-text` check enforces the issue and epic links in every PR body (PR #43).

## Reports

None yet.

## User feedback

None yet.

## Contributing factors

- The private assets (photos, hero videos) reach the build only with `ASSETS_DEPLOY_KEY` and `ASSETS_RELEASE_TOKEN`; fork PRs build without them.

## Limitations

- The Lighthouse `is-crawlable` audit is skipped while the site is `noindex`; the release removes both.
- The image check guards paths and file contents, not intent.
- `make domain` reads the live site and is not in CI.

## Risks

- Removing `noindex` or changing `deploy.yml` (`hi:deploy`).
- Weakening a check or the photo guard (`hi:agent-ci`, `hi:personal-data`).
