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
// The assets folder is .assets/ or ASSETS_DIR.
import { copyFileSync, mkdirSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HERO_PATH, HERO_SOURCE, POSTERS, VIDEOS, heroAvailability } from '../src/lib/hero.mjs';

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
  } catch (error) {
    console.error(`prepare-assets: ${error.message}`);
    process.exit(1);
  }
}
