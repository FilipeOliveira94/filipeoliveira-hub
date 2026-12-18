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
- 2026-12-17: each case study and the projects page get their own 1200×630 Open Graph image, made at build time at `<page>/og.png` from the page title (the projects intro on the projects page), the logo lockup and the domain, with Urbanist laid out by `satori` and rasterized by `sharp`; `ogImagePath` in `src/lib/seo.mjs` says which pages have one, and `check-seo` fails on a missing image or one that is not 1200×630 (HUB-38).
- 2026-12-18: Search Console uses a Domain property for `filipeoliveira-hub.com.br`, verified by a `google-site-verification` TXT record at the zone root, not a URL-prefix property with a meta tag: no code to keep, and it covers every protocol and subdomain. The record must stay for the property to stay verified. `sitemap.xml` is submitted and processed, 12 pages found (HUB-37).
- 2026-12-07: the old portfolio's GitHub Pages site is unpublished, so `filipeoliveira94.github.io/filipe-portfolio/` answers 404, and the `filipe-portfolio` repository stays archived and public as a content source (D-007, HUB-39). GitHub refuses to delete Pages on an archived repository (HTTP 409), so the repository was unarchived, its Pages site deleted and the repository archived again.

## Reports

- 2026-11-29: the live check of the structured data, recorded in `docs/history/status-log.md` (Basic SEO live check).

## User feedback

None yet.

## Contributing factors

None open.

## Limitations

- Only the case studies and the projects page have their own Open Graph image; the other pages use the static image of their language (HUB-38). The card text is laid out by `satori`, a 0.x build-time dependency whose upgrades may change its API.
- No visitor analytics: page views and outbound clicks (LinkedIn, GitHub, e-mail, repositories) are not counted (D-016).

## Risks

None open.
