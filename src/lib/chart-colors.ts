import { lum, contrast, tellApart, apart, ENOUGH, BLIND, type Look } from './looks';
import type { Cell } from './wall';
// Edits to a name, a stop or an artwork leave the series unchanged. Cache keys only,
// so a cached series never retains cells or a document from an earlier edit.
const recent = new Map<string, string[]>();
export function chartColors(cells: Cell[], bg: string, n: number, first: string) {
  const id = [bg, n, first, ...cells.map((c) => c.key + c.hex + (c.home ? '*' : ''))].join('|');
  const prev = recent.get(id);
  if (prev) return prev;
  const result = selectSeries(cells, bg, n, first);
  if (recent.size >= 8) recent.delete(recent.keys().next().value!);
  recent.set(id, result);
  return result;
}
function selectSeries(cells: Cell[], bg: string, n: number, first: string) {
  const L = lum(bg) > 0.4;
  const C = cells.filter((c) => contrast(c.hex, bg) >= 3 && (L ? c.step <= 800 : c.step >= 200));
  if (!C.length) return [];
  const s0 = C.find((c) => c.key === first) || C.find((c) => c.home) || C[0]!;
  const score = (c: Cell, out: Cell[]) => {
    let m = 9;
    for (const o of out) m = Math.min(m, tellApart(c.hex, o.hex));
    return m;
  };
  /* try every second color, go on with the one farthest from all, keep the set whose worst pair is best */
  let best = null,
    Q = -1;
  for (const c2 of n > 1 ? C : [s0]) {
    if (n > 1 && c2 === s0) continue;
    const out = n > 1 ? [s0, c2] : [s0];
    let low = n > 1 ? tellApart(s0.hex, c2.hex) : 9;
    if (low <= Q) continue;
    while (out.length < n) {
      let b = null,
        B = -1,
        M = 0;
      for (const c of C) {
        if (out.includes(c)) continue;
        const m = score(c, out),
          v = Math.min(m, 1.3) + (c.home ? 0.1 : 0) + (out.some((o) => o.fam === c.fam) ? 0 : 0.08);
        if (v > B) {
          B = v;
          b = c;
          M = m;
        }
      }
      if (!b) break;
      out.push(b);
      low = Math.min(low, M);
    }
    const q = Math.min(low, 1.15) + out.filter((c) => c.home).length * 0.03;
    if (q > Q) {
      Q = q;
      best = out;
    }
  }
  const out = best || [s0];
  return out.map((c) => c.key);
}
/* the worst pair of a set, and who mixes it up */
export function worst(hexes: string[]) {
  let w: { d: number; i: number; j: number; v: Look } | null = null;
  hexes.forEach((a, i) =>
    hexes.forEach((b, j) => {
      if (j <= i) return;
      for (const v of ['normal', ...BLIND] as Look[]) {
        const d = apart(a, b, v) / ENOUGH(v);
        if (!w || d < w.d) w = { d, i, j, v };
      }
    }),
  );
  return w as { d: number; i: number; j: number; v: Look } | null;
}
