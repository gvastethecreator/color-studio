import { useWords } from '@/Language';
import { useState } from 'react';
import { useWall } from '@/hooks/use-wall';
import { modes } from '@/lib/wall';
import { THEME_ROLES } from '@/lib/playground-theme';
import { PlaygroundCanvas } from '../studio/PlaygroundCanvas';
import { PlaygroundSourceEditor } from '../studio/PlaygroundSourceEditor';
import type { PlaygroundState, ThemeMode } from '@/types/studio';
import { Poster } from './Poster';
export function AppPane() {
  const { view, wall, choose, color, held, live, ran } = useWall();
  const g = view.playground;
  if (g.template === 'poster') return <Poster />;
  function screen(mode: ThemeMode) {
    const themes = {
      ...wall.themes,
      [mode]: Object.fromEntries(THEME_ROLES.map(({ id }) => [id, color(wall.themes[mode][id])])),
    };
    return (
      <PlaygroundCanvas
        key={mode}
        mode={mode}
        state={{ ...g, themes, vision: 'normal' }}
        title={mode}
        source={live ? g.source : ran}
        inspecting={g.template !== 'components' || g.compare !== 'none'}
        selectedRole={held?.kind === 'role' && held.mode === mode ? held.role : 'background'}
        onInspect={(role) =>
          choose(
            { kind: 'role', role, mode },
            document.activeElement?.matches(':focus-visible') ?? false,
          )
        }
      />
    );
  }
  return (
    <div className="two" data-m={g.mode}>
      {modes.map(screen)}
    </div>
  );
}
export function Options() {
  const { term, word } = useWords();

  const { s, edit, show, live, setLive, run } = useWall(),
    g = s.playground;
  const [editor, set] = useState(false);
  function change(patch: Partial<PlaygroundState>, key?: string) {
    edit((d) => Object.assign(d.playground, patch), key);
  }
  return (
    <div className="op">
      <label className="fl">
        {word('Layout')}
        <select
          aria-label={word('Layout')}
          value={g.template}
          onChange={(e) => {
            const template = e.target.value as PlaygroundState['template'];
            change({ template });
            set(template === 'custom');
          }}
        >
          {Object.entries({
            interface: 'Cat sitter',
            components: 'Components',
            editorial: 'Editorial',
            poster: 'Poster',
            custom: 'Your HTML and CSS',
          }).map(([k, v]) => (
            <option key={k} value={k}>
              {term(v)}
            </option>
          ))}
        </select>
      </label>
      <label className="fl">
        {word('Type')}
        <select
          value={g.font}
          onChange={(e) => change({ font: e.target.value as PlaygroundState['font'] })}
        >
          <option value="sans">{word('sans')}</option>
          <option value="serif">{word('serif')}</option>
          <option value="mono">{word('mono')}</option>
        </select>
      </label>
      <label className="fl">
        {word('Spacing')}
        <select
          value={g.density}
          onChange={(e) => change({ density: e.target.value as PlaygroundState['density'] })}
        >
          <option value="comfortable">{word('comfortable')}</option>
          <option value="compact">{word('compact')}</option>
        </select>
      </label>
      <button
        className="ln"
        onClick={() =>
          edit((d) => {
            d.wall.map = { light: {}, dark: {} };
            d.wall.nudge = [];
          })
        }
      >
        {word('Colors back to automatic')}
      </button>
      <label className="fl">
        {word('Corners')}
        <input
          type="range"
          min="0"
          max="32"
          value={g.radius}
          onChange={(e) => change({ radius: +e.target.value }, 'radius')}
        />
      </label>
      <label className="fl">
        {word('Text size')}
        <input
          type="range"
          min="85"
          max="125"
          value={g.fontScale}
          onChange={(e) => change({ fontScale: +e.target.value }, 'size')}
        />
      </label>
      <label className="fl">
        {word('Width')}
        <select
          value={g.viewport}
          onChange={(e) => change({ viewport: e.target.value as PlaygroundState['viewport'] })}
        >
          <option value="fit">{word('Fit')}</option>
          <option value="desktop">1100</option>
          <option value="tablet">768</option>
          <option value="mobile">390</option>
        </select>
      </label>
      <div className="ac">
        <button className="ln" onClick={() => show('Roles')}>
          {word('Theme colors')}
        </button>
        {g.template === 'components' && (
          <button
            className="ln"
            aria-pressed={g.compare !== 'none'}
            onClick={() => change({ compare: g.compare === 'none' ? 'modes' : 'none' })}
          >
            {word('Inspect')}
          </button>
        )}
        {g.template === 'custom' && (
          <button className="ln" onClick={() => set(!editor)}>
            {word('Custom code')}
          </button>
        )}
      </div>
      {editor && g.template === 'custom' && (
        <PlaygroundSourceEditor
          source={g.source}
          onChange={(source, discrete) => change({ source }, discrete ? undefined : 'source')}
          live={live}
          onLiveChange={(v) => {
            run(g.source);
            setLive(v);
          }}
          onRun={() => run(g.source)}
          onClose={() => set(false)}
        />
      )}
    </div>
  );
}
