import { useWords } from '@/Language';
import { useState } from 'react';
import { useWall } from '@/hooks/use-wall';
import { suggestContrastColor } from '@/lib/contrast-suggestions';
import { mixHexColors, formatHexAsOklch } from '@/lib/studio-color';
import { getReadableTextColor } from '@/lib/accessibility';
import { contrast } from '@/lib/looks';
import { modes, migrate } from '@/lib/wall';
import {
  THEME_ROLES,
  checkThemeContrast,
  themeDifferences,
  roleLabel,
} from '@/lib/playground-theme';
import type { GradientInterpolation } from '@/types/studio';
import { Sheet } from './Sheet';
import { ColorInput, Range } from './Controls';
import { Stop } from './GradientPane';
export function More() {
  const { term, word, es } = useWords();

  const { s, edit, panel, show, add, handleCopy, look, choose, setCompare, go, color } = useWall();
  const [target, set] = useState(4.5);
  const { foreground: f, background: b } = s.contrast,
    m = s.mixer,
    mix = mixHexColors(m.start, m.end, m.amount, m.space),
    r = contrast(f, b),
    repair = suggestContrastColor(f, b, target);
  if (
    !panel ||
    panel === 'Open' ||
    panel === 'Code' ||
    panel === 'Scale' ||
    panel === 'how' ||
    panel === 'tune'
  )
    return null;
  const pair = panel === 'Contrast',
    h = pair ? f : mix;
  return (
    <Sheet title={term(panel)}>
      {panel === 'Stop' ? (
        <Stop />
      ) : panel === 'Versions' ? (
        !s.playground.snapshots.length ? (
          <p>
            {word('Choose Keep this version in App, Charts, Poster or Scene to save a comparison.')}
          </p>
        ) : (
          s.playground.snapshots.map((v, i) => (
            <div className="ac" key={v.id}>
              {modes.map((mode) => {
                const changes = themeDifferences(s.playground, v.design, mode);
                return (
                  <small key={mode} title={changes.map((r) => term(roleLabel(r))).join(', ')}>
                    {term(mode)} · {changes.length} {word('changed')}
                  </small>
                );
              })}
              <input
                aria-label={word('Version name')}
                maxLength={60}
                value={v.name}
                onChange={(e) => {
                  const name = e.target.value;
                  edit((d) => {
                    d.playground.snapshots[i]!.name = name;
                  }, 'version');
                }}
              />
              <button
                className="ln"
                onClick={() => {
                  go('App');
                  setCompare(i);
                }}
              >
                {word('Compare')}
              </button>
              <button
                className="ln"
                onClick={() => {
                  edit((d) => {
                    Object.assign(d.playground, v.design);
                    d.palette = v.palette ?? d.palette;
                    d.wall = v.wall ?? migrate({ ...d, wall: undefined }).wall;
                  });
                  go('App');
                }}
              >
                {word('Restore')}
              </button>
              <button
                className="ln"
                onClick={() => {
                  setCompare(null);
                  edit((d) => {
                    d.playground.snapshots.splice(i, 1);
                  });
                }}
              >
                {word('Remove')}
              </button>
            </div>
          ))
        )
      ) : panel === 'Roles' ? (
        <div className="roles">
          {modes.map((mode) => (
            <div key={mode}>
              <h3>{term(mode)}</h3>
              {THEME_ROLES.map(({ id, label }) => {
                const hex = s.playground.themes[mode][id];
                return (
                  <div key={id} className="ac">
                    <button
                      className="swatch"
                      aria-label={(es ? 'Elegí ' : 'Pick ') + term(label) + ' ' + term(mode)}
                      style={{ background: hex }}
                      onClick={() => {
                        show(null);
                        choose({ kind: 'role', role: id, mode }, true);
                      }}
                    />
                    <ColorInput
                      value={hex}
                      label={term(label) + ' ' + term(mode)}
                      change={(hex) =>
                        edit((d) => {
                          d.wall.map[mode][id] = { hex };
                        })
                      }
                    />
                    <button
                      className="ln"
                      onClick={() =>
                        edit((d) => {
                          delete d.wall.map[mode][id];
                        })
                      }
                    >
                      {word('Automatic')}
                    </button>
                  </div>
                );
              })}
              {checkThemeContrast(s.playground.themes[mode]).map((p) => {
                const t = s.playground.themes[mode],
                  h = suggestContrastColor(t[p.foreground], t[p.background], p.target);
                return (
                  <div className="ac" key={p.label}>
                    {term(p.label)} {contrast(t[p.foreground], t[p.background]).toFixed(2)}{' '}
                    {h && h !== t[p.foreground] && (
                      <button
                        className="ln"
                        onClick={() =>
                          edit((d) => {
                            d.wall.map[mode][p.foreground] = { hex: h };
                          })
                        }
                      >
                        {word('Repair')} {term(p.label)}
                      </button>
                    )}
                    <button
                      className="ln"
                      onClick={() => {
                        edit((d) => {
                          d.contrast = { foreground: t[p.foreground], background: t[p.background] };
                        });
                        show('Contrast');
                      }}
                    >
                      {word('Contrast')}
                    </button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="ac">
            {pair ? (
              <>
                <ColorInput
                  value={f}
                  label={word('Foreground')}
                  change={(v) =>
                    edit((d) => {
                      d.contrast.foreground = v;
                    })
                  }
                />
                <ColorInput
                  value={b}
                  label={word('Background')}
                  change={(v) =>
                    edit((d) => {
                      d.contrast.background = v;
                    })
                  }
                />
                <button
                  className="ln"
                  onClick={() =>
                    edit((d) => {
                      d.contrast = { foreground: b, background: f };
                    })
                  }
                >
                  {word('Swap')}
                </button>
                <button className="ln" onClick={() => show('Mixer')}>
                  {word('Mixer')}
                </button>
              </>
            ) : (
              <>
                <ColorInput
                  value={m.start}
                  label={word('Start')}
                  change={(v) =>
                    edit((d) => {
                      d.mixer.start = v;
                    })
                  }
                />
                <ColorInput
                  value={m.end}
                  label={word('End')}
                  change={(v) =>
                    edit((d) => {
                      d.mixer.end = v;
                    })
                  }
                />
                <select
                  aria-label={word('Mix in')}
                  value={m.space}
                  onChange={(e) => {
                    const v = e.target.value as GradientInterpolation;
                    edit((d) => {
                      d.mixer.space = v;
                    });
                  }}
                >
                  <option value="srgb">sRGB</option>
                  <option value="oklab">OKLab</option>
                  <option value="oklch">OKLCH</option>
                </select>
                <Range
                  label={word('Amount')}
                  value={m.amount}
                  min={0}
                  max={100}
                  change={(v) =>
                    edit((d) => {
                      d.mixer.amount = v;
                    }, 'mix')
                  }
                />
                <input
                  type="number"
                  aria-label={word('Mix amount')}
                  min="0"
                  max="100"
                  value={m.amount}
                  onChange={(e) => {
                    const v = Math.max(0, Math.min(100, +e.target.value));
                    edit((d) => {
                      d.mixer.amount = v;
                    }, 'mix');
                  }}
                />
              </>
            )}
          </div>
          <div
            className="scale-demo"
            style={{ background: color(pair ? b : h), color: color(pair ? f : b) }}
          >
            {pair ? word('Feeding Miso') + ' · ' + r.toFixed(2) + ':1' : mix}
          </div>
          <div className="ac">
            <button className="ln" onClick={() => add([h])}>
              {word('Add to wall')}
            </button>
            {(['hex', 'oklch', 'css'] as const).map((fmt) => (
              <button
                className="ln"
                key={fmt}
                onClick={() =>
                  handleCopy(
                    fmt === 'hex'
                      ? h
                      : fmt === 'oklch'
                        ? formatHexAsOklch(h)
                        : pair
                          ? 'color: ' + h + ';'
                          : 'color-mix(in ' +
                            m.space +
                            ', ' +
                            m.start +
                            ' ' +
                            (100 - m.amount) +
                            '%, ' +
                            m.end +
                            ' ' +
                            m.amount +
                            '%)',
                    fmt,
                  )
                }
              >
                {word('Copy')} {fmt.toUpperCase()}
              </button>
            ))}
            {!pair &&
              (['foreground', 'background'] as const).map((k) => (
                <button
                  className="ln"
                  key={k}
                  onClick={() => {
                    edit((d) => {
                      d.contrast[k] = mix;
                    });
                    show('Contrast');
                  }}
                >
                  {word('Use as')} {term(k)}
                </button>
              ))}
          </div>
          {pair && (
            <>
              <div className="ac">
                {[
                  ['Normal AA', 4.5],
                  ['Normal AAA', 7],
                  ['Large AA', 3],
                  ['Large AAA', 4.5],
                ].map(([label, min]) => (
                  <button className="ln" key={label} onClick={() => set(Number(min))}>
                    {term(String(label))} {r >= Number(min) ? word('Pass') : word('Fail')}
                  </button>
                ))}
                {r >= 3 && r < 4.5 && word('Large text only')}
                <button
                  className="ln"
                  disabled={!repair || repair === f}
                  onClick={() =>
                    edit((d) => {
                      d.contrast.foreground = repair!;
                    })
                  }
                >
                  {word('Repair to')} {target}:1
                </button>
              </div>
              <div className="ac">
                <h3>{word('Palette pairs')}</h3>
                <select
                  aria-label={word('Matrix contrast target')}
                  value={target}
                  onChange={(e) => set(+e.target.value)}
                >
                  <option value="3">{word('Large text · 3:1')}</option>
                  <option value="4.5">Normal AA · 4.5:1</option>
                  <option value="7">Normal AAA · 7:1</option>
                </select>
              </div>
              <div className="pair-grid">
                {s.palette.colors.map((a, i) => (
                  <div className="family" key={i}>
                    {s.palette.colors.map((b, j) => {
                      const ratio = contrast(a, b, look),
                        result = ratio >= target ? word('Pass') : word('Fail');
                      return (
                        <button
                          key={j}
                          style={{ background: color(b), color: getReadableTextColor(b) }}
                          title={a + (es ? ' sobre ' : ' on ') + b}
                          aria-label={
                            a +
                            (es ? ' sobre ' : ' on ') +
                            b +
                            ', ' +
                            ratio.toFixed(2) +
                            (es ? ' a 1, ' : ' to 1, ') +
                            result
                          }
                          onClick={() =>
                            edit((d) => {
                              d.contrast = { foreground: a, background: b };
                            })
                          }
                        >
                          <span style={{ color: color(a) }}>Aa</span> {ratio.toFixed(2)}{' '}
                          <small>{result}</small>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </>
          )}
          <h3>{word('Choose from the wall')}</h3>
          {s.palette.colors.map((hex, i) => (
            <div className="ac" key={i}>
              <span className="swatch" style={{ background: hex }} />
              {hex}
              {pair
                ? (['foreground', 'background'] as const).map((k) => (
                    <button
                      className="ln"
                      key={k}
                      onClick={() =>
                        edit((d) => {
                          d.contrast[k] = hex;
                        })
                      }
                    >
                      {word('Use as')} {term(k)}
                    </button>
                  ))
                : (['start', 'end'] as const).map((k) => (
                    <button
                      className="ln"
                      key={k}
                      onClick={() =>
                        edit((d) => {
                          d.mixer[k] = hex;
                        })
                      }
                    >
                      {word('Use as')} {term(k)}
                    </button>
                  ))}
            </div>
          ))}
        </>
      )}
    </Sheet>
  );
}
