import { useWords } from '@/Language';
import { useLayoutEffect, useRef, useState } from 'react';
import { useWall } from '@/hooks/use-wall';
import { usePaintDrag } from '@/hooks/use-paint-drag';
import { steps, modes } from '@/lib/wall';
import { PARTS } from '@/lib/art';
import { WallRow } from './WallRow';
export type Marks = Map<string, Array<{ label: string; dark: boolean }>>;
export function Wall() {
  const { word } = useWords();

  const { wall, s, side, held, show, panel, pixels, report, editor } = useWall(),
    drag = usePaintDrag();
  const [focus, setFocus] = useState('0,500'),
    [points, setPoints] = useState<number[][]>([]);
  const box = useRef<HTMLDivElement>(null);
  const marks: Marks = new Map();
  function mark(key: string, label = '', dark = false) {
    marks.set(key, [...(marks.get(key) ?? []), { label, dark }]);
  }
  if (side === 'Charts')
    for (const m of modes)
      wall.charts[m].forEach((c, i) => mark(c.key, String(i + 1), m === 'dark'));
  if (side === 'Scene' || side === 'Poster') {
    const a = side === 'Scene' ? 'scene' : 'poster';
    PARTS[a].forEach((_, i) => mark(wall.art(a + '.' + i).key));
  }
  if (side === 'Mix') s.wall.mix.corners.forEach((a, i) => mark(a.join(), String(i + 1)));
  if (side === 'Picture' && s.wall.pix.on)
    pixels?.used.forEach((c) => mark(c.key, Math.round(c.share * 100) + '%'));
  if (side === 'Page') report?.counts.forEach((v, k) => mark(k, String(v)));
  useLayoutEffect(() => {
    if (side !== 'Gradient' || held || !box.current) return;
    const node = box.current;
    function measure() {
      const r = node.getBoundingClientRect();
      setPoints(
        s.wall.stops
          .map((a, i) => {
            const rect = node
              .querySelector('[data-cell="' + a?.join() + '"]')
              ?.getBoundingClientRect();
            return rect
              ? [
                  rect.left - r.left + rect.width / 2,
                  rect.top - r.top + rect.height / 2 + node.scrollTop,
                  i + 1,
                ]
              : [];
          })
          .filter((a) => a.length),
      );
    }
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(node);
    return () => ro.disconnect();
  }, [side, s.wall, held, editor]);
  return (
    <div
      ref={box}
      className="wall"
      aria-label={word('Color wall')}
      role="group"
      data-held={held ? '1' : ''}
      data-only={(side === 'Page' && report && !held) || undefined}
      {...drag}
    >
      <div className="tn">
        <button
          className="ln"
          aria-expanded={panel === 'tune'}
          onClick={() => show(panel === 'tune' ? null : 'tune')}
        >
          {word('Tune all')}
        </button>
        {steps.map((n) => (
          <span key={n}>{n}</span>
        ))}
      </div>
      {wall.rows.map((row) => (
        <WallRow
          key={row.id}
          row={row}
          marks={marks}
          focus={wall.lookup.has(focus) ? focus : '0,500'}
          setFocus={setFocus}
        />
      ))}
      {side === 'Gradient' && !held && (
        <svg className="path" aria-hidden="true">
          {['#111', '#fff'].map((c, i) => (
            <polyline
              key={c}
              points={points.map(([x, y]) => x + ',' + y).join(' ')}
              fill="none"
              stroke={c}
              strokeWidth={i ? 2 : 7}
            />
          ))}
          {points.map(([x, y, i]) => (
            <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
              <circle r="14" fill="#fff" stroke="#111" strokeWidth="2" />
              <text textAnchor="middle" y="5">
                {i}
              </text>
            </g>
          ))}
        </svg>
      )}
    </div>
  );
}
