import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';
import { mixPaint, mixLight, partsOf, weights } from './lib/paint';
import { VIEWS, issues, tellApart } from './lib/looks';
import { original, replacePalette, buildWall, sync } from './lib/wall';
import { createDefaultStudioState } from './lib/studio-storage';
import { fixAll } from './lib/fix';
import { code, figma } from './lib/exports-extra';
import { parseProject, serializeProject } from './lib/project-file';
import { createDefaultSettings } from './types/palette';
import { serializePalette } from './lib/palette-workflow';
import { makeThemeSnapshot } from './lib/playground-theme';

const start = () => sync(replacePalette(createDefaultStudioState(), original, 'Ink'));
const tap = (name: string) => fireEvent.click(screen.getAllByText(name)[0]!);
const field = (name: string) => screen.getByLabelText(name);
const change = (label: string, value: string) =>
  fireEvent.change(field(label), { target: { value } });
const key = (key: string) => fireEvent.keyDown(document.body, { key });
beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
});

it('checks all six views, keeps brand colors exact and verifies chart separation after repairs', () => {
  const s = start(),
    w = buildWall(s);
  expect(VIEWS.map((v) => issues(w, v.id).length)).toEqual([0, 3, 4, 0, 0, 3]);
  for (const series of Object.values(w.charts)) {
    expect(series).toHaveLength(4);
    for (const [i, c] of series.entries())
      for (const other of series.slice(i + 1))
        expect(tellApart(c.hex, other.hex)).toBeGreaterThanOrEqual(1);
  }
  for (const view of VIEWS) {
    const fixed = fixAll(s, view.id);
    expect(fixed.left).toBe(0);
    expect(fixed.next.palette.colors).toEqual(original);
    if (view.id === 'deuteranopia') {
      expect(fixed.list).toHaveLength(3);
      expect(fixed.max).toBe('11.3');
    }
  }
});
it('keeps paint and light distinct for the same recipe', () => {
  const pair: [string, number][] = [
    ['#FCD200', 1],
    ['#0A3D91', 1],
  ];
  expect(mixPaint(pair)).toBe('#4C9E3B');
  expect(mixLight(pair)).toBe('#B99F69');
  expect(partsOf(weights(0.5, 0))).toEqual([1, 1, 0, 0]);
});
it('preserves existing CSS and exports five chart variables and normalized sRGB for each mode', () => {
  const s = start(),
    w = buildWall(s);
  const css = serializePalette(original, 'Ink', 'css');
  expect(code(s, w, 'Colors', 'CSS', 'hex')).toBe(css);
  s.wall.p3 = true;
  expect(code(s, w, 'Colors', 'CSS', 'hex')).toContain(css + '\n\n@media (color-gamut: p3)');
  expect(code(s, w, 'Interface', 'shadcn/ui', 'hex')).toContain('--color-chart-5: var(--chart-5)');
  for (const m of ['light', 'dark'] as const) {
    const tokens = JSON.parse(figma(w, m));
    expect(tokens.color.teal['700']).toEqual({
      $type: 'color',
      $value: {
        colorSpace: 'srgb',
        components: [29 / 255, 92 / 255, 92 / 255],
        alpha: 1,
        hex: '#1D5C5C',
      },
    });
    expect(tokens.role.primary.$value.hex).toBe(w.themes[m].primary);
  }
  expect(code(s, w, 'Charts', 'JSON', 'hex')).toContain(w.charts.dark[0]!.hex);
  expect(code(s, w, 'All tones', 'Tailwind 4', 'oklch')).toContain('--color-teal-700: oklch(');
  expect(JSON.parse(code(s, w, 'All tones', 'JSON', 'hex')).red[500]).toBe(original[0]);
});
it('restores a snapshot, repairs and references in a workspace backup', () => {
  const studio = fixAll(start(), 'deuteranopia').next;
  studio.wall.art['poster.2'] = [2, 700];
  studio.playground.snapshots = [
    {
      ...makeThemeSnapshot(studio.playground, 'First'),
      palette: studio.palette,
      wall: studio.wall,
    },
  ];
  const doc = { studio, settings: createDefaultSettings(), customPresets: {} };
  expect(parseProject(serializeProject(doc))).toEqual(doc);
});
it('moves between tones by keyboard, filters readable text and assigns a primary', () => {
  render(<App />);
  const c = screen.getByLabelText(/^teal 600/);
  fireEvent.keyDown(c, { key: 'ArrowRight' });
  expect(document.activeElement).toHaveAttribute('aria-label', 'teal 700, #1D5C5C');
  fireEvent.click(document.activeElement!);
  expect(screen.getByText(/13 tones read/)).toBeInTheDocument();
  tap('Done');
  tap('Serve lunch');
  expect(screen.getByText(/20 tones work/)).toBeInTheDocument();
  expect(screen.getByText('In use')).toBeInTheDocument();
  fireEvent.click(screen.getByLabelText(/^teal 700/));
  tap('Interface');
  expect(document.querySelector('.cd')).toHaveTextContent('--color-primary: #1D5C5C');
});
it('keeps the first color while changing a recipe and persists the controls on reload', () => {
  const app = render(<App />);
  tap('How');
  change('Harmony', 'triadic');
  change('Color count', '6');
  change('Chroma', '0.2');
  expect(screen.getByText('#E0452C')).toBeInTheDocument();
  expect(document.querySelectorAll('.row')).toHaveLength(7);
  app.unmount();
  render(<App />);
  tap('How');
  expect(field('Harmony')).toHaveValue('triadic');
  expect(field('Chroma')).toHaveValue('0.2');
  tap('Done');
  tap('Tune all');
  change('Saturation', '0.5');
  expect(screen.queryAllByTitle('Your color, exact')).toHaveLength(0);
  tap('Back to exact');
  expect(screen.getAllByTitle('Your color, exact')).toHaveLength(6);
});
it('uses shortcuts outside inputs and keeps stops reversible, bounded and editable', () => {
  render(<App />);
  fireEvent.keyDown(field('Name of this set'), { key: '2' });
  expect(screen.queryByText('Add stop')).toBeNull();
  key('2');
  tap('Use palette');
  change('Angle', '203');
  expect(document.querySelector('.cd')).toHaveTextContent('203deg in oklab');
  change('Interpolation', 'oklch');
  tap('Reverse');
  tap('Space evenly');
  tap('HEX fallback');
  expect(document.querySelector('.cd')).not.toHaveTextContent('in oklch');
  for (let i = 0; i < 5; i++) {
    tap('Add stop');
    key('Escape');
  }
  expect(screen.getByText('Add stop')).toBeDisabled();
  const q = screen.getByLabelText(/^Stop 1,/);
  fireEvent.keyDown(q, { key: 'ArrowRight' });
  fireEvent.click(q);
  tap('Remove stop');
  expect(screen.getByText('Add stop')).toBeEnabled();
  fireEvent.click(field('Undo'));
  expect(screen.getByText('Add stop')).toBeDisabled();
  tap('Clear');
  expect(document.querySelector('.go')).toBeDisabled();
  key('1');
  tap('red');
  tap('Add to gradient');
  expect(screen.getByLabelText(/^Stop 1, #E0452C/)).toBeInTheDocument();
});
it('routes a scale swatch into Contrast, swaps exact colors and uses the mixed foreground', () => {
  render(<App />);
  key('3');
  change('Hue rotation', '25');
  expect(field('Hue rotation')).toHaveValue('25');
  tap('Reset all');
  expect(field('Hue rotation')).toHaveValue('0');
  fireEvent.click(field('Undo'));
  key('3');
  expect(field('Hue rotation')).toHaveValue('25');
  tap('Preview');
  tap('Grid');
  const sample = document.querySelectorAll('.family button')[1]!;
  fireEvent.click(sample, { shiftKey: true });
  const hex = (field('Foreground') as HTMLInputElement).value;
  tap('Swap');
  expect(field('Background')).toHaveValue(hex);
  tap('Mixer');
  change('Mix amount', '25');
  change('Mix in', 'oklab');
  expect(field('Amount')).toHaveValue('25');
  const mixed = document.querySelector('.scale-demo')!.textContent;
  tap('Use as foreground');
  expect(field('Foreground')).toHaveValue(mixed);
  change('Foreground', '#888888');
  fireEvent.blur(field('Foreground'));
  change('Background', '#FFFFFF');
  fireEvent.blur(field('Background'));
  expect(screen.getByText(/Large text only/)).toBeInTheDocument();
  tap('Repair to 4.5:1');
  expect(field('Foreground')).not.toHaveValue('#888888');
});
