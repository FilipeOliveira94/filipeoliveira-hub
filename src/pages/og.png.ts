// The site-wide Open Graph image (I-17): the dark brand lockup centred on the
// dark theme background, 1200×630, rendered at build time from the committed
// logo (D-027). No photo goes into it (D-021). Per-page images are I-26.
import sharp from 'sharp';
import logo from '../assets/brand/logo/fi-logo-dark.svg?raw';
import { OG_IMAGE } from '../lib/seo.mjs';

/** The dark theme background of src/assets/brand/tokens.css (--fi-bg). */
const BACKGROUND = '#120B20';
const LOGO_WIDTH = 840;

export async function GET() {
  const mark = await sharp(new TextEncoder().encode(logo), { density: 600 })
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
