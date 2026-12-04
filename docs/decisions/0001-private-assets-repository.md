# ADR-0001: Original photos in a private assets repository

| Field | Value |
| --- | --- |
| State | `approved` |
| Opened | 2026-11-17 |
| Decided | 2026-11-17 |
| Owner | Filipe |
| Index ID | D-021 |
| Related issues | I-03, I-04, I-11, I-30 |
| Supersedes | — |
| Superseded by | — |

## Context / problem

The home page uses a photo of Filipe (I-11). This repository is public, and a committed file stays in the history even after it is deleted. The photo was received as an attachment in the T3 thread and is not in any repository yet.

## Decision

This repository stays public and receives no photos or source images. The originals live in the private repository `FilipeOliveira94/filipeoliveira-hub-assets`, at web size (about 3000 px on the long side), not RAW; the home page photo is `photos/portrait.jpg`. The Actions workflow checks out that repository into `.assets/` with the `ASSETS_DEPLOY_KEY` secret, an ed25519 key registered as a read-only deploy key on the assets repository only, with `persist-credentials: false`. The step runs only when the secret exists (`HAS_ASSETS_KEY`). A script with `sharp` crops the originals into `src/assets/generated/`, and Astro generates AVIF/WebP. `.assets/` and `src/assets/generated/` are in `.gitignore`. Without the secret (a local build without access, a fork PR), the build finishes with a neutral placeholder. CI fails if a PR adds an image file to this repository.

The assets repository serves this site only. A deploy key is valid for a single repository, so separate repositories give the least privilege and independent owners. Private repositories cost nothing on GitHub's free plan.

## Alternatives considered

| Option | Pros | Cons | Why not |
| --- | --- | --- | --- |
| Private repository for this site only, fetched at build time (chosen) | The originals and their history stay private; this repository stays public and free | A second repository, a deploy key and a workflow step | — |
| Commit the photo to this repository | Simpler build | The original and every version are public in the history | Rejected |
| Git LFS | Stays in the same repository | Free quota of 1 GB of storage and 1 GB of bandwidth per month; every CI clone uses bandwidth; the files are still public in a public repository | Rejected |
| Make this repository private | A single repository | GitHub Pages on a private repository needs a paid plan | Rejected |
| An assets repository shared with other sites | One repository for all of them | The deploy key would give access to every site's photos | Rejected |

## Consequences and trade-offs

- The optimized photo is still public on the site, like any page image. What stays private is the original and its history.
- The Actions deploy does not write the generated site to a branch, so the optimized photo does not enter this repository's history either.
- Fork PRs do not get the secret and build with the placeholder.
- Work created: I-03 fetches the assets in the workflow (on PRs too); I-04 blocks images in PRs with `scripts/check-no-photos.mjs`; I-11 generates the photo with `scripts/prepare-assets.mjs`.
- Filipe's manual steps, before I-11:
  1. Create the private repository `FilipeOliveira94/filipeoliveira-hub-assets` and upload `photos/portrait.jpg`.
  2. Generate the key outside any repository: `ssh-keygen -t ed25519 -N "" -C filipeoliveira-hub-assets-deploy -f <temporary folder>/assets_key`.
  3. Register `assets_key.pub` as a deploy key of the assets repository, **without** "Allow write access".
  4. Store the private key as a secret: `gh secret set ASSETS_DEPLOY_KEY -R FilipeOliveira94/filipeoliveira-hub < <temporary folder>/assets_key`.
  5. Check that the key clones the assets repository and that a push is refused.
  6. Delete `assets_key` and `assets_key.pub` from disk.

## Addendum 2026-11-28 — hero videos (I-30)

The hero videos (D-025) are not in the assets repository's git: they are in its private Release `hero-flow-v4`, and a deploy key reaches only git. Filipe chose a fine-grained personal access token, scoped to `filipeoliveira-hub-assets` only with `Contents: read`, stored as the `ASSETS_RELEASE_TOKEN` secret. The workflow step "Fetch the hero videos" runs `gh release download` with it, only when both secrets exist, and sets the token on that step alone. The posters are tracked in the assets repository and come with the deploy key checkout.

`scripts/prepare-assets.mjs` copies complete sets of posters and videos into `public/generated/hero/`, which git ignores. Without them the build passes: the hero shows the poster, or a neutral background. With both secrets, `REQUIRE_HERO_ASSETS=true` makes a missing poster or video fail the build, so an expired token stops the deploy instead of publishing the hero without its video.

Alternatives considered: a public Release in this repository (no secret, but a second copy of the videos to keep in sync) and a GitHub App token (no expiry, too much setup for one download).

Filipe's manual steps:

1. Create a fine-grained token: resource owner FilipeOliveira94, "Only select repositories" → `filipeoliveira-hub-assets`, permission `Contents: read-only`, nothing else, with an expiry date.
2. `gh secret set ASSETS_RELEASE_TOKEN -R FilipeOliveira94/filipeoliveira-hub` and paste the token.
3. Renew it before it expires; a lapsed token fails the build with "Fetch the hero videos".

## Addendum 2026-12-04 — CV PDF (HUB-55, D-031)

Filipe's CV PDFs follow the same path as the photos: they live in the assets repository's `cv/` folder (`filipe-oliveira-cv-pt.pdf`, `filipe-oliveira-cv-en.pdf`), come with the deploy key checkout, and `scripts/prepare-assets.mjs` copies them into `public/cv/`, which git ignores. So every earlier version, and any version with a phone number or client detail, stays out of this public repository's history.

Unlike the photos, each file is pinned by its SHA-256 in `src/lib/cv.mjs`, and a file that is not the pinned one fails the build with or without the key. Without the pin, a CV changed in the assets repository would reach the site at the next deploy (the weekly rebuild included) with no review here. With the deploy key, `REQUIRE_CV=true` makes a missing file fail the build and `check-home --require-cv` requires each page's CV link and file. Without the key, the site has no CV link.

Alternative considered: commit the PDFs in this repository's `public/`. Simpler, and forks build with the CV, but every version would stay public in the history, and a PDF with an embedded photo would bypass the photo guard, which checks image files only.

## Evidence / validation

On 2026-11-17, in this checkout, `git ls-files` listed no image, and `git log --all --diff-filter=A` for jpg, jpeg, png, webp, avif, heic, gif and tif returned nothing: there is no history to rewrite. Nothing has been built yet; the implementation evidence goes into `docs/status-log.md` in I-03, I-04 and I-11.

The same model is already validated in the `dra-victoria-laufer` repository (its ADR-0010).

## Revisit when

The deploy key can no longer stay read-only and limited to the assets repository, or the visibility of either repository changes.
