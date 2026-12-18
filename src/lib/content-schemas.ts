// Zod schemas of the content collections (I-08, D-001). src/content.config.ts
// wires them to their loaders; they live here so the unit tests can parse
// entries without a build. Every schema is strict: an unknown key is a typo
// and breaks the build like any other invalid frontmatter.
//
// PT/EN (D-003): a case study is one MDX file per language
// (cases/pt/x.mdx ↔ cases/en/x.mdx; missingPairs below). The YAML collections
// hold both languages in one entry, so each text a reader sees is a
// { pt, en } pair and a missing language fails the schema.
//
// Sources (D-007, AGENTS.md §6): a metric has a required `source`, and so does
// every experience and skills entry: a file in a project repo, a URL, "CV",
// the old portfolio, or the issue where Filipe answered.
import { z } from 'astro/zod';

const text = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use a lowercase slug (a-z, 0-9, "-")');
const source = text;

/** A text in both site languages. */
export const bilingual = z.strictObject({ pt: text, en: text });

/** A month as YYYY-MM; the experience summary shows month and year (I-10). */
const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use YYYY-MM');
const year = z.number().int().min(1900).max(2100);

/** A number shown in a case study, with where it comes from. */
export const metric = z.strictObject({ value: text, label: text, source });

// An external https URL, or a site path that goes through the base path
// helper when rendered (I-01).
const href = z.string().regex(/^(https:\/\/\S+|\/\S*)$/, 'Use an https:// URL or a site path starting with "/"');
const link = z.strictObject({ kind: z.enum(['repo', 'report', 'live', 'case']), url: href });

/**
 * Frontmatter of a case study (one MDX file per language). The template
 * (I-13, docs/case-template.md) renders the summary block from title,
 * summary, role, stack and metrics, and the links section from `links`; the
 * other sections are `##` headings of the body, checked by
 * src/lib/case-sections.ts.
 */
export const caseSchema = z
  .strictObject({
    title: text,
    summary: text,
    // `short` is the professional case study of I-32 (D-028).
    variant: z.enum(['full', 'short']),
    date: z.coerce.date(),
    role: text,
    stack: z.array(text).min(1),
    tags: z.array(text).default([]),
    metrics: z.array(metric).default([]),
    links: z.array(z.strictObject({ kind: z.enum(['repo', 'report', 'live']), url: href })).default([]),
    draft: z.boolean().default(false),
  })
  // A short case links to something public only when there is one (I-32).
  .refine((c) => c.variant === 'short' || c.links.length > 0, {
    message: 'A full case study needs at least one link',
    path: ['links'],
  });

/**
 * An entry of projects.yaml (D-029). `image` is Astro's image() helper in the
 * build and any schema in the tests.
 */
export const projectSchema = <I extends z.ZodType>(image: I) =>
  z
    .strictObject({
      id: slug,
      // A repo name stays one string; an anonymized client is named per language.
      title: z.union([text, bilingual]),
      // `consulting`: the CV's consulting projects, clients anonymized (I-15).
      group: z.enum(['current', 'consulting', 'earlier']),
      kind: z.enum(['personal', 'client']),
      tag: bilingual,
      // Period and role of a consulting project (CV and LinkedIn); `end: null` is ongoing.
      start: month.optional(),
      end: month.nullable().optional(),
      role: bilingual.optional(),
      // A description only with a source (D-013, kept by D-029); `cv` for the
      // consulting projects (Filipe, I-15).
      description: bilingual.optional(),
      descriptionSource: z.enum(['old-gallery', 'github', 'cv', 'linkedin']).optional(),
      links: z.array(link).default([]),
      legacyLinks: z.array(link).default([]),
      image: image.optional(),
      inProgress: z.boolean().default(false),
      // Finished and only maintained: a current project with a "Concluído, em
      // manutenção / Completed, maintained" badge instead of "in progress" (Filipe, I-15).
      maintained: z.boolean().default(false),
      // No longer maintained: an "Arquivado / Archived" badge, last in its group (Filipe, I-15).
      archived: z.boolean().default(false),
      // Position inside its group on the projects page (I-15); then the title.
      order: z.number().int().min(1).default(100),
      private: z.boolean().default(false),
      draft: z.boolean().default(false),
    })
    .refine((p) => (p.description === undefined) === (p.descriptionSource === undefined), {
      message: 'description and descriptionSource go together',
      path: ['descriptionSource'],
    })
    .refine((p) => !p.private || !p.links.some((l) => l.kind === 'repo'), {
      message: 'a private project does not publish its repo link',
      path: ['links'],
    })
    // A consulting card may link only to its case study on this site (I-32).
    .refine((p) => p.group !== 'consulting' || (p.kind === 'client' && p.links.every((l) => l.kind === 'case')), {
      message: 'a consulting project is a client project whose only links are case studies',
      path: ['links'],
    })
    .refine((p) => (p.start === undefined) === (p.end === undefined), {
      message: 'start and end go together',
      path: ['end'],
    })
    .refine((p) => !p.start || !p.end || p.end >= p.start, { message: 'end is before start', path: ['end'] })
    .refine((p) => [p.inProgress, p.maintained, p.archived].filter(Boolean).length <= 1, {
      message: 'inProgress, maintained and archived exclude each other',
      path: ['maintained'],
    })
    .refine((p) => !(p.archived && p.inProgress), {
      message: 'an archived project is not in progress',
      path: ['archived'],
    });

