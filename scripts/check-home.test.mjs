import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkHome, visibleText } from './check-home.mjs';

const page = ({ lang = 'pt-BR', years = 7, extra = '', photo = true } = {}) => `<!doctype html><html lang="${lang}"><body>
<p class="eyebrow">${lang === 'en' ? 'São José dos Campos, SP, Brazil' : 'São José dos Campos, SP, Brasil'}</p>
<a href="mailto:filipe@example.com">E-mail</a><a href="https://www.linkedin.com/in/x/">LinkedIn</a><a href="https://github.com/x">GitHub</a>
<span data-years-since="2019-09-01">${years}</span>
${photo ? '<picture><source srcset="/_astro/portrait.abc.avif 320w" type="image/avif"><source srcset="/_astro/portrait.abc.webp 320w" type="image/webp"><img src="/_astro/portrait.abc.png"></picture>' : ''}
${extra}<script>const n = "(12) 99999-9999";</script></body></html>`;

const opts = { years: 7, files: new Set(['_astro/portrait.abc.avif', '_astro/portrait.abc.webp']) };

test('a complete home page passes', () => {
  assert.deepEqual(checkHome(page(), { ...opts, lang: 'pt-BR', requirePhoto: true }), []);
  assert.deepEqual(checkHome(page({ lang: 'en' }), { ...opts, lang: 'en', requirePhoto: true }), []);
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

test('with requirePhoto, the AVIF and WebP portrait must be on the page and in dist', () => {
  assert.match(checkHome(page({ photo: false }), { ...opts, lang: 'pt-BR', requirePhoto: true }).join(), /portrait/);
  assert.match(checkHome(page(), { ...opts, files: new Set(), lang: 'pt-BR', requirePhoto: true }).join(), /portrait/);
  assert.deepEqual(checkHome(page({ photo: false }), { ...opts, lang: 'pt-BR' }), []);
});
