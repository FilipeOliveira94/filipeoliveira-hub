// Month and year as the CV writes them (I-10): "mai/2024" in PT, "May 2024"
// in EN. Fixed names, so the output does not depend on the build's locale.
import type { Lang } from './lang';

const NAMES: Record<Lang, string[]> = {
  'pt-BR': ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

const MONTH = /^(\d{4})-(0[1-9]|1[0-2])$/;

/** A YYYY-MM month in the page's language. */
export function formatMonth(month: string, lang: Lang): string {
  const match = MONTH.exec(month);
  if (!match) throw new Error(`Expected a YYYY-MM month, got "${month}"`);
  const name = NAMES[lang][Number(match[2]) - 1];
  return lang === 'en' ? `${name} ${match[1]}` : `${name}/${match[1]}`;
}
