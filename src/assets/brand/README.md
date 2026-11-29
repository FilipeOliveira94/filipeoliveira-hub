# Brand files

Copied unchanged from the private `filipeoliveira-hub-assets` repository, `brand/` at commit `358a354` (D-023). Edit them there and copy them again; do not edit them here.

| File | Source in the assets repository |
| --- | --- |
| `tokens.css` | `brand/tokens.css` (the `--fi-*` colors, light and dark) |
| `logo/fi-{logo,mark}-{light,dark}.svg` | `brand/logo/` |
| `fi-grid.mjs` | `brand/fi-grid.mjs` (grid geometry, fixed frame and `levelsFromCounts()`; copied in I-31 and checked against the source by `src/lib/fi-logo.test.mjs` when the assets are present) |
| `fonts/urbanist-latin-{500,700}-normal.woff2`, `fonts/OFL.txt` | `brand/fonts/` (Urbanist, SIL Open Font License) |
| `public/favicon.ico`, `public/icon-192-rounded.png`, `public/apple-touch-icon-rounded.png` | `brand/favicon/` (the rounded dark box icons; Filipe preferred them to the transparent `favicon.svg`) |

Only these places may hold image files (D-027); `scripts/check-no-photos.mjs` enforces it.
