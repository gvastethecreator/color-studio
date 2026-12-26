import { parseColorInput, colorDistance } from './color-input';
import { lch, lum, contrast } from './looks';
import type { Cell, Studio } from './wall';
type Use = { hex: string; n: number; where?: Set<string> };
type Pair = { fg: string; bg: string; n: number; sel: Set<string> };
type Group = { hex: string; n: number; all: Use[] };
type Tone = { key: string; name: string; hex: string; fam: number | string; step: number };
type Fix = {
  name: string;
  hex: string;
  r0: number;
  r1: number;
  fg: string;
  bg: string;
  bg1: string;
  sel: string;
};
export type Page = {
  uses: Use[];
  pairs: Pair[];
  css?: string;
  mine: Studio;
  own: Studio;
  groups: Group[];
};
const RX = /#[0-9a-f]{3,8}\b|(?:rgb|hsl|oklch|oklab)a?\([^()]*\)|\b(?:white|black)\b/gi;
const hexOf = (t: string) => {
  if (/^white$/i.test(t)) return '#FFFFFF';
  if (/^black$/i.test(t)) return '#000000';
  const q = parseColorInput(
    /^#[0-9a-f]{8}$/i.test(t)
      ? t.slice(0, 7)
      : t.replace(/\s*[,/]\s*[\d.]+%?\s*\)$/, (m) =>
          /\//.test(m) || /^(rgba|hsla)/i.test(t) ? ')' : m,
        ),
  );
  return q?.hex;
};
export const PAGE_MARK = 'color-studio-page/1 ';
/* css text, or what the page reader copied. uses: how many times each color appears. pairs: text on its background */
export function readPage(text: string) {
  const U = new Map<string, Use>(),
    P = new Map<string, Pair>(),
    add = (h: string, n: number, w?: string) => {
      const u = U.get(h) || { hex: h, n: 0, where: new Set<string>() };
      u.n += n;
      if (w) u.where?.add(w);
      U.set(h, u);
    },
    pair = (f: string, b: string, sel: string, n = 1) => {
      const k = f + b;
      const p = P.get(k) || { fg: f, bg: b, sel: new Set<string>(), n: 0 };
      p.n += n;
      p.sel.add(sel);
      P.set(k, p);
    };
  if (text.startsWith(PAGE_MARK)) {
    const j = JSON.parse(text.slice(PAGE_MARK.length)) as {
      c: [string, number][];
      p: [string, string, string, number][];
    };
    for (const [c, n] of j.c) {
      const h = hexOf(c);
      if (h && Number.isFinite(n) && n > 0) add(h, n);
    }
    for (const [f, b, s, n] of j.p) {
      const x = hexOf(f),
        y = hexOf(b);
      if (x && y && typeof s === 'string' && Number.isFinite(n)) {
        pair(x, y, s, n);
        if (!U.has(y)) add(y, 1);
      }
    }
    return { uses: [...U.values()], pairs: [...P.values()], live: true };
  }
  const css = text.replace(/\/\*[\s\S]*?\*\//g, '');
  const V: Record<string, string> = {};
  for (const m of css.matchAll(/(--[\w-]+)\s*:\s*([^;}]+)/g)) V[m[1]!] = m[2]!.trim();
  const res = (t: string, k = 0): string =>
    k > 5 ? t : t.replace(/var\((--[\w-]+)(?:,[^)]*)?\)/g, (m, n) => (V[n] ? res(V[n], k + 1) : m));
  const one = (t: string) => {
    const m = res(t).match(RX);
    return m && hexOf(m[0]!);
  };
  for (const m of css.matchAll(/([^{};]+)\{([^{}]*)\}/g)) {
    const sel = m[1]!.trim().split(',')[0]!.slice(0, 40);
    let f, b;
    for (const d of m[2]!.split(';')) {
      const i = d.indexOf(':');
      if (i < 0) continue;
      const k = d.slice(0, i).trim(),
        v = d.slice(i + 1);
      for (const c of v.match(RX) || []) {
        const h = hexOf(c);
        if (h) add(h, 1, sel);
      }
      if (k === 'color') f = one(v);
      if (k === 'background' || k === 'background-color') b = /gradient/.test(v) ? null : one(v);
    }
    if (f && b) pair(f, b, sel);
  }
  if (!U.size)
    for (const c of css.match(RX) || []) {
      const h = hexOf(c);
      if (h) add(h, 1);
    }
  return { uses: [...U.values()], pairs: [...P.values()], css: text };
}
/* 1. merge what the eye cannot tell apart  2. gather by hue: each group is a row of the wall, named after its strongest color */
export function sortPage(uses: Use[], max = 12) {
  const G: Group[] = [];
  for (const u of [...uses].sort((a, b) => b.n - a.n)) {
    const g = G.find((g) => colorDistance(g.hex, u.hex) < 0.032);
    if (g) g.all.push(u);
    else G.push({ n: 0, hex: u.hex, all: [u] });
  }
  for (const g of G) g.n = g.all.reduce((a, u) => a + u.n, 0);
  const gray = (c: ReturnType<typeof lch>) => c.c < 0.028 || (c.l > 0.955 && c.c < 0.045);
  const R: { hex: string; g: Group[] }[] = [];
  for (const g of [...G].sort((a, b) => b.n * lch(b.hex).c ** 1.5 - a.n * lch(a.hex).c ** 1.5)) {
    const o = lch(g.hex);
    if (gray(o)) continue;
    /* a pale tint never founds a row if a stronger color can hold it */ const pale =
      o.c < 0.06 && (o.l > 0.88 || o.l < 0.3);
    let r = R.find((r) => {
      const d = Math.abs(lch(r.hex).h - o.h) % 360;
      return Math.min(d, 360 - d) < (pale ? 40 : 17);
    });
    if (!r && R.length < max) R.push((r = { hex: g.hex, g: [] }));
    r?.g.push(g);
  }
  return { groups: G, rows: R.map((r) => r.hex) };
}
/* the old color -> the tone of the wall that replaces it */
export function place(groups: Group[], cells: Cell[]) {
  return groups.map((g) => {
    const gr = lch(g.hex).c < 0.028;
    let b = null,
      B = 9;
    for (const c of cells) {
      if (gr && c.fam !== 'gray') continue;
      const d = colorDistance(g.hex, c.hex);
      if (d < B) {
        B = d;
        b = c;
      }
    }
    const to =
      lum(g.hex) > 0.985
        ? { key: 'white', hex: '#FFFFFF', name: 'white', fam: 'gray', step: 50 }
        : b!;
    return { ...g, to };
  });
}
/* the same CSS with every color written as a variable of the wall. A rule whose text does not read gets the tone that does */
export function cleanCss(css: string, map: Map<string, Tone>, fixes: Fix[]) {
  const v = (h: string) => {
    const t = map.get(h);
    return t ? (t.key === 'white' ? '#ffffff' : `var(--${t.name})`) : null;
  };
  const swap = (t: string) =>
    t.replace(RX, (c) => {
      const h = hexOf(c);
      if (!h) return c;
      const n = v(h);
      const al = c.match(/^(?:rgb|hsl)a\(.*,\s*([\d.]+)\s*\)$/i);
      return n ? (al && +al[1]! < 1 ? `rgb(from ${n} r g b / ${al[1]})` : n) : c;
    });
  return css.replace(/([^{};]+)\{([^{}]*)\}/g, (_m, s: string, b: string) => {
    const f = fixes.find((f) => s.trim().split(',')[0]!.slice(0, 40) === f.sel);
    let body = b;
    if (f)
      body = b.replace(
        /((?:^|;)\s*color\s*:\s*)([^;]+)/,
        (_x, p: string) => `${p}var(--${f.name})`,
      );
    return `${s}{${swap(body)}}`;
  });
}
/* runs in the console of any page: adds up the area of each color and pairs each text with what is behind it */
export const READER = `(()=>{const C={},P={},q=(o,k,n)=>o[k]=(o[k]||0)+n,ok=c=>c&&!/, 0\\)$|transparent/.test(c);for(const e of document.body.querySelectorAll('*')){const r=e.getBoundingClientRect();if(r.width<2||r.height<2)continue;const s=getComputedStyle(e);if(s.visibility==='hidden')continue;if(ok(s.backgroundColor))q(C,s.backgroundColor,Math.round(r.width*r.height/1000)+1);if(parseFloat(s.borderTopWidth))q(C,s.borderTopColor,1);if([...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())){q(C,s.color,2);let b=e;while(b&&!ok(getComputedStyle(b).backgroundColor))b=b.parentElement;q(P,[s.color,b?getComputedStyle(b).backgroundColor:'rgb(255, 255, 255)',e.tagName.toLowerCase()+(e.classList[0]?'.'+e.classList[0]:'')].join('|'),1)}}copy('${PAGE_MARK}'+JSON.stringify({c:Object.entries(C),p:Object.entries(P).map(([k,n])=>[...k.split('|'),n])}));return 'Copied. Paste it in color-studio'})()`;

