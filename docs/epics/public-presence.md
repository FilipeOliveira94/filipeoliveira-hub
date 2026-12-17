# Public presence

Epic issue: [HUB-47](https://github.com/FilipeOliveira94/filipeoliveira-hub/issues/47) · Slug: `public-presence`
Its issues are the epic issue's sub-issues on GitHub; this doc does not list them.

## Definition

How people outside the site find it, preview it and reach it, and how search brings them in (Search Console). The site counts no visits (D-016).

## Decisions

- 2026-11-15: analytics with GoatCounter: no cookies, open source, and it measures outbound clicks (D-016).
- 2026-12-17: analytics dropped (D-016 rejected, HUB-36): any visitor analytics sends visitor IPs to a third party, and Filipe does not want the LGPD handling. Search Console (HUB-37) stays as the measure of how people find the site.
- 2026-11-25: the domain `filipeoliveira-hub.com.br` is set on GitHub Pages; the `github.io` URL redirects to it (D-026, I-23 PR #10).
- 2026-11-29: canonical, `hreflang`, static Open Graph images per language, sitemap, `robots.txt` and JSON-LD (I-17, PR #23); validator.schema.org reports 0 errors and 0 warnings on `/` and `/en/` (`docs/history/status-log.md`).
- 2026-12-07: the old portfolio's GitHub Pages site is unpublished, so `filipeoliveira94.github.io/filipe-portfolio/` answers 404, and the `filipe-portfolio` repository stays archived and public as a content source (D-007, HUB-39). GitHub refuses to delete Pages on an archived repository (HTTP 409), so the repository was unarchived, its Pages site deleted and the repository archived again.

## Reports

- 2026-11-29: the live check of the structured data, recorded in `docs/history/status-log.md` (Basic SEO live check).

## User feedback

None yet.

## Contributing factors

- Search Console waits for the release: the site is `noindex` until then.

## Limitations

- The Open Graph image is static per language; per-page images are an open issue.
- No visitor analytics: page views and outbound clicks (LinkedIn, GitHub, e-mail, repositories) are not counted (D-016).

## Risks

None open.
