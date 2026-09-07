import { useEffect, useRef, useState } from 'react';
import {
  IconAdjustmentsHorizontal,
  IconCode,
  IconDeviceDesktop,
  IconDeviceMobile,
  IconDeviceTablet,
  IconDownload,
  IconFocusCentered,
  IconGitCompare,
  IconLayoutSidebarRightCollapse,
  IconLayoutSidebarRightExpand,
  IconMoon,
  IconPointer,
  IconSun,
  IconWand,
  IconX,
} from '@tabler/icons-react';
import { PlaygroundCanvas } from '@/components/studio/PlaygroundCanvas';
import { PlaygroundInspector } from '@/components/studio/PlaygroundInspector';
import { PlaygroundSourceEditor } from '@/components/studio/PlaygroundSourceEditor';
import { PlaygroundExport } from '@/components/studio/PlaygroundExport';
import { PaletteStrip } from '@/components/studio/PaletteStrip';
import {
  checkThemeContrast,
  editThemeRole,
  roleLabel,
  themeDifferences,
  themesFromPalette,
} from '@/lib/playground-theme';
import { VISION_OPTIONS } from '@/lib/color-vision';
import type {
  PlaygroundRole,
  PlaygroundState,
  PlaygroundTemplate,
  PlaygroundViewport,
  StudioNotify,
  VisionMode,
} from '@/types/studio';

const DEVICES = [
  { id: 'fit', label: 'Fit canvas', icon: IconFocusCentered },
  { id: 'desktop', label: 'Desktop canvas · 1100px', icon: IconDeviceDesktop },
  { id: 'tablet', label: 'Tablet canvas · 768px', icon: IconDeviceTablet },
  { id: 'mobile', label: 'Mobile canvas · 390px', icon: IconDeviceMobile },
] as const;

