import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { prepareAssets, prepareCv, preparePhotos } from './prepare-assets.mjs';
import { HERO_SOURCE, POSTERS, VIDEOS, heroAvailability } from '../src/lib/hero.mjs';
import { PHOTOS, PHOTO_SIDE } from '../src/lib/photos.mjs';
import { CV_SOURCE, cvAvailable, sha256 } from '../src/lib/cv.mjs';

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

// I-11: the photo grid (D-021). Real images, made with sharp, stand in for the photos.
async function fakePhotos(sources) {
  const assets = tempDir();
  mkdirSync(join(assets, 'photos'), { recursive: true });
  for (const source of sources) {
    await sharp({ create: { width: 1500, height: 2000, channels: 3, background: '#c8c0b0' } })
      .jpeg()
      .toFile(join(assets, source));
  }
  return assets;
}

test('without the photos, nothing is written and it passes', async () => {
  const out = join(tempDir(), 'photos');
  assert.equal(await preparePhotos({ assetsDir: join(tempDir(), 'missing'), outDir: out }), false);
  assert.equal(existsSync(out), false);
});

test('the four photos become squares, named after the grid entries', async () => {
  const out = join(tempDir(), 'photos');
  assert.equal(await preparePhotos({ assetsDir: await fakePhotos(PHOTOS.map((p) => p.source)), outDir: out }), true);
  assert.deepEqual(readdirSync(out).sort(), PHOTOS.map((p) => `${p.name}.jpg`).sort());
  for (const name of readdirSync(out)) {
    const meta = await sharp(join(out, name)).metadata();
    assert.deepEqual([meta.width, meta.height], [PHOTO_SIDE, PHOTO_SIDE]);
  }
});

test('an incomplete set is not used, and a stale copy is removed', async () => {
  const out = join(tempDir(), 'photos');
  await preparePhotos({ assetsDir: await fakePhotos(PHOTOS.map((p) => p.source)), outDir: out });
  assert.equal(await preparePhotos({ assetsDir: await fakePhotos([PHOTOS[0].source]), outDir: out }), false);
  assert.equal(existsSync(out), false);
});

test('with require, a missing photo fails the build and names it', async () => {
  const out = join(tempDir(), 'photos');
  const assets = await fakePhotos(PHOTOS.slice(0, 3).map((p) => p.source));
  await assert.rejects(preparePhotos({ assetsDir: assets, outDir: out, require: true }), /photos missing.*stage\.jpg/);
});

// CV (HUB-55, D-031): a fake pin table, so the tests do not depend on the real files.
function hex(text) {
  const file = join(tempDir(), 'f');
  writeFileSync(file, text);
  return sha256(file);
}
const FAKE_CV = { 'pt-BR': { file: 'cv-pt.pdf', sha256: hex('pt') }, en: { file: 'cv-en.pdf', sha256: hex('en') } };

function fakeCv(files) {
  const assets = tempDir();
  mkdirSync(join(assets, CV_SOURCE), { recursive: true });
  for (const [name, text] of Object.entries(files)) writeFileSync(join(assets, CV_SOURCE, name), text);
  return assets;
}

test('the approved CV files are copied, both of them', () => {
  const out = join(tempDir(), 'cv');
  assert.equal(prepareCv({ assetsDir: fakeCv({ 'cv-pt.pdf': 'pt', 'cv-en.pdf': 'en' }), outDir: out, cv: FAKE_CV }), true);
  assert.deepEqual(readdirSync(out).sort(), ['cv-en.pdf', 'cv-pt.pdf']);
  assert.equal(cvAvailable(out, FAKE_CV), true);
});

test('without the CV, nothing is written and it passes; a stale copy is removed', () => {
  const out = join(tempDir(), 'cv');
  prepareCv({ assetsDir: fakeCv({ 'cv-pt.pdf': 'pt', 'cv-en.pdf': 'en' }), outDir: out, cv: FAKE_CV });
  assert.equal(prepareCv({ assetsDir: join(tempDir(), 'missing'), outDir: out, cv: FAKE_CV }), false);
  assert.equal(existsSync(out), false);
  assert.equal(cvAvailable(out, FAKE_CV), false);
});

test('one CV alone is not used, so neither language links a missing file', () => {
  const out = join(tempDir(), 'cv');
  assert.equal(prepareCv({ assetsDir: fakeCv({ 'cv-pt.pdf': 'pt' }), outDir: out, cv: FAKE_CV }), false);
  assert.equal(existsSync(out), false);
});

test('a CV that is not the pinned file fails, with or without require', () => {
  const out = join(tempDir(), 'cv');
  const assets = fakeCv({ 'cv-pt.pdf': 'pt with a phone', 'cv-en.pdf': 'en' });
  assert.throws(() => prepareCv({ assetsDir: assets, outDir: out, cv: FAKE_CV }), /cv-pt\.pdf is not the approved file/);
  assert.throws(() => prepareCv({ assetsDir: assets, outDir: out, cv: FAKE_CV, require: true }), /not the approved file/);
  assert.equal(existsSync(out), false);
});

test('with require, a missing CV fails the build and names it', () => {
  const out = join(tempDir(), 'cv');
  assert.throws(() => prepareCv({ assetsDir: fakeCv({ 'cv-pt.pdf': 'pt' }), outDir: out, cv: FAKE_CV, require: true }), /CV missing.*cv-en\.pdf/);
});
