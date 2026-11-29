import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { prepareAssets, preparePortrait } from './prepare-assets.mjs';
import { HERO_SOURCE, POSTERS, VIDEOS, heroAvailability } from '../src/lib/hero.mjs';
import { PORTRAIT_WIDTH } from '../src/lib/portrait.mjs';

function tempDir() {
  return mkdtempSync(join(tmpdir(), 'prepare-assets-'));
}

function fakeAssets(files) {
  const assets = tempDir();
  const flow = join(assets, HERO_SOURCE);
  mkdirSync(flow, { recursive: true });
  for (const name of files) writeFileSync(join(flow, name), name);
  return assets;
}

test('the hero file lists match the v4 Release and posters (I-30)', () => {
  assert.equal(POSTERS.length, 10);
  assert.equal(VIDEOS.length, 18);
  assert.equal(new Set([...POSTERS, ...VIDEOS]).size, 28);
});

test('without the assets directory, nothing is written and it passes', () => {
  const out = join(tempDir(), 'hero');
  const result = prepareAssets({ assetsDir: join(tempDir(), 'missing'), outDir: out });
  assert.deepEqual(result, { posters: false, videos: false });
  assert.equal(existsSync(out), false);
  assert.deepEqual(heroAvailability(out), { posters: false, videos: false });
});

test('with every poster and video, exactly those files are copied', () => {
  const assets = fakeAssets([...POSTERS, ...VIDEOS, 'preview.html', 'compare.html']);
  const out = join(tempDir(), 'hero');
  const result = prepareAssets({ assetsDir: assets, outDir: out });
  assert.deepEqual(result, { posters: true, videos: true });
  assert.deepEqual(readdirSync(out).sort(), [...POSTERS, ...VIDEOS].sort());
  assert.deepEqual(heroAvailability(out), { posters: true, videos: true });
});

test('posters without the videos (no Release token) give the still hero', () => {
  const assets = fakeAssets(POSTERS);
  const out = join(tempDir(), 'hero');
  const result = prepareAssets({ assetsDir: assets, outDir: out });
  assert.deepEqual(result, { posters: true, videos: false });
  assert.deepEqual(readdirSync(out).sort(), [...POSTERS].sort());
});

test('an incomplete set is not used, so no source points to a missing file', () => {
  const assets = fakeAssets([...POSTERS.slice(1), ...VIDEOS.slice(1)]);
  const out = join(tempDir(), 'hero');
  assert.deepEqual(prepareAssets({ assetsDir: assets, outDir: out }), { posters: false, videos: false });
  assert.equal(existsSync(out), false);
});

test('a stale copy from an earlier run is removed', () => {
  const out = join(tempDir(), 'hero');
  prepareAssets({ assetsDir: fakeAssets([...POSTERS, ...VIDEOS]), outDir: out });
  prepareAssets({ assetsDir: join(tempDir(), 'missing'), outDir: out });
  assert.equal(existsSync(out), false);
});

test('with require, an incomplete set fails instead of degrading silently', () => {
  const out = join(tempDir(), 'hero');
  assert.throws(() => prepareAssets({ assetsDir: fakeAssets(POSTERS), outDir: out, require: true }), /hero videos/);
  assert.throws(() => prepareAssets({ assetsDir: join(tempDir(), 'missing'), outDir: out, require: true }), /hero posters/);
  assert.deepEqual(
    prepareAssets({ assetsDir: fakeAssets([...POSTERS, ...VIDEOS]), outDir: out, require: true }),
    { posters: true, videos: true },
  );
});

// I-11: the portrait (D-021). Real images, made with sharp, stand in for the photo.

async function fakePhotos(files) {
  const assets = tempDir();
  mkdirSync(join(assets, 'photos'), { recursive: true });
  for (const [name, image] of Object.entries(files)) await image.toFile(join(assets, 'photos', name));
  return assets;
}

/** 1500×2000 like the original, transparent except a block from y=400 down. */
const cutout = () =>
  sharp({ create: { width: 1500, height: 2000, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: { create: { width: 1000, height: 1600, channels: 4, background: '#1f6f5c' } }, left: 250, top: 400 }])
    .png();
const photo = () => sharp({ create: { width: 1500, height: 2000, channels: 3, background: '#c8c0b0' } }).jpeg();

test('without a portrait, nothing is written and it passes', async () => {
  const out = join(tempDir(), 'generated', 'portrait.png');
  assert.equal(await preparePortrait({ assetsDir: join(tempDir(), 'missing'), outFile: out }), null);
  assert.equal(existsSync(out), false);
});

test('the cutout wins over the photo, and its transparent margin is trimmed', async () => {
  const assets = await fakePhotos({ 'portrait-cutout.png': cutout(), 'portrait.jpg': photo() });
  const out = join(tempDir(), 'generated', 'portrait.png');
  assert.match(await preparePortrait({ assetsDir: assets, outFile: out }), /portrait-cutout\.png$/);
  const meta = await sharp(out).metadata();
  assert.equal(meta.hasAlpha, true);
  assert.equal(meta.width, PORTRAIT_WIDTH);
  assert.equal(meta.height, Math.round((PORTRAIT_WIDTH * 1600) / 1000));
});

test('without the cutout, the photo is used as it is, resized', async () => {
  const assets = await fakePhotos({ 'portrait.jpg': photo() });
  const out = join(tempDir(), 'generated', 'portrait.png');
  assert.match(await preparePortrait({ assetsDir: assets, outFile: out }), /portrait\.jpg$/);
  const meta = await sharp(out).metadata();
  assert.deepEqual([meta.width, meta.height], [PORTRAIT_WIDTH, 1280]);
});

test('a stale portrait is removed when the source is gone', async () => {
  const out = join(tempDir(), 'generated', 'portrait.png');
  await preparePortrait({ assetsDir: await fakePhotos({ 'portrait.jpg': photo() }), outFile: out });
  await preparePortrait({ assetsDir: join(tempDir(), 'missing'), outFile: out });
  assert.equal(existsSync(out), false);
});

test('with require, a missing portrait fails the build', async () => {
  const out = join(tempDir(), 'generated', 'portrait.png');
  await assert.rejects(preparePortrait({ assetsDir: join(tempDir(), 'missing'), outFile: out, require: true }), /portrait missing/);
});
