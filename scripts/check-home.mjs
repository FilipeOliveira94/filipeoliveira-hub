// Checks the built home pages (I-11). Usage:
//   node scripts/check-home.mjs [distDir] [--require-photos]
// On dist/index.html and dist/en/index.html: the location and the e-mail,
// LinkedIn and GitHub links (D-011); one years counter per career start of
// D-030, each equal to yearsSince; the case highlight before the skills (HUB-54); no phone number and no sentence about looking for a job (AGENTS.md
// §6). With --require-photos (CI with the deploy key) the page must carry the
// four grid photos as AVIF and WebP, and those files must be in dist/ (D-021).
// The skills section (I-16) shows its headings and each certification of
// skills.yaml with its year, in the file's order, and no expiry (D-012).
// Documents (D-031): a page links no document except its own language's CV,
// dist/ holds no document except the two CVs, and a CV in dist/ must match its
// SHA-256 pin in src/lib/cv.mjs. With --require-cv (CI with the deploy key)
// each page must link its CV and the file must be in dist/.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { walk } from './lib/dist.mjs';
import { CAREER_STARTS, yearsSince } from '../src/lib/years.ts';
import { parse } from 'yaml';
import { PHOTOS } from '../src/lib/photos.mjs';
import { ui } from '../src/i18n/ui.ts';
import { CV, cvPath, sha256 } from '../src/lib/cv.mjs';

const LOCATION = { 'pt-BR': 'São José dos Campos, SP, Brasil', en: 'São José dos Campos, SP, Brazil' };
const PHONE = /(?:\+\d{1,3}[\s.-]?)?\(?\b\d{2}\)?[\s.-]?\d{4,5}[\s.-]?\d{4}\b/;
const JOB =
  /open to work|looking for (?:a )?(?:new )?(?:job|work|role|opportunit)|available for hire|seeking (?:a )?(?:new )?(?:job|role|position|opportunit)|buscando (?:novas? )?(?:oportunidade|emprego|vaga)|procurando (?:novas? )?(?:oportunidade|emprego|trabalho|vaga)|em busca de (?:novas? )?(?:oportunidade|emprego|vaga)|disponível para (?:contrata|novas oportunidades)/i;

const EXPIRY = /validade|v[aá]lid[oa]? at[eé]|valid (?:through|until)|expir/i;
const DOCUMENT = /\.(?:pdf|docx?|odt|rtf)$/i;
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The text a reader sees: no scripts, styles or tags. */
export function visibleText(html) {
  return html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ');
}

/**
 * Returns one message per failed rule. `files` holds the dist/ paths, with
 * "/" separators, for the photo check.
 */
