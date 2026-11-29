// The four photos of the home page grid (I-11, D-021), in grid order. The
// originals live in the private assets repository; scripts/prepare-assets.mjs
// crops each into a square in PHOTOS_OUT, which git ignores, and the home page
// imports them. `y` places the square in the photo's vertical slack (0 top,
// 1 bottom), chosen by looking at each photo.
import { existsSync } from 'node:fs';
import { join } from 'node:path';

export const PHOTOS = [
  { name: 'portrait', source: 'photos/portrait.jpg', y: 0.6 },
  { name: 'dnc-conference-2022', source: 'photos/dnc-conference-2022.jpg', y: 0.4 },
  { name: 'dunes', source: 'photos/dunes.jpg', y: 0.6 },
  { name: 'stage', source: 'photos/stage.jpg', y: 0.15 },
];

/** Folder of the prepared squares, relative to the repository root. */
export const PHOTOS_OUT = 'src/assets/generated/photos';

/** Side of each prepared square: a tile is at most 12rem wide, so 2x and more. */
export const PHOTO_SIDE = 800;

/** The sources missing from `assetsDir`; an empty list means the set is complete. */
export function missingPhotos(assetsDir) {
  return PHOTOS.filter((p) => !existsSync(join(assetsDir, p.source))).map((p) => p.source);
}
