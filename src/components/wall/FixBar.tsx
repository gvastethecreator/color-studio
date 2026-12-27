import { useWords } from '@/Language';
import { useWall } from '@/hooks/use-wall';
import { makeThemeSnapshot } from '@/lib/playground-theme';
import { vars } from './Controls';
export function FixBar() {
  const { word } = useWords();

  const {
      side,
      s,
      edit,
      problems,
      look,
      fix,
      fixed,
      options,
      configure,
      notify,
      compare,
      setCompare,
      show,
      report,
    } = useWall(),
    n = problems.length,
    versions = s.playground.snapshots;
  function keep() {
    if (versions.length === 12) return notify('12 versions is the limit');
    const snap = { ...makeThemeSnapshot(s.playground, ''), palette: s.palette, wall: s.wall };
    edit((d) => {
      d.playground.snapshots.push(snap);
    });
    setCompare(null);
    notify(
      snap.name + ' kept. Change something and press ' + (versions.length + 1) + ' to compare',
    );
  }
  return (
    <div className="bar">
      {side === 'Charts' && (
        <label className="fl">
          {word('Series')}
          <input
            type="range"
            aria-label={word('Series')}
            value={s.wall.chart.n}
            min={2}
            max={8}
            onChange={(e) => {
              const v = +e.target.value;
              edit((d) => {
                d.wall.chart.n = v;
              }, 'series');
            }}
          />
          {s.wall.chart.n}
        </label>
      )}
      <div className="ck">
        {side === 'Page' && report ? (
          word('Copy takes the clean CSS')
        ) : n ? (
          <>
            {n} {word('to fix')}
            <button className="fx" onClick={fix}>
              {word('Fix')}
            </button>
          </>
        ) : look === 'normal' ? (
          word('Everything reads')
        ) : (
          word('Nothing to fix')
        )}
        {fixed && (
          <div className="mv">
            {fixed.list.map((c, i) => (
              <i
                key={i}
                style={vars({ '--a': c.from, '--b': c.hex })}
                title={c.from + ' → ' + c.hex}
              />
            ))}
          </div>
        )}
      </div>
      {['App', 'Charts', 'Scene', 'Poster'].includes(side) && (
        <div className="vs">
          {!!versions.length && (
            <>
              <button onClick={() => show('Versions')} aria-label={word('Manage versions')}>
                <i>{word('Compare with')}</i>
              </button>
              {versions.map((v, i) => (
                <button
                  key={v.id}
                  data-kv=""
                  title={v.name}
                  aria-pressed={compare === i}
                  onClick={() => setCompare(compare === i ? null : i)}
                >
                  {i + 1}
                </button>
              ))}
            </>
          )}
          <button className="ln" onClick={keep}>
            {versions.length ? word('Keep') : word('Keep this version')}
          </button>
        </div>
      )}
      {side === 'App' && (
        <button className="ln" aria-expanded={options} onClick={() => configure(!options)}>
          {word('Options')}
        </button>
      )}
      {side === 'Charts' && (
        <button
          className="ln"
          onClick={() =>
            edit((d) => {
              d.wall.chart = { n: d.wall.chart.n, light: {}, dark: {} };
            })
          }
        >
          {word('Automatic')}
        </button>
      )}
    </div>
  );
}
