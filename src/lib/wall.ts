import { fitOklch, parseColorInput, colorDistance } from './color-input';
import { createColorScale } from './palette-workflow';
import {
  createDefaultPlayground,
  THEME_CONTRAST_PAIRS as pairs,
  THEME_ROLES,
} from './playground-theme';
import { chartColors } from './chart-colors';
import { lch, contrast, reads, tellApart, type Look } from './looks';
import { PARTS } from './art';
import type {
  Binding,
  Ref,
  StudioState,
  WallState,
  PlaygroundRole,
  ThemeMode,
  PlaygroundRoles,
  PaletteSize,
} from '@/types/studio';
export const modes = ['light', 'dark'] as const;
export const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
export const original = ['#E0452C', '#F2C222', '#1D5C5C'];
const factory = createDefaultPlayground().themes;
export type Studio = StudioState & { wall: WallState };
export type Cell = {
  key: string;
  at: Ref;
  fam: Ref[0];
  step: number;
  hex: string;
  home: boolean;
  was?: string;
  name: string;
};
export type Row = { id: Ref[0]; tag: string; hex: string; cells: Cell[] };
export type Target =
  | { kind: 'role'; mode: ThemeMode; role: PlaygroundRole }
  | { kind: 'series'; mode: ThemeMode; index: number }
  | { kind: 'art'; part: string }
  | { kind: 'paint'; index: number }
  | { kind: 'cell'; key: string };
