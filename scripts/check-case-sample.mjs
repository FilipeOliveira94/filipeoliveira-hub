// Fails when the sample case study (I-13) does not render all eight sections
// of the template, in order, in PT and EN. Run on a drafts build:
// SHOW_DRAFTS=true OUT_DIR=./dist-drafts npm run build, then
// node scripts/check-case-sample.mjs [distDir]  (`make case-sample`).
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BODY_SECTIONS, SECTION_LABELS } from '../src/lib/case-sections.ts';

export const PAGES = { 'pt-BR': 'cases/sample/index.html', en: 'en/cases/sample/index.html' };

/** The text of every <h2> of an HTML page, tags stripped. */
export function h2Texts(html) {
  return [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) => m[1].replace(/<[^>]+>/g, '').trim());
}

/** Returns one message per page whose <h2> list is not the eight sections, in order. */
export async function checkCaseSample(distDir) {
  const errors = [];
  for (const [lang, page] of Object.entries(PAGES)) {
    const labels = SECTION_LABELS[lang];
    const expected = [labels.summary, ...BODY_SECTIONS.full.map((key) => labels[key]), labels.links];
    let html;
    try {
      html = await readFile(path.join(distDir, page), 'utf8');
    } catch {
      errors.push(`${page}: missing (build with SHOW_DRAFTS=true)`);
      continue;
    }
    const found = h2Texts(html);
    if (found.join('\n') !== expected.join('\n')) {
      errors.push(`${page}: sections ${JSON.stringify(found)}, expected ${JSON.stringify(expected)}`);
    }
  }
  return errors;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const distDir = process.argv[2] ?? 'dist-drafts';
  const errors = await checkCaseSample(distDir);
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  console.log(`Sample case: 8 sections in PT and EN (${distDir}).`);
}
