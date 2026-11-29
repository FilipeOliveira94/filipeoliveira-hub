// Plain JS so astro check needs no @types/node; Node strips the types of projects.ts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { projectLinks, projectPeriod } from './projects.ts';

const repo = { kind: 'repo', url: 'https://github.com/x/y' };

test('a project with a published case of the same slug links to it first', () => {
  assert.deepEqual(projectLinks('open-data-platform', [repo], ['open-data-platform'], 'pt-BR'), [
    { kind: 'case', url: '/cases/open-data-platform/' },
    repo,
  ]);
  assert.deepEqual(projectLinks('fiber-optic-isp', [], new Set(['fiber-optic-isp']), 'en'), [
    { kind: 'case', url: '/en/cases/fiber-optic-isp/' },
  ]);
});

test('without a case the links stay as written', () => {
  assert.deepEqual(projectLinks('aconta', [repo], ['open-data-platform'], 'pt-BR'), [repo]);
  assert.deepEqual(projectLinks('aconta', [], [], 'en'), []);
});

test('a hand-written case link is not doubled', () => {
  const own = { kind: 'case', url: '/cases/x/' };
  assert.deepEqual(projectLinks('x', [own, repo], ['x'], 'pt-BR'), [{ kind: 'case', url: '/cases/x/' }, repo]);
});

test('projectPeriod', () => {
  assert.equal(projectPeriod('2024-05', '2025-01', 'pt-BR'), 'mai/2024 – jan/2025');
  assert.equal(projectPeriod('2024-05', '2025-01', 'en'), 'May 2024 – Jan 2025');
  assert.equal(projectPeriod('2026-05', '2026-05', 'en'), 'May 2026');
  assert.equal(projectPeriod('2026-05', null, 'pt-BR'), 'mai/2026 – atual');
});
