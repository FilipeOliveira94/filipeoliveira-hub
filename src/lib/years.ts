// Years of experience (I-09, D-030). The number is never written by hand in a
// content file: pages render yearsSince(start, today) at build time and
// YearsCounter.astro corrects it in the browser with the visitor's date.

/** Start of Filipe's data roles: BI intern at Escola DNC, from his CV (D-030). */
export const DATA_START = '2020-09-01';
/** Start of his data engineering roles: Data Lead at Escola DNC, from his CV (D-030). */
export const DE_START = '2022-01-01';

/** Every start the home page shows, for scripts/check-home.mjs. */
export const CAREER_STARTS = [DATA_START, DE_START];

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

function parts(date: string | Date): [number, number, number] {
  if (date instanceof Date) return [date.getFullYear(), date.getMonth() + 1, date.getDate()];
  const match = ISO_DATE.exec(date);
  if (!match) throw new Error(`Expected a YYYY-MM-DD date, got "${date}"`);
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

/**
 * Full years from `start` to `today`, both YYYY-MM-DD strings or Dates (a
 * Date is read in local time). The year turns on the anniversary day itself.
 */
export function yearsSince(start: string | Date, today: string | Date = new Date()): number {
  const [sy, sm, sd] = parts(start);
  const [ty, tm, td] = parts(today);
  const beforeAnniversary = tm < sm || (tm === sm && td < sd);
  return Math.max(0, ty - sy - (beforeAnniversary ? 1 : 0));
}
