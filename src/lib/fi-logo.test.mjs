import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LOGO_FRAME, PALETTE, gridRects } from '../assets/brand/fi-grid.mjs';
import { activityLabel, hasActivity, logoLevels, logoMarkup, logoParts } from './fi-logo.mjs';
import { t } from '../i18n/ui.ts';

const logo = readFileSync(new URL('../assets/brand/logo/fi-logo-light.svg', import.meta.url), 'utf8');

test('the fixed frame drawn with fi-grid.mjs is the published logo grid', () => {
  const grid = logo.match(/<g>(.*?)<\/g>/)[1];
  assert.equal(gridRects(LOGO_FRAME, { fill: (tone) => PALETTE.light[tone] }), grid);
});

test('the wordmark keeps its paths and uses the theme tokens', () => {
  const { viewBox, wordmark } = logoParts(logo);
  assert.equal(viewBox, '0 0 307.94 80.8');
  assert.equal((wordmark.match(/<path/g) ?? []).length, (logo.match(/<path/g) ?? []).length);
  assert.doesNotMatch(wordmark, /fill="#/);
  assert.match(wordmark, /var\(--fi-ink\)/);
  assert.match(wordmark, /var\(--fi-muted\)/);
});

test('the EN lockup has the same grid and themed wordmark, with the EN tagline (I-17)', () => {
  const en = readFileSync(new URL('../assets/brand/logo/fi-logo-light-en.svg', import.meta.url), 'utf8');
  assert.equal(en.match(/<g>(.*?)<\/g>/)[1], logo.match(/<g>(.*?)<\/g>/)[1]);
  assert.match(en, /aria-label="Filipe Oliveira, Data &amp; Software Engineer"/);
  const { viewBox, wordmark } = logoParts(en);
  assert.match(viewBox, /^0 0 [\d.]+ 80\.8$/);
  assert.doesNotMatch(wordmark, /fill="#/);
});

test('without activity the logo is the fixed frame', () => {
  assert.deepEqual(logoLevels(null), LOGO_FRAME);
  assert.deepEqual(logoLevels({ today: '2026-11-28', daily: {}, commits: 0, prs: 0 }), LOGO_FRAME);
  assert.equal(hasActivity(null), false);
  assert.equal(hasActivity({ commits: 0, prs: 0 }), false);
});

test('real activity changes the grid and keeps the dot and the letter floor', () => {
  const levels = logoLevels({ today: '2026-11-28', daily: { '2026-11-27': 5, '2026-10-20': 1 }, commits: 6, prs: 0 });
  assert.notDeepEqual(levels, LOGO_FRAME);
  assert.equal(levels['5,0'], 'dot');
  assert.equal(levels['5,5'], 'l4'); // Friday 27 Nov is in the i
  assert.equal(levels['0,0'], 'l2'); // a letter cell without activity stays at the floor
  const markup = logoMarkup(levels, logoParts(logo).wordmark);
  assert.equal((markup.match(/<rect/g) ?? []).length, 42);
  assert.match(markup, /fill="var\(--fi-dot\)"/);
});

test('the text alternative counts commits and PRs in both languages', () => {
  assert.equal(
    activityLabel(t('pt-BR').activity, { commits: 1, prs: 3 }),
    'Grade Fi: 1 commit e 3 PRs em repositórios públicos do GitHub nas últimas 6 semanas',
  );
  assert.equal(
    activityLabel(t('en').activity, { commits: 12, prs: 1 }),
    'Fi grid: 12 commits and 1 PR in public GitHub repositories in the last 6 weeks',
  );
});

test('the copy of fi-grid.mjs matches the assets repository', { skip: !process.env.ASSETS_DIR && !existsSync('.assets') }, () => {
  const source = join(process.env.ASSETS_DIR || '.assets', 'brand', 'fi-grid.mjs');
  assert.equal(readFileSync(new URL('../assets/brand/fi-grid.mjs', import.meta.url), 'utf8'), readFileSync(source, 'utf8'));
});
