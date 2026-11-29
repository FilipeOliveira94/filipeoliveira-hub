import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { checkCaseSample, h2Texts, PAGES } from './check-case-sample.mjs';
import { BODY_SECTIONS, SECTION_LABELS } from '../src/lib/case-sections.ts';

const sections = (lang) => {
  const l = SECTION_LABELS[lang];
  return [l.summary, ...BODY_SECTIONS.full.map((k) => l[k]), l.links];
};
const page = (texts) => texts.map((t, i) => `<h2 id="s${i}"><span>${t}</span></h2><p>x</p>`).join('');

async function dist(pt, en) {
  const dir = await mkdtemp(path.join(tmpdir(), 'case-sample-'));
  for (const [lang, html] of [['pt-BR', pt], ['en', en]]) {
    if (html === null) continue;
    const file = path.join(dir, PAGES[lang]);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, html);
  }
  return dir;
}

test('h2Texts strips the tags inside a heading', () => {
  assert.deepEqual(h2Texts('<h2 class="a">Resumo <span>x</span></h2><h3>no</h3>'), ['Resumo x']);
});

test('the eight sections in PT and EN pass', async () => {
  assert.deepEqual(await checkCaseSample(await dist(page(sections('pt-BR')), page(sections('en')))), []);
});

test('a missing section or a missing page fails', async () => {
  const short = sections('en').filter((t) => t !== 'Constraints');
  const errors = await checkCaseSample(await dist(null, page(short)));
  assert.equal(errors.length, 2);
  assert.match(errors[0], /cases\/sample\/index.html: missing/);
  assert.match(errors[1], /en\/cases\/sample/);
});
