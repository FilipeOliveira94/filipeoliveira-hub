import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkHome, visibleText } from './check-home.mjs';
import { PHOTOS } from '../src/lib/photos.mjs';

const CERTS = [{ name: 'AWS Certified Cloud Practitioner', year: 2023 }, { name: 'Professional Cloud Architect', year: 2024 }];
const SKILLS = {
  'pt-BR': `<section><h2 id="skills-heading">Competências</h2><h3>Certificações</h3><ul><li>AWS Certified Cloud Practitioner · AWS · 2023</li><li>Professional Cloud Architect · Google Cloud · 2024</li></ul><h3>Formação</h3><h3>Idiomas</h3></section>`,
  en: `<section><h2 id="skills-heading">Skills</h2><h3>Certifications</h3><ul><li>AWS Certified Cloud Practitioner · AWS · 2023</li><li>Professional Cloud Architect · Google Cloud · 2024</li></ul><h3>Education</h3><h3>Languages</h3></section>`,
};

const page = ({ lang = 'pt-BR', years = 7, extra = '', photo = true, skills = true } = {}) => `<!doctype html><html lang="${lang}"><body>
<p class="eyebrow">${lang === 'en' ? 'São José dos Campos, SP, Brazil' : 'São José dos Campos, SP, Brasil'}</p>
<a href="mailto:filipe@example.com">E-mail</a><a href="https://www.linkedin.com/in/x/">LinkedIn</a><a href="https://github.com/x">GitHub</a>
<span data-years-since="2019-09-01">${years}</span>
${photo ? PHOTOS.map(({ name }) => `<picture><source srcset="/_astro/${name}.abc.avif 240w" type="image/avif"><source srcset="/_astro/${name}.abc.webp 240w" type="image/webp"><img src="/_astro/${name}.abc.jpg"></picture>`).join('') : ''}
${skills ? SKILLS[lang] : ''}
${extra}<script>const n = "(12) 99999-9999";</script></body></html>`;

const opts = { years: 7, certifications: CERTS, files: new Set(PHOTOS.flatMap(({ name }) => [`_astro/${name}.abc.avif`, `_astro/${name}.abc.webp`])) };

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

test('a wrong years number fails', () => {
  assert.match(checkHome(page({ years: 6 }), { ...opts, lang: 'pt-BR' }).join(), /years/);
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

test('a CV file, linked or in dist, fails (AGENTS.md §6)', () => {
  assert.match(checkHome(page({ extra: '<a href="/cv.pdf">CV</a>' }), { ...opts, lang: 'pt-BR' }).join(), /document link/);
  assert.match(checkHome(page({ extra: '<a href="/files/resume.docx?v=1">CV</a>' }), { ...opts, lang: 'pt-BR' }).join(), /document link/);
  const files = new Set([...opts.files, 'downloads/Filipe-CV.PDF']);
  assert.match(checkHome(page(), { ...opts, files, lang: 'pt-BR' }).join(), /document file in dist: downloads\/Filipe-CV\.PDF/);
});
