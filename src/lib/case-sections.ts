// The sections of a case study (I-13). The model has eight (docs/case-template.md):
// the template renders the summary block (1) from the frontmatter and the
// links (8) from `links`; the body holds the others as `##` headings, with
// these exact texts and in this order. The short variant of the professional
// case studies (I-32, D-028) keeps context, architecture and results.
// A case whose `##` headings differ breaks the build.
import type { Lang } from './lang';

export type Variant = 'full' | 'short';
export type BodySection = 'context' | 'constraints' | 'architecture' | 'decisions' | 'results' | 'retrospective';
type Section = 'summary' | BodySection | 'links';

export const SECTION_LABELS: Record<Lang, Record<Section, string>> = {
  'pt-BR': {
    summary: 'Resumo',
    context: 'Contexto e problema',
    constraints: 'Restrições',
    architecture: 'Arquitetura',
    decisions: 'Decisões e trade-offs',
    results: 'Resultados',
    retrospective: 'O que eu faria diferente',
    links: 'Links',
  },
  en: {
    summary: 'Summary',
    context: 'Context and problem',
    constraints: 'Constraints',
    architecture: 'Architecture',
    decisions: 'Decisions and trade-offs',
    results: 'Results',
    retrospective: 'What I would do differently',
    links: 'Links',
  },
};

export const BODY_SECTIONS: Record<Variant, BodySection[]> = {
  full: ['context', 'constraints', 'architecture', 'decisions', 'results', 'retrospective'],
  short: ['context', 'architecture', 'results'],
};

/** The `##` headings a case body must have, in order. */
export function requiredHeadings(variant: Variant, lang: Lang): string[] {
  return BODY_SECTIONS[variant].map((key) => SECTION_LABELS[lang][key]);
}

/**
 * Returns one message per mismatch between the `##` headings of a case body
 * and the ones its variant requires; empty when they match.
 */
export function checkSections(
  variant: Variant,
  lang: Lang,
  headings: { depth: number; text: string }[],
): string[] {
  const expected = requiredHeadings(variant, lang);
  const found = headings.filter((h) => h.depth === 2).map((h) => h.text.trim());
  if (found.length === expected.length && found.every((text, i) => text === expected[i])) return [];
  const missing = expected.filter((text) => !found.includes(text));
  const extra = found.filter((text) => !expected.includes(text));
  const errors = [
    ...missing.map((text) => `missing section "## ${text}"`),
    ...extra.map((text) => `unexpected "## ${text}" (use ### inside a section)`),
  ];
  if (errors.length === 0) errors.push(`sections out of order or repeated; expected: ${expected.join(' → ')}`);
  return errors;
}

/**
 * Whether draft cases are built: always in `astro dev`, and in a build with
 * SHOW_DRAFTS=true (`make case-sample`; astro.config.mjs passes it on as a
 * boolean). The published build never has them.
 */
export function showDrafts(dev: boolean, flag: boolean): boolean {
  return dev || flag;
}
