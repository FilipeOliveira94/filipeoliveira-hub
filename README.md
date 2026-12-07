# filipeoliveira-hub

Site of Filipe Oliveira, Data & Software Engineer. It brings together case studies with architecture diagrams, current and earlier projects and an experience summary, in Portuguese and English.

> The site is live and indexable since the MVP release (HUB-31). It is published from `main` to GitHub Pages by `.github/workflows/deploy.yml`.

---

## Status

| Field | Now |
| --- | --- |
| Milestones | `v0.3.0 Portfolio ready to share` (current), `v0.4.0 Found and measured` |
| State | [`PROJECT_STATUS.md`](PROJECT_STATUS.md) · attributes in [`ROADMAP.md`](ROADMAP.md) · scope in the GitHub issues |

---

## Stack

| Item | Choice |
| --- | --- |
| Generator | Astro, with TypeScript and MDX |
| Content | Content Collections with a Zod schema |
| Languages | Portuguese at the root and English under `/en/` |
| Hosting | GitHub Pages, published by GitHub Actions |
| URL | `https://filipeoliveira-hub.com.br` (the `github.io` URL redirects to it) |
| Identity | The Fi brand from the private assets repository, in light and dark themes |
| Diagrams | Branded SVG files, committed in light and dark versions |

The reason for each choice is in [`DECISIONS.md`](DECISIONS.md).

---

## Documents

- [`ROADMAP.md`](ROADMAP.md): epics, milestones and the attributes of each issue; scope and acceptance live in the GitHub issues.
- [`docs/epics/`](docs/epics/): one doc per epic, with its decisions, limitations and risks.
- [`DECISIONS.md`](DECISIONS.md): settled decisions and what is in and out of the MVP.
- [`PROJECT_STATUS.md`](PROJECT_STATUS.md): current state and next work.
- [`CHANGELOG.md`](CHANGELOG.md): release notes by milestone.
- [`AGENTS.md`](AGENTS.md): rules for contributors, people or agents.
- [`docs/history/`](docs/history/): the phase-era roadmap, status file and status log, frozen on 2026-12-02, and the epics migration proposal.
- [`docs/agent-workflow.md`](docs/agent-workflow.md): prompts to plan, implement and close an issue.

---

## Makefile

Node 22.23.4 or newer (`.nvmrc`).

```bash
make help      # lists the targets
make install   # npm ci from the lockfile
make dev       # development server
make build     # static build into dist/ (BASE_PATH=/ by default)
make check     # astro check
make lint      # ESLint
make test      # unit tests (Node's built-in test runner)
make links     # link and asset check on dist/ for BASE_PATH
make photos    # no image outside the D-027 places, tracked or added since origin/main
make pairs     # every page in dist/ and every content item has its PT/EN pair
make cases     # every published case study: sections, diagrams, unique ids, index link
make odp-sources # the files the open-data-platform case cites exist at its pinned commit (ODP_DIR)
make diagrams  # regenerates the open-data-platform case diagrams
make axe       # axe on every page of dist/, in light and dark (needs Chrome)
make lighthouse # Lighthouse CI on dist/ built with BASE_PATH=/ (needs Chrome)
make verify    # everything CI runs, in both base path modes
make docs-lint # checks the Markdown tables
make clean     # removes dist/, .astro/ and .lighthouseci/
```

`SITE_URL` and `BASE_PATH` set Astro's `site` and `base`. Locally both may be left unset. In CI they come from `actions/configure-pages`. Every internal link and asset goes through `withBase` in `src/lib/paths.ts`; a link written without it fails `make links` under `BASE_PATH=/filipeoliveira-hub`.

`make axe` and `make lighthouse` need Chrome. The Makefile uses the newest Playwright Chromium in `~/.cache/ms-playwright` when there is one; otherwise set `CHROME_PATH` or install Google Chrome. In CI, accessibility, best practices or SEO below 95 fail the PR and the performance score is reported in the job summary (D-014). The SEO score includes the `is-crawlable` audit, so a `noindex` left on a page fails it; the brand sample pages, which stay `noindex` for good, are held to accessibility and best practices only.

The private assets (D-021) are fetched into `.assets/` only by CI, with the `ASSETS_DEPLOY_KEY` secret. The build passes without them.

---

## Contributing

Each issue is done on its own branch, with a PR whose body has `Closes #<issue>` and `Part of #<epic>`. Claude in T3 opens the PR, and only Filipe merges into `main`. The full rules are in [`AGENTS.md`](AGENTS.md).

## License

[MIT](LICENSE).
