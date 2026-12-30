import { useWords } from '@/Language';
import { useWall } from '@/hooks/use-wall';
import { hueName, reorder } from '@/lib/wall';
import { lch } from '@/lib/looks';
import { fitOklch } from '@/lib/color-input';
import { ColorInput, Range } from './Controls';
export function RowEditor({ index: i }: { index: number }) {
  const { term, word } = useWords();

  const { s, editRow, edit, color, notify, wall, show, gradient } = useWall(),
    p = s.palette,
    hex = p.colors[i]!,
    o = lch(hex);
  function set(h: string) {
    edit((d) => {
      d.palette.colors[i] = h;
      if (!i) d.palette.seed = h;
      d.wall.nudge = d.wall.nudge.filter((n) => n.at[0] !== i);
    }, 'color' + i);
  }
  function move(j: number | null) {
    const order = p.colors.map((_, i) => i);
    order.splice(i, 1);
    if (j !== null) order.splice(j, 0, i);
    else notify(wall.rows[i]!.tag + ' removed. Ctrl Z brings it back');
    edit((d) => reorder(d, order));
    editRow(j);
  }
  return (
    <div className="ed">
      {(['l', 'c', 'h'] as const).map((k) => {
        const max = { l: 100, c: 0.33, h: 360 }[k],
          at = (v: number) =>
            fitOklch(k === 'l' ? v / 100 : o.l, k === 'c' ? v : o.c, k === 'h' ? v : o.h).hex;
        return (
          <Range
            key={k}
            value={k === 'c' ? o.c : Math.round(o[k] * (k === 'l' ? 100 : 1))}
            min={0}
            max={max}
            label={{ l: word('Lightness'), c: word('Chroma'), h: word('Hue') }[k]}
            step={{ l: 0.1, c: 0.001, h: 0.5 }[k]}
            unit={{ l: '%', c: '', h: '°' }[k]}
            track={
              'linear-gradient(90deg,' +
              Array.from({ length: 13 }, (_, j) => color(at((max * j) / 12))).join() +
              ')'
            }
            change={(v) => set(at(v))}
          />
        );
      })}
      <div className="ac">
        <label className="fl">
          {word('Name')}
          <input
            value={s.wall.names[i]}
            maxLength={24}
            placeholder={term(hueName(hex))}
            onChange={(e) => {
              const v = e.target.value;
              edit((d) => {
                d.wall.names[i] = v;
              }, 'name' + i);
            }}
          />
        </label>
        <ColorInput label={word('Color')} value={hex} change={set} />
        <button className="ln" disabled={!i} onClick={() => move(i - 1)}>
          {word('Move up')}
        </button>
        <button className="ln" disabled={i === p.count - 1} onClick={() => move(i + 1)}>
          {word('Move down')}
        </button>
        <button className="ln" disabled={p.count === 1} onClick={() => move(null)}>
          {word('Remove')}
        </button>
        <button
          className="ln"
          onClick={() => {
            edit((d) => {
              d.contrast.foreground = hex;
            });
            show('Contrast');
          }}
        >
          {word('Contrast')}
        </button>
        <button className="ln" onClick={() => gradient([wall.home(i)], true)}>
          {word('Add to gradient')}
        </button>
      </div>
    </div>
  );
}
