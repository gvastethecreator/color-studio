import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  IconArrowUpRight,
  IconBookmark,
  IconCheck,
  IconGitCompare,
  IconRefresh,
  IconTrash,
  IconWand,
} from '@tabler/icons-react';
import { ColorField } from '@/components/studio/ColorField';
import {
  checkThemeContrast,
  makeThemeSnapshot,
  MAX_THEME_SNAPSHOTS,
  restoreThemeSnapshot,
  roleLabel,
  THEME_ROLES,
} from '@/lib/playground-theme';
import { suggestContrastColor } from '@/lib/contrast-suggestions';
import { getReadableTextColor } from '@/lib/accessibility';
import type { PlaygroundFont, PlaygroundRole, PlaygroundState, StudioNotify } from '@/types/studio';

type Change = (state: PlaygroundState, discrete?: boolean) => void;
export function PlaygroundInspector({
  state,
  onChange,
  selectedRole,
  onSelectRole,
  onEditRole,
  onTestPair,
  onNotify,
  tab,
  onTabChange,
  changedRoles,
}: {
  state: PlaygroundState;
  onChange: Change;
  selectedRole: PlaygroundRole;
  onSelectRole: (role: PlaygroundRole) => void;
  onEditRole: (role: PlaygroundRole, color: string) => void;
  onTestPair: (fg: string, bg: string) => void;
  onNotify: StudioNotify;
  tab: 'theme' | 'checks' | 'versions';
  onTabChange: (tab: 'theme' | 'checks' | 'versions') => void;
  changedRoles: PlaygroundRole[];
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [tab, selectedRole]);
  const roles = state.themes[state.mode];
  const [versionName, setVersionName] = useState('');
  const [pairIndex, setPairIndex] = useState(0);
  const pairs = useMemo(() => checkThemeContrast(roles), [roles]);
  const pair = pairs[pairIndex]!;
  const fix = useMemo(
    () =>
      pair.pass
        ? null
        : suggestContrastColor(roles[pair.foreground], roles[pair.background], pair.target),
    [pair.pass, pair.foreground, pair.background, pair.target, roles],
  );
  const failed = pairs.filter((entry) => !entry.pass).length;
  const saveVersion = () => {
    if (state.snapshots.length >= MAX_THEME_SNAPSHOTS) return;
    const snapshot = makeThemeSnapshot(state, versionName);
    onChange({ ...state, snapshots: [...state.snapshots, snapshot] }, true);
    setVersionName('');
    onNotify(`Saved ${snapshot.name}.`);
  };
  return (
    <aside className="pg-inspector" aria-label="Playground controls">
      <div className="pg-inspector-tabs" aria-label="Inspector section">
        {(['theme', 'checks', 'versions'] as const).map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab === id}
            data-active={tab === id || undefined}
            onClick={() => onTabChange(id)}
          >
            {id === 'theme' ? (
              'Theme'
            ) : id === 'checks' ? (
              <>
                Checks <span data-issue={failed > 0 || undefined}>{failed || <IconCheck />}</span>
              </>
            ) : (
              <>
                Versions <span>{state.snapshots.length}</span>
              </>
            )}
          </button>
        ))}
      </div>
      <div className="pg-inspector-scroll" ref={scrollRef}>
        <div className="pg-inspector-title">
          <span className="studio-eyebrow">{state.mode} theme</span>
          <span className="pg-live-dot">Editing</span>
        </div>
        {tab === 'theme' ? (
          <>
            <section className="pg-role-editor">
              <ColorField
                id={`role-${selectedRole}`}
                label={roleLabel(selectedRole)}
                value={roles[selectedRole]}
                onChange={(color) => onEditRole(selectedRole, color)}
              />
              {(['onPrimary', 'onSecondary', 'onAccent'] as PlaygroundRole[]).includes(
                selectedRole,
              ) && (
                <button
                  type="button"
                  className="pg-inline-action"
                  onClick={() =>
                    onEditRole(
                      selectedRole,
                      getReadableTextColor(
                        roles[
                          (
                            {
                              onPrimary: 'primary',
                              onSecondary: 'secondary',
                              onAccent: 'accent',
                            } as const
                          )[selectedRole as 'onPrimary' | 'onSecondary' | 'onAccent']
                        ],
                      ),
                    )
                  }
                >
                  <IconWand />
                  Choose readable text
                </button>
              )}
              <p>Pick a token below, inspect the canvas, or assign a palette color.</p>
            </section>
            {(['Foundation', 'Brand', 'Feedback'] as const).map((group) => (
              <section className="pg-token-group" key={group}>
                <h3>{group}</h3>
                <div className="pg-token-grid">
                  {THEME_ROLES.filter((entry) => entry.group === group).map(({ id, label }) => (
                    <button
                      key={id}
                      type="button"
                      className="pg-token"
                      aria-label={`Edit ${label} color`}
                      aria-pressed={selectedRole === id}
                      data-active={selectedRole === id || undefined}
                      onClick={() => onSelectRole(id)}
                    >
                      <i style={{ background: roles[id] }} aria-hidden="true" />
                      <span>
                        {label}
                        <small>{roles[id]}</small>
                      </span>
                      {changedRoles.includes(id) && (
                        <b className="pg-token-changed" title="Changed from reference" />
                      )}
                    </button>
                  ))}
                </div>
              </section>
            ))}
            <section className="pg-type-controls">
              <h3>Type & shape</h3>
              <label className="studio-field" htmlFor="pg-font">
                Typeface
                <select
                  id="pg-font"
                  className="studio-select"
                  value={state.font}
                  onChange={(event) =>
                    onChange({ ...state, font: event.target.value as PlaygroundFont }, true)
                  }
                >
                  <option value="sans">Modern sans</option>
                  <option value="serif">Editorial serif</option>
                  <option value="mono">Technical mono</option>
                </select>
              </label>
              <label className="studio-range-field">
                <span>
                  Type scale<output>{state.fontScale}%</output>
                </span>
                <input
                  type="range"
                  aria-label="Preview type scale"
                  min={85}
                  max={125}
                  step={1}
                  value={state.fontScale}
                  onChange={(event) =>
                    onChange({ ...state, fontScale: Number(event.target.value) })
                  }
                />
              </label>
              <label className="studio-range-field">
                <span>
                  Corner radius<output>{state.radius}px</output>
                </span>
                <input
                  type="range"
                  aria-label="Preview corner radius"
                  min={0}
                  max={32}
                  value={state.radius}
                  onChange={(event) => onChange({ ...state, radius: Number(event.target.value) })}
                />
              </label>
              <div className="studio-field">
                <span className="studio-label">Density</span>
                <div className="studio-segmented" aria-label="Preview density">
                  {(['comfortable', 'compact'] as const).map((density) => (
                    <button
                      key={density}
                      type="button"
                      data-active={state.density === density || undefined}
                      aria-pressed={state.density === density}
                      onClick={() => onChange({ ...state, density }, true)}
                    >
                      {density === 'comfortable' ? 'Comfortable' : 'Compact'}
                    </button>
                  ))}
                </div>
              </div>
            </section>
          </>
        ) : tab === 'checks' ? (
          <>
            <div className="pg-check-overview">
              <strong>
                {pairs.length - failed}
                <small> / {pairs.length}</small>
              </strong>
              <span>
                color pairs pass
                <br />
                <small>WCAG 2.2 thresholds</small>
              </span>
            </div>
            <div className="pg-check-detail">
              <div
                className="pg-check-sample"
                style={{ color: roles[pair.foreground], background: roles[pair.background] }}
              >
                Readable by design.<small>The selected foreground and background.</small>
              </div>
              <div className="pg-check-measure">
                <span>{pair.label}</span>
                <strong data-pass={pair.pass || undefined}>{pair.ratio.toFixed(2)}:1</strong>
              </div>
              <p>
                {roleLabel(pair.foreground)} on {roleLabel(pair.background)} · target {pair.target}
                :1
              </p>
              {fix && (
                <button
                  type="button"
                  className="studio-button studio-button-wide"
                  onClick={() => {
                    onEditRole(pair.foreground, fix);
                    onSelectRole(pair.foreground);
                  }}
                >
                  <IconWand />
                  Fix {roleLabel(pair.foreground)} · {fix}
                </button>
              )}
              <button
                type="button"
                className="pg-inline-action"
                onClick={() => onTestPair(roles[pair.foreground], roles[pair.background])}
              >
                Inspect in Contrast
                <IconArrowUpRight />
              </button>
            </div>
            <div className="pg-check-list">
              {pairs.map((entry, index) => (
                <button
                  key={entry.label}
                  aria-label={`${entry.label}: ${entry.ratio.toFixed(2)}:1, ${entry.pass ? 'Pass' : 'Review'}`}
                  type="button"
                  aria-pressed={index === pairIndex}
                  data-active={index === pairIndex || undefined}
                  onClick={() => setPairIndex(index)}
                >
                  <i
                    style={{ color: roles[entry.foreground], background: roles[entry.background] }}
                  >
                    Aa
                  </i>
                  <span>
                    {entry.label}
                    <small>{entry.target === 3 ? 'UI boundary' : 'Normal text'}</small>
                  </span>
                  <strong data-pass={entry.pass || undefined}>
                    {entry.ratio.toFixed(2)}
                    <small>{entry.pass ? 'Pass' : 'Review'}</small>
                  </strong>
                </button>
              ))}
            </div>
            <p className="pg-inspector-note">
              Scores use authored colors, even during vision simulation. Check actual text size,
              focus states and context before shipping.
            </p>
          </>
        ) : (
          <>
            <div className="pg-version-intro">
              <IconBookmark />
              <h3>Keep a direction.</h3>
              <p>Save both themes, type and spacing. Compare a version while you keep editing.</p>
            </div>
            <form
              className="pg-version-form"
              onSubmit={(event) => {
                event.preventDefault();
                saveVersion();
              }}
            >
              <label htmlFor="pg-version-name" className="studio-label">
                Version name
              </label>
              <input
                id="pg-version-name"
                className="studio-input"
                placeholder={`Version ${state.snapshots.length + 1}`}
                maxLength={60}
                value={versionName}
                onChange={(event) => setVersionName(event.target.value)}
              />
              <button
                type="submit"
                className="studio-button studio-button-primary"
                disabled={state.snapshots.length >= MAX_THEME_SNAPSHOTS}
              >
                <IconBookmark />
                Save version
              </button>
            </form>
            {state.snapshots.length === MAX_THEME_SNAPSHOTS && (
              <p role="status" className="pg-inspector-note">
                All 12 version slots are in use. Remove a version to make room.
              </p>
            )}
            {state.snapshots.length === 0 ? (
              <p className="pg-version-empty">Save a version to compare it with your next edit.</p>
            ) : (
              <div className="pg-version-list">
                {[...state.snapshots].reverse().map((snapshot) => (
                  <article
                    key={snapshot.id}
                    data-active={
                      (state.compare === 'snapshot' && state.referenceId === snapshot.id) ||
                      undefined
                    }
                  >
                    <div className="pg-version-colors" aria-label={`${snapshot.name} colors`}>
                      {(
                        ['background', 'surface', 'text', 'primary', 'secondary', 'accent'] as const
                      ).map((id) => (
                        <i
                          key={id}
                          style={{ background: snapshot.design.themes[state.mode][id] }}
                        />
                      ))}
                    </div>
                    <input
                      aria-label={`Rename version ${snapshot.name}`}
                      className="pg-version-name"
                      defaultValue={snapshot.name}
                      key={snapshot.name}
                      maxLength={60}
                      onBlur={(event) => {
                        const name = event.target.value.trim() || snapshot.name;
                        if (name !== snapshot.name)
                          onChange(
                            {
                              ...state,
                              snapshots: state.snapshots.map((item) =>
                                item.id === snapshot.id ? { ...item, name } : item,
                              ),
                            },
                            true,
                          );
                      }}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') event.currentTarget.blur();
                        if (event.key === 'Escape') {
                          event.currentTarget.value = snapshot.name;
                          event.currentTarget.blur();
                        }
                      }}
                    />
                    <p>
                      Light + dark <span>·</span> {snapshot.design.font} <span>·</span>{' '}
                      {snapshot.design.radius}px
                    </p>
                    <div className="pg-version-actions">
                      <button
                        type="button"
                        className="studio-button"
                        aria-label={`Compare ${snapshot.name}`}
                        onClick={() =>
                          onChange(
                            { ...state, compare: 'snapshot', referenceId: snapshot.id },
                            true,
                          )
                        }
                      >
                        <IconGitCompare />
                        Compare
                      </button>
                      <button
                        type="button"
                        className="studio-icon-button"
                        aria-label={`Restore ${snapshot.name}`}
                        onClick={() => {
                          onChange(restoreThemeSnapshot(state, snapshot), true);
                          onNotify(`Restored ${snapshot.name}. Use Undo to return to your draft.`);
                        }}
                      >
                        <IconRefresh />
                      </button>
                      <button
                        type="button"
                        className="studio-icon-button"
                        aria-label={`Remove version ${snapshot.name}`}
                        onClick={() =>
                          onChange(
                            {
                              ...state,
                              snapshots: state.snapshots.filter((item) => item.id !== snapshot.id),
                              referenceId:
                                state.referenceId === snapshot.id ? null : state.referenceId,
                              compare: state.referenceId === snapshot.id ? 'none' : state.compare,
                            },
                            true,
                          )
                        }
                      >
                        <IconTrash />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
}
