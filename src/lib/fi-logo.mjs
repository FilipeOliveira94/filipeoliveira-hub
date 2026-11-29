// The header logo with the live Fi grid (I-31). The grid cells come from
// levelsFromCounts() of the assets repository's fi-grid.mjs, filled with the
// --fi-* tokens, so light and dark follow the system setting (D-023). The
// wordmark is the paths of fi-logo-light.svg with their two colors swapped for
// --fi-ink and --fi-muted, which are the same hex values in each theme.
import { LOGO_FRAME, gridRects, levelsFromCounts } from '../assets/brand/fi-grid.mjs';
import { countsFromDays } from './activity.mjs';

const WORDMARK_FILLS = { '#241A3D': 'var(--fi-ink)', '#5E5470': 'var(--fi-muted)' };

/** The viewBox and wordmark paths of fi-logo-light.svg (its source text). */
export function logoParts(svg) {
  const viewBox = svg.match(/viewBox="([^"]+)"/)?.[1];
  const paths = svg.match(/<path\b[^>]*\/>/g) ?? [];
  if (!viewBox || paths.length === 0) throw new Error('fi-logo-light.svg has no viewBox or wordmark');
  const wordmark = paths
    .map((p) => p.replace(/fill="(#[0-9A-Fa-f]{6})"/, (m, hex) => (WORDMARK_FILLS[hex.toUpperCase()] ? `fill="${WORDMARK_FILLS[hex.toUpperCase()]}"` : m)))
    .join('');
  return { viewBox, wordmark };
}

/** Grid tones for the saved activity, or the fixed frame without it. */
export function logoLevels(activity) {
  if (!activity) return { ...LOGO_FRAME };
  return levelsFromCounts(countsFromDays(activity.daily, activity.today));
}

/** Whether the grid shows real activity (otherwise it is the fixed frame). */
export const hasActivity = (activity) => Boolean(activity && activity.commits + activity.prs > 0);

/** The text alternative of the grid, from the ui.ts template. */
export function activityLabel(template, activity) {
  const n = (count, one, other) => `${count} ${count === 1 ? one : other}`;
  return template.replace('{commits}', n(activity.commits, 'commit', 'commits')).replace('{prs}', n(activity.prs, 'PR', 'PRs'));
}

/** Inner markup of the logo SVG: grid cells, then the wordmark. */
export function logoMarkup(levels, wordmark) {
  return `<g>${gridRects(levels)}</g>${wordmark}`;
}
