// The Open Graph images, 1200×630 PNGs rendered at build time with sharp from
// committed brand files (D-027). No photo goes into them (D-021).
// - ogImage (I-17): the language default, a logo lockup centred on the dark
//   theme background.
// - ogCardImage (HUB-38): the page's own image for the case studies and the
//   projects page: a kicker and a title in Urbanist, with the logo lockup and
//   the domain at the bottom. satori lays the text out as vector paths, since
//   sharp cannot load the woff2 fonts; sharp turns its SVG into a PNG.
import satori from 'satori';
import sharp from 'sharp';
import urbanist500 from '../assets/brand/fonts/urbanist-latin-500-normal.woff?inline';
import urbanist700 from '../assets/brand/fonts/urbanist-latin-700-normal.woff?inline';
import logoPt from '../assets/brand/logo/fi-logo-dark.svg?raw';
import logoEn from '../assets/brand/logo/fi-logo-dark-en.svg?raw';
import type { Lang } from './lang';
import { OG_IMAGE } from './seo.mjs';

/** Dark theme colours of src/assets/brand/tokens.css. */
const DARK = { bg: '#120B20', ink: '#F1ECFA', muted: '#B3A8C9', accent: '#C9ADFF' };
const LOGO_WIDTH = 840;
const LOGO = { 'pt-BR': logoPt, en: logoEn } as const;
/** The lockup in the card footer, at the logo's 307.94×80.8 aspect ratio. */
const CARD_LOGO = { width: 340, height: 89 };
const DOMAIN = 'filipeoliveira-hub.com.br';

const png = (buffer: Buffer) => new Response(new Uint8Array(buffer), { headers: { 'Content-Type': 'image/png' } });

/** The bytes of a font imported with Vite's ?inline (a base64 data URL). */
const fontData = (dataUrl: string) => Buffer.from(dataUrl.slice(dataUrl.indexOf(',') + 1), 'base64');

/** A PNG response with the given dark logo SVG on the brand background. */
export async function ogImage(logoSvg: string): Promise<Response> {
  const mark = await sharp(new TextEncoder().encode(logoSvg), { density: 600 })
    .resize({ width: LOGO_WIDTH })
    .png()
    .toBuffer();
  const image = await sharp({
    create: { width: OG_IMAGE.width, height: OG_IMAGE.height, channels: 3, background: DARK.bg },
  })
    .composite([{ input: mark, gravity: 'center' }])
    .png()
    .toBuffer();
  return png(image);
}

type Node = { type: string; props: Record<string, unknown> };
const div = (style: Record<string, unknown>, children: unknown): Node => ({ type: 'div', props: { style, children } });

/** A PNG response with a page's own Open Graph card: kicker, title, logo and domain. */
export async function ogCardImage({ kicker, title, lang }: { kicker: string; title: string; lang: Lang }): Promise<Response> {
  const logo = `data:image/svg+xml;base64,${Buffer.from(LOGO[lang]).toString('base64')}`;
  const card = div(
    { width: '100%', height: '100%', display: 'flex', flexDirection: 'column', padding: '72px 80px', background: DARK.bg, fontFamily: 'Urbanist' },
    [
      div({ display: 'flex', fontSize: 30, fontWeight: 700, color: DARK.accent, letterSpacing: 2, textTransform: 'uppercase' }, kicker),
      div({ display: 'flex', marginTop: 24, fontSize: 64, fontWeight: 700, color: DARK.ink, lineHeight: 1.15, maxWidth: 1000 }, title),
      div(
        { display: 'flex', position: 'absolute', left: 80, right: 80, bottom: 64, alignItems: 'center', justifyContent: 'space-between' },
        [
          { type: 'img', props: { src: logo, width: CARD_LOGO.width, height: CARD_LOGO.height, style: CARD_LOGO } },
          div({ display: 'flex', fontSize: 26, fontWeight: 500, color: DARK.muted }, DOMAIN),
        ],
      ),
    ],
  );
  const svg = await satori(card as Parameters<typeof satori>[0], {
    width: OG_IMAGE.width,
    height: OG_IMAGE.height,
    fonts: [
      { name: 'Urbanist', data: fontData(urbanist500), weight: 500, style: 'normal' },
      { name: 'Urbanist', data: fontData(urbanist700), weight: 700, style: 'normal' },
    ],
  });
  return png(await sharp(Buffer.from(svg)).png().toBuffer());
}
