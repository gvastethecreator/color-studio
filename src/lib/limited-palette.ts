import { memo } from './color-cache';
import { lch } from './looks';
import { hexToRgb, rgbToHex } from './color-formats';
import type { Cell } from './wall';
const lab = memo((h: string) => {
  const { l, c, h: u } = lch(h);
  return [l, c * Math.cos((u * Math.PI) / 180), c * Math.sin((u * Math.PI) / 180)];
});
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.47);
/* paints pixels with colors of the wall only: picks the n that cover the picture best, then lays them down */
export function paintWith(img: ImageData, cells: Cell[], n: number, dither: boolean) {
  const { data: D, width: w, height: h } = img,
    N = w * h,
    P = new Float32Array(N * 3);
  const cache = new Map();
  for (let i = 0; i < N; i++) {
    const k = ((D[i * 4]! >> 2) << 12) | ((D[i * 4 + 1]! >> 2) << 6) | (D[i * 4 + 2]! >> 2);
    let v = cache.get(k);
    if (!v) cache.set(k, (v = lab(rgbToHex(D[i * 4]!, D[i * 4 + 1]!, D[i * 4 + 2]!))));
    P.set(v, i * 3);
  }
  const C = cells.map((c) => ({ ...c, v: lab(c.hex) }));
  const d = (v: number[], i: number) =>
    (v[0]! - P[i * 3]!) ** 2 +
    1.6 * (v[1]! - P[i * 3 + 1]!) ** 2 +
    1.6 * (v[2]! - P[i * 3 + 2]!) ** 2;
  const step = Math.max(1, Math.floor(N / 1600)),
    I = [];
  for (let i = 0; i < N; i += step) I.push(i);
  const pick: typeof C = [],
    E = new Float32Array(I.length).fill(9);
  while (pick.length < Math.min(n, C.length)) {
    let b = null,
      B = Infinity;
    for (const c of C) {
      if (pick.includes(c)) continue;
      let t = 0;
      for (let j = 0; j < I.length; j++) t += Math.min(E[j]!, d(c.v, I[j]!));
      if (t < B) {
        B = t;
        b = c;
      }
    }
    if (!b) break;
    pick.push(b);
    for (let j = 0; j < I.length; j++) E[j] = Math.min(E[j]!, d(b.v, I[j]!));
  }
  const out = new Uint8ClampedArray(N * 4),
    use = pick.map(() => 0),
    rgb = pick.map((c) => hexToRgb(c.hex));
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const t = dither ? BAYER[(y & 3) * 4 + (x & 3)]! * 0.13 : 0;
      let b = 0,
        B = 9;
      for (let k = 0; k < pick.length; k++) {
        const v = pick[k]!.v,
          e =
            (v[0]! - P[i * 3]! - t) ** 2 +
            1.6 * (v[1]! - P[i * 3 + 1]!) ** 2 +
            1.6 * (v[2]! - P[i * 3 + 2]!) ** 2;
        if (e < B) {
          B = e;
          b = k;
        }
      }
      use[b]!++;
      out.set([rgb[b]!.r, rgb[b]!.g, rgb[b]!.b, 255], i * 4);
    }
  return {
    img: new ImageData(out, w, h),
    used: pick
      .map((c, i) => ({ key: c.key, hex: c.hex, share: use[i]! / N }))
      .filter((u) => u.share)
      .sort((a, b) => b.share - a.share),
  };
}
