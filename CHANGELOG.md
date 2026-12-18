# Changelog

Release notes by milestone, newest first, written when a milestone closes (`AGENTS.md`, "Agent workflow"). The two entries below are history entries for work delivered before the move to the epics framework (2026-12-02); their scope and evidence are in `docs/history/ROADMAP-phases.md` and `docs/history/status-log.md`, under the `I-NN` IDs of that period.

## v0.4.0 Found and measured

Delivered 2026-12-17 to 2026-12-18.

- Google Search Console watches the whole domain: `filipeoliveira-hub.com.br` is a Domain property verified by a DNS TXT record, and its sitemap is processed with all 12 pages found (HUB-37).
- Links to a case study or the projects page now preview with their own card, made at build time from the page title (HUB-38).
- The old portfolio no longer competes in search: its GitHub Pages site is unpublished and its repository archived (HUB-39).
- The cases index no longer shifts when the web font loads (HUB-61).
- Visitor analytics was dropped: the site counts no visits and sends no visitor data to a third party (HUB-36, D-016 rejected).

## v0.3.0 Portfolio ready to share

Delivered 2026-12-02 to 2026-12-07.

- The site is released: every page except the brand sample can be indexed by search engines, and Lighthouse now fails a PR when a page carries a `noindex` by mistake (HUB-31). The English texts translated from the CV were reviewed by Filipe before the release.
- Case studies in PT and EN: the open-data-platform case with its architecture diagrams and a cases index (HUB-29), and two short professional cases, a Databricks migration and a customer-profiling lakehouse, with client details kept out (HUB-30).
- The home page tells the career story: the impact of each role, the years in data and in data engineering, the case first and the skills by relevance (HUB-54).
- The CV can be downloaded as a PDF in PT and EN from the hero and the footer, each file pinned to the version Filipe approved (HUB-55).
- On phones, the hero's language switcher no longer overlaps the header, and the footer brand line fits (HUB-56).

## v0.2.0 Branded bilingual home page

Delivered 2026-11-26 to 2026-11-30 (phase 1).

- The Fi brand in light and dark, following the system setting: tokens, local Urbanist fonts, logo and favicons (I-05), with a base layout, a skip link and a language switcher (I-06).
- Portuguese at the root and English under `/en/`, with reciprocal `hreflang` (I-07), over content collections that fail the build on invalid frontmatter or a missing PT/EN pair (I-08).
- A home page with the hero video and the if/fi moment (I-30), the header Fi grid fed by public GitHub activity (I-31), a years counter that is never written by hand (I-09), the experience from the CV (I-10), a grid of four photos and the contact links (I-11).

## v0.1.0 Site live on its own domain

Delivered 2026-11-26 (phase 0).

- The Astro site builds with a base path helper and deploys from `main` to GitHub Pages (I-01).
- Every PR runs link, PT/EN pair, image, axe and Lighthouse checks (I-04).
- `https://filipeoliveira-hub.com.br` serves the site over HTTPS; `www` and the `github.io` URL redirect to it (I-23).
- The repository docs are in English (I-29).
