# filipeoliveira-hub — common development commands

NPM ?= npm
BASE_PATH ?= /
# Chrome for axe and Lighthouse: the newest Playwright Chromium when there is
# one; otherwise the installed Google Chrome is used.
ODP_DIR ?= $(HOME)/open-data-platform
CHROME_PATH ?= $(lastword $(wildcard $(HOME)/.cache/ms-playwright/chromium-*/chrome-linux64/chrome))
export CHROME_PATH

.PHONY: help install dev build activity check lint test links photos pairs cases home seo axe lighthouse domain verify case-sample odp-sources diagrams docs-lint clean

help: ## Lists the available targets
	@awk 'BEGIN {FS = ":.*##"; printf "Targets:\n"} /^[a-zA-Z_-]+:.*?##/ { printf "  %-10s %s\n", $$1, $$2 }' $(MAKEFILE_LIST)

install: ## Installs the pinned dependencies from the lockfile
	$(NPM) ci

dev: ## Starts the Astro development server
	$(NPM) run dev

build: ## Builds the static site into dist/ (BASE_PATH=/ by default)
	BASE_PATH=$(BASE_PATH) $(NPM) run build

activity: ## Fetches the public GitHub activity of the header Fi grid (GITHUB_TOKEN; without it, the fixed frame)
	$(NPM) run activity

check: ## Runs astro check (types and Astro diagnostics)
	$(NPM) run check

lint: ## Runs ESLint
	$(NPM) run lint

test: ## Runs the unit tests (Node's built-in test runner)
	$(NPM) test

links: ## Checks the internal links and assets in dist/ for BASE_PATH
	BASE_PATH=$(BASE_PATH) $(NPM) run links

photos: ## Fails on an image file outside the D-027 places, tracked or added since origin/main
	$(NPM) run photos

pairs: ## Checks that every page in dist/ and every content item has its PT/EN pair
	$(NPM) run pairs

cases: ## Checks every published case study in dist/: sections, diagrams, unique ids, index links (I-14)
	$(NPM) run cases

home: ## Checks the built home pages: location, contacts, years, no phone or job sentence (I-11)
	$(NPM) run home

seo: ## Checks canonical, Open Graph, JSON-LD, sitemap.xml and robots.txt in dist/ (SITE_URL, BASE_PATH; I-17)
	BASE_PATH=$(BASE_PATH) $(NPM) run seo

axe: ## Runs axe on every page of dist/ in light and dark (needs Chrome)
	BASE_PATH=$(BASE_PATH) $(NPM) run axe

lighthouse: ## Runs Lighthouse CI on dist/ built with BASE_PATH=/ (needs Chrome)
	$(NPM) run lighthouse

domain: ## Checks the live custom domain: HTTPS, certificate and redirects (SITE_URL and PAGES_URL required)
	@test -n "$(SITE_URL)" -a -n "$(PAGES_URL)" || { echo "Usage: make domain SITE_URL=https://<domain> PAGES_URL=https://<user>.github.io/<repo>/"; exit 2; }
	node scripts/check-domain.mjs --site "$(SITE_URL)" --pages "$(PAGES_URL)"

verify: lint check test docs-lint photos ## Everything CI runs: builds and checks in both base path modes, axe and Lighthouse
	BASE_PATH=/ $(NPM) run build && BASE_PATH=/ $(NPM) run links
	$(NPM) run pairs && $(NPM) run cases && $(NPM) run home && BASE_PATH=/ $(NPM) run seo && BASE_PATH=/ $(NPM) run axe && $(NPM) run lighthouse
	BASE_PATH=/filipeoliveira-hub $(NPM) run build && BASE_PATH=/filipeoliveira-hub $(NPM) run links && BASE_PATH=/filipeoliveira-hub $(NPM) run seo

case-sample: ## Builds the draft sample case study into dist-drafts/ and checks its sections, links, pairs and axe (I-13)
	SHOW_DRAFTS=true OUT_DIR=./dist-drafts BASE_PATH=/ $(NPM) run build
	node scripts/check-case-sample.mjs dist-drafts
	BASE_PATH=/ node scripts/check-links.mjs dist-drafts && node scripts/check-pairs.mjs dist-drafts
	BASE_PATH=/ node scripts/check-axe.mjs dist-drafts

odp-sources: ## Checks that every open-data-platform file the case cites exists at the pinned commit (ODP_DIR, I-14)
	ODP_DIR=$(ODP_DIR) node scripts/check-odp-sources.mjs

diagrams: ## Regenerates the case diagrams into src/assets/diagrams/ (I-14, HUB-30)
	node scripts/diagrams/odp-case.mjs
	node scripts/diagrams/pro-cases.mjs

docs-lint: ## Checks the Markdown tables (no empty header)
	python3 scripts/check_markdown_tables.py

clean: ## Removes dist/, dist-drafts/, .astro/, .lighthouseci/ and WSL Chrome profiles (keeps node_modules)
	rm -rf dist dist-drafts .astro .lighthouseci ./C:*
