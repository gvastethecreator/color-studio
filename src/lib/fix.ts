import { lch } from './looks';
import { fitOklch, colorDistance } from './color-input';
export function nearest(hex: string, ok: (h: string) => boolean, { lo = 0, hi = 1, hue = 0 } = {}) {
  const o = lch(hex);
  let best = null,
    D = 9;
  for (const dh of hue ? [0, -hue / 2, hue / 2, -hue, hue] : [0])
    for (let i = 1; i <= 170; i++)
      for (const s of [-1, 1]) {
        const l = o.l + s * i * 0.005;
        if (l < lo || l > hi || (D < 9 && i * 0.005 > D)) continue;
        const h = fitOklch(l, o.c, o.h + dh).hex;
        if (!ok(h)) continue;
        const d = colorDistance(hex, h);
        if (d < D) {
          D = d;
          best = h;
        }
      }
  return best && { hex: best, d: D };
}

import { BLIND, issues, apart, reads, statusPairs, type Look } from './looks';
import { THEME_CONTRAST_PAIRS as pairs, THEME_ROLES, roleLabel } from './playground-theme';
import { buildWall, modes, sync, type Studio } from './wall';
import type { PlaygroundRole, ThemeMode } from '@/types/studio';
type Plan = { name: string; from: string; hex: string; d: number; apply: () => void };
export function fixAll(origin: Studio, v: Look) {
  const s = structuredClone(origin),
    changes = new Map<string, { from: string; hex: string }>();
  const views = new Set<Look>(['normal', ...BLIND, v]);
  let cut = 0,
    changedRow = '';
  for (let step = 0; step < 32; step++) {
    const w = buildWall(s);
    const issue = issues(w, v)[0];
    if (!issue) break;
    const { mode: m, roles, indexes } = issue;
    const fine = (mode: ThemeMode, role: PlaygroundRole, hex: string, key?: string) => {
      const t = w.themes[mode];
      return pairs.every((p) => {
        if (p.foreground !== role && p.background !== role) return true;
        const other = p.foreground === role ? p.background : p.foreground,
          ref = w.map[mode][other];
        if (key && Array.isArray(ref) && ref.join() === key) return true;
        return (
          Array.from(views).every((view) => reads(hex, t[other], p.target, view)) &&
          (!reads(t[role], t[other], p.target, 'sun') || reads(hex, t[other], p.target, 'sun'))
        );
      });
    };
    const plan = (role: PlaygroundRole): Plan | null => {
      const ref = w.map[m][role],
        from = w.themes[m][role],
        name = roleLabel(role) + ', ' + m;
      if (!Array.isArray(ref)) {
        if (role === 'surface') return null;
        const ok = (hex: string) =>
          statusPairs.every(
            ([a, b]) =>
              (a !== role && b !== role) ||
              BLIND.every((view) => apart(hex, w.themes[m][a === role ? b : a], view) >= 0.08),
          );
        const r = nearest(from, (h) => fine(m, role, h) && ok(h), { hue: 14 });
        return r
          ? {
              ...r,
              from,
              name,
              apply: () => {
                s.wall.map[m][role] = { hex: r.hex };
              },
            }
          : null;
      }
      const cell = w.get(ref);
      if (cell.home || (ref[0] !== 'gray' && s.palette.locked[ref[0]])) return null;
      const row = w.rows.find((row) => row.id === ref[0])!.cells,
        i = row.indexOf(cell),
        prev = row[i - 1],
        next = row[i + 1];
      const uses = modes.flatMap((mode) =>
        THEME_ROLES.filter(({ id }) => {
          const a = w.map[mode][id];
          return Array.isArray(a) && a.join() === cell.key;
        }).map(({ id }) => ({ mode, id })),
      );
      const r = nearest(from, (h) => uses.every((u) => fine(u.mode, u.id, h, cell.key)), {
        lo: next ? lch(next.hex).l + 0.012 : 0,
        hi: prev ? lch(prev.hex).l - 0.012 : 1,
      });
      return r
        ? {
            ...r,
            from,
            name: cell.name,
            apply: () => {
              s.wall.nudge = s.wall.nudge.filter((n) => n.at.join() !== cell.key);
              s.wall.nudge.push({ at: ref, from: cell.was ?? from, hex: r.hex });
            },
          }
        : null;
    };
    if (issue.kind === 'chart') {
      if (Object.keys(s.wall.chart[m]).length) {
        const old = w.charts[m];
        s.wall.chart[m] = {};
        buildWall(s).charts[m].forEach((tone, index) => {
          const prev = old[index];
          if (prev && tone.hex !== prev.hex)
            changes.set(m + ' series ' + index, { from: prev.hex, hex: tone.hex });
        });
      } else if (s.wall.chart.n > 2) cut = --s.wall.chart.n;
      else break;
      continue;
    }
    let win = roles
      .map(plan)
      .filter((p): p is Plan => !!p)
      .sort((a, b) => a.d - b.d)[0];
    if (issue.kind === 'rows') {
      const j = indexes[1]!;
      if (s.palette.locked[j]) break;
      const from = s.palette.colors[j]!,
        name = w.rows[j]!.tag;
      const r = nearest(
        from,
        (h) =>
          s.palette.colors.every(
            (o, i) =>
              i === j ||
              apart(o, from, 'normal') < 0.12 ||
              BLIND.every((view) => apart(o, h, view) >= 0.085),
          ),
        { hue: 16 },
      );
      if (r)
        win = {
          ...r,
          name,
          from,
          apply: () => {
            s.palette.colors[j] = r.hex;
            changedRow = name;
          },
        };
    }
    if (!win && issue.kind === 'pair')
      for (const role of roles) {
        const q = w.map[m][role];
        if (!Array.isArray(q)) continue;
        const from = w.get(q).hex;
        const best = w.cells
          .filter((c) => c.fam === q[0] && fine(m, role, c.hex))
          .sort((a, b) => Math.abs(a.step - q[1]) - Math.abs(b.step - q[1]))[0];
        if (best) {
          win = {
            from,
            name: roleLabel(role) + ', ' + m,
            hex: best.hex,
            d: colorDistance(from, best.hex),
            apply: () => {
              s.wall.map[m][role] = best.at;
            },
          };
          break;
        }
      }
    if (!win) break;
    win.apply();
    changes.set(win.name, { from: changes.get(win.name)?.from ?? win.from, hex: win.hex });
  }
  const list = Array.from(changes.values());
  return {
    next: sync(s),
    before: origin,
    list,
    cut,
    changedRow,
    left: issues(buildWall(s), v).length,
    max: (100 * Math.max(0, ...list.map((c) => colorDistance(c.from, c.hex)))).toFixed(1),
  };
}
