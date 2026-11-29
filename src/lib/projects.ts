// Projects page helpers (I-15). Plain functions so projects-lib.test.mjs runs
// them without Astro.
import { formatMonth } from './months.ts';
import type { Lang } from './lang';

type Link = { kind: 'repo' | 'report' | 'live' | 'case'; url: string };

/**
 * A card's links: the published case study whose slug is the project id comes
 * first (the I-13 route, /cases/<id>/), then the links of projects.yaml. So a
 * case written later (I-14, I-21, I-32) is linked from its card without an
 * edit to the YAML.
 */
export function projectLinks(id: string, links: Link[], caseSlugs: Iterable<string>, lang: Lang): Link[] {
  const hasCase = [...caseSlugs].includes(id);
  const own = links.filter((l) => !(hasCase && l.kind === 'case'));
  return hasCase ? [{ kind: 'case', url: `${lang === 'en' ? '/en' : ''}/cases/${id}/` }, ...own] : own;
}

/** "mai/2024 – jan/2025" (one month alone when start and end match), or "… – atual". */
export function projectPeriod(start: string, end: string | null, lang: Lang): string {
  const from = formatMonth(start, lang);
  if (end === start) return from;
  return `${from} – ${end ? formatMonth(end, lang) : lang === 'en' ? 'present' : 'atual'}`;
}
