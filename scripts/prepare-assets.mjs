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
// I-11: the portrait, from <assets>/photos/ to src/assets/generated/portrait.png
// (src/lib/portrait.mjs). The cutout without background is preferred; its
// transparent margin is trimmed. Without a source it writes nothing and the
// home page shows a neutral placeholder. With REQUIRE_PHOTO=true (CI with the
// deploy key) a missing portrait fails the build.
//
// The assets folder is .assets/ or ASSETS_DIR.
import { copyFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { HERO_PATH, HERO_SOURCE, POSTERS, VIDEOS, heroAvailability } from '../src/lib/hero.mjs';
import { PORTRAIT_OUT, PORTRAIT_WIDTH, portraitSource } from '../src/lib/portrait.mjs';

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
 * Replaces `outFile` with the portrait found in `assetsDir`, trimmed of any
 * transparent margin and resized to PORTRAIT_WIDTH. Returns the source used,
 * or null when there is none.
 */
export async function preparePortrait({ assetsDir, outFile, require = false }) {
  const source = portraitSource(assetsDir);
  if (require && !source) throw new Error(`portrait missing in ${join(assetsDir, 'photos')}`);
  rmSync(outFile, { force: true });
  if (!source) return null;
  mkdirSync(dirname(outFile), { recursive: true });
  const image = sharp(source).rotate();
  const { hasAlpha } = await image.metadata();
  // A cutout: trim the transparent edges (the top-left pixel is transparent).
  const trimmed = hasAlpha ? sharp(await image.trim({ threshold: 0 }).png().toBuffer()) : image;
  await trimmed.resize({ width: PORTRAIT_WIDTH }).png({ compressionLevel: 9 }).toFile(outFile);
  return source;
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
    const portrait = await preparePortrait({
      assetsDir,
      outFile: join(root, PORTRAIT_OUT),
      require: process.env.REQUIRE_PHOTO === 'true',
    });
    console.log(`prepare-assets: portrait ${portrait ? `from ${portrait.slice(assetsDir.length + 1)}` : 'absent'}`);
  } catch (error) {
    console.error(`prepare-assets: ${error.message}`);
    process.exit(1);
  }
}
