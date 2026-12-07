// Lighthouse CI (I-04, D-014). Runs on every page of a build at the root
// (BASE_PATH=/): the static server of LHCI serves dist/ at "/".
// Accessibility, best practices and SEO below 0.95 fail; performance is only
// reported (scripts/lighthouse-summary.mjs), since it varies between runs.
// Since the release (HUB-31) the SEO score includes the is-crawlable audit, so
// a noindex left on a page fails here. The brand sample pages stay noindex for
// good (NOINDEX_PATHS in src/lib/seo.mjs, checked by scripts/check-seo.mjs), so
// they are held to accessibility and best practices only.
// Reports stay on disk in .lighthouseci/; nothing is uploaded to a public host.
const A11Y_AND_PRACTICES = {
  'categories:accessibility': ['error', { minScore: 0.95 }],
  'categories:best-practices': ['error', { minScore: 0.95 }],
};

module.exports = {
  ci: {
    collect: {
      staticDistDir: './dist',
      maxAutodiscoverUrls: 0,
      numberOfRuns: 1,
    },
    assert: {
      assertMatrix: [
        {
          matchingUrlPattern: '^(?!.*/brand/).*$',
          assertions: { ...A11Y_AND_PRACTICES, 'categories:seo': ['error', { minScore: 0.95 }] },
        },
        {
          matchingUrlPattern: '/brand/',
          assertions: A11Y_AND_PRACTICES,
        },
      ],
    },
    upload: {
      target: 'filesystem',
      outputDir: '.lighthouseci/reports',
    },
  },
};
