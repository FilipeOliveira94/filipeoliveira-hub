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
- 2026-12-07: the site is released (HUB-31): `noindex` stays only on the brand sample, and Lighthouse's SEO gate includes `is-crawlable` on every other page; the brand pages are held to accessibility and best practices.
- 2026-12-17: Urbanist falls back to `Urbanist Fallback`, a local Arial-metric face scaled to Urbanist's widths and line box, so the font swap does not reflow text (HUB-61). Its `size-adjust` and overrides in `src/styles/global.css` come from the two Urbanist files; a new font file needs them measured again.

## Reports

None yet.

## User feedback

None yet.

## Contributing factors

- The private assets (photos, hero videos) reach the build only with `ASSETS_DEPLOY_KEY` and `ASSETS_RELEASE_TOKEN`; fork PRs build without them.

## Limitations

- Lighthouse runs with mobile emulation on a local server, once per page; its Core Web Vitals are lab values, not field data. Field data comes with Search Console (HUB-37).
- The image check guards paths and file contents, not intent.
- `make domain` reads the live site and is not in CI.
- A device with none of Arial, Liberation Sans or Helvetica skips the fallback face and shows `system-ui` unscaled until Urbanist loads, so it can still shift on the swap.

## Risks

- Adding `noindex` to a page, or changing `deploy.yml` (`hi:deploy`).
- Weakening a check or the photo guard (`hi:agent-ci`, `hi:personal-data`).
