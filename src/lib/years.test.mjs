import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { DATA_START, DE_START, yearsSince } from './years.ts';

// D-030 (HUB-54): data roles since 2020-09 (BI intern), data engineering since
// 2022-01 (Data Lead), both from the CV.
test('the two career starts come from the CV (D-030)', () => {
  assert.equal(DATA_START, '2020-09-01');
  assert.equal(DE_START, '2022-01-01');
  assert.equal(yearsSince(DATA_START, '2026-12-04'), 6);
  assert.equal(yearsSince(DE_START, '2026-12-04'), 4);
});

test('yearsSince turns on the anniversary (I-09 acceptance)', () => {
  assert.equal(yearsSince(DATA_START, '2027-08-31'), 6);
  assert.equal(yearsSince(DATA_START, '2027-09-01'), 7);
  assert.equal(yearsSince(DE_START, '2026-12-31'), 4);
  assert.equal(yearsSince(DE_START, '2027-01-01'), 5);
});

test('yearsSince edges', () => {
  assert.equal(yearsSince(DATA_START, DATA_START), 0);
  assert.equal(yearsSince(DATA_START, '2020-01-01'), 0);
  assert.equal(yearsSince('2020-02-29', '2021-02-28'), 0);
  assert.equal(yearsSince('2020-02-29', '2021-03-01'), 1);
});

test('yearsSince reads a Date in local time', () => {
  assert.equal(yearsSince(DE_START, new Date(2026, 11, 31, 23, 59)), 4);
  assert.equal(yearsSince(DE_START, new Date(2027, 0, 1, 0, 0)), 5);
});

test('yearsSince rejects a malformed date', () => {
  assert.throws(() => yearsSince('01/09/2019', '2026-09-01'), /YYYY-MM-DD/);
});

// D-009: the number of years is never written by hand in content or pages.
const HAND_WRITTEN = /\b\d+\+?\s*(anos|years)\b/i;

function filesUnder(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });
}

test('no hand-written years count in content, pages, components or i18n', () => {
  const root = new URL('..', import.meta.url).pathname;
  const dirs = ['content', 'pages', 'components', 'i18n', 'layouts'].map((d) => join(root, d));
  const hits = dirs
    .flatMap(filesUnder)
    .filter((file) => !file.endsWith('.test.mjs'))
    .filter((file) => HAND_WRITTEN.test(readFileSync(file, 'utf8')));
  assert.deepEqual(hits, []);
});
