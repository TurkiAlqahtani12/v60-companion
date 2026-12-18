// WCAG contrast check, reading the colour tokens straight from src/styles.css.
// Text colours must reach 4.5:1 on every background they are used on, pills included.
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const block = (sel) => {
  const i = css.indexOf(sel + ' {');
  const body = css.slice(i, css.indexOf('}', i));
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*(#[0-9A-Fa-f]{6})/g)].map((m) => [m[1], m[2]]));
};
const light = block(':root');
const themes = { light, dark: { ...light, ...block(":root[data-theme='dark']") } };

const L = (h) => {
  const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const cr = (a, b) => { const [x, y] = [L(a), L(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const pairs = [];
for (const fg of ['ink', 'ink-2', 'ink-3', 'accent', 'green', 'sour', 'bitter', 'water']) for (const bg of ['bg', 'surface', 'surface-2']) pairs.push([fg, bg]);
// pills and selected states: each colour on its own soft background
for (const c of ['accent', 'green', 'sour', 'bitter', 'water']) pairs.push([c, c + '-soft']);
pairs.push(['ink-2', 'accent-soft'], ['accent-ink', 'accent'], ['bg', 'ink']);

let fail = 0;
for (const [name, t] of Object.entries(themes)) {
  for (const [fg, bg] of pairs) {
    const r = cr(t[fg], t[bg]);
    const ok = r >= 4.5;
    if (!ok) fail++;
    console.log(`${name.padEnd(5)} ${fg} on ${bg}: ${r.toFixed(2)}${ok ? '' : '  FAIL'}`);
  }
}
console.log(fail ? `\n${fail} pair(s) below 4.5:1` : '\nAll pairs reach 4.5:1');
process.exit(fail ? 1 : 0);
