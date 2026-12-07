// Shared drawing helpers for the case-study diagrams (I-14, HUB-30): the
// `filipe` profile of diagram-design (D-024), one canvas per diagram, language
// and skin, and the writer that puts each diagram under src/assets/diagrams/.
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const OUT = fileURLToPath(new URL('../../src/assets/diagrams/', import.meta.url));


// The `filipe` profile of diagram-design (~/.diagram-design/profiles/filipe.md),
// as used by the I-12 deploy-flow diagram.
export const THEMES = {
  light: {
    bg: '#F3F0F9', node: '#FFFFFF', zone: '#E2D8F6', ink: '#241A3D', muted: '#5E5470', soft: '#6A6080',
    rule: 'rgba(36,26,61,0.12)', accent: '#CC1F63', accentFill: 'rgba(240,55,127,0.07)', link: '#5B2BB8',
  },
  dark: {
    bg: '#1A1229', node: '#120B20', zone: '#2B1E4A', ink: '#F1ECFA', muted: '#B3A8C9', soft: '#A397BB',
    rule: 'rgba(241,236,250,0.12)', accent: '#FF6FA6', accentFill: 'rgba(255,111,166,0.10)', link: '#C9ADFF',
  },
};
const SANS = "'Urbanist', system-ui, sans-serif";
const MONO = 'ui-monospace, Menlo, Consolas, monospace';
// Width budget per character (diagram-design style guide: 0.60em sans, 0.62em mono).
const SANS_W = 14 * 0.6;
const MONO_W = 10 * 0.62;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** An orthogonal path through points, each bend a quarter turn of radius r. */
export function elbow(points, r = 8) {
  let d = `M${points[0][0]},${points[0][1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i - 1];
    const [cx, cy] = points[i];
    const [nx, ny] = points[i + 1];
    const inX = Math.sign(cx - px), inY = Math.sign(cy - py);
    const outX = Math.sign(nx - cx), outY = Math.sign(ny - cy);
    d += ` L${cx - inX * r},${cy - inY * r} Q${cx},${cy} ${cx + outX * r},${cy + outY * r}`;
  }
  const [lx, ly] = points.at(-1);
  return `${d} L${lx},${ly}`;
}

/** Builds one diagram in one language and skin. */
export function canvas(id, t, lang) {
  const parts = { arrows: [], labels: [], nodes: [], top: [] };
  const L = (v) => (typeof v === 'string' ? v : v[lang]);
  const fits = (text, size, w, where) => {
    const need = text.length * size;
    if (need > w) throw new Error(`${id}: "${text}" needs ${Math.round(need)}px, ${where} has ${w}`);
  };
  const api = {
    L,
    /** kind: built | planned | focal | store | event | step | gate */
    node(x, y, w, h, { name, sub, sub2, kind = 'built' }) {
      const n = L(name);
      const lines = [sub, sub2].filter(Boolean).map(L);
      fits(n, SANS_W, w - 16, `node ${n}`);
      for (const s of lines) fits(s, MONO_W, w - 16, `node ${n}`);
      const styles = {
        built: { fill: t.node, stroke: t.ink, text: t.ink, subText: t.soft, dash: '' },
        planned: { fill: t.bg, stroke: t.soft, text: t.soft, subText: t.soft, dash: ' stroke-dasharray="5,4"' },
        focal: { fill: t.accentFill, stroke: t.accent, text: t.ink, subText: t.soft, dash: '', width: 1.4 },
        store: { fill: t.zone, stroke: t.muted, text: t.ink, subText: t.soft, dash: '' },
        event: { fill: t.zone, stroke: t.link, text: t.ink, subText: t.soft, dash: '', rx: 20 },
        step: { fill: t.node, stroke: t.ink, text: t.ink, subText: t.soft, dash: '' },
        gate: { fill: t.accentFill, stroke: t.accent, text: t.ink, subText: t.soft, dash: '', width: 1.4 },
      };
      const s = styles[kind];
      const rx = s.rx ?? 6;
      const cx = x + w / 2;
      const total = 14 + lines.length * 15;
      let ty = y + h / 2 - total / 2 + 12;
      let out = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${t.bg}"/>`;
      out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${s.fill}" stroke="${s.stroke}" stroke-width="${s.width ?? 1}"${s.dash}/>`;
      out += `<text x="${cx}" y="${ty}" fill="${s.text}" font-size="14" font-weight="700" font-family="${SANS}" text-anchor="middle">${esc(n)}</text>`;
      for (const line of lines) {
        ty += 15;
        out += `<text x="${cx}" y="${ty}" fill="${s.subText}" font-size="10" font-family="${MONO}" text-anchor="middle">${esc(line)}</text>`;
      }
      parts.nodes.push(out);
    },
    /** A container drawn before the arrows, with an eyebrow at its top left. */
    zone(x, y, w, h, eyebrow) {
      const e = L(eyebrow);
      parts.arrows.unshift(
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${t.zone}" fill-opacity="0.45" stroke="${t.rule}" stroke-width="1"/>` +
          `<text x="${x + 12}" y="${y + 18}" fill="${t.muted}" font-size="10" font-family="${MONO}" letter-spacing="0.12em">${esc(e)}</text>`,
      );
    },
    /** color: muted | accent | link; dashed for planned or passive paths. */
    arrow(points, { color = 'muted', dashed = false } = {}) {
      const stroke = { muted: t.muted, accent: t.accent, link: t.link }[color];
      const marker = { muted: 'arrow', accent: 'arrow-accent', link: 'arrow-link' }[color];
      const dash = dashed ? ' stroke-dasharray="5,4"' : '';
      const d = points.length === 2 ? null : elbow(points);
      parts.arrows.push(
        d
          ? `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${color === 'accent' ? 1.4 : 1.2}"${dash} marker-end="url(#${id}-${marker})"/>`
          : `<line x1="${points[0][0]}" y1="${points[0][1]}" x2="${points[1][0]}" y2="${points[1][1]}" stroke="${stroke}" stroke-width="${color === 'accent' ? 1.4 : 1.2}"${dash} marker-end="url(#${id}-${marker})"/>`,
      );
    },
    /** A masked arrow label centred at (x, y): the mask spans y-7 to y+7. */
    label(x, y, text, { color = 'soft', anchor = 'middle' } = {}) {
      const s = L(text).toUpperCase();
      const w = Math.ceil((s.length * MONO_W + 8) / 2) * 2;
      const left = anchor === 'start' ? x : x - w / 2;
      const tx = anchor === 'start' ? x + 4 : x;
      parts.labels.push(
        `<rect x="${left}" y="${y - 7}" width="${w}" height="14" rx="2" fill="${t.bg}"/>` +
          `<text x="${tx}" y="${y + 3.5}" fill="${t[color]}" font-size="10" font-family="${MONO}" text-anchor="${anchor}" letter-spacing="0.06em">${esc(s)}</text>`,
      );
    },
    /** An unmasked eyebrow over a column. */
    eyebrow(x, y, text, anchor = 'middle') {
      parts.top.push(
        `<text x="${x}" y="${y}" fill="${t.muted}" font-size="10" font-family="${MONO}" text-anchor="${anchor}" letter-spacing="0.12em">${esc(L(text).toUpperCase())}</text>`,
      );
    },
    /** The legend strip: items of { kind: box | dashed | focal | line, color, text }. */
    legend(y, width, items) {
      let out = `<line x1="24" y1="${y - 16}" x2="${width - 24}" y2="${y - 16}" stroke="${t.rule}" stroke-width="0.8"/>`;
      let x = 24;
      for (const item of items) {
        const text = L(item.text);
        if (item.kind === 'line') {
          const stroke = t[item.color];
          out += `<line x1="${x}" y1="${y}" x2="${x + 24}" y2="${y}" stroke="${stroke}" stroke-width="1.2"${item.dashed ? ' stroke-dasharray="5,4"' : ''}/>`;
        } else {
          const style = {
            box: `fill="${t.node}" stroke="${t.ink}"`,
            dashed: `fill="${t.bg}" stroke="${t.soft}" stroke-dasharray="4,3"`,
            focal: `fill="${t.accentFill}" stroke="${t.accent}"`,
            store: `fill="${t.zone}" stroke="${t.muted}"`,
            event: `fill="${t.zone}" stroke="${t.link}"`,
          }[item.kind];
          out += `<rect x="${x}" y="${y - 7}" width="24" height="14" rx="3" ${style} stroke-width="1"/>`;
        }
        out += `<text x="${x + 32}" y="${y + 3.5}" fill="${t.muted}" font-size="10" font-family="${MONO}">${esc(text)}</text>`;
        x += 32 + Math.ceil(text.length * MONO_W) + 28;
      }
      parts.top.push(out);
    },
    render(w, h, title, desc) {
      const head =
        `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="${id}-title ${id}-desc" id="${id}-root">\n` +
        `  <title id="${id}-title">${esc(L(title))}</title>\n` +
        `  <desc id="${id}-desc">${esc(L(desc))}</desc>\n` +
        `  <defs>\n` +
        `    <style>#${id}-root { font-family: ${SANS}; }</style>\n` +
        ['arrow:muted', 'arrow-accent:accent', 'arrow-link:link']
          .map((pair) => {
            const [name, color] = pair.split(':');
            return `    <marker id="${id}-${name}" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="${t[color]}"/></marker>\n`;
          })
          .join('') +
        `  </defs>\n`;
      const body = [
        `<rect width="100%" height="100%" rx="8" fill="${t.bg}"/>`,
        '<!-- Zones and arrows -->',
        ...parts.arrows,
        '<!-- Arrow labels -->',
        ...parts.labels,
        '<!-- Nodes -->',
        ...parts.nodes,
        '<!-- Eyebrows and legend -->',
        ...parts.top,
      ].map((line) => `  ${line}`);
      return `${head}${body.join('\n')}\n</svg>\n`;
    },
  };
  return api;
}

export const LEGEND_BUILT = { kind: 'box', text: { en: 'Running today', pt: 'Em operação' } };
export const LEGEND_PLANNED = { kind: 'dashed', text: { en: 'Planned', pt: 'Planejado' } };

/**
 * Writes every diagram as <prefix>-<name>-<lang>/{light,dark}.svg under `out`
 * and returns the number of files written.
 */
export function writeDiagrams(prefix, diagrams, out = OUT) {
  let count = 0;
  for (const [name, draw] of Object.entries(diagrams)) {
    for (const lang of ['en', 'pt']) {
      const folder = path.join(out, `${prefix}-${name}-${lang}`);
      mkdirSync(folder, { recursive: true });
      for (const [skin, tokens] of Object.entries(THEMES)) {
        writeFileSync(path.join(folder, `${skin}.svg`), draw(canvas(`${prefix}-${name}-${lang}-${skin}`, tokens, lang)));
        count++;
      }
    }
  }
  return count;
}
