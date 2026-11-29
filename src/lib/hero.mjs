// Hero video files (I-30, D-025): version 4 of the assets repository's
// brand/hero/flow/4/. The posters are tracked there and come with the deploy
// key checkout; the videos are in the private Release hero-flow-v4 and come
// with the ASSETS_RELEASE_TOKEN download. scripts/prepare-assets.mjs copies
// both into public/generated/hero/, which git ignores (D-021).
import { existsSync } from 'node:fs';
import { join } from 'node:path';

/** Folder of the hero files inside the assets checkout. */
export const HERO_SOURCE = 'brand/hero/flow/4';
/** Site path of the copied files, under public/. */
export const HERO_PATH = 'generated/hero';

const THEMES = ['light', 'dark'];

/** Frame 0 of each variant at each size: the LCP image and the still. */
export const POSTERS = THEMES.flatMap((t) => [
  ...['1080', '1440', '2160'].map((s) => `flow-landscape-${t}-${s}.webp`),
  ...['1080', '1440'].map((s) => `flow-portrait-${t}-${s}.webp`),
]);

/** Every video the Hero sources name, for both themes. */
export const VIDEOS = THEMES.flatMap((t) => [
  `flow-landscape-${t}-2160.av1.webm`,
  `flow-landscape-${t}-2160.hevc.mp4`,
  `flow-landscape-${t}-1440.av1.webm`,
  `flow-landscape-${t}-1440.hevc.mp4`,
  `flow-landscape-${t}-1080.h264.mp4`,
  `flow-portrait-${t}-1440.av1.webm`,
  `flow-portrait-${t}-1440.hevc.mp4`,
  `flow-portrait-${t}-1080.av1.webm`,
  `flow-portrait-${t}-1080.h264.mp4`,
]);

const all = (dir, files) => files.every((f) => existsSync(join(dir, f)));

/** Which complete sets are in `dir`. A partial set counts as absent. */
export function heroAvailability(dir) {
  return { posters: all(dir, POSTERS), videos: all(dir, VIDEOS) };
}
