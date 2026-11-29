// Filipe's public GitHub activity for the Fi grid (I-31, D-025).
//
// scripts/fetch-activity.mjs queries GitHub at build time and writes
// ACTIVITY_FILE; the header logo reads it through readActivity(). The grid is
// the last six weeks on the São Paulo calendar: column 5 is the current week,
// row 0 is Sunday, and days after today count zero. Without the file, or with
// no activity, levelsFromCounts() returns the fixed logo frame.
import { readFileSync } from 'node:fs';
import { COLS, ROWS } from '../assets/brand/fi-grid.mjs';

export const GITHUB_LOGIN = 'FilipeOliveira94';
export const TIME_ZONE = 'America/Sao_Paulo';
/** Build output of scripts/fetch-activity.mjs (gitignored). */
export const ACTIVITY_FILE = 'src/generated/activity.json';

const DAY_MS = 86_400_000;
const toUtc = (date) => Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10));
const toDate = (ms) => new Date(ms).toISOString().slice(0, 10);

/** The calendar date (YYYY-MM-DD) of an instant in a time zone. */
export function dateIn(instant, timeZone = TIME_ZONE) {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(
    new Date(instant),
  );
}

/** The Sunday that opens column 0, for the grid that ends in the week of `today`. */
export function windowStart(today) {
  const ms = toUtc(today);
  const weekday = new Date(ms).getUTCDay();
  return toDate(ms - (weekday + (COLS - 1) * ROWS) * DAY_MS);
}

/** Maps { "YYYY-MM-DD": count } onto the grid keys { "col,row": count }. */
export function countsFromDays(daily, today) {
  const start = toUtc(windowStart(today));
  const end = toUtc(today);
  const counts = {};
  for (const [date, n] of Object.entries(daily)) {
    const ms = toUtc(date);
    if (!(n > 0) || ms < start || ms > end) continue;
    const day = Math.round((ms - start) / DAY_MS);
    const key = `${Math.floor(day / ROWS)},${day % ROWS}`;
    counts[key] = (counts[key] ?? 0) + n;
  }
  return counts;
}

/**
 * Daily public commits and PRs from the GraphQL contributionsCollection.
 * Private repositories are dropped even when the token could see them. Commit
 * contributions are per-day aggregates, so their date is the date GitHub gives;
 * a PR has its real timestamp, read on the São Paulo calendar.
 */
export function parseContributions(response) {
  const collection = response?.data?.user?.contributionsCollection;
  if (!collection) throw new Error('response has no contributionsCollection');
  const daily = {};
  let commits = 0;
  let prs = 0;
  const add = (date, n) => {
    daily[date] = (daily[date] ?? 0) + n;
  };
  for (const repo of collection.commitContributionsByRepository ?? []) {
    if (repo.repository?.isPrivate !== false) continue;
    for (const node of repo.contributions?.nodes ?? []) {
      add(node.occurredAt.slice(0, 10), node.commitCount);
      commits += node.commitCount;
    }
  }
  for (const node of collection.pullRequestContributions?.nodes ?? []) {
    if (node.pullRequest?.repository?.isPrivate !== false) continue;
    add(dateIn(node.occurredAt), 1);
    prs += 1;
  }
  return { daily, commits, prs };
}

/** The saved activity, or null when the file is missing or unreadable. */
export function readActivity(path = ACTIVITY_FILE) {
  try {
    const data = JSON.parse(readFileSync(path, 'utf8'));
    if (typeof data?.today !== 'string' || typeof data?.daily !== 'object') return null;
    return data;
  } catch {
    return null;
  }
}
