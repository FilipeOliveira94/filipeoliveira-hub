// Copies the private assets the build uses into gitignored folders (D-021).
// Runs before `astro build` and `astro dev` (npm pre-scripts).
//
// I-30: the hero posters and videos, from <assets>/brand/hero/flow/4/ to
// public/generated/hero/. Only complete sets are copied, so the Hero never
// names a missing file. Without the assets (a fork PR, a local build without
// access) it writes nothing and exits 0; the Hero then shows the poster or a
// neutral background. With REQUIRE_HERO_ASSETS=true (CI with both secrets) an
// incomplete set fails the build, so an expired token is not silent.
//
// I-11: the four photos of the home page grid, from <assets>/photos/ to
// src/assets/generated/photos/ as squares (src/lib/photos.mjs). Only the
// complete set is used; without it the grid shows neutral tiles. With
// REQUIRE_PHOTOS=true (CI with the deploy key) a missing photo fails the build.
//
// HUB-55: the PT and EN CV PDFs, from <assets>/cv/ to public/cv/ (D-031).
// Only both files are used, and each must match its SHA-256 pin in
// src/lib/cv.mjs: any other file fails the build, local or in CI. Without them
// the site has no CV link. With REQUIRE_CV=true (CI with the deploy key) a
// missing file fails the build.
//
// The assets folder is .assets/ or ASSETS_DIR.
import { copyFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { HERO_PATH, HERO_SOURCE, POSTERS, VIDEOS, heroAvailability } from '../src/lib/hero.mjs';
import { PHOTOS, PHOTOS_OUT, PHOTO_SIDE, missingPhotos } from '../src/lib/photos.mjs';
import { CV, CV_PATH, CV_SOURCE, sha256 } from '../src/lib/cv.mjs';

/**
 * Replaces `outDir` with the complete hero sets found in `assetsDir`.
 * Returns which sets were copied.
 */
export function prepareAssets({ assetsDir, outDir, require = false }) {
  const source = join(assetsDir, HERO_SOURCE);
  const found = heroAvailability(source);
  if (require && !found.posters) throw new Error(`hero posters missing or incomplete in ${source}`);
  if (require && !found.videos) throw new Error(`hero videos missing or incomplete in ${source}`);

  rmSync(outDir, { recursive: true, force: true });
  const files = [...(found.posters ? POSTERS : []), ...(found.videos ? VIDEOS : [])];
  if (files.length) mkdirSync(outDir, { recursive: true });
  for (const name of files) copyFileSync(join(source, name), join(outDir, name));
  return found;
}

/**
 * Replaces `outDir` with a PHOTO_SIDE square of each photo in PHOTOS, cut at
 * its `y`. Returns whether the complete set was found.
 */
export async function preparePhotos({ assetsDir, outDir, require = false }) {
  const missing = missingPhotos(assetsDir);
  if (require && missing.length) throw new Error(`photos missing in ${assetsDir}: ${missing.join(', ')}`);
  rmSync(outDir, { recursive: true, force: true });
  if (missing.length) return false;
  mkdirSync(outDir, { recursive: true });
  for (const photo of PHOTOS) {
    const image = sharp(join(assetsDir, photo.source)).rotate();
    const { width, height, orientation } = await image.metadata();
    const [w, h] = orientation >= 5 ? [height, width] : [width, height];
    const side = Math.min(w, h);
    await sharp(await image.toBuffer())
      .extract({ left: Math.round((w - side) / 2), top: Math.round((h - side) * photo.y), width: side, height: side })
      .resize(PHOTO_SIDE, PHOTO_SIDE)
      .jpeg({ quality: 90, mozjpeg: true })
      .toFile(join(outDir, `${photo.name}.jpg`));
  }
  return true;
}

/**
 * Replaces `outDir` with both CV files of `cv`, after checking each against its
 * pin. Returns whether they were copied. A file that is not the pinned one
 * always throws, so an unreviewed CV is never published.
 */
export function prepareCv({ assetsDir, outDir, require = false, cv = CV }) {
  const source = join(assetsDir, CV_SOURCE);
  const files = Object.values(cv);
  const missing = files.filter(({ file }) => !existsSync(join(source, file))).map(({ file }) => file);
  if (require && missing.length) throw new Error(`CV missing in ${source}: ${missing.join(', ')}`);
  rmSync(outDir, { recursive: true, force: true });
  for (const { file, sha256: pin } of files) {
    if (missing.includes(file)) continue;
    const found = sha256(join(source, file));
    if (found !== pin) throw new Error(`CV ${file} is not the approved file: sha256 ${found}, src/lib/cv.mjs pins ${pin}`);
  }
  if (missing.length) return false;
  mkdirSync(outDir, { recursive: true });
  for (const { file } of files) copyFileSync(join(source, file), join(outDir, file));
  return true;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const assetsDir = resolve(root, process.env.ASSETS_DIR || '.assets');
  try {
    const found = prepareAssets({
      assetsDir,
      outDir: join(root, 'public', HERO_PATH),
      require: process.env.REQUIRE_HERO_ASSETS === 'true',
    });
    console.log(`prepare-assets: hero posters ${found.posters ? 'copied' : 'absent'}, videos ${found.videos ? 'copied' : 'absent'}`);
    const photos = await preparePhotos({
      assetsDir,
      outDir: join(root, PHOTOS_OUT),
      require: process.env.REQUIRE_PHOTOS === 'true',
    });
    console.log(`prepare-assets: home photos ${photos ? 'prepared' : 'absent or incomplete'}`);
    const cv = prepareCv({ assetsDir, outDir: join(root, 'public', CV_PATH), require: process.env.REQUIRE_CV === 'true' });
    console.log(`prepare-assets: CV ${cv ? 'copied (pinned files)' : 'absent or incomplete'}`);
  } catch (error) {
    console.error(`prepare-assets: ${error.message}`);
    process.exit(1);
  }
}
