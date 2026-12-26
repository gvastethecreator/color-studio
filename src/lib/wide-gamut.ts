import { memo } from './color-cache';
import { lch } from './looks';
const P3 = [
  [0.8224619688, 0.1775380312, 0],
  [0.0331941989, 0.9668058011, 0],
  [0.0170826307, 0.0723974407, 0.9105199286],
]; /* linear sRGB to linear P3 */
const rgbLin = (l: number, c: number, h: number) => {
  const a = c * Math.cos((h * Math.PI) / 180),
    b = c * Math.sin((h * Math.PI) / 180);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3,
    M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3,
    Z = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * Z,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * Z,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * Z,
  ];
};
const fits = (l: number, c: number, h: number, p3: boolean) => {
  let v = rgbLin(l, c, h);
  if (p3) v = P3.map((r) => r[0]! * v[0]! + r[1]! * v[1]! + r[2]! * v[2]!);
  return v.every((x) => x >= -0.0002 && x <= 1.0002);
};
export const top = memo((l: number, h: number, p3: boolean) => {
  let a = 0,
    b = 0.45;
  for (let i = 0; i < 18; i++) {
    const m = (a + b) / 2;
    if (fits(l, m, h, p3)) a = m;
    else b = m;
  }
  return a;
});
/* the same color with the room a P3 screen gives it. A tone at half of what sRGB can do stays at half of what P3 can do */
export const wide = memo((h: string) => {
  const { l, c, h: u } = lch(h);
  if (c < 0.03) return { css: '', gain: 0 };
  const s = top(l, u, false),
    p = top(l, u, true),
    n = s > 0.001 ? Math.min(p, (c * p) / s) : c;
  return {
    css: `oklch(${(l * 100).toFixed(1)}% ${n.toFixed(4)} ${u.toFixed(1)})`,
    gain: n - c,
    l,
    c: n,
    h: u,
  };
});
