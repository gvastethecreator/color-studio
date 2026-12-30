import { useWords } from '@/Language';
import { useWall } from '@/hooks/use-wall';
import { SERIES } from '@/lib/art';
import { modes } from '@/lib/wall';
import type { ThemeMode } from '@/types/studio';
import { vars } from './Controls';
const rnd = (s: number) => () => (
  (s = (Math.imul(s ^ (s >>> 15), s | 1) + 0x6d2b79f5) | 0),
  ((s ^ (s >>> 14)) >>> 0) / 4294967296
);
const DATA = SERIES.map((_, k) => {
  const q = rnd(41 + k * 17);
  let v = [62, 48, 71, 28, 40, 20, 54, 34][k]!;
  return Array.from(
    { length: 12 },
    (_, i) => (v = Math.max(6, Math.min(92, v + (q() - 0.46) * 17 + Math.sin(i / 2 + k) * 4))),
  );
});
export function ChartsPane() {
  const { term, word, es } = useWords();

  const { s, wall, color, held, choose, problems } = useWall();
  const X = (i: number) => 14 + (i * 214) / 11,
    Y = (v: number) => 196 - v * 1.72;
  function chart(mode: ThemeMode) {
    const T = wall.themes[mode],
      list = wall.charts[mode],
      n = list.length;
    const bind = (i: number) => {
      const t = { kind: 'series', mode, index: i } as const;
      return {
        'data-target': JSON.stringify(t),
        'data-me': (held?.kind === 'series' && held.index === i && held.mode === mode) || undefined,
        'data-lost':
          problems.some((p) => p.kind === 'chart' && p.mode === mode && p.indexes.includes(i)) ||
          undefined,
        onClick: (e: React.MouseEvent) => choose(t, !e.detail),
        style: { color: color(list[i]!.hex) },
      };
    };
    return (
      <div
        className="cht"
        key={mode}
        style={{ background: color(T.surface), color: color(T.text) }}
      >
        <b>{word('Hours on repeat')}</b>
        <svg viewBox="0 0 242 204" aria-label={word('Lines')}>
          {[25, 50, 75, 100].map((v) => (
            <path key={v} d={'M14 ' + Y(v) + 'H228'} stroke={color(T.border)} opacity=".35" />
          ))}
          {list.map((_, k) => {
            const data = DATA[k]!,
              points = data.map((v, i) => X(i) + ',' + Y(v)).join(' ');
            return (
              <g key={k} {...bind(k)}>
                <polyline
                  points={points}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                <polyline points={points} fill="none" stroke="transparent" strokeWidth="13" />
                <circle
                  cx={X(11)}
                  cy={Y(data[11]!)}
                  r={4.5}
                  fill="currentColor"
                  stroke={color(T.surface)}
                  strokeWidth="2"
                />
              </g>
            );
          })}
          <path d="M14 196H228" stroke={color(T.border)} />
        </svg>
        <div className="lg">
          {list.map((c, k) => (
            <button
              key={k}
              {...bind(k)}
              style={{ color: color(T.text) }}
              aria-label={term(SERIES[k]!) + (es ? ' en modo ' : ' in ') + term(mode)}
            >
              <i style={vars({ '--c': color(c.hex) })} />
              {term(SERIES[k]!)}
            </button>
          ))}
        </div>
        <svg viewBox="0 0 242 150" aria-label={word('Stacked bars')}>
          {list.map((_, k) => (
            <g key={k} {...bind(k)}>
              {Array.from({ length: 5 }, (_, i) => {
                const c = i * 2 + 1,
                  q = (136 / (n * 56)) * (0.72 + (0.28 * i) / 5),
                  y = 142 - DATA.slice(0, k + 1).reduce((a, d) => a + d[c]! * q, 0);
                return (
                  <rect
                    key={i}
                    x={16 + i * 44}
                    y={y + 1}
                    width="32"
                    height={Math.max(1, DATA[k]![c]! * q - 2)}
                    rx={k === n - 1 ? 3 : 0}
                    fill="currentColor"
                  />
                );
              })}
            </g>
          ))}
          <path d="M14 142H228" stroke={color(T.border)} />
        </svg>
      </div>
    );
  }
  return (
    <div className="two ch" data-m={s.playground.mode}>
      {modes.map(chart)}
    </div>
  );
}
