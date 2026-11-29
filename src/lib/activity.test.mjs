import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { countsFromDays, dateIn, parseContributions, readActivity, windowStart } from './activity.mjs';
import { run } from '../../scripts/fetch-activity.mjs';

test('the window opens on the Sunday five weeks before the current week', () => {
  assert.equal(windowStart('2026-11-28'), '2026-10-18'); // Saturday
  assert.equal(windowStart('2026-11-22'), '2026-10-18'); // Sunday
  assert.equal(windowStart('2026-11-29'), '2026-10-25'); // next Sunday shifts it
  assert.equal(windowStart('2026-03-03'), '2026-01-25'); // across a month and year
});

test('days map to columns (weeks) and rows (weekdays)', () => {
  const counts = countsFromDays(
    {
      '2026-10-17': 9, // before the window
      '2026-10-18': 1, // first Sunday
      '2026-10-24': 2, // first Saturday
      '2026-11-22': 3, // current week's Sunday
      '2026-11-28': 4, // today
      '2026-11-29': 5, // after today
      '2026-11-01': 0,
    },
    '2026-11-28',
  );
  assert.deepEqual(counts, { '0,0': 1, '0,6': 2, '5,0': 3, '5,6': 4 });
});

test('dates are read on the São Paulo calendar', () => {
  assert.equal(dateIn('2026-11-28T02:30:00Z'), '2026-11-27');
  assert.equal(dateIn('2026-11-28T03:30:00Z'), '2026-11-28');
});

const response = {
  data: {
    user: {
      contributionsCollection: {
        commitContributionsByRepository: [
          {
            repository: { isPrivate: false },
            contributions: { nodes: [{ occurredAt: '2026-11-27T08:00:00Z', commitCount: 3 }, { occurredAt: '2026-11-26T08:00:00Z', commitCount: 1 }] },
          },
          { repository: { isPrivate: true }, contributions: { nodes: [{ occurredAt: '2026-11-27T08:00:00Z', commitCount: 50 }] } },
        ],
        pullRequestContributions: {
          nodes: [
            { occurredAt: '2026-11-28T01:00:00Z', pullRequest: { repository: { isPrivate: false } } },
            { occurredAt: '2026-11-28T15:00:00Z', pullRequest: { repository: { isPrivate: true } } },
          ],
        },
      },
    },
  },
};

test('parses public commits and PRs and drops private repositories', () => {
  assert.deepEqual(parseContributions(response), { daily: { '2026-11-27': 4, '2026-11-26': 1 }, commits: 4, prs: 1 });
});

test('a response without the collection is an error', () => {
  assert.throws(() => parseContributions({ data: { user: null } }));
  assert.throws(() => parseContributions({ errors: [{ message: 'x' }] }));
});

const tempFile = () => join(mkdtempSync(join(tmpdir(), 'activity-')), 'out', 'activity.json');
const quiet = () => {};

test('fetch-activity writes the file on success', async () => {
  const out = tempFile();
  const fetchImpl = async (_url, init) => {
    assert.match(init.headers.authorization, /^bearer t$/);
    const { variables } = JSON.parse(init.body);
    assert.deepEqual(variables, {
      login: 'FilipeOliveira94',
      from: '2026-10-18T00:00:00-03:00',
      to: '2026-11-28T23:59:59-03:00',
      after: null,
      commits: true,
    });
    return { ok: true, json: async () => response };
  };
  await run({ token: 't', out, now: new Date('2026-11-28T15:00:00Z'), fetchImpl, log: quiet });
  const saved = JSON.parse(readFileSync(out, 'utf8'));
  assert.equal(saved.today, '2026-11-28');
  assert.equal(saved.commits, 4);
  assert.deepEqual(readActivity(out), saved);
});

test('fetch-activity follows the PR pages', async () => {
  const out = tempFile();
  const pr = (day) => ({ occurredAt: `2026-11-${day}T15:00:00Z`, pullRequest: { repository: { isPrivate: false } } });
  const seen = [];
  const fetchImpl = async (_url, init) => {
    const { variables } = JSON.parse(init.body);
    seen.push([variables.after, variables.commits]);
    const last = variables.after === 'c1';
    const collection = {
      pullRequestContributions: { pageInfo: { hasNextPage: !last, endCursor: 'c1' }, nodes: [pr(last ? '27' : '26')] },
    };
    if (variables.commits) collection.commitContributionsByRepository = [];
    return { ok: true, json: async () => ({ data: { user: { contributionsCollection: collection } } }) };
  };
  const saved = await run({ token: 't', out, now: new Date('2026-11-28T15:00:00Z'), fetchImpl, log: quiet });
  assert.deepEqual(seen, [[null, true], ['c1', false]]);
  assert.deepEqual(saved.daily, { '2026-11-26': 1, '2026-11-27': 1 });
  assert.equal(saved.prs, 2);
});

test('fetch-activity removes the file without a token or on an API failure', async () => {
  const out = tempFile();
  const ok = async () => ({ ok: true, json: async () => response });
  await run({ token: 't', out, fetchImpl: ok, log: quiet });
  assert.ok(existsSync(out));
  await run({ token: '', out, fetchImpl: ok, log: quiet });
  assert.equal(existsSync(out), false);

  await run({ token: 't', out, fetchImpl: ok, log: quiet });
  await run({ token: 't', out, fetchImpl: async () => ({ ok: false, status: 502 }), log: quiet });
  assert.equal(existsSync(out), false);
  await run({ token: 't', out, fetchImpl: async () => ({ ok: true, json: async () => ({ errors: [{ message: 'rate limited' }] }) }), log: quiet });
  assert.equal(existsSync(out), false);
  await run({ token: 't', out, fetchImpl: async () => { throw new Error('offline'); }, log: quiet });
  assert.equal(existsSync(out), false);
});

test('readActivity returns null for a missing or invalid file', () => {
  const out = tempFile();
  assert.equal(readActivity(out), null);
  const bad = join(mkdtempSync(join(tmpdir(), 'activity-')), 'a.json');
  writeFileSync(bad, '{"today": 1}');
  assert.equal(readActivity(bad), null);
});