export function checkHome(html, { lang, years, certifications = [], requirePhotos = false, files = new Set(), requireCv = false, cvHashes = {}, base = '/' }) {
  const errors = [];
  const text = visibleText(html);
  if (!text.includes(LOCATION[lang])) errors.push(`location "${LOCATION[lang]}" missing`);
  if (!/href="mailto:[^"]+"/.test(html)) errors.push('e-mail link missing');
  if (!/href="https:\/\/www\.linkedin\.com\/[^"]+"/.test(html)) errors.push('LinkedIn link missing');
  if (!/href="https:\/\/github\.com\/[^"]+"/.test(html)) errors.push('GitHub link missing');

  // `years` maps each career start to its yearsSince value.
  const counters = new Map([...html.matchAll(/data-years-since="([^"]*)"[^>]*>\s*(\d+)\s*</g)].map((m) => [m[1], Number(m[2])]));
  for (const [start, expected] of Object.entries(years)) {
    if (!counters.has(start)) errors.push(`years counter ${start} missing`);
    else if (counters.get(start) !== expected) errors.push(`years counter ${start} shows ${counters.get(start)}, yearsSince gives ${expected}`);
  }
  for (const start of counters.keys()) if (!(start in years)) errors.push(`unexpected years counter ${start}`);

  const caseAt = html.indexOf('id="case-heading"');
  const skillsAt = html.indexOf('id="skills-heading"');
  if (caseAt >= 0 && skillsAt >= 0 && caseAt > skillsAt) errors.push('case highlight after the skills');

  const phone = text.match(PHONE);
  if (phone || /href="tel:/i.test(html)) errors.push(`phone number on the page: ${phone?.[0] ?? 'tel: link'}`);
  const job = text.match(JOB);
  if (job) errors.push(`sentence about looking for a job: "${job[0]}"`);

  if (!/id="skills-heading"/.test(html)) errors.push('skills section missing');
  for (const key of ['certifications', 'education', 'languages']) {
    const heading = ui[lang][key];
    if (!new RegExp(`<h3[^>]*>\\s*${escape(heading)}\\s*</h3>`).test(html)) errors.push(`heading "${heading}" missing`);
  }
  let last = -1;
  for (const { name, year } of certifications) {
    const at = text.search(new RegExp(`${escape(name)}[^0-9]{0,60}\\b${year}\\b`));
    if (at < 0) errors.push(`certification ${name} (${year}) missing`);
    else if (at < last) errors.push(`certification ${name} out of the CV order`);
    else last = at;
  }
  const expiry = text.match(EXPIRY);
  if (expiry) errors.push(`certification expiry on the page: "${expiry[0]}"`);

  // The own CV, under the base path the build used (BASE_PATH, I-01).
  const ownCv = cvPath(lang);
  const isOwnCv = (href) => href === `${base.replace(/\/+$/, '')}/${ownCv}`;
  let cvLinked = false;
  for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
    const bare = href.replace(/[?#].*$/, '');
    if (!DOCUMENT.test(bare)) continue;
    if (isOwnCv(bare)) cvLinked = true;
    else errors.push(`document link: ${href}`);
  }
  const allCvs = Object.keys(CV).map((l) => cvPath(l));
  for (const file of files) if (DOCUMENT.test(file) && !allCvs.includes(file)) errors.push(`document file in dist: ${file}`);
  for (const [l, { sha256: pin }] of Object.entries(CV)) {
    const file = cvPath(l);
    if (file in cvHashes && cvHashes[file] !== pin) errors.push(`CV ${file} in dist is not the approved file (sha256 ${cvHashes[file]})`);
  }
  if (requireCv) {
    if (!cvLinked) errors.push(`CV link missing: /${ownCv}`);
    if (!files.has(ownCv)) errors.push(`CV file not in dist: ${ownCv}`);
  }

  if (requirePhotos) {
    for (const { name } of PHOTOS) {
      for (const ext of ['avif', 'webp']) {
        const ref = html.match(new RegExp(`/(_astro/${name}\\.[\\w-]+\\.${ext})\\b`));
        if (!ref) errors.push(`photo ${name} ${ext.toUpperCase()} not on the page`);
        else if (!files.has(ref[1])) errors.push(`photo ${ref[1]} not in dist/`);
      }
    }
  }
  return errors;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const distDir = path.resolve(args.find((a) => !a.startsWith('--')) ?? 'dist');
  const requirePhotos = args.includes('--require-photos');
  const requireCv = args.includes('--require-cv');
  const files = new Set((await walk(distDir)).map((f) => path.relative(distDir, f).split(path.sep).join('/')));
  const years = Object.fromEntries(CAREER_STARTS.map((start) => [start, yearsSince(start)]));
  const skills = parse(await readFile(new URL('../src/content/skills.yaml', import.meta.url), 'utf8'));
  const certifications = skills.filter((s) => s.type === 'certification');
  const cvHashes = Object.fromEntries(
    Object.keys(CV)
      .map((l) => cvPath(l))
      .filter((file) => files.has(file))
      .map((file) => [file, sha256(path.join(distDir, file))]),
  );
  let failed = false;
  for (const [lang, page] of [['pt-BR', 'index.html'], ['en', 'en/index.html']]) {
    const errors = checkHome(await readFile(path.join(distDir, page), 'utf8'), { lang, years, certifications, requirePhotos, files, requireCv, cvHashes, base: process.env.BASE_PATH || '/' });
    for (const e of errors) console.error(`${page}: ${e}`);
    failed ||= errors.length > 0;
  }
  if (failed) process.exit(1);
  const extras = [requirePhotos && 'the four photos', requireCv && 'the pinned CVs'].filter(Boolean).join(' and ');
  console.log(`Home check passed (PT and EN${extras ? `, with ${extras}` : ''}).`);
}