export function fresh(colors: string[]): WallState {
  return {
    names: colors.map(() => ''),
    tint: true,
    tune: { h: 0, c: 1, l: 1 },
    map: { light: {}, dark: {} },
    stops: [],
    nudge: [],
    art: {},
    chart: { n: 4, light: {}, dark: {} },
    mix: { corners: defaultCorners(colors), kind: 'paint' },
    pix: { on: false, n: 12, size: 96, dither: true },
    sun: false,
    p3: false,
  };
}
function defaultCorners(colors: string[]): Ref[] {
  return [
    ...[0, 1, 2].map((i) => {
      const j = Math.min(i, colors.length - 1);
      return [j, tones(colors[j]!).find((c) => c.home)!.step] as Ref;
    }),
    ['gray', 50],
  ];
}
export function replacePalette(s: StudioState, colors: string[], name = s.name): Studio {
  return {
    ...s,
    name,
    palette: {
      ...s.palette,
      seed: colors[0]!,
      count: colors.length as PaletteSize,
      colors,
      locked: colors.map(() => false),
    },
    wall: {
      ...fresh(colors),
      stops: s.gradient.stops.map(() => null),
      sun: s.wall?.sun ?? false,
      p3: s.wall?.p3 ?? false,
    },
  };
}
export function migrate(s: StudioState): Studio {
  if (s.wall) return s as Studio;
  const wall = fresh(s.palette.colors),
    studio = { ...s, wall };
  wall.stops = s.gradient.stops.map(() => null);
  const cells = rows(studio).flatMap((r) => r.cells);
  for (const m of modes)
    for (const { id } of THEME_ROLES) {
      const hex = s.playground.themes[m][id];
      if (hex !== factory[m][id]) wall.map[m][id] = cells.find((c) => c.hex === hex)?.at ?? { hex };
    }
  return studio;
}
export function reorder(s: Studio, order: number[]) {
  const p = s.palette,
    w = s.wall;
  const next = (at: Ref): Ref | null => {
    if (at[0] === 'gray') return at;
    const i = order.indexOf(at[0]);
    return i === -1 ? null : [i, at[1]];
  };
  function remap(fields: Record<string, Binding>) {
    for (const [key, b] of Object.entries(fields))
      if (Array.isArray(b)) {
        const ref = next(b);
        if (ref) fields[key] = ref;
        else delete fields[key];
      }
  }
  for (const m of modes) {
    remap(w.map[m]);
    remap(w.chart[m]);
  }
  remap(w.art);
  w.nudge = w.nudge.flatMap((n) => {
    const at = next(n.at);
    return at ? [{ ...n, at }] : [];
  });
  w.stops = w.stops.map((a) => a && next(a));
  w.names = order.map((i) => w.names[i]!);
  p.colors = order.map((i) => p.colors[i]!);
  p.locked = order.map((i) => p.locked[i]!);
  p.count = order.length as PaletteSize;
  p.seed = p.colors[0]!;
  const corners = defaultCorners(p.colors);
  w.mix.corners = w.mix.corners.map((a, i) => next(a) ?? corners[i]!);
}
export function pasted(text: string) {
  const values =
    text.match(/#[a-f\d]{3,8}\b|(?:rgb|hsl|oklab|oklch)a?\([^)]*\)|\b[a-f\d]{6}\b/gi) ?? [];
  const result: string[] = [];
  for (const v of values) {
    const c = parseColorInput(v);
    if (c && lch(c.hex).c >= 0.02 && !result.some((h) => colorDistance(h, c.hex) < 0.05))
      result.push(c.hex);
    if (result.length === 12) break;
  }
  return result;
}
const hues: [number, string][] = [
  [12, 'pink'],
  [35, 'red'],
  [62, 'orange'],
  [88, 'amber'],
  [112, 'yellow'],
  [138, 'lime'],
  [165, 'green'],
  [200, 'teal'],
  [232, 'cyan'],
  [266, 'blue'],
  [290, 'indigo'],
  [312, 'violet'],
  [335, 'purple'],
  [361, 'pink'],
];
export function hueName(hex: string) {
  const { c, h } = lch(hex);
  return c < 0.025 ? 'gray' : hues.find(([max]) => h < max)![1];
}
export function tones(hex: string) {
  const scale = createColorScale(hex),
    L = lch(hex).l;
  const home = scale.reduce((a, b) =>
    Math.abs(lch(a.hex).l - L) <= Math.abs(lch(b.hex).l - L) ? a : b,
  );
  return scale.map((c) => ({ ...c, home: c === home, hex: c === home ? hex : c.hex }));
}
function rows({ palette, wall: w }: Studio): Row[] {
  const used = new Set(['gray']);
  const gray = fitOklch(0.54, w.tint ? 0.012 : 0, lch(palette.colors[0]!).h).hex;
  return [...palette.colors, gray].map((hex, i) => {
    const id = i === palette.count ? 'gray' : i;
    const base = w.names[i]?.trim().replace(/[^a-z0-9_-]+/gi, '-') || hueName(hex);
    let tag = base;
    if (id !== 'gray') {
      for (let j = 2; used.has(tag); j++) tag = base + '-' + j;
      used.add(tag);
    } else tag = 'gray';
    const t = w.tune;
    const cells = tones(hex).map((c): Cell => {
      let home = c.home && id !== 'gray';
      let h = home
        ? hex
        : id === 'gray' && c.home
          ? createColorScale(gray).find((x) => x.step === c.step)!.hex
          : c.hex;
      if (t.h || t.c !== 1 || t.l !== 1) {
        const o = lch(h);
        h = fitOklch(Math.min(1, o.l * t.l), o.c * t.c, o.h + t.h).hex;
        home = false;
      }
      const at: Ref = [id, c.step],
        key = at.join();
      const z = w.nudge.find((n) => n.at.join() === key && n.from === h);
      return {
        fam: id,
        at,
        key,
        home,
        step: c.step,
        name: tag + '-' + c.step,
        hex: z?.hex ?? h,
        was: z?.from,
      };
    });
    return { id, tag, hex, cells };
  });
}
export function buildWall(s: Studio) {
  const W = rows(s),
    cells = W.flatMap((r) => r.cells),
    lookup = new Map(cells.map((c) => [c.key, c]));
  const get = (q: Ref) => lookup.get(q.join())!;
  const home = (i: number) => {
    const row = W[Math.min(i, W.length - 2)]!;
    return row.cells.find((c) => c.home) ?? row.cells[5]!;
  };
  const b = Math.min(1, s.palette.count - 1),
    c = Math.min(2, s.palette.count - 1),
    g = 'gray';
  const map: WallState['map'] = {
    light: {
      background: [g, 50],
      surface: { hex: '#FFFFFF' },
      text: [g, 950],
      muted: [g, 600],
      border: [g, 500],
      primary: [0, 600],
      onPrimary: [g, 50],
      secondary: [c, 100],
      onSecondary: [c, 800],
      accent: [b, 300],
      onAccent: [g, 950],
    },
    dark: {
      background: [g, 950],
      surface: [g, 900],
      text: [g, 50],
      muted: [g, 300],
      border: [g, 500],
      primary: [0, 400],
      onPrimary: [g, 950],
      secondary: [c, 800],
      onSecondary: [c, 100],
      accent: [b, 400],
      onAccent: [g, 950],
    },
  };
  const themes = structuredClone(factory);
  for (const m of modes) {
    const q = map[m];
    const hx = (r: PlaygroundRole) => {
      const a = q[r];
      return Array.isArray(a) ? get(a).hex : (a?.hex ?? factory[m][r]);
    };
    const near = (role: PlaygroundRole, ok: (hex: string) => boolean) => {
      const a = q[role];
      if (!Array.isArray(a)) return;
      return cells
        .filter((x) => x.fam === a[0] && ok(x.hex))
        .sort((x, y) => Math.abs(x.step - a[1]) - Math.abs(y.step - a[1]))[0]?.at;
    };
    for (let i = 0; i < 3; i++)
      for (const { foreground: f, background: bg, target } of pairs) {
        if (!q[f] || contrast(hx(f), hx(bg)) >= target) continue;
        const match = near(f, (h) =>
          pairs.every((p) => p.foreground !== f || contrast(h, hx(p.background)) >= p.target),
        );
        if (match) q[f] = match;
        else {
          const alt = near(bg, (h) => contrast(h, hx(f)) >= target);
          if (alt) q[bg] = alt;
        }
      }
    Object.assign(q, s.wall.map[m]);
    for (const { id } of THEME_ROLES) themes[m][id] = hx(id);
  }
  const series = (m: ThemeMode, n = s.wall.chart.n) => {
    const bg = themes[m].surface;
    let list = chartColors(
      cells.filter((x) => x.fam !== 'gray' || n > 5),
      bg,
      n,
      home(0).key,
    );
    if (list.length < n) list = chartColors(cells, bg, n, home(0).key);
    return list.map((key, i) => {
      const ref = s.wall.chart[m][i];
      return ref ? get(ref) : lookup.get(key)!;
    });
  };
  const charts = { light: series('light'), dark: series('dark') };
  const art = (part: string) => {
    if (s.wall.art[part]) return get(s.wall.art[part]);
    const [kind, i] = part.split('.'),
      [, f, t] = PARTS[kind as keyof typeof PARTS][Number(i)]!;
    return f === 'gray'
      ? get([f, Number(t)])
      : t === 'home'
        ? home(f)
        : get([Math.min(f, s.palette.count - 1), t]);
  };
  const target = (a: Target) => {
    switch (a.kind) {
      case 'cell':
        return lookup.get(a.key);
      case 'role': {
        const q = map[a.mode][a.role];
        return Array.isArray(q) ? get(q) : undefined;
      }
      case 'series':
        return charts[a.mode][a.index];
      case 'art':
        return art(a.part);
      case 'paint':
        return get(s.wall.mix.corners[a.index]!);
    }
  };
  return { rows: W, cells, lookup, get, home, map, themes, series, charts, art, target };
}
export type Wall = ReturnType<typeof buildWall>;
export function sync(s: Studio) {
  const w = buildWall(s);
  return {
    ...s,
    wall: { ...s.wall, stops: s.gradient.stops.map((_, i) => s.wall.stops[i] ?? null) },
    playground: { ...s.playground, themes: w.themes },
    gradient: {
      ...s.gradient,
      stops: s.gradient.stops.map((stop, i) => {
        const a = s.wall.stops[i];
        return a ? { ...stop, color: w.get(a).hex } : stop;
      }),
    },
  };
}
export function test(w: Wall, a: Target, hex: string, v: Look): { ok: boolean; r?: number } {
  if (a.kind === 'cell') {
    const bg = w.lookup.get(a.key)?.hex ?? '#000000';
    return { ok: reads(hex, bg, 4.5, v), r: contrast(hex, bg, v) };
  }
  if (a.kind === 'series')
    return {
      ok:
        contrast(hex, w.themes[a.mode].surface) >= 3 &&
        w.charts[a.mode].every((c, i) => i === a.index || tellApart(hex, c.hex) >= 1),
    };
  if (a.kind === 'role') {
    const T: PlaygroundRoles = { ...w.themes[a.mode], [a.role]: hex };
    const ps = pairs.filter((p) => p.foreground === a.role || p.background === a.role);
    return {
      ok: ps.every((p) => reads(T[p.foreground], T[p.background], p.target, v)),
      r: Math.min(...ps.map((p) => contrast(T[p.foreground], T[p.background], v))),
    };
  }
  return { ok: true };
}
