// The case study routes (I-13): src/content/cases/pt/x.mdx is /cases/x/ and
// en/x.mdx is /en/cases/x/ (the I-07 path mirror). Drafts are built only when
// showDrafts says so.
import { getCollection, type CollectionEntry } from 'astro:content';
import { showDrafts } from './case-sections';
import type { Lang } from './lang';

const FOLDER: Record<Lang, string> = { 'pt-BR': 'pt/', en: 'en/' };

/** The published (or, with drafts on, every) case of a language, newest first. */
export async function casesIn(lang: Lang): Promise<CollectionEntry<'cases'>[]> {
  const drafts = showDrafts(import.meta.env.DEV, import.meta.env.SHOW_DRAFTS);
  const folder = FOLDER[lang];
  const cases = await getCollection('cases', (c) => c.id.startsWith(folder) && (drafts || !c.data.draft));
  return cases.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/** The slug of a case in its URL: its id without the language folder. */
export function caseSlug(entry: CollectionEntry<'cases'>): string {
  return entry.id.replace(/^(pt|en)\//, '');
}

/** The site path of a case page. */
export function casePath(lang: Lang, entry: CollectionEntry<'cases'>): string {
  return `${lang === 'en' ? '/en' : ''}/cases/${caseSlug(entry)}/`;
}

/** Static paths of the case routes of a language. */
export async function casePaths(lang: Lang) {
  return (await casesIn(lang)).map((entry) => ({ params: { slug: caseSlug(entry) }, props: { entry } }));
}
