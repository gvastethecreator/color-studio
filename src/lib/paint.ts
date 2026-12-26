import { memo } from './color-cache';
import { lin, gam } from './looks';
import { hexToRgb, rgbToHex } from './color-formats';
import * as S from 'spectral.js';
type Paint = [string, number][];
const paint = memo((h: string) => new S.Color(h));
/* parts: [[hex, how much], ...]. Kubelka-Munk with spectral.js (MIT) */
export function mixPaint(parts: Paint) {
  const P = parts.filter((p) => p[1] > 0.001);
  if (P.length === 1) return P[0]![0];
  const c = S.mix(...P.map(([h, a]) => [paint(h), a] as [S.Color, number])).sRGB;
  return rgbToHex(...(c.map((v) => Math.max(0, Math.min(255, v))) as [number, number, number]));
}
export function mixLight(parts: Paint) {
  const active = parts.filter(([, w]) => w > 0);
  if (active.length === 1) return active[0]![0];
  const t = parts.reduce((a, p) => a + p[1], 0);
  const s = [0, 0, 0];
  for (const [h, a] of parts) {
    const { r, g, b } = hexToRgb(h);
    [r, g, b].forEach((v, i) => (s[i] = s[i]! + (lin(v / 255) * a) / t));
  }
  // Quantize the mixed light in linear RGB at 10 bits before encoding sRGB.
  return rgbToHex(
    ...(s.map((v) => 255 * gam(Math.round(v * 1023) / 1023)) as [number, number, number]),
  );
}
/* weights at a point of the square whose corners are the four paints */
export const weights = (x: number, y: number) => [
  (1 - x) * (1 - y),
  x * (1 - y),
  (1 - x) * y,
  x * y,
];
/* "5 parts of this, 2 of that": the smallest whole parts that stay close */
export function partsOf(w: number[]) {
  for (let n = 1; n <= 10; n++) {
    const p = w.map((v) => Math.round(v * n)),
      t = p.reduce((a, b) => a + b, 0);
    if (t && w.every((v, i) => Math.abs(p[i]! / t - v) < 0.055)) return p;
  }
  return w.map((v) => Math.round(v * 10));
}
