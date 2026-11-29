// Branded diagrams (I-12, D-024). Each diagram is a folder under
// src/assets/diagrams/<name>/ with light.svg and dark.svg, made with the
// diagram-design skill and the `filipe` profile. The Diagram component inlines
// both and shows the one of the current theme with CSS only, so a page with a
// diagram loads no diagram JS.
//
// Everything here throws on a problem: the component runs at build time, so a
// diagram without its summary, without one of the two versions, or with a
// script inside breaks `astro build`.

export const THEMES = ['light', 'dark'] as const;
export type Theme = (typeof THEMES)[number];

/** The texts a page gives each diagram, in the page's language. */
export interface DiagramText {
  title: string;
  description: string;
  summary: string;
}

export interface PreparedSvg {
  markup: string;
  width: number;
  height: number;
}

export type ResolvedDiagram = Record<Theme, PreparedSvg>;

function escapeXml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Replaces the text of the first <tag ...>...</tag>; throws when the element is missing. */
function replaceElementText(svg: string, tag: string, text: string, where: string): string {
  const pattern = new RegExp(`(<${tag}\\b[^>]*>)[\\s\\S]*?(</${tag}>)`);
  if (!pattern.test(svg)) {
    throw new Error(`${where}: the SVG has no <${tag}> element`);
  }
  return svg.replace(pattern, (_m, open: string, close: string) => `${open}${escapeXml(text)}${close}`);
}

/**
 * Checks one SVG file and returns its markup ready to inline: no XML prolog,
 * <title> and <desc> carrying the page's texts, and the size of its viewBox.
 */
export function prepareSvg(source: string, text: Pick<DiagramText, 'title' | 'description'>, where: string): PreparedSvg {
  const svg = source.replace(/^\s*<\?xml[^>]*\?>\s*/, '').trim();
  const open = svg.match(/^<svg\b[^>]*>/);
  if (!open) {
    throw new Error(`${where}: the file does not start with an <svg> element`);
  }
  if (/<script\b/i.test(svg) || /\son[a-z]+\s*=/i.test(svg)) {
    throw new Error(`${where}: a diagram carries no script or event handler (I-12)`);
  }
  if (!/\srole="img"/.test(open[0])) {
    throw new Error(`${where}: the <svg> element needs role="img"`);
  }
  const viewBox = open[0].match(/\sviewBox="([^"]*)"/);
  const numbers = viewBox ? viewBox[1].trim().split(/[\s,]+/).map(Number) : [];
  if (numbers.length !== 4 || numbers.some((n) => !Number.isFinite(n)) || numbers[2] <= 0 || numbers[3] <= 0) {
    throw new Error(`${where}: the <svg> element needs a viewBox with a positive width and height`);
  }
  let markup = replaceElementText(svg, 'title', text.title, where);
  markup = replaceElementText(markup, 'desc', text.description, where);
  return { markup, width: numbers[2], height: numbers[3] };
}

/**
 * Finds the light and dark versions of a diagram among the SVG files given as
 * { path: contents } (import.meta.glob) and checks the page's texts.
 */
export function resolveDiagram(name: string, files: Record<string, string>, text: DiagramText): ResolvedDiagram {
  const where = `diagram "${name}"`;
  for (const key of ['title', 'description', 'summary'] as const) {
    if (typeof text[key] !== 'string' || text[key].trim() === '') {
      throw new Error(`${where}: the ${key} is missing; every diagram has a title, a description and a text summary (I-12)`);
    }
  }
  const paths = Object.keys(files);
  const find = (theme: Theme) => paths.find((p) => p.endsWith(`/diagrams/${name}/${theme}.svg`));
  const missing = THEMES.filter((theme) => find(theme) === undefined);
  if (missing.length > 0) {
    throw new Error(
      `${where}: missing ${missing.map((t) => `src/assets/diagrams/${name}/${t}.svg`).join(' and ')}; every diagram has a light and a dark version (D-024)`,
    );
  }
  const [light, dark] = THEMES.map((theme) => {
    const path = find(theme) as string;
    return prepareSvg(files[path], text, `${where} (${theme})`);
  });
  return { light, dark };
}

/** The summary's paragraphs: blank lines separate them. */
export function paragraphs(summary: string): string[] {
  return summary
    .split(/\n\s*\n/)
    .map((p) => p.trim().replace(/\s+/g, ' '))
    .filter((p) => p !== '');
}
