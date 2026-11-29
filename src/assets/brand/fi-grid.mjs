// Grade "Fi": 6 colunas (semanas) x 7 linhas (dias da semana).
// Fonte da verdade do desenho, do frame fixo do logo e da regra de cores
// usada com dados reais (commits e PRs) no site.

export const COLS = 6;
export const ROWS = 7;

const key = (c, y) => `${c},${y}`;
export const KEYS = [];
for (let c = 0; c < COLS; c++) for (let y = 0; y < ROWS; y++) KEYS.push(key(c, y));

// F nas colunas 0-3, coluna 4 vazia, i na coluna 5. O pingo do i é a célula de destaque.
export const F_CELLS = new Set(['0,0', '0,1', '0,2', '0,3', '0,4', '0,5', '0,6', '1,0', '2,0', '3,0', '1,3', '2,3']);
export const I_CELLS = new Set(['5,2', '5,3', '5,4', '5,5', '5,6']);
export const DOT = '5,0';
export const isLetter = (k) => F_CELLS.has(k) || I_CELLS.has(k);

// Tons. c0 = fundo sem atividade, b1 = fundo com atividade, b2 = fundo em dia de pico,
// l2..l4 = letra (nunca abaixo de l2), dot = pingo do i.
export const PALETTE = {
  light: {
    bg: '#FFFFFF', ink: '#241A3D', muted: '#5E5470', accent: '#5B2BB8',
    c0: '#F3F0F9', b1: '#E2D8F6', b2: '#C9B6F0', l2: '#8458DB', l3: '#5D2DBE', l4: '#3C1089', dot: '#F0377F',
  },
  dark: {
    bg: '#120B20', ink: '#F1ECFA', muted: '#B3A8C9', accent: '#C9ADFF',
    c0: '#1A1229', b1: '#2B1E4A', b2: '#42306F', l2: '#8A62E8', l3: '#B08CFF', l4: '#DECDFF', dot: '#FF6FA6',
  },
};

// Frame fixo do logo (também é o fallback sem dados).
export const LOGO_FRAME = (() => {
  const set = {
    '0,0': 'l4', '0,1': 'l4', '0,2': 'l3', '0,3': 'l4', '0,4': 'l4', '0,5': 'l3', '0,6': 'l4',
    '1,0': 'l4', '2,0': 'l3', '3,0': 'l4', '1,3': 'l3', '2,3': 'l4',
    '5,2': 'l4', '5,3': 'l3', '5,4': 'l4', '5,5': 'l4', '5,6': 'l3',
    '3,5': 'b1', '2,6': 'b1', '4,1': 'b1',
  };
  const o = {};
  for (const k of KEYS) o[k] = k === DOT ? 'dot' : set[k] ?? 'c0';
  return o;
})();

/**
 * Converte contagens diárias em tons.
 * counts: { "col,linha": número } para as últimas 6 semanas (coluna 0 = semana mais antiga, linha 0 = domingo).
 * Regras: piso l2 na letra; escala relativa por ranking dos dias da letra; fundo em dois tons
 * (qualquer atividade / 25% mais ativos); sem atividade nenhuma, devolve o frame fixo.
 */
export function levelsFromCounts(counts) {
  if (!counts || KEYS.every((k) => !counts[k])) return { ...LOGO_FRAME };
  const active = KEYS.filter((k) => isLetter(k) && counts[k] > 0).sort((a, b) => counts[a] - counts[b]);
  const nz = KEYS.map((k) => counts[k] || 0).filter((v) => v > 0).sort((a, b) => a - b);
  const p75 = nz[Math.floor(nz.length * 0.75)] ?? Infinity;
  const o = {};
  for (const k of KEYS) {
    const n = counts[k] || 0;
    if (k === DOT) o[k] = 'dot';
    else if (isLetter(k)) {
      const i = active.indexOf(k);
      o[k] = 'l' + (i < 0 ? 2 : 2 + Math.min(2, Math.floor(((i + 1) / active.length) * 3 - 1e-9)));
    } else o[k] = n === 0 ? 'c0' : n >= p75 ? 'b2' : 'b1';
  }
  return o;
}

/**
 * Gera os <rect> da grade.
 * opts.cell, opts.gap, opts.rx: geometria; opts.letterOnly: só letra e pingo; opts.flat: letra num tom só (l4).
 * opts.fill: (tom) => cor; por padrão usa var(--fi-<tom>).
 */
export function gridRects(levels, opts = {}) {
  const { cell = 10, gap = 1.8, rx = 2.2, letterOnly = false, flat = false, x = 0, y = 0 } = opts;
  const fill = opts.fill ?? ((t) => `var(--fi-${t})`);
  let out = '';
  for (const k of KEYS) {
    let t = levels[k];
    if (letterOnly && t !== 'dot' && !isLetter(k)) continue;
    if (flat && t.startsWith('l')) t = 'l4';
    const [c, r] = k.split(',').map(Number);
    out += `<rect x="${round(x + c * (cell + gap))}" y="${round(y + r * (cell + gap))}" width="${cell}" height="${cell}" rx="${rx}" fill="${fill(t)}"/>`;
  }
  return out;
}

export const gridSize = (cell = 10, gap = 1.8) => ({ w: COLS * cell + (COLS - 1) * gap, h: ROWS * cell + (ROWS - 1) * gap });
const round = (v) => Math.round(v * 100) / 100;
