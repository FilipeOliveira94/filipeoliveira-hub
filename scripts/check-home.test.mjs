import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkHome, visibleText } from './check-home.mjs';
import { PHOTOS } from '../src/lib/photos.mjs';
import { CV, cvPath } from '../src/lib/cv.mjs';

const CERTS = [{ name: 'AWS Certified Cloud Practitioner', year: 2023 }, { name: 'Professional Cloud Architect', year: 2024 }];
const SKILLS = {
  'pt-BR': `<section><h2 id="skills-heading">Competências</h2><h3>Certificações</h3><ul><li>AWS Certified Cloud Practitioner · AWS · 2023</li><li>Professional Cloud Architect · Google Cloud · 2024</li></ul><h3>Formação</h3><h3>Idiomas</h3></section>`,
  en: `<section><h2 id="skills-heading">Skills</h2><h3>Certifications</h3><ul><li>AWS Certified Cloud Practitioner · AWS · 2023</li><li>Professional Cloud Architect · Google Cloud · 2024</li></ul><h3>Education</h3><h3>Languages</h3></section>`,
};

const CASE = '<section class="case"><h2 id="case-heading">Case</h2></section>';
const page = ({ lang = 'pt-BR', years = [6, 4], extra = '', photo = true, skills = true, caseFirst = true } = {}) => `<!doctype html><html lang="${lang}"><body>
<p class="eyebrow">${lang === 'en' ? 'São José dos Campos, SP, Brazil' : 'São José dos Campos, SP, Brasil'}</p>
<a href="mailto:filipe@example.com">E-mail</a><a href="https://www.linkedin.com/in/x/">LinkedIn</a><a href="https://github.com/x">GitHub</a>
<p class="years"><span data-years-since="2020-09-01">${years[0]}</span> anos em dados · <span data-years-since="2022-01-01">${years[1]}</span> em engenharia de dados</p>
${photo ? PHOTOS.map(({ name }) => `<picture><source srcset="/_astro/${name}.abc.avif 240w" type="image/avif"><source srcset="/_astro/${name}.abc.webp 240w" type="image/webp"><img src="/_astro/${name}.abc.jpg"></picture>`).join('') : ''}
${caseFirst ? CASE : ''}${skills ? SKILLS[lang] : ''}${caseFirst ? '' : CASE}
${extra}<script>const n = "(12) 99999-9999";</script></body></html>`;

const opts = { years: { '2020-09-01': 6, '2022-01-01': 4 }, certifications: CERTS, files: new Set(PHOTOS.flatMap(({ name }) => [`_astro/${name}.abc.avif`, `_astro/${name}.abc.webp`])) };

test('a complete home page passes', () => {
  assert.deepEqual(checkHome(page(), { ...opts, lang: 'pt-BR', requirePhotos: true }), []);
  assert.deepEqual(checkHome(page({ lang: 'en' }), { ...opts, lang: 'en', requirePhotos: true }), []);
});

test('visible text leaves out scripts and tags', () => {
  assert.doesNotMatch(visibleText(page()), /99999/);
});

test('a phone number fails, in text or as a tel: link', () => {
  assert.match(checkHome(page({ extra: '<p>(12) 99123-4567</p>' }), { ...opts, lang: 'pt-BR' }).join(), /phone/);
  assert.match(checkHome(page({ extra: '<p>+55 12 99123 4567</p>' }), { ...opts, lang: 'pt-BR' }).join(), /phone/);
  assert.match(checkHome(page({ extra: '<a href="tel:+5512">x</a>' }), { ...opts, lang: 'pt-BR' }).join(), /phone/);
});

test('a sentence about looking for a job fails', () => {
  assert.match(checkHome(page({ extra: '<p>Buscando novas oportunidades</p>' }), { ...opts, lang: 'pt-BR' }).join(), /job/);
  assert.match(checkHome(page({ lang: 'en', extra: '<p>Open to work</p>' }), { ...opts, lang: 'en' }).join(), /job/);
});

