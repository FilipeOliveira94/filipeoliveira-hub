// The Open Graph image of the PT projects page (HUB-38); its EN pair is
// src/pages/en/projects/og.png.ts.
import { ogCardImage } from '../../lib/og-image';
import { t } from '../../i18n/ui';

const ui = t('pt-BR');
export const GET = () => ogCardImage({ kicker: ui.projects, title: ui.projectsIntro, lang: 'pt-BR' });
