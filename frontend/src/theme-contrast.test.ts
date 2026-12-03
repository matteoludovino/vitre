import { describe, expect, it } from 'vitest';
import css from './index.css?raw';

/**
 * Every text colour the interface puts on a background, in both themes, must reach WCAG AA for
 * normal text (4.5:1). The values are read from index.css itself, so changing a token re-checks it.
 */

function tokens(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`${selector} not found in index.css`);
  const block = css.slice(start, css.indexOf('\n}', start));
  return Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)].map((m) => [m[1]!, m[2]!]));
}

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

const SURFACES = ['background', 'surface', 'surface-muted'];
const TONES = ['success', 'warning', 'danger', 'info'];

/** [text, background] token pairs the components actually use. */
const PAIRS: [string, string][] = [
  ...['foreground', 'muted', 'accent'].flatMap((text) => SURFACES.map((bg): [string, string] => [text, bg])),
  ['primary-foreground', 'primary'],
  ['primary-foreground', 'primary-hover'],
  ['primary-soft-foreground', 'primary-soft'],
  ...TONES.map((t): [string, string] => [t, `${t}-soft`]),
  ...TONES.map((t): [string, string] => [t, 'surface']),
];

describe.each([
  ['light', ':root'],
  ['dark', '[data-theme="dark"]'],
])('%s theme', (_, selector) => {
  const theme = tokens(selector);

  it.each(PAIRS)('%s on %s reaches 4.5:1', (text, background) => {
    expect(theme[text], `--${text}`).toBeDefined();
    expect(theme[background], `--${background}`).toBeDefined();
    expect(contrast(theme[text]!, theme[background]!)).toBeGreaterThanOrEqual(4.5);
  });
});
