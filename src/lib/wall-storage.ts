import { isRecord } from './persist';
import { THEME_ROLES } from './playground-theme';
import { steps, modes } from './wall';
import type { WallState, Ref } from '@/types/studio';
export function validWall(x: unknown, n: number): x is WallState {
  const hex = (v: unknown) => typeof v === 'string' && /^#[A-Fa-f0-9]{6}$/.test(v);
  const num = (v: unknown, min: number, max: number) =>
    typeof v === 'number' && v >= min && v <= max;
  const ref = (v: unknown): v is Ref =>
    Array.isArray(v) &&
    v.length === 2 &&
    (v[0] === 'gray' || (Number.isInteger(v[0]) && num(v[0], 0, n - 1))) &&
    steps.includes(v[1]);
  const refs = (v: unknown) => isRecord(v) && Object.values(v).every(ref);
  if (
    !isRecord(x) ||
    !Array.isArray(x.names) ||
    x.names.length !== n ||
    !x.names.every((v) => typeof v === 'string' && v.length <= 60) ||
    !isRecord(x.tune) ||
    !num(x.tune.h, -360, 360) ||
    !num(x.tune.c, 0, 3) ||
    !num(x.tune.l, 0, 3)
  )
    return false;
  if (
    !Array.isArray(x.stops) ||
    x.stops.length > 8 ||
    !x.stops.every((a) => a === null || ref(a)) ||
    !Array.isArray(x.nudge) ||
    x.nudge.length > 143 ||
    !x.nudge.every((a) => isRecord(a) && ref(a.at) && hex(a.hex) && hex(a.from))
  )
    return false;
  if (
    !refs(x.art) ||
    !isRecord(x.map) ||
    !isRecord(x.chart) ||
    !num(x.chart.n, 2, 8) ||
    !Number.isInteger(x.chart.n)
  )
    return false;
  for (const m of modes) {
    const map = x.map[m];
    if (
      !refs(x.chart[m]) ||
      !isRecord(map) ||
      !Object.entries(map).every(
        ([k, b]) => THEME_ROLES.some((r) => r.id === k) && (ref(b) || (isRecord(b) && hex(b.hex))),
      )
    )
      return false;
  }
  return (
    isRecord(x.mix) &&
    (x.mix.kind === 'paint' || x.mix.kind === 'light') &&
    Array.isArray(x.mix.corners) &&
    x.mix.corners.length === 4 &&
    x.mix.corners.every(ref) &&
    isRecord(x.pix) &&
    num(x.pix.n, 2, 32) &&
    num(x.pix.size, 32, 256) &&
    [x.tint, x.sun, x.p3, x.pix.on, x.pix.dither].every((v) => typeof v === 'boolean')
  );
}
