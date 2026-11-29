// The EN Open Graph image (I-17), with the EN logo lockup; its PT pair is
// ../og.png.ts.
import logo from '../../assets/brand/logo/fi-logo-dark-en.svg?raw';
import { ogImage } from '../../lib/og-image';

export const GET = () => ogImage(logo);
