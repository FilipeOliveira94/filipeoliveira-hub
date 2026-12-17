// The Open Graph image of an EN case study (HUB-38); its PT pair is
// src/pages/cases/[slug]/og.png.ts.
import type { APIRoute } from 'astro';
import type { CollectionEntry } from 'astro:content';
import { casePaths } from '../../../../lib/cases';
import { ogCardImage } from '../../../../lib/og-image';
import { t } from '../../../../i18n/ui';

export const getStaticPaths = () => casePaths('en');

export const GET: APIRoute = ({ props }) => {
  const { entry } = props as { entry: CollectionEntry<'cases'> };
  return ogCardImage({ kicker: t('en').linkCase, title: entry.data.title, lang: 'en' });
};
