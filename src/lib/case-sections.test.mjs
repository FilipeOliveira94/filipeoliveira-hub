import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkSections, requiredHeadings, SECTION_LABELS, showDrafts } from './case-sections.ts';

const h2 = (texts) => texts.map((text) => ({ depth: 2, text }));

test('the full variant needs sections 2-7 and the short one context, architecture and results', () => {
  assert.deepEqual(requiredHeadings('full', 'pt-BR'), [
    'Contexto e problema',
    'Restrições',
    'Arquitetura',
    'Decisões e trade-offs',
    'Resultados',
    'O que eu faria diferente',
  ]);
  assert.deepEqual(requiredHeadings('short', 'en'), ['Context and problem', 'Architecture', 'Results']);
});

test('both languages label the same eight sections', () => {
  assert.deepEqual(Object.keys(SECTION_LABELS['pt-BR']), Object.keys(SECTION_LABELS.en));
  assert.equal(Object.keys(SECTION_LABELS.en).length, 8);
});

test('a body with the required headings passes; ### subsections are free', () => {
  const headings = [...h2(requiredHeadings('full', 'en')), { depth: 3, text: 'A decision' }];
  assert.deepEqual(checkSections('full', 'en', headings), []);
  assert.deepEqual(checkSections('short', 'pt-BR', h2(requiredHeadings('short', 'pt-BR'))), []);
});

test('a missing section fails and names it', () => {
  const headings = h2(requiredHeadings('full', 'pt-BR').filter((t) => t !== 'Restrições'));
  assert.deepEqual(checkSections('full', 'pt-BR', headings), ['missing section "## Restrições"']);
});

test('an unknown ## heading fails, and so does a label of the other language', () => {
  const extra = h2([...requiredHeadings('short', 'en'), 'Appendix']);
  assert.match(checkSections('short', 'en', extra)[0], /unexpected "## Appendix"/);
  const wrongLang = h2(requiredHeadings('short', 'en'));
  assert.ok(checkSections('short', 'pt-BR', wrongLang).length > 0);
});

test('sections out of order, or repeated, fail', () => {
  const [a, b, c] = requiredHeadings('short', 'en');
  assert.match(checkSections('short', 'en', h2([b, a, c]))[0], /out of order or repeated/);
  assert.match(checkSections('short', 'en', h2([a, b, c, c]))[0], /out of order or repeated/);
});

test('drafts are built in dev or with SHOW_DRAFTS, never otherwise', () => {
  assert.equal(showDrafts(true, false), true);
  assert.equal(showDrafts(false, true), true);
  assert.equal(showDrafts(false, false), false);
});
