import { useWords } from '@/Language';
import { useWall } from '@/hooks/use-wall';
import { Range } from './Controls';
export function TunePanel() {
  const { word } = useWords();

  const { s, edit, show } = useWall();
  const t = s.wall.tune;
  return (
    <div className="pop tune">
      <h2>{word('Every tone at once')}</h2>
      {(['h', 'c', 'l'] as const).map((k) => (
        <Range
          key={k}
          label={{ h: word('Turn the hue'), c: word('Saturation'), l: word('Brightness') }[k]}
          min={k === 'h' ? -180 : 0}
          max={k === 'h' ? 180 : 2}
          unit={k === 'h' ? '°' : '×'}
          step={k === 'h' ? 1 : 0.01}
          value={t[k]}
          change={(v) =>
            edit((d) => {
              d.wall.tune[k] = v;
            }, 'tune' + k)
          }
        />
      ))}
      <div className="ac">
        <button
          className="ln"
          onClick={() =>
            edit((d) => {
              d.wall.tune = { h: 0, c: 1, l: 1 };
            })
          }
        >
          {word('Back to exact')}
        </button>
        <button className="ln" onClick={() => show(null)}>
          {word('Done')}
        </button>
      </div>
    </div>
  );
}
