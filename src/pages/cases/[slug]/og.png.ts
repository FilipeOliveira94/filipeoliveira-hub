// The Open Graph image of a PT case study (HUB-38); its EN pair is
// src/pages/en/cases/[slug]/og.png.ts.
import type { APIRoute } from 'astro';
import type { CollectionEntry } from 'astro:content';
import { casePaths } from '../../../lib/cases';
import { ogCardImage } from '../../../lib/og-image';
import { t } from '../../../i18n/ui';

export const getStaticPaths = () => casePaths('pt-BR');

export const GET: APIRoute = ({ props }) => {
  const { entry } = props as { entry: CollectionEntry<'cases'> };
  return ogCardImage({ kicker: t('pt-BR').linkCase, title: entry.data.title, lang: 'pt-BR' });
};
