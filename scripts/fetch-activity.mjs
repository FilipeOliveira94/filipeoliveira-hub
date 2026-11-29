// Fetches Filipe's public GitHub commits and PRs of the Fi grid window (I-31)
// and writes src/generated/activity.json. CI runs it once before the builds
// with the job's GITHUB_TOKEN; locally: GITHUB_TOKEN=$(gh auth token) make activity.
//
// Without a token, or on any API error, it removes the old file and exits 0:
// the header then shows the fixed logo frame, and GitHub never fails the build.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ACTIVITY_FILE, GITHUB_LOGIN, dateIn, parseContributions, windowStart } from '../src/lib/activity.mjs';

// One page of PRs per request; the commit aggregates (one node per repository
// and day) fit in the first page, so later pages skip them.
const QUERY = `query($login: String!, $from: DateTime!, $to: DateTime!, $after: String, $commits: Boolean!) {
  user(login: $login) {
    contributionsCollection(from: $from, to: $to) {
      commitContributionsByRepository(maxRepositories: 100) @include(if: $commits) {
        repository { isPrivate }
        contributions(first: 100) { nodes { occurredAt commitCount } }
      }
      pullRequestContributions(first: 100, after: $after) {
        pageInfo { hasNextPage endCursor }
        nodes { occurredAt pullRequest { repository { isPrivate } } }
      }
    }
  }
}`;

const MAX_PAGES = 10;

/** Queries GitHub and returns the activity to save. Throws on any failure. */
export async function fetchActivity({ token, now = new Date(), fetchImpl = fetch }) {
  const today = dateIn(now);
  // São Paulo has had a fixed UTC-3 offset since 2019.
  const window = { login: GITHUB_LOGIN, from: `${windowStart(today)}T00:00:00-03:00`, to: `${today}T23:59:59-03:00` };
  const page = async (after) => {
    const res = await fetchImpl('https://api.github.com/graphql', {
      method: 'POST',
      headers: { authorization: `bearer ${token}`, 'content-type': 'application/json', 'user-agent': 'filipeoliveira-hub-build' },
      body: JSON.stringify({ query: QUERY, variables: { ...window, after, commits: !after } }),
    });
    if (!res.ok) throw new Error(`GitHub GraphQL HTTP ${res.status}`);
    const json = await res.json();
    if (json.errors?.length) throw new Error(`GitHub GraphQL: ${json.errors[0].message}`);
    const prs = json.data?.user?.contributionsCollection?.pullRequestContributions;
    if (!prs) throw new Error('response has no contributionsCollection');
    return { json, prs };
  };

  const first = await page(null);
  const nodes = [...(first.prs.nodes ?? [])];
  let info = first.prs.pageInfo;
  for (let i = 1; info?.hasNextPage; i++) {
    if (i >= MAX_PAGES) throw new Error(`more than ${MAX_PAGES * 100} PRs in the window`);
    const next = await page(info.endCursor);
    nodes.push(...(next.prs.nodes ?? []));
    info = next.prs.pageInfo;
  }
  first.json.data.user.contributionsCollection.pullRequestContributions = { nodes };
  return { today, ...parseContributions(first.json) };
}

/** Writes the activity file, or removes it when there is no token or the fetch fails. */
export async function run({ token, out, now, fetchImpl, log = console.log }) {
  rmSync(out, { force: true });
  if (!token) {
    log('fetch-activity: no GITHUB_TOKEN, the logo shows the fixed frame');
    return null;
  }
  try {
    const activity = await fetchActivity({ token, now, fetchImpl });
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, `${JSON.stringify(activity, null, 2)}\n`);
    log(`fetch-activity: ${activity.commits} commits and ${activity.prs} PRs up to ${activity.today}`);
    return activity;
  } catch (error) {
    log(`fetch-activity: ${error.message}; the logo shows the fixed frame`);
    return null;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('..', import.meta.url));
  await run({ token: process.env.GITHUB_TOKEN, out: resolve(root, ACTIVITY_FILE) });
}
