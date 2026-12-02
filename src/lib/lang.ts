// Languages and the PT/EN path mirror (D-003): PT at the root, EN under /en/
// with the same path, except the first segments translated in SLUGS. Interface strings live in src/i18n/ui.ts (I-07).

export type Lang = 'pt-BR' | 'en';

const EN_PREFIX = /^\/en(?=\/|$)/;

/** The language of a site path (without the base path). */
export function langOf(sitePath: string): Lang {
  return EN_PREFIX.test(sitePath) ? 'en' : 'pt-BR';
}

/** First path segments that differ between PT and EN: [pt, en] (I-15). */
export const SLUGS: [pt: string, en: string][] = [['projetos', 'projects']];

/** Replaces the first segment of a path by its pair in SLUGS, if it has one. */
function translateSlug(path: string, from: 0 | 1): string {
  const [, first = '', rest = ''] = path.match(/^\/([^/]*)(.*)$/) ?? [];
  const pair = SLUGS.find((s) => s[from] === first);
  return pair ? `/${pair[1 - from]}${rest}` : path;
}

/** The site path of the same page in the other language: /x ↔ /en/x, /projetos/ ↔ /en/projects/. */
export function alternatePath(sitePath: string): string {
  const path = sitePath.startsWith('/') ? sitePath : `/${sitePath}`;
  if (EN_PREFIX.test(path)) return translateSlug(path.replace(EN_PREFIX, '') || '/', 1);
  return path === '/' ? '/en/' : `/en${translateSlug(path, 0)}`;
}

/** The site path of a page in the given language. */
export function pathIn(lang: Lang, sitePath: string): string {
  const path = sitePath.startsWith('/') ? sitePath : `/${sitePath}`;
  return langOf(path) === lang ? path : alternatePath(path);
}

/**
 * The hreflang alternates of a page (I-07): its PT and EN versions, and PT as
 * x-default. Every page lists both, itself included, so the links are
 * reciprocal; scripts/check-pairs.mjs checks that in dist/.
 */
export function alternates(sitePath: string): { hreflang: Lang | 'x-default'; path: string }[] {
  const pt = pathIn('pt-BR', sitePath);
  return [
    { hreflang: 'pt-BR', path: pt },
    { hreflang: 'en', path: pathIn('en', sitePath) },
    { hreflang: 'x-default', path: pt },
  ];
}

/** Strips the base path from a URL pathname, keeping a leading slash. */
export function sitePathOf(pathname: string, base: string): string {
  const prefix = base.replace(/\/+$/, '');
  const rest = prefix && pathname.startsWith(prefix) ? pathname.slice(prefix.length) : pathname;
  return rest.startsWith('/') ? rest : `/${rest}`;
}

export const HOME: Record<Lang, string> = { 'pt-BR': '/', en: '/en/' };

export const PROJECTS: Record<Lang, string> = { 'pt-BR': '/projetos/', en: '/en/projects/' };

/** The case studies index (I-14); each case is /cases/<slug>/ under it (I-13). */
export const CASES: Record<Lang, string> = { 'pt-BR': '/cases/', en: '/en/cases/' };

/**
 * Header links, only to pages that exist (Filipe, I-06). Cases joined with the
 * first published case (I-14).
 */
export const NAV: { key: 'home' | 'cases' | 'projects'; path: Record<Lang, string> }[] = [
  { key: 'home', path: HOME },
  { key: 'cases', path: CASES },
  { key: 'projects', path: PROJECTS },
];
