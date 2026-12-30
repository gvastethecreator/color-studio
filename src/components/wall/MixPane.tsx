import { useWords } from '@/Language';
import { useState, useEffect, useRef } from 'react';
import { useWall } from '@/hooks/use-wall';
import { getReadableTextColor } from '@/lib/accessibility';
import { Mug } from './Mug';
import { vars } from './Controls';
import { see } from '@/lib/looks';
type Paint = typeof import('@/lib/paint');
export function MixPane() {
  const { term, word, es } = useWords();

  const { s, wall, choose, held, edit, color, show, add, look } = useWall();
  const [paint, load] = useState<Paint>(),
    [point, aim] = useState([0.42, 0.29] as const as [number, number]);
  const [x, y] = point,
    canvas = useRef<HTMLCanvasElement>(null);
  const { kind, corners } = s.wall.mix,
    swatches = corners.map(wall.get);
  const mix = (a: number, b: number) => {
    const weights = paint!.weights(a, b);
    return (kind === 'paint' ? paint!.mixPaint : paint!.mixLight)(
      swatches.map((c, i) => [c.hex, weights[i]!]),
    );
  };
  useEffect(() => {
    void import('@/lib/paint').then((p) => load(p));
  }, []);
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx || !paint) return;
    for (let j = 0; j <= 40; j++)
      for (let i = 0; i <= 40; i++) {
        ctx.fillStyle = color(mix(i / 40, j / 40));
        ctx.fillRect(i, j, 1, 1);
      }
  }, [paint, wall, kind, look]);
  const hex = paint ? mix(x, y) : '',
    parts = paint?.partsOf(paint.weights(x, y)) ?? [];
  const recipe = new Map<string, number>();
  parts.forEach((n, i) => {
    if (n) {
      const item = swatches[i]!;
      const name = (
        item.fam === 'gray' || !s.wall.names[item.fam]?.trim() ? term(item.name) : item.name
      ).replace(/-(\d+)$/, ' $1');
      recipe.set(name, n + (recipe.get(name) ?? 0));
    }
  });
  function locate(e: React.MouseEvent): [number, number] {
    const r = e.currentTarget.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
  }
  return (
    <div className="mx">
      <div className="mxf">
        <canvas
          ref={canvas}
          width="41"
          height="41"
          role="button"
          tabIndex={0}
          aria-label={word('Mix colors. Use arrows to move, Enter to add.')}
          onPointerMove={(e) => aim(locate(e))}
          onClick={(e) => {
            if (paint) add([mix(...locate(e))]);
          }}
          onKeyDown={(e) => {
            const step = e.shiftKey ? 0.1 : 0.02,
              clamp = (v: number) => Math.max(0, Math.min(1, v));
            if (['Enter', ' '].includes(e.key) && hex) {
              e.preventDefault();
              add([hex]);
            }
            if (e.key.startsWith('Arrow')) {
              e.preventDefault();
              aim([
                clamp(x + (e.key === 'ArrowRight' ? step : e.key === 'ArrowLeft' ? -step : 0)),
                clamp(y + (e.key === 'ArrowDown' ? step : e.key === 'ArrowUp' ? -step : 0)),
              ]);
            }
          }}
        />
        {swatches.map((c, i) => {
          const t = { kind: 'paint', index: i } as const;
          return (
            <button
              key={i}
              className="cr"
              data-corner={i}
              data-me={(held?.kind === 'paint' && held.index === i) || undefined}
              data-target={JSON.stringify(t)}
              style={vars({ '--c': color(c.hex), '--o': getReadableTextColor(see(c.hex, look)) })}
              aria-label={word('Paint') + ' ' + (i + 1)}
              onClick={(e) => choose(t, !e.detail)}
            >
              {(c.fam === 'gray' || !s.wall.names[c.fam]?.trim() ? term(c.name) : c.name).replace(
                /-(\d+)$/,
                ' $1',
              )}
            </button>
          );
        })}
        {hex && (
          <i
            className="pin"
            style={{ left: x * 100 + '%', top: y * 100 + '%', background: color(hex) }}
          />
        )}
      </div>
      <div className="mxr" aria-live="polite">
        {hex && (
          <>
            <span style={{ color: color(hex) }}>
              <Mug />
            </span>
            <b>{hex}</b>
            <span>
              {[...recipe]
                .map(
                  ([k, n]) =>
                    (es
                      ? recipe.size === 1
                        ? 'Solo '
                        : n + (n === 1 ? ' parte de ' : ' partes de ')
                      : recipe.size === 1
                        ? 'Only '
                        : n + ' part' + (n === 1 ? ' ' : 's ')) + k,
                )
                .join(', ')}
            </span>
          </>
        )}
      </div>
      <div className="ac">
        <div className="sw">
          {(['paint', 'light'] as const).map((k) => (
            <button
              key={k}
              aria-pressed={kind === k}
              onClick={() =>
                edit((d) => {
                  d.wall.mix.kind = k;
                })
              }
            >
              {word('As')} {k === 'light' && es ? 'luz' : term(k)}
            </button>
          ))}
        </div>
        <button className="ln" onClick={() => show('Mixer')}>
          {word('Two colors')}
        </button>
        <small>{word('Press the table to add that color to the wall')}</small>
      </div>
    </div>
  );
}
