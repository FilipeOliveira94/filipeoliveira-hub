import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { missingPaths } from './check-odp-sources.mjs';

const git = (dir, ...args) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8' }).trim();

test('missingPaths lists the cited files absent at the commit, and throws on an unknown commit', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'odp-sources-'));
  git(dir, 'init', '-q');
  mkdirSync(path.join(dir, 'docs'));
  writeFileSync(path.join(dir, 'docs', 'a.md'), 'a');
  git(dir, 'add', '.');
  git(dir, '-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', 'a');
  const sha = git(dir, 'rev-parse', 'HEAD');
  assert.deepEqual(missingPaths(dir, sha, ['docs/a.md', 'docs', 'docs/b.md']), ['docs/b.md']);
  assert.throws(() => missingPaths(dir, '0'.repeat(40), ['docs/a.md']));
});
