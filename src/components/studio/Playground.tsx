import { useState } from 'react';
import { IconArrowRight, IconCopy, IconMoon, IconSun, IconWand } from '@tabler/icons-react';
import { ColorField } from '@/components/studio/ColorField';
import { PaletteStrip } from '@/components/studio/PaletteStrip';
import { PlaygroundPreview } from '@/components/studio/PlaygroundPreview';
import { getContrastRatio, getRelativeLuminance } from '@/lib/accessibility';
import { createThemeRoles } from '@/lib/palette-workflow';
import { VISION_OPTIONS } from '@/lib/color-vision';
import type { PlaygroundState, ThemeRole, VisionMode } from '@/types/studio';

export function Playground({
  state,
  colors,
  onChange,
  onCopy,
  onTestPair,
}: {
  state: PlaygroundState;
  colors: string[];
  onChange: (state: PlaygroundState) => void;
  onCopy: (text: string, label: string) => void;
  onTestPair: (foreground: string, background: string) => void;
}) {
  const [assignedRole, setAssignedRole] = useState<ThemeRole>('primary');
  const dark = getRelativeLuminance(state.roles.background) < 0.3;
  const pairs = [
    { label: 'Body text', fg: state.roles.text, bg: state.roles.background },
    { label: 'Text on surface', fg: state.roles.text, bg: state.roles.surface },
    { label: 'Primary on canvas', fg: state.roles.primary, bg: state.roles.background },
  ];
  const css = [
    ':root {',
    ...Object.entries(state.roles).map(([name, color]) => `  --color-${name}: ${color};`),
    `  --radius: ${state.radius}px;`,
    '}',
  ].join('\n');
  return (
    <section className="studio-tool-workspace" aria-labelledby="playground-title">
      <div className="studio-artifact-panel playground-artifact-panel">
        <header className="studio-tool-header">
          <div>
            <p className="studio-eyebrow">05 / Color in context</p>
            <h2 id="playground-title">The Playground</h2>
            <p>Your palette, out in the world. Explore how it feels.</p>
          </div>
          <button type="button" className="studio-button" onClick={() => onCopy(css, 'Theme CSS')}>
            <IconCopy />
            Copy theme
          </button>
        </header>
        <div className="playground-toolbar">
          <div className="studio-segmented" aria-label="Preview template">
            {(['interface', 'editorial', 'poster'] as const).map((template) => (
              <button
                key={template}
                type="button"
                aria-pressed={state.template === template}
                data-active={state.template === template || undefined}
                onClick={() => onChange({ ...state, template })}
              >
                {template[0]!.toUpperCase() + template.slice(1)}
              </button>
            ))}
          </div>
          <span className="studio-pill">Live preview</span>
        </div>
        <div className="playground-browser">
          <div className="playground-browser-bar">
            <span aria-hidden="true">● ● ●</span>
            <span>your-next-idea.studio</span>
            <span>100%</span>
          </div>
          <PlaygroundPreview state={state} />
        </div>
        <div className="playground-pair-summary">
          {pairs.map((pair) => {
            const ratio = getContrastRatio(pair.fg, pair.bg);
            return (
              <button type="button" key={pair.label} onClick={() => onTestPair(pair.fg, pair.bg)}>
                <span className="pair-sample" style={{ color: pair.fg, backgroundColor: pair.bg }}>
                  Aa
                </span>
                <span>
                  {pair.label}
                  <strong data-pass={ratio >= 4.5 || undefined}>
                    {ratio.toFixed(2)}:1 · {ratio >= 4.5 ? 'AA' : 'Review'}
                  </strong>
                </span>
                <IconArrowRight />
              </button>
            );
          })}
        </div>
        <p className="studio-caption">
          Simulation is an approximation. Contrast scores use the original colors. Color alone
          should never carry meaning.
        </p>
      </div>
      <aside className="studio-inspector" aria-label="Playground controls">
        <div className="studio-inspector-heading">
          <div>
            <p className="studio-eyebrow">Theme builder</p>
            <h3>Set the mood</h3>
          </div>
          <button
            type="button"
            className="studio-icon-button"
            aria-label={dark ? 'Use light preview' : 'Use dark preview'}
            onClick={() =>
              onChange({
                ...state,
                roles: {
                  ...state.roles,
                  ...Object.fromEntries(
                    Object.entries(createThemeRoles(colors, !dark)).filter(([role]) =>
                      ['background', 'surface', 'text'].includes(role),
                    ),
                  ),
                },
              })
            }
          >
            {dark ? <IconSun /> : <IconMoon />}
          </button>
        </div>
        <button
          type="button"
          className="studio-button studio-button-wide"
          onClick={() => onChange({ ...state, roles: createThemeRoles(colors, dark) })}
        >
          <IconWand />
          Use current palette
        </button>
        <div className="studio-field">
          <label htmlFor="assign-role" className="studio-label">
            Assign a palette swatch to
          </label>
          <select
            id="assign-role"
            className="studio-select"
            value={assignedRole}
            onChange={(e) => setAssignedRole(e.target.value as ThemeRole)}
          >
            {Object.keys(state.roles).map((role) => (
              <option key={role} value={role}>
                {role[0]!.toUpperCase() + role.slice(1)}
              </option>
            ))}
          </select>
          <PaletteStrip
            colors={colors}
            compact
            label="Assign swatch"
            onSelect={(color) =>
              onChange({ ...state, roles: { ...state.roles, [assignedRole]: color } })
            }
          />
        </div>
        <div className="studio-inspector-divider" />
        {Object.entries(state.roles).map(([role, value]) => (
          <ColorField
            key={role}
            id={`role-${role}`}
            label={role[0]!.toUpperCase() + role.slice(1)}
            value={value}
            onChange={(color) => onChange({ ...state, roles: { ...state.roles, [role]: color } })}
          />
        ))}
        <div className="studio-inspector-divider" />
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
            onChange={(e) => onChange({ ...state, radius: Number(e.target.value) })}
          />
        </label>
        <label className="studio-field">
          <span className="studio-label">Color vision</span>
          <select
            className="studio-select"
            value={state.vision}
            onChange={(e) => onChange({ ...state, vision: e.target.value as VisionMode })}
          >
            {VISION_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <details className="studio-details">
          <summary>Theme CSS</summary>
          <textarea aria-label="Theme CSS" className="studio-code-output" readOnly value={css} />
        </details>
      </aside>
    </section>
  );
}
