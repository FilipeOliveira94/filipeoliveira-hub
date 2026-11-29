import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { CAREER_START, yearsSince } from './years.ts';

test('yearsSince turns on the anniversary (I-09 acceptance)', () => {
  assert.equal(yearsSince(CAREER_START, '2026-08-31'), 6);
  assert.equal(yearsSince(CAREER_START, '2026-09-01'), 7);
  assert.equal(yearsSince(CAREER_START, '2026-11-15'), 7);
});

test('yearsSince edges', () => {
  assert.equal(yearsSince(CAREER_START, CAREER_START), 0);
  assert.equal(yearsSince(CAREER_START, '2019-01-01'), 0);
  assert.equal(yearsSince(CAREER_START, '2027-08-31'), 7);
  assert.equal(yearsSince('2020-02-29', '2021-02-28'), 0);
  assert.equal(yearsSince('2020-02-29', '2021-03-01'), 1);
});

test('yearsSince reads a Date in local time', () => {
  assert.equal(yearsSince(CAREER_START, new Date(2026, 7, 31, 23, 59)), 6);
  assert.equal(yearsSince(CAREER_START, new Date(2026, 8, 1, 0, 0)), 7);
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
