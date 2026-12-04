// Filipe's CV as a PDF, in PT and EN (D-031). The files live in the private
// assets repository's cv/ folder, never in this public repository (D-021), and
// scripts/prepare-assets.mjs copies them into public/cv/, which git ignores.
//
// Each file is pinned by its SHA-256: the build refuses any other file, so a
// new CV in the assets repository reaches the site only through a reviewed PR
// here that changes its pin. Filipe approves the exact file in that PR; the
// published PDF has no phone number (AGENTS.md §6).
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** Folder of the CV files inside the assets checkout. */
export const CV_SOURCE = 'cv';
/** Site path of the copied files, under public/. */
export const CV_PATH = 'cv';

/** The approved file of each language and its pin (HUB-55). */
export const CV = {
  'pt-BR': { file: 'filipe-oliveira-cv-pt.pdf', sha256: 'a727be53e6e94a037262700177d2f84990d40191c836b3761df2445ae9abe328' },
  en: { file: 'filipe-oliveira-cv-en.pdf', sha256: 'b0b40c60bbc92dc6200bc2fd2cbf09df6c1b4c7122db77ddc74f6d8f9858c9d0' },
};

/** Hex SHA-256 of a file. */
export const sha256 = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');

/** Site path of a language's CV, without the base path: "cv/<file>". */
export const cvPath = (lang, cv = CV) => `${CV_PATH}/${cv[lang].file}`;

/** Whether both CV files were prepared into `dir` (public/cv/). */
export const cvAvailable = (dir, cv = CV) => Object.values(cv).every(({ file }) => existsSync(join(dir, file)));