test('a wrong years number fails, in either counter (D-030)', () => {
  assert.match(checkHome(page({ years: [7, 4] }), { ...opts, lang: 'pt-BR' }).join(), /years counter 2020-09-01 shows 7, yearsSince gives 6/);
  assert.match(checkHome(page({ years: [6, 5] }), { ...opts, lang: 'pt-BR' }).join(), /years counter 2022-01-01 shows 5/);
});

test('each career start needs its counter (D-030)', () => {
  const one = page().replace(/<span data-years-since="2022-01-01">4<\/span>/, '4');
  assert.match(checkHome(one, { ...opts, lang: 'pt-BR' }).join(), /years counter 2022-01-01 missing/);
  const old = page().replace('2020-09-01', '2019-09-01');
  assert.match(checkHome(old, { ...opts, lang: 'pt-BR' }).join(), /unexpected years counter 2019-09-01/);
});

test('the case highlight comes before the skills (HUB-54)', () => {
  assert.match(checkHome(page({ caseFirst: false }), { ...opts, lang: 'pt-BR' }).join(), /case highlight after the skills/);
});

test('the location and each contact link are required', () => {
  const errors = checkHome('<html><body></body></html>', { ...opts, lang: 'en' }).join('\n');
  for (const what of ['location', 'e-mail', 'LinkedIn', 'GitHub', 'years']) assert.match(errors, new RegExp(what));
});

test('with requirePhotos, each grid photo must be on the page and in dist as AVIF and WebP', () => {
  assert.match(checkHome(page({ photo: false }), { ...opts, lang: 'pt-BR', requirePhotos: true }).join(), /photo stage AVIF/);
  const missing = new Set([...opts.files].filter((f) => !f.startsWith('_astro/dunes.')));
  assert.match(checkHome(page(), { ...opts, files: missing, lang: 'pt-BR', requirePhotos: true }).join(), /dunes\.abc\.avif not in dist/);
  assert.deepEqual(checkHome(page({ photo: false }), { ...opts, lang: 'pt-BR' }), []);
});

test('the skills section, its headings and each certification with its year are required (I-16)', () => {
  const pt = checkHome(page({ skills: false }), { ...opts, lang: 'pt-BR' }).join('\n');
  assert.match(pt, /skills section missing/);
  for (const heading of ['Certificações', 'Formação', 'Idiomas']) assert.match(pt, new RegExp(`heading "${heading}"`));
  assert.match(pt, /AWS Certified Cloud Practitioner \(2023\)/);
  const en = checkHome(page({ lang: 'en', skills: false }), { ...opts, lang: 'en' }).join('\n');
  for (const heading of ['Certifications', 'Education', 'Languages']) assert.match(en, new RegExp(`heading "${heading}"`));
  const wrongYear = page().replace('Professional Cloud Architect · Google Cloud · 2024', 'Professional Cloud Architect · Google Cloud · 2023');
  assert.match(checkHome(wrongYear, { ...opts, lang: 'pt-BR' }).join(), /Professional Cloud Architect \(2024\)/);
  const reversed = { ...opts, certifications: [...CERTS].reverse() };
  assert.match(checkHome(page(), { ...reversed, lang: 'pt-BR' }).join(), /AWS Certified Cloud Practitioner out of the CV order/);
});

test('a certification expiry fails (D-012)', () => {
  assert.match(checkHome(page({ extra: '<p>validade até 2029</p>' }), { ...opts, lang: 'pt-BR' }).join(), /expiry/);
  assert.match(checkHome(page({ lang: 'en', extra: '<p>valid through 2026</p>' }), { ...opts, lang: 'en' }).join(), /expiry/);
});

