import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { paragraphs, prepareSvg, resolveDiagram } from './diagrams.ts';

const svg = (extra = '') =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<svg viewBox="0 0 400 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="x-title x-desc"${extra}><title id="x-title">Old</title><desc id="x-desc">Old desc</desc><rect width="10" height="10"/></svg>`;
const text = { title: 'Build & <deploy>', description: 'Flow of the site', summary: 'Checks, build, deploy.' };
const files = {
  '../assets/diagrams/flow/light.svg': svg(),
  '../assets/diagrams/flow/dark.svg': svg(),
};

test('resolveDiagram returns both versions with the page texts and the viewBox size', () => {
  const d = resolveDiagram('flow', files, text);
  for (const theme of ['light', 'dark']) {
    assert.equal(d[theme].width, 400);
    assert.equal(d[theme].height, 200);
    assert.match(d[theme].markup, /^<svg /);
    assert.match(d[theme].markup, /<title id="x-title">Build &amp; &lt;deploy&gt;<\/title>/);
    assert.match(d[theme].markup, /<desc id="x-desc">Flow of the site<\/desc>/);
  }
});

test('a missing version breaks the build', () => {
  const onlyLight = { '../assets/diagrams/flow/light.svg': svg() };
  assert.throws(() => resolveDiagram('flow', onlyLight, text), /missing src\/assets\/diagrams\/flow\/dark\.svg/);
  assert.throws(() => resolveDiagram('other', files, text), /light\.svg and .*dark\.svg/);
});

test('a missing or blank summary, title or description breaks the build', () => {
  assert.throws(() => resolveDiagram('flow', files, { ...text, summary: '  ' }), /summary is missing/);
  assert.throws(() => resolveDiagram('flow', files, { ...text, summary: undefined }), /summary is missing/);
  assert.throws(() => resolveDiagram('flow', files, { ...text, title: '' }), /title is missing/);
  assert.throws(() => resolveDiagram('flow', files, { ...text, description: '' }), /description is missing/);
});

test('a diagram with a script or an event handler is refused', () => {
  const withScript = svg().replace('<rect', '<script>alert(1)</script><rect');
  assert.throws(() => prepareSvg(withScript, text, 't'), /no script/);
  assert.throws(() => prepareSvg(svg(' onload="x()"'), text, 't'), /no script/);
});

test('an SVG without role, viewBox, title or desc is refused', () => {
  assert.throws(() => prepareSvg(svg().replace(' role="img"', ''), text, 't'), /role="img"/);
  assert.throws(() => prepareSvg(svg().replace(' viewBox="0 0 400 200"', ''), text, 't'), /viewBox/);
  assert.throws(() => prepareSvg(svg().replace('0 0 400 200', '0 0 0 200'), text, 't'), /viewBox/);
  assert.throws(() => prepareSvg(svg().replace(/<title[^]*<\/title>/, ''), text, 't'), /<title>/);
  assert.throws(() => prepareSvg(svg().replace(/<desc[^]*<\/desc>/, ''), text, 't'), /<desc>/);
  assert.throws(() => prepareSvg('<div></div>', text, 't'), /<svg>/);
});

test('every committed diagram has both versions and passes the checks', () => {
  const dir = new URL('../assets/diagrams/', import.meta.url);
  for (const name of ['deploy-flow']) {
    const pair = Object.fromEntries(
      ['light', 'dark'].map((t) => [`/diagrams/${name}/${t}.svg`, readFileSync(new URL(`${name}/${t}.svg`, dir), 'utf8')]),
    );
    const d = resolveDiagram(name, pair, text);
    assert.equal(d.light.width, d.dark.width);
    assert.equal(d.light.height, d.dark.height);
  }
});

test('paragraphs splits the summary on blank lines', () => {
  assert.deepEqual(paragraphs('One\nline.\n\n  Two.  \n\n'), ['One line.', 'Two.']);
});
