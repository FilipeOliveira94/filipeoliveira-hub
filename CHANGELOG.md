# Changelog

Release notes by milestone, newest first, written when a milestone closes (`AGENTS.md`, "Agent workflow"). The two entries below are history entries for work delivered before the move to the epics framework (2026-12-02); their scope and evidence are in `docs/history/ROADMAP-phases.md` and `docs/history/status-log.md`, under the `I-NN` IDs of that period.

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
