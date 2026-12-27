import { useWords } from '@/Language';
import { useWall } from '@/hooks/use-wall';
import { test, type Row } from '@/lib/wall';
import { getReadableTextColor } from '@/lib/accessibility';
import { wide } from '@/lib/wide-gamut';
import { see } from '@/lib/looks';
import { vars, Icon } from './Controls';
import { RowEditor } from './RowEditor';
import type { Marks } from './Wall';
export function WallRow({
  row,
  marks,
  focus,
  setFocus,
}: {
  row: Row;
  marks: Marks;
  focus: string;
  setFocus: (v: string) => void;
}) {
  const { word, term, es } = useWords();

  const {
    wall,
    held,
    edit,
    editor,
    editRow,
    s,
    look,
    color,
    pick,
    gradient,
    old,
    side,
    report,
    problems,
    hold,
    show,
  } = useWall();
  const { id } = row,
    tag = id === 'gray' || !s.wall.names[id]?.trim() ? term(row.tag) : row.tag,
    open = editor === id,
    locked = id !== 'gray' && s.palette.locked[id],
    lost = id !== 'gray' && problems.some((p) => p.kind === 'rows' && p.indexes.includes(id));
  return (
    <div className="row" data-open={open || undefined} data-lost={lost || undefined}>
      <div className="hd">
        {id === 'gray' ? (
          <>
            <b>{word('gray')}</b>
            <button
              className="mini"
              aria-pressed={s.wall.tint}
              onClick={() =>
                edit((d) => {
                  d.wall.tint = !d.wall.tint;
                })
              }
            >
              {s.wall.tint ? word('Tinted') : word('Neutral')}
            </button>
          </>
        ) : (
          <>
            <button
              className="nb"
              aria-expanded={open}
              onClick={() => {
                hold(null);
                show(null);
                editRow(open ? null : id);
              }}
            >
              <b>{tag}</b>
              <code>{row.hex}</code>
            </button>
            <button
              className="ib lk"
              aria-pressed={locked}
              title={locked ? word('Locked. New colors leave it alone') : word('Lock')}
              aria-label={
                (locked ? (es ? 'Desbloquear ' : 'Unlock ') : es ? 'Bloquear ' : 'Lock ') + tag
              }
              onClick={() =>
                edit((d) => {
                  d.palette.locked[id] = !locked;
                })
              }
            >
              <Icon
                d={'M6 11h12v9H6zM8.5 11V7.5a3.5 3.5 0 0 1 ' + (locked ? '7 0V11' : '6.8-1.2')}
              />
            </button>
          </>
        )}
      </div>
      <div className="cells">
        {row.cells.map((c) => {
          const t = held && test(wall, held, c.hex, look),
            me = held && wall.target(held) === c,
            m = marks.get(c.key);
          const prior = old?.lookup.get(c.key)?.hex ?? c.was;
          const no = ((!t && side === 'Page' && report && !m) || (t && !t.ok)) && !me;
          return (
            <button
              key={c.key}
              data-cell={c.key}
              data-no={no || undefined}
              data-me={me || undefined}
              data-was={(prior && prior !== c.hex) || undefined}
              style={vars({
                '--c': color(c.hex),
                '--o': getReadableTextColor(see(c.hex, look)),
                '--w': prior ? color(prior) : '',
              })}
              aria-label={
                tag +
                ' ' +
                c.step +
                ', ' +
                c.hex +
                (t?.r ? ', ' + t.r.toFixed(1) + (es ? ' a 1' : ' to 1') : '') +
                (t && !t.ok ? (es ? ', no se lee' : ', does not read') : '') +
                (m || me ? (es ? ', en uso' : ', in use') : '')
              }
              tabIndex={focus === c.key ? 0 : -1}
              onFocus={() => setFocus(c.key)}
              onClick={() => pick(c)}
              onKeyDown={(e) => {
                if (e.key.toLowerCase() === 'g') {
                  e.preventDefault();
                  gradient([c], true);
                  return;
                }
                const delta: Record<string, number> = {
                  ArrowLeft: -1,
                  ArrowRight: 1,
                  ArrowUp: -11,
                  ArrowDown: 11,
                };
                if (delta[e.key]) {
                  e.preventDefault();
                  const next = wall.cells[wall.cells.indexOf(c) + delta[e.key]!];
                  document
                    .querySelector<HTMLButtonElement>('[data-cell="' + next?.key + '"]')
                    ?.focus();
                }
              }}
            >
              <i />
              {c.home && <u title={word('Your color, exact')} />}
              {s.wall.p3 && wide(c.hex).gain > 0.012 && (
                <em title={word('More vivid on wide screens')} />
              )}
              {held ? (
                <span>
                  {me ? (held.kind === 'cell' ? 'Aa' : word('In use')) : t?.r?.toFixed(1)}
                </span>
              ) : (
                m && (
                  <s>
                    {m.map(({ dark, label }, i) => (
                      <b key={i} className={dark ? 'd' : ''}>
                        {label}
                      </b>
                    ))}
                  </s>
                )
              )}
            </button>
          );
        })}
      </div>
      {open && <RowEditor index={id} />}
    </div>
  );
}
