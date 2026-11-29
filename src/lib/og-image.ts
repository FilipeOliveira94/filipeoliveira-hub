// The Open Graph image (I-17): a logo lockup centred on the dark theme
// background, 1200×630, rendered at build time with sharp from a committed
// brand SVG (D-027). No photo goes into it (D-021). Per-page images are I-26.
import sharp from 'sharp';
import { OG_IMAGE } from './seo.mjs';

/** The dark theme background of src/assets/brand/tokens.css (--fi-bg). */
const BACKGROUND = '#120B20';
const LOGO_WIDTH = 840;

/** A PNG response with the given dark logo SVG on the brand background. */
export async function ogImage(logoSvg: string): Promise<Response> {
  const mark = await sharp(new TextEncoder().encode(logoSvg), { density: 600 })
    .resize({ width: LOGO_WIDTH })
    .png()
    .toBuffer();
  const png = await sharp({
    create: { width: OG_IMAGE.width, height: OG_IMAGE.height, channels: 3, background: BACKGROUND },
  })
    .composite([{ input: mark, gravity: 'center' }])
    .png()
    .toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
}
