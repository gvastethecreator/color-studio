import { useWords } from '@/Language';
import { useRef } from 'react';
import { useWall } from '@/hooks/use-wall';
import {
  buildGradientCss,
  createStopId,
  createStopInLargestGap,
  sortGradientStops,
} from '@/lib/gradient';
import { mixHexColors } from '@/lib/studio-color';
import type { GradientInterpolation, GradientType } from '@/types/studio';
import { vars, ColorInput } from './Controls';
export function GradientPane() {
  const { word, es } = useWords();

  const { s, edit, gradient, wall, add, color, show } = useWall(),
    g = s.gradient,
    n = g.stops.length;
  const dragStart = useRef<number | null>(null);
  const background =
    n > 1
      ? buildGradientCss(
          { ...g, stops: g.stops.map((q) => ({ ...q, color: color(q.color) })) },
          true,
        )
      : g.stops[0]?.color;
  const linear =
    background &&
    'linear-gradient(90deg,' +
      sortGradientStops(g.stops)
        .map((q) => color(q.color) + ' ' + q.position + '%')
        .join() +
      ')';
  function sample(p: number) {
    const stops = sortGradientStops(g.stops),
      a = stops.filter((q) => q.position <= p).at(-1) ?? stops[0]!,
      b = stops.find((q) => q.position > p) ?? a;
    if (n)
      add([
        mixHexColors(
          a.color,
          b.color,
          (Math.max(0, p - a.position) * 100) / Math.max(1, b.position - a.position),
          g.interpolation,
        ),
      ]);
  }
  function move(i: number, v: number) {
    edit((d) => {
      d.gradient.stops[i]!.position = Math.max(0, Math.min(100, Math.round(v)));
    }, 'stop' + i);
  }
  return (
    <div className="gr">
      <div className="gb">
        <button
          className="lolly"
          data-none={!n || undefined}
          aria-label={word('Press it to keep a color')}
          style={{ background }}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect(),
              x = e.clientX - r.x - r.width / 2,
              y = e.clientY - r.y - r.height / 2,
              a = (g.angle * Math.PI) / 180;
            const p =
              g.type === 'radial'
                ? Math.hypot(x, y) / Math.hypot(r.width / 2, r.height / 2)
                : g.type === 'conic'
                  ? ((Math.atan2(x, -y) - a) / Math.PI / 2 + 2) % 1
                  : 0.5 +
                    (x * Math.sin(a) - y * Math.cos(a)) /
                      (r.width * Math.abs(Math.sin(a)) + r.height * Math.abs(Math.cos(a)));
            sample(e.detail ? p * 100 : 50);
          }}
        >
          {n ? (
            <>
              <i />
              <i />
            </>
          ) : (
            <p>{word('Drag across the wall to give it a flavor')}</p>
          )}
        </button>
        <div className="stick" />
      </div>
      <div className="se">
        <select
          aria-label={word('Gradient type')}
          value={g.type}
          onChange={(e) => {
            const v = e.target.value as GradientType;
            edit((d) => {
              d.gradient.type = v;
            });
          }}
        >
          <option value="linear">{word('Linear')}</option>
          <option value="radial">{word('Radial')}</option>
          <option value="conic">{word('Conic')}</option>
        </select>
        {g.type !== 'radial' && (
          <>
            {' '}
            {word('at')}{' '}
            <input
              aria-label={word('Angle')}
              type="number"
              min="0"
              max="360"
              value={g.angle}
              onChange={(e) => {
                const v = Math.min(360, Math.max(0, +e.target.value));
                edit((d) => {
                  d.gradient.angle = v;
                }, 'angle');
              }}
            />
            °
          </>
        )}{' '}
        {word('through')}{' '}
        <select
          aria-label={word('Interpolation')}
          value={g.interpolation}
          onChange={(e) => {
            const v = e.target.value as GradientInterpolation;
            edit((d) => {
              d.gradient.interpolation = v;
            });
          }}
        >
          <option value="srgb">sRGB</option>
          <option value="oklab">OKLab</option>
          <option value="oklch">OKLCH</option>
        </select>
      </div>
      <div className="trk" style={{ background: linear }}>
        {g.stops.map((q, i) => (
          <button
            key={q.id}
            aria-label={
              (es ? 'Punto ' : 'Stop ') + (i + 1) + ', ' + q.color + ', ' + q.position + '%'
            }
            style={{ ...vars({ '--c': color(q.color) }), left: q.position + '%' }}
            onPointerDown={(e) => {
              dragStart.current = e.clientX;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                if (dragStart.current !== null && Math.abs(e.clientX - dragStart.current) < 3)
                  return;
                dragStart.current = null;
                const r = e.currentTarget.parentElement!.getBoundingClientRect();
                move(i, (100 * (e.clientX - r.x)) / r.width);
              }
            }}
            onClick={(e) => {
              if (e.detail && dragStart.current === null) return;
              edit((d) => {
                d.gradient.selectedStopId = q.id;
              });
              show('Stop');
            }}
            onKeyDown={(e) => {
              if (e.key.startsWith('Arrow')) {
                e.preventDefault();
                move(
                  i,
                  q.position +
                    (['ArrowLeft', 'ArrowDown'].includes(e.key) ? -1 : 1) * (e.shiftKey ? 10 : 1),
                );
              }
            }}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <div className="ac">
        <button
          className="ln"
          onClick={() =>
            edit((d) => {
              d.gradient.stops.reverse().forEach((q) => {
                q.position = 100 - q.position;
              });
              d.wall.stops.reverse();
            })
          }
        >
          {word('Reverse')}
        </button>
        <button
          className="ln"
          onClick={() =>
            edit((d) => {
              const sorted = sortGradientStops(d.gradient.stops);
              for (const q of d.gradient.stops)
                q.position = Math.round(
                  (100 * sorted.findIndex((t) => t.id === q.id)) / Math.max(1, n - 1),
                );
            })
          }
        >
          {word('Space evenly')}
        </button>
        <button className="ln" onClick={() => gradient([])}>
          {word('Clear')}
        </button>
        <button
          className="ln"
          disabled={n === 8}
          onClick={() => {
            const id = createStopId();
            edit((d) => {
              d.gradient.stops.push(createStopInLargestGap(g.stops, id));
              d.wall.stops = g.stops.map((_, i) => s.wall.stops[i] ?? null).concat([null]);
              d.gradient.selectedStopId = id;
            });
            show('Stop');
          }}
        >
          {word('Add stop')}
        </button>
        <button
          className="ln"
          onClick={() => gradient(s.palette.colors.slice(0, 8).map((_, i) => wall.home(i)))}
        >
          {word('Use palette')}
        </button>
        <small>{word('Press it to keep a color')}</small>
      </div>
    </div>
  );
}
export function Stop() {
  const { word } = useWords();

  const { s, edit, show } = useWall(),
    i = s.gradient.stops.findIndex((q) => q.id === s.gradient.selectedStopId),
    q = s.gradient.stops[i];
  if (!q) return null;
  function move(value: number) {
    edit((d) => {
      d.gradient.stops[i]!.position = Math.min(100, Math.max(0, Math.round(value)));
    }, 'position');
  }
  return (
    <>
      <ColorInput
        label={word('Stop color')}
        value={q.color}
        change={(h) =>
          edit((d) => {
            d.gradient.stops[i]!.color = h;
            d.wall.stops[i] = null;
          })
        }
      />
      <div className="ac">
        {word('Position')}
        <input
          type="range"
          aria-label={word('Stop position')}
          value={q.position}
          min={0}
          max={100}
          onChange={(e) => move(+e.target.value)}
        />
        <input
          type="number"
          aria-label={word('Stop position in percent')}
          min="0"
          max="100"
          value={q.position}
          onChange={(e) => move(+e.target.value)}
        />
      </div>
      <button
        className="ln"
        onClick={() => {
          edit((d) => {
            d.gradient.stops.splice(i, 1);
            d.wall.stops.splice(i, 1);
            d.gradient.selectedStopId = d.gradient.stops[0]?.id ?? '';
          });
          show(null);
        }}
      >
        {word('Remove stop')}
      </button>
    </>
  );
}
