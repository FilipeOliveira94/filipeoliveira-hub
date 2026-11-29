// Filipe's portrait for the home page (I-11, D-021). The originals live in the
// private assets repository; scripts/prepare-assets.mjs turns the first one it
// finds into PORTRAIT_OUT, which git ignores, and the home page imports it.
import { existsSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Sources inside the assets checkout, in order of preference: the cutout with
 * the background removed (Filipe, I-11), then the original photo.
 */
export const PORTRAIT_SOURCES = ['photos/portrait-cutout.png', 'photos/portrait.jpg'];

/** The prepared file, relative to the repository root. */
export const PORTRAIT_OUT = 'src/assets/generated/portrait.png';

/** Width of the prepared file: the page shows it at up to 22rem, so 2x and a bit more. */
export const PORTRAIT_WIDTH = 960;

/** The first portrait source present in `assetsDir`, or null. */
export function portraitSource(assetsDir) {
  const name = PORTRAIT_SOURCES.find((n) => existsSync(join(assetsDir, n)));
  return name ? join(assetsDir, name) : null;
}
