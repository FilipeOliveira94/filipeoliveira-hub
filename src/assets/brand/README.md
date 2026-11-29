# Brand files

Copied unchanged from the private `filipeoliveira-hub-assets` repository, `brand/` at commit `358a354` (D-023). Edit them there and copy them again; do not edit them here.

| File | Source in the assets repository |
| --- | --- |
| `tokens.css` | `brand/tokens.css` (the `--fi-*` colors, light and dark) |
| `logo/fi-{logo,mark}-{light,dark}.svg` | `brand/logo/` |
| `logo/fi-logo-{light,dark}-en.svg` | `brand/logo/`, the EN lockups with the D-022 tagline "Data & Software Engineer" (assets PR #10, branch `feat/en-logo-lockup` at `65d3c64`; copied in I-17 for the `/en/` header and the EN Open Graph image) |
| `fi-grid.mjs` | `brand/fi-grid.mjs` (grid geometry, fixed frame and `levelsFromCounts()`; copied in I-31 and checked against the source by `src/lib/fi-logo.test.mjs` when the assets are present) |
| `fonts/urbanist-latin-{500,700}-normal.woff2`, `fonts/OFL.txt` | `brand/fonts/` (Urbanist, SIL Open Font License) |
| `public/favicon.ico`, `public/icon-192-rounded.png`, `public/apple-touch-icon-rounded.png` | `brand/favicon/` (the rounded dark box icons; Filipe preferred them to the transparent `favicon.svg`) |

Only these places may hold image files (D-027); `scripts/check-no-photos.mjs` enforces it.