test('a document other than the pinned CV, linked or in dist, fails (D-031)', () => {
  assert.match(checkHome(page({ extra: '<a href="/cv.pdf">CV</a>' }), { ...opts, lang: 'pt-BR' }).join(), /document link/);
  assert.match(checkHome(page({ extra: '<a href="/files/resume.docx?v=1">CV</a>' }), { ...opts, lang: 'pt-BR' }).join(), /document link/);
  const files = new Set([...opts.files, 'downloads/Filipe-CV.PDF']);
  assert.match(checkHome(page(), { ...opts, files, lang: 'pt-BR' }).join(), /document file in dist: downloads\/Filipe-CV\.PDF/);
});

// The pinned CVs (HUB-55, D-031).
const PT_CV = cvPath('pt-BR');
const EN_CV = cvPath('en');
const cvLink = (file, base = '') => `<a href="${base}/${file}" type="application/pdf">CV</a>`;
const cvFiles = new Set([...opts.files, PT_CV, EN_CV]);
const cvHashes = { [PT_CV]: CV['pt-BR'].sha256, [EN_CV]: CV.en.sha256 };
const cvOpts = { ...opts, files: cvFiles, cvHashes, requireCv: true };

test("each page may link its own language's CV, at the root or under a base path", () => {
  assert.deepEqual(checkHome(page({ extra: cvLink(PT_CV) }), { ...cvOpts, lang: 'pt-BR' }), []);
  assert.deepEqual(checkHome(page({ lang: 'en', extra: cvLink(EN_CV) }), { ...cvOpts, lang: 'en' }), []);
  assert.deepEqual(checkHome(page({ extra: cvLink(PT_CV, '/filipeoliveira-hub') }), { ...cvOpts, lang: 'pt-BR', base: '/filipeoliveira-hub/' }), []);
  assert.match(checkHome(page({ extra: cvLink(PT_CV, '/filipeoliveira-hub') }), { ...cvOpts, lang: 'pt-BR' }).join(), /document link/);
});

test("the other language's CV fails", () => {
  assert.match(checkHome(page({ extra: cvLink(EN_CV) }), { ...opts, files: cvFiles, lang: 'pt-BR' }).join(), /document link/);
  assert.match(checkHome(page({ lang: 'en', extra: cvLink(PT_CV) }), { ...opts, files: cvFiles, lang: 'en' }).join(), /document link/);
});

test('a lookalike path under cv/ fails, linked or in dist', () => {
  assert.match(checkHome(page({ extra: cvLink('cv/old-cv.pdf') }), { ...opts, lang: 'pt-BR' }).join(), /document link: \/cv\/old-cv\.pdf/);
  assert.match(checkHome(page({ extra: cvLink(`x/${PT_CV}`) }), { ...opts, lang: 'pt-BR' }).join(), /document link/);
  const files = new Set([...cvFiles, 'cv/old-cv.pdf']);
  assert.match(checkHome(page(), { ...opts, files, lang: 'pt-BR' }).join(), /document file in dist: cv\/old-cv\.pdf/);
});

test('with requireCv, the link and the file are required and the file must match its pin', () => {
  assert.match(checkHome(page(), { ...cvOpts, lang: 'pt-BR' }).join(), /CV link missing/);
  const missing = new Set([...opts.files, EN_CV]);
  assert.match(checkHome(page({ extra: cvLink(PT_CV) }), { ...cvOpts, files: missing, lang: 'pt-BR' }).join(), /CV file not in dist: cv\//);
  const changed = { ...cvHashes, [EN_CV]: '0'.repeat(64) };
  assert.match(checkHome(page({ lang: 'en', extra: cvLink(EN_CV) }), { ...cvOpts, cvHashes: changed, lang: 'en' }).join(), /not the approved file/);
});

test('a CV in dist that is not the pinned file fails without requireCv too', () => {
  const changed = { [PT_CV]: 'f'.repeat(64) };
  assert.match(checkHome(page({ extra: cvLink(PT_CV) }), { ...opts, files: cvFiles, cvHashes: changed, lang: 'pt-BR' }).join(), /not the approved file/);
});
