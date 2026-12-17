// The Open Graph image of the EN projects page (HUB-38); its PT pair is
// src/pages/projetos/og.png.ts.
import { ogCardImage } from '../../../lib/og-image';
import { t } from '../../../i18n/ui';

const ui = t('en');
export const GET = () => ogCardImage({ kicker: ui.projects, title: ui.projectsIntro, lang: 'en' });
