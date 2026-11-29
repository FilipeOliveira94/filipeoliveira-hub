// Content collections (I-08, D-001). The schemas and the PT/EN pair rule are
// in src/lib/content-schemas.ts. Invalid frontmatter, a case study without its
// PT/EN pair and a metric without `source` break `astro build`.
import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import type { Loader, LoaderContext } from 'astro/loaders';
import {
  caseSchema,
  experienceSchema,
  missingPairs,
  projectSchema,
  skillSchema,
} from './lib/content-schemas';

/**
 * Astro's file loader only logs a YAML parse error or an entry without an id
 * and carries on with the rest. This wrapper turns any error the loader logs
 * into a failed build.
 */
function failOnError(loader: Loader): Loader {
  return {
    ...loader,
    load: (context: LoaderContext) => {
      const logger = new Proxy(context.logger, {
        get(target, prop, receiver) {
          if (prop === 'error') {
            return (message: string) => {
              throw new Error(`[${context.collection}] ${message}`);
            };
          }
          const value = Reflect.get(target, prop, receiver);
          return typeof value === 'function' ? value.bind(target) : value;
        },
      });
      return loader.load({ ...context, logger });
    },
  };
}

/** Case studies: src/content/cases/pt/x.mdx ↔ src/content/cases/en/x.mdx. */
function pairedCases(): Loader {
  const inner = failOnError(glob({ pattern: '**/*.{md,mdx}', base: './src/content/cases' }));
  return {
    ...inner,
    name: 'paired-cases',
    load: async (context) => {
      await inner.load(context);
      const errors = missingPairs(context.store.keys());
      if (errors.length > 0) {
        throw new Error(`PT/EN pair missing (D-003):\n${errors.join('\n')}`);
      }
    },
  };
}

const cases = defineCollection({ loader: pairedCases(), schema: caseSchema });

const projects = defineCollection({
  loader: failOnError(file('src/content/projects.yaml')),
  schema: ({ image }) => projectSchema(image()),
});

const experience = defineCollection({
  loader: failOnError(file('src/content/experience.yaml')),
  schema: experienceSchema,
});

const skills = defineCollection({
  loader: failOnError(file('src/content/skills.yaml')),
  schema: skillSchema,
});

export const collections = { cases, projects, experience, skills };
