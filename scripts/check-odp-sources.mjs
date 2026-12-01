// Checks that every open-data-platform file the case study cites exists at the
// pinned commit (I-14). Needs a local clone of open-data-platform in ODP_DIR;
// without it (as in CI) it says so and exits 0. The commit and the cited files
// come from docs/case-sources/open-data-platform.md and the two MDX files.
//   ODP_DIR=~/open-data-platform node scripts/check-odp-sources.mjs
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { citedPaths, ledgerSha } from '../src/lib/case-sources.mjs';

const FILES = [
  'docs/case-sources/open-data-platform.md',
  'src/content/cases/pt/open-data-platform.mdx',
  'src/content/cases/en/open-data-platform.mdx',
];

/** The cited paths missing at `sha` in the repository at `dir`. */
export function missingPaths(dir, sha, paths) {
  execFileSync('git', ['-C', dir, 'cat-file', '-e', `${sha}^{commit}`], { stdio: 'ignore' });
  return paths.filter((p) => {
    try {
      execFileSync('git', ['-C', dir, 'cat-file', '-e', `${sha}:${p}`], { stdio: 'ignore' });
      return false;
    } catch {
      return true;
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const texts = FILES.map((f) => readFileSync(new URL(f, `file://${root}`), 'utf8'));
  const sha = ledgerSha(texts[0]);
  const paths = [...new Set(texts.flatMap(citedPaths))].sort();
  const dir = process.env.ODP_DIR;
  if (!dir) {
    console.log(`ODP_DIR is not set: skipped the check of ${paths.length} cited files at ${sha}.`);
    process.exit(0);
  }
  let missing;
  try {
    missing = missingPaths(dir, sha, paths);
  } catch {
    console.error(`${dir}: commit ${sha} not found (git fetch in that clone first).`);
    process.exit(1);
  }
  if (missing.length) {
    console.error(`Missing at ${sha}:\n${missing.join('\n')}`);
    process.exit(1);
  }
  console.log(`All ${paths.length} cited files exist at ${sha}.`);
}
