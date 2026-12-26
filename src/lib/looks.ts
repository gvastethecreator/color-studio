import { hexToOklch, hexToRgb, rgbToHex } from '@/lib/color-formats';
import { colorDistance } from '@/lib/color-input';
import { simulateVision } from '@/lib/color-vision';
import { memo } from './color-cache';
import type { VisionMode } from '@/types/studio';
export type Look = VisionMode | 'sun';
export const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4),
  gam = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
export const lch = memo(hexToOklch);
export const lum = memo((h: string) => {
  const { r, g, b } = hexToRgb(h);
  return 0.2126 * lin(r / 255) + 0.7152 * lin(g / 255) + 0.0722 * lin(b / 255);
});

/* ---------- who is looking ---------- */
export const VIEWS: { id: Look; label: string; long: string }[] = [
  { id: 'normal', label: 'You', long: 'Normal vision' },
  { id: 'protanopia', label: 'Red-blind', long: 'Protanopia. About 1 man in 100' },
  {
    id: 'deuteranopia',
    label: 'Green-blind',
    long: 'Deuteranopia. About 1 man in 100. The milder form, about 5 in 100',
  },
  { id: 'tritanopia', label: 'Blue-blind', long: 'Tritanopia. Rare' },
  { id: 'grayscale', label: 'No color', long: 'Black and white, as on paper or e-ink' },
  { id: 'sun', label: 'In the sun', long: 'A phone at 1,000 nits, outdoors, 14,000 lux' },
];
/* 14,000 lux on glass that reflects 4.5 % give 14000 x .045 / pi = 200 nits: a fifth of the white of the screen */
export const GLARE = 0.2;
export const see = memo((h: string, v: Look) => {
  if (v === 'normal') return h;
  if (v === 'sun') {
    const { r, g, b } = hexToRgb(h),
      f = (x: number) => 255 * gam((lin(x / 255) + GLARE) / (1 + GLARE));
    return rgbToHex(f(r), f(g), f(b));
  }
  return simulateVision(h, v);
});
export const contrast = memo((a: string, b: string, v: Look = 'normal') => {
  const f = v === 'sun' ? GLARE : 0.05,
    x = lum(v === 'sun' ? a : see(a, v)),
    y = lum(v === 'sun' ? b : see(b, v));
  return (Math.max(x, y) + f) / (Math.min(x, y) + f);
});
/* what a pair needs in each view. In the sun 3 to 1 of what is left is the line, and only text counts */
export const needs = (target: number, v: Look) => (v === 'sun' ? (target >= 4.5 ? 3 : 0) : target);
export const reads = (a: string, b: string, target: number, v: Look = 'normal') =>
  contrast(a, b, v) >= needs(target, v);
/* OKLab distance as seen in a view: .08 is the least two marks need with color blindness, .15 with normal vision */
export const apart = memo((a: string, b: string, v: Look) => colorDistance(see(a, v), see(b, v)));
export const ENOUGH = (v: Look) => (v === 'normal' ? 0.15 : 0.08);
export const BLIND: Look[] = ['protanopia', 'deuteranopia', 'tritanopia'];
export const tellApart = (a: string, b: string, views = BLIND) =>
  Math.min(apart(a, b, 'normal') / 0.15, ...views.map((v) => apart(a, b, v) / 0.08));

import { THEME_CONTRAST_PAIRS as pairs, roleLabel } from './playground-theme';
import { worst } from './chart-colors';
import { SERIES } from './art';
import type { Wall } from './wall';
import type { ThemeMode, PlaygroundRole } from '@/types/studio';
export const statusPairs = [
  ['success', 'danger'],
  ['success', 'warning'],
  ['warning', 'danger'],
] as const;
export type Issue = {
  kind: 'pair' | 'same' | 'rows' | 'chart';
  mode: ThemeMode;
  roles: PlaygroundRole[];
  indexes: number[];
  title: string;
  text: string;
};
export function issues(w: Wall, v: Look) {
  const result: Issue[] = [];
  const same = (a: string, b: string) => apart(a, b, 'normal') >= 0.12 && apart(a, b, v) < 0.08;
  const who = v === 'normal' ? 'You' : VIEWS.find((x) => x.id === v)!.label + ' people';
  for (const mode of ['light', 'dark'] as const) {
    const t = w.themes[mode];
    for (const p of pairs)
      if (!reads(t[p.foreground], t[p.background], p.target, v))
        result.push({
          kind: 'pair',
          mode,
          roles: [p.foreground, p.background],
          indexes: [],
          title: p.label,
          text: (v === 'sun' ? ' washes out' : ' is hard to read') + ', in ' + mode,
        });
    if (BLIND.includes(v))
      for (const [a, b] of statusPairs)
        if (same(t[a], t[b]))
          result.push({
            kind: 'same',
            mode,
            roles: [a, b],
            indexes: [],
            title: who,
            text: ' see ' + roleLabel(a) + ' and ' + roleLabel(b) + ' as one color, in ' + mode,
          });
    if (v !== 'sun' && v !== 'grayscale') {
      const pair = worst(w.charts[mode].map((c) => c.hex));
      if (pair && pair.d < 1 && pair.v === v)
        result.push({
          kind: 'chart',
          mode,
          roles: [],
          indexes: [pair.i, pair.j],
          title: who,
          text:
            ' cannot tell ' +
            SERIES[pair.i] +
            ' from ' +
            SERIES[pair.j] +
            ' in the ' +
            mode +
            ' chart',
        });
    }
  }
  if (BLIND.includes(v))
    w.rows.forEach((a, i) =>
      w.rows.forEach((b, j) => {
        if (i < j && b.id !== 'gray' && same(a.hex, b.hex))
          result.push({
            kind: 'rows',
            mode: 'light',
            roles: [],
            indexes: [i, j],
            title: who,
            text: ' see ' + a.tag + ' and ' + b.tag + ' as one color',
          });
      }),
    );
  return result;
}
