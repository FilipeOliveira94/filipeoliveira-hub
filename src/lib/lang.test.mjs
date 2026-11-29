// Plain JS so astro check needs no @types/node; Node strips the types of lang.ts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { alternatePath, alternates, langOf, pathIn, sitePathOf } from './lang.ts';

test('alternatePath translates the slugs of SLUGS (I-15)', () => {
  assert.equal(alternatePath('/projetos/'), '/en/projects/');
  assert.equal(alternatePath('/en/projects/'), '/projetos/');
  assert.equal(alternatePath('/projetos/index.html'), '/en/projects/index.html');
  assert.equal(alternatePath('/en/projects/index.html'), '/projetos/index.html');
  assert.equal(alternatePath('/projetos-x/'), '/en/projetos-x/');
  assert.equal(pathIn('en', '/projetos/'), '/en/projects/');
  assert.equal(pathIn('pt-BR', '/en/projects/'), '/projetos/');
});

test('alternatePath mirrors PT and EN paths', () => {
  assert.equal(alternatePath('/'), '/en/');
  assert.equal(alternatePath('/en/'), '/');
  assert.equal(alternatePath('/en'), '/');
  assert.equal(alternatePath('/brand/'), '/en/brand/');
  assert.equal(alternatePath('/en/brand/'), '/brand/');
  assert.equal(alternatePath('brand/'), '/en/brand/');
});

test('alternatePath does not treat /english or /en-x as EN', () => {
  assert.equal(alternatePath('/english/'), '/en/english/');
  assert.equal(alternatePath('/en-x/'), '/en/en-x/');
});

test('langOf', () => {
  assert.equal(langOf('/'), 'pt-BR');
  assert.equal(langOf('/brand/'), 'pt-BR');
  assert.equal(langOf('/en'), 'en');
  assert.equal(langOf('/en/brand/'), 'en');
  assert.equal(langOf('/english/'), 'pt-BR');
});

test('sitePathOf strips the base path', () => {
  assert.equal(sitePathOf('/brand/', '/'), '/brand/');
  assert.equal(sitePathOf('/filipeoliveira-hub/en/brand/', '/filipeoliveira-hub'), '/en/brand/');
  assert.equal(sitePathOf('/filipeoliveira-hub/en/brand/', '/filipeoliveira-hub/'), '/en/brand/');
  assert.equal(sitePathOf('/filipeoliveira-hub', '/filipeoliveira-hub'), '/');
});

test('pathIn gives the page in either language', () => {
  assert.equal(pathIn('pt-BR', '/brand/'), '/brand/');
  assert.equal(pathIn('en', '/brand/'), '/en/brand/');
  assert.equal(pathIn('pt-BR', '/en/brand/'), '/brand/');
  assert.equal(pathIn('en', '/en/brand/'), '/en/brand/');
  assert.equal(pathIn('en', '/'), '/en/');
});

test('alternates are the same from either page of a pair', () => {
  const expected = [
    { hreflang: 'pt-BR', path: '/brand/' },
    { hreflang: 'en', path: '/en/brand/' },
    { hreflang: 'x-default', path: '/brand/' },
  ];
  assert.deepEqual(alternates('/brand/'), expected);
  assert.deepEqual(alternates('/en/brand/'), expected);
  assert.deepEqual(alternates('/en/'), [
    { hreflang: 'pt-BR', path: '/' },
    { hreflang: 'en', path: '/en/' },
    { hreflang: 'x-default', path: '/' },
  ]);
});
