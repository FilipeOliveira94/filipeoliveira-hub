// Source rules of a case study (I-14, AGENTS.md §6): every technical claim
// points to a file of the project's repository, pinned to one commit, or to
// Filipe's answer, and every number has a source in the case's sources ledger
// (docs/case-sources/<slug>.md). Plain functions, so the unit tests and the
// local source check (scripts/check-odp-sources.mjs) share them.
import { parse } from 'yaml';

export const ODP_REPO = 'https://github.com/FilipeOliveira94/open-data-platform';

/** Splits an MDX file into its parsed frontmatter and its body. */
export function splitMdx(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) throw new Error('the file has no frontmatter');
  return { data: parse(match[1]), body: match[2] };
}

const PERMALINK = /^https:\/\/github\.com\/FilipeOliveira94\/open-data-platform\/(?:blob|tree)\/([0-9a-f]{40})\/([^\s)#?"'<>]+)(#[^\s)"'<>]*)?$/;

/** The commit and path of a pinned open-data-platform URL, or null. */
export function parsePermalink(url) {
  const m = url.match(PERMALINK);
  return m ? { sha: m[1], path: decodeURIComponent(m[2]) } : null;
}

/** Every open-data-platform repository URL in a text, permalink or not. */
export function odpUrls(text) {
  return [...text.matchAll(/https:\/\/github\.com\/FilipeOliveira94\/open-data-platform[^\s)"'<>\]]*/g)].map((m) =>
    m[0].replace(/[.,;:]+$/, ''),
  );
}

/**
 * The URLs that break the pinning rule: a blob or tree URL off the pinned
 * commit, or on a branch. The bare repository URL is allowed (the links block).
 */
export function unpinnedUrls(text, sha) {
  return odpUrls(text).filter((url) => {
    if (url === ODP_REPO) return false;
    const link = parsePermalink(url);
    return !link || link.sha !== sha;
  });
}

/** The repository paths a text cites through permalinks, sorted and unique. */
export function citedPaths(text) {
  const paths = odpUrls(text)
    .map(parsePermalink)
    .filter(Boolean)
    .map((l) => l.path);
  return [...new Set(paths)].sort();
}

/** The label a metric source shows: the file path of a permalink, else the text. */
export function sourceLabel(source) {
  return parsePermalink(source)?.path ?? source;
}

/** Diagram names used by `<Diagram name="…">` in a body. */
export function diagramNames(body) {
  return [...body.matchAll(/<Diagram\b[^>]*?\bname="([^"]+)"/g)].map((m) => m[1]);
}

/** `1,572,006` and `1.572.006` are the same number. */
export function normalizeNumber(token) {
  return /^\d{1,3}(?:[.,]\d{3})+$/.test(token) ? token.replace(/[.,]/g, '') : token;
}

/**
 * The numbers a reader sees in a body: digits outside link targets, URLs,
 * code spans and identifiers (ADR-0024, P3-16, R11, Phase 3, Fases 0 a 3).
 */
export function proseNumbers(body) {
  const prose = body
    .replace(/^import .*$/gm, '')
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/https?:\/\/[^\s)"'<>]+/g, '')
    .replace(/`[^`]*`/g, '')
    .replace(/\bname="[^"]*"/g, '')
    .replace(/\b(?:Phases?|Fases?)\s+\d+(?:\s*(?:–|-|to|a|and|e)\s*\d+)?/g, '')
    .replace(/\b[A-Z]{1,4}\d*-\d+[A-Za-z0-9-]*/g, '')
    .replace(/\b[RT]\d+\b/g, '');
  // A digit glued to a word is part of a name (S3, WSL2, 3D), not a number.
  const tokens = prose.match(/(?<![A-Za-z\d])\d+(?:[.,:]\d+)*(?:-\d+)*(?![A-Za-z\d])/g) ?? [];
  return [...new Set(tokens.map((t) => normalizeNumber(t.replace(/[.,:]+$/, ''))))].sort();
}

/** The first column of the `## Numbers` table of a sources ledger. */
export function ledgerNumbers(ledger) {
  const section = ledger.split(/^## /m).find((s) => s.startsWith('Numbers'));
  if (!section) return [];
  return section
    .split('\n')
    .filter((line) => line.startsWith('|') && !/^\|\s*-/.test(line))
    .slice(1)
    .map((line) => normalizeNumber(line.split('|')[1].trim().replace(/`/g, '')));
}

/** The commit a sources ledger pins, from its `Pinned commit:` line. */
export function ledgerSha(ledger) {
  return ledger.match(/Pinned commit:\s*`?([0-9a-f]{40})`?/)?.[1] ?? null;
}