/**
 * A link from an experience entry to the projects page (HUB-54): one of its
 * groups or one project card. The label comes from the group heading or the
 * project title, so the link adds no claim.
 */
const experienceLink = z.union([
  z.strictObject({ group: z.enum(['current', 'consulting', 'earlier']) }),
  z.strictObject({ project: slug }),
]);

/**
 * An entry of experience.yaml (I-10). `end: null` is the current job. HUB-54:
 * `description` and `highlights` open under the entry; `stat` is one number
 * shown before it opens. All come from the source.
 */
export const experienceSchema = z
  .strictObject({
    id: slug,
    company: text,
    role: bilingual,
    start: month,
    end: month.nullable(),
    location: bilingual.optional(),
    description: bilingual.optional(),
    highlights: z.array(bilingual).default([]),
    stat: bilingual.optional(),
    links: z.array(experienceLink).default([]),
    source,
  })
  .refine((e) => e.end === null || e.end >= e.start, { message: 'end is before start', path: ['end'] });

// The public page that verifies a certification or a language level (HUB-71).
const credential = z.string().regex(/^https:\/\/\S+$/, 'Use an https:// URL').optional();

/** An entry of skills.yaml: a skill group, a certification, education or a language (I-16). */
export const skillSchema = z.discriminatedUnion('type', [
  // `featured` (HUB-54): the group shown open above the others, which fold.
  z.strictObject({ id: slug, type: z.literal('group'), name: bilingual, featured: z.boolean().default(false), items: z.array(text).min(1), source }),
  // Only the year obtained is shown (I-16).
  z.strictObject({ id: slug, type: z.literal('certification'), name: text, issuer: text, year, url: credential, source }),
  z
    .strictObject({
      id: slug,
      type: z.literal('education'),
      institution: text,
      course: bilingual,
      start: year,
      end: year.nullable(),
      source,
    })
    .refine((e) => e.end === null || e.end >= e.start, { message: 'end is before start', path: ['end'] }),
  z.strictObject({ id: slug, type: z.literal('language'), name: bilingual, level: bilingual, url: credential, source }),
]);

const LANGS: Record<string, string> = { pt: 'en', en: 'pt' };

/**
 * One message per case study id (pt/x, en/x) without its pair in the other
 * language, or outside pt/ and en/. An empty list means every case is paired.
 */
export function missingPairs(ids: Iterable<string>): string[] {
  const all = new Set(ids);
  const errors: string[] = [];
  for (const id of [...all].sort()) {
    const [lang, ...rest] = id.split('/');
    const other = LANGS[lang];
    if (!other || rest.length === 0) {
      errors.push(`case ${id} is not under pt/ or en/`);
    } else if (!all.has([other, ...rest].join('/'))) {
      errors.push(`case ${id} has no ${other.toUpperCase()} pair (${[other, ...rest].join('/')})`);
    }
  }
  return errors;
}