export function audit(page: Page, cells: Cell[]) {
  const groups = place(page.groups, cells);
  const map = new Map(groups.flatMap((g) => g.all.map((u) => [u.hex, g.to] as const)));
  const counts = new Map<string, number>();
  for (const g of groups) counts.set(g.to.key, g.n + (counts.get(g.to.key) ?? 0));
  const fixes: Fix[] = [];
  for (const { fg, bg, sel } of page.pairs) {
    const a = map.get(fg),
      b = map.get(bg);
    if (!a || !b || contrast(a.hex, b.hex) >= 4.5) continue;
    const k = cells
      .filter((c) => contrast(c.hex, b.hex) >= 4.5)
      .sort(
        (x, y) =>
          Number(x.fam !== a.fam) - Number(y.fam !== a.fam) ||
          Number(x.fam !== 'gray') - Number(y.fam !== 'gray') ||
          Math.abs(x.step - a.step) - Math.abs(y.step - a.step),
      )[0];
    if (k)
      for (const label of sel)
        fixes.push({
          name: k.name,
          hex: k.hex,
          sel: label,
          fg,
          bg,
          bg1: b.hex,
          r0: contrast(fg, bg),
          r1: contrast(k.hex, b.hex),
        });
  }
  fixes.sort((a, b) => a.r0 - b.r0);
  const used = new Map(groups.map((g) => [g.to.name, g.to.hex]));
  for (const f of fixes) used.set(f.name, f.hex);
  used.delete('white');
  const vars =
    ':root {\n' +
    [...used].map(([name, hex]) => '  --' + name + ': ' + hex + ';').join('\n') +
    '\n}';
  const css = page.css ? vars + '\n\n' + cleanCss(page.css, map, fixes) : vars;
  return {
    groups,
    counts,
    fixes,
    css,
    json: JSON.stringify(Object.fromEntries([...map].map(([hex, to]) => [hex, to.name])), null, 2),
  };
}