export function Playground({
  state,
  colors,
  onChange,
  onCopy,
  onTestPair,
  onNotify,
}: {
  state: PlaygroundState;
  colors: string[];
  onChange: (state: PlaygroundState, discrete?: boolean) => void;
  onCopy: (text: string, label: string) => void;
  onTestPair: (foreground: string, background: string) => void;
  onNotify: StudioNotify;
}) {
  const [selectedRole, setSelectedRole] = useState<PlaygroundRole>('primary');
  const [inspecting, setInspecting] = useState(false);
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [inspectorTab, setInspectorTab] = useState<'theme' | 'checks' | 'versions'>('theme');
  const [codeOpen, setCodeOpen] = useState(state.template === 'custom');
  const [live, setLive] = useState(true);
  const [renderedSource, setRenderedSource] = useState(state.source);
  const [exportOpen, setExportOpen] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!live) return;
    const timer = window.setTimeout(() => setRenderedSource(state.source), 300);
    return () => window.clearTimeout(timer);
  }, [state.source, live]);
  const reference = state.snapshots.find((item) => item.id === state.referenceId);
  const comparing =
    state.compare === 'modes' || (state.compare === 'snapshot' && Boolean(reference));
  const otherMode = state.mode === 'light' ? 'dark' : 'light';
  const changedRoles =
    state.compare === 'snapshot' && reference
      ? themeDifferences(state, reference.design, state.mode)
      : [];
  const failed = checkThemeContrast(state.themes[state.mode]).filter((pair) => !pair.pass).length;
  const editRole = (role: PlaygroundRole, color: string) =>
    onChange(editThemeRole(state, role, color));
  const inspectRole = (role: PlaygroundRole) => {
    setSelectedRole(role);
    setInspectorTab('theme');
    setInspectorOpen(true);
  };
  const chooseTemplate = (template: PlaygroundTemplate) => {
    onChange({ ...state, template }, true);
    if (template === 'custom') {
      setCodeOpen(true);
      setInspecting(false);
    } else setCodeOpen(false);
  };
  const toggleCode = () => {
    if (state.template !== 'custom') chooseTemplate('custom');
    else setCodeOpen(!codeOpen);
    if (!codeOpen) setInspectorOpen(false);
  };
  return (
    <section className="pg-workbench" aria-labelledby="playground-title">
      <header className="pg-main-toolbar">
        <div className="pg-heading">
          <h2 id="playground-title">
            The Playground<span>↗</span>
          </h2>
          <p>A place to shape your color system.</p>
        </div>
        <label className="pg-scene-select">
          <span className="sr-only">Preview template</span>
          <select
            aria-label="Preview template"
            value={state.template}
            onChange={(event) => chooseTemplate(event.target.value as PlaygroundTemplate)}
          >
            <option value="interface">Interface</option>
            <option value="components">Components & states</option>
            <option value="editorial">Editorial</option>
            <option value="poster">Poster</option>
            <option value="custom">Your HTML + CSS</option>
          </select>
        </label>
        <div className="pg-main-actions">
          <button
            type="button"
            className="studio-button"
            aria-label="Inspect colors"
            aria-pressed={inspecting}
            data-active={inspecting || undefined}
            disabled={state.template === 'custom'}
            onClick={() => {
              setInspecting(!inspecting);
              setInspectorOpen(true);
              setInspectorTab('theme');
            }}
          >
            <IconPointer />
            <span>Inspect</span>
          </button>
          <button
            type="button"
            className="studio-button"
            aria-label="Compare themes"
            aria-pressed={comparing}
            data-active={comparing || undefined}
            onClick={() => onChange({ ...state, compare: comparing ? 'none' : 'modes' }, true)}
          >
            <IconGitCompare />
            <span>Compare</span>
          </button>
          <button
            type="button"
            className="studio-button"
            aria-label="Custom code"
            aria-pressed={codeOpen}
            data-active={codeOpen || undefined}
            onClick={toggleCode}
          >
            <IconCode />
            <span>Custom code</span>
          </button>
          <button
            type="button"
            className="studio-button studio-button-primary"
            onClick={() => setExportOpen(true)}
          >
            <IconDownload />
            <span>Export theme</span>
          </button>
        </div>
      </header>
      <div className="pg-view-toolbar">
        <div className="pg-mode-controls" aria-label="Editing theme">
          <button
            type="button"
            aria-label="Edit light theme"
            aria-pressed={state.mode === 'light'}
            data-active={state.mode === 'light' || undefined}
            onClick={() => onChange({ ...state, mode: 'light' }, true)}
          >
            <IconSun />
            Light
          </button>
          <button
            type="button"
            aria-label="Edit dark theme"
            aria-pressed={state.mode === 'dark'}
            data-active={state.mode === 'dark' || undefined}
            onClick={() => onChange({ ...state, mode: 'dark' }, true)}
          >
            <IconMoon />
            Dark
          </button>
        </div>
        <span className="pg-toolbar-divider" />
        <div className="pg-device-controls" aria-label="Canvas size">
          {DEVICES.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-label={label}
              title={label}
              aria-pressed={state.viewport === id}
              data-active={state.viewport === id || undefined}
              onClick={() => onChange({ ...state, viewport: id as PlaygroundViewport }, true)}
            >
              <Icon />
            </button>
          ))}
        </div>
        <select
          className="pg-vision-select"
          aria-label="Preview color vision"
          value={state.vision}
          onChange={(event) =>
            onChange({ ...state, vision: event.target.value as VisionMode }, true)
          }
        >
          {VISION_OPTIONS.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
        <div className="pg-view-actions">
          <button
            type="button"
            className="pg-check-shortcut"
            data-issue={failed > 0 || undefined}
            onClick={() => {
              setInspectorTab('checks');
              setInspectorOpen(true);
            }}
          >
            <IconAdjustmentsHorizontal />
            {failed ? `${failed} to review` : 'All pairs pass'}
          </button>
          <button
            type="button"
            className="studio-icon-button"
            aria-label={inspectorOpen ? 'Hide inspector' : 'Show inspector'}
            onClick={() => setInspectorOpen(!inspectorOpen)}
          >
            {inspectorOpen ? <IconLayoutSidebarRightCollapse /> : <IconLayoutSidebarRightExpand />}
          </button>
        </div>
      </div>
      {inspecting && state.template !== 'custom' && (
        <div className="pg-context-bar">
          <IconPointer />
          <span>
            Click a surface or text in the canvas to select its color token. Keyboard: Tab, then
            Enter.
          </span>
          <button type="button" onClick={() => setInspecting(false)}>
            Done
          </button>
        </div>
      )}
      {state.compare === 'snapshot' && reference && (
        <div className="pg-context-bar">
          <IconGitCompare />
          <span>
            Comparing with <strong>{reference.name}</strong> · {changedRoles.length} color{' '}
            {changedRoles.length === 1 ? 'token differs' : 'tokens differ'} in {state.mode} mode.
          </span>
          <button
            type="button"
            aria-label="Close comparison"
            onClick={() => onChange({ ...state, compare: 'none' }, true)}
          >
            <IconX />
          </button>
        </div>
      )}
      <div className="pg-layout" data-inspector={inspectorOpen ? 'open' : 'closed'}>
        <div className="pg-stage-column">
          <div className="pg-stage-area" data-code={codeOpen || undefined}>
            <div className="pg-canvases" data-compare={comparing || undefined}>
              <PlaygroundCanvas
                state={state}
                title={`${state.mode === 'light' ? 'Light' : 'Dark'} · Working theme`}
                source={renderedSource}
                inspecting={inspecting}
                selectedRole={selectedRole}
                onInspect={inspectRole}
                exportRef={previewRef}
              />
              {state.compare === 'modes' && (
                <PlaygroundCanvas
                  state={state}
                  mode={otherMode}
                  title={`${otherMode === 'light' ? 'Light' : 'Dark'} · Comparison`}
                  source={renderedSource}
                  inspecting={false}
                  selectedRole={selectedRole}
                  onInspect={inspectRole}
                  onActivate={() => onChange({ ...state, mode: otherMode }, true)}
                  reference
                />
              )}
              {state.compare === 'snapshot' && reference && (
                <PlaygroundCanvas
                  state={state}
                  design={reference.design}
                  title={`${reference.name} · Reference`}
                  source={renderedSource}
                  inspecting={false}
                  selectedRole={selectedRole}
                  onInspect={inspectRole}
                  reference
                />
              )}
              <p className="pg-canvas-note">
                {state.template === 'custom'
                  ? 'Your HTML + CSS. Scripts, navigation and remote assets are disabled.'
                  : inspecting
                    ? `Selected token: ${roleLabel(selectedRole)}. Assign a color from the palette below.`
                    : 'Interact with the preview, or turn on Inspect to edit a color in place.'}
              </p>
            </div>
            {codeOpen && (
              <PlaygroundSourceEditor
                source={state.source}
                onChange={(source, discrete) => onChange({ ...state, source }, discrete)}
                live={live}
                onLiveChange={setLive}
                onRun={() => setRenderedSource(state.source)}
                onClose={() => setCodeOpen(false)}
              />
            )}
          </div>
          <div className="pg-palette-dock">
            <div>
              <small>ASSIGN TO</small>
              <strong>{roleLabel(selectedRole)}</strong>
            </div>
            <PaletteStrip
              colors={colors}
              compact
              label="Assign swatch"
              onSelect={(color) => editRole(selectedRole, color)}
            />
            <button
              type="button"
              className="studio-button"
              aria-label="Apply palette to both themes"
              title="Replace both themes with colors from the current palette. This can be undone."
              onClick={() => onChange({ ...state, themes: themesFromPalette(colors) }, true)}
            >
              <IconWand />
              <span>Apply palette</span>
            </button>
          </div>
        </div>
        {inspectorOpen && (
          <PlaygroundInspector
            state={state}
            onChange={onChange}
            selectedRole={selectedRole}
            onSelectRole={setSelectedRole}
            onEditRole={editRole}
            onTestPair={onTestPair}
            onNotify={onNotify}
            tab={inspectorTab}
            onTabChange={setInspectorTab}
            changedRoles={changedRoles}
          />
        )}
      </div>
      <PlaygroundExport
        open={exportOpen}
        onOpenChange={setExportOpen}
        state={state}
        source={renderedSource}
        getPreview={() => previewRef.current}
        onCopy={onCopy}
        onNotify={onNotify}
      />
    </section>
  );
}
