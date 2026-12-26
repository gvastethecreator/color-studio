import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from './App';
import { STUDIO_STORAGE_KEY, createDefaultStudioState } from './lib/studio-storage';
import { serializeProject } from './lib/project-file';
import { createDefaultSettings } from './types/palette';
import { getContrastRatio } from './lib/accessibility';
import { paletteShareHash } from './lib/palette-workflow';
import * as clipboard from './lib/clipboard';
const tap = (name: string) => fireEvent.click(screen.getAllByText(name)[0]!);
const field = (name: string) => screen.getByLabelText(name);
const change = (label: string, value: string) =>
  fireEvent.change(field(label), { target: { value } });
const escape = () => fireEvent.keyDown(document.body, { key: 'Escape' });
const undo = () => fireEvent.keyDown(document.body, { key: 'z', ctrlKey: true });
const commit = (label: string, value: string) => {
  change(label, value);
  fireEvent.blur(field(label));
};
beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  window.history.replaceState(null, '', '/');
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  window.history.replaceState(null, '', '/');
});

it('edits and reorders a locked color, cancels invalid drafts and keeps the surround across undo and reload', () => {
  const app = render(<App />);
  fireEvent.click(field('Lock red'));
  fireEvent.keyDown(document.body, { code: 'Space', key: ' ' });
  tap('#E0452C');
  commit('Color', 'not a color');
  expect(field('Color')).toHaveValue('not a color');
  fireEvent.keyDown(field('Color'), { key: 'Escape' });
  expect(field('Color')).toHaveValue('#E0452C');
  change('Name', 'Ink');
  tap('Move down');
  expect(document.querySelectorAll('.nb')[1]).toHaveTextContent('Ink');
  expect(field('Unlock Ink')).toHaveAttribute('aria-pressed', 'true');
  fireEvent.click(field('Dark or light surround'));
  undo();
  expect(document.querySelector('.nb')).toHaveTextContent('Ink');
  expect(document.documentElement.dataset.sur).toBe('light');
  app.unmount();
  render(<App />);
  expect(document.documentElement.dataset.sur).toBe('light');
  tap('Ink');
  tap('Remove');
  expect(screen.queryByText('Ink')).toBeNull();
  undo();
  expect(screen.getByText('Ink')).toBeInTheDocument();
});
it('imports, renames, favorites and reopens a palette, keeping invalid input for correction', () => {
  render(<App />);
  tap('Open');
  const paste = screen.getByPlaceholderText('Paste colors or JSON');
  fireEvent.change(paste, { target: { value: '#112233, #AABBCC, #oops' } });
  tap('Import colors');
  expect(screen.getByRole('alert')).toHaveTextContent(/not a color/);
  fireEvent.change(paste, { target: { value: '#112233 #ABCDEF' } });
  tap('Import colors');
  commit('Saved palette name', 'Ink');
  fireEvent.click(field('Favorite Ink'));
  tap('Favorites');
  expect(field('Favorite Ink')).toHaveAttribute('aria-pressed', 'true');
  fireEvent.click(field('Open Ink'));
  expect(field('Name of this set')).toHaveValue('Ink');
  tap('Save');
  tap('Open');
  expect(screen.getAllByLabelText('Open Ink')).toHaveLength(2);
  tap('Remove');
  expect(screen.getAllByLabelText('Open Ink')).toHaveLength(1);
});
it('opens a published palette hash only once and copies the encoded name', async () => {
  const hash = paletteShareHash(['#112233', '#ABCDEF'], 'Old set');
  window.history.replaceState(null, '', '/' + hash);
  const copy = vi.spyOn(clipboard, 'copyTextToClipboard').mockResolvedValue(true);
  const app = render(<App />);
  expect(window.location.hash).toBe('');
  expect(field('Name of this set')).toHaveValue('Old set');
  await act(async () => {
    tap('Copy link');
  });
  expect(copy).toHaveBeenCalledWith(expect.stringContaining(hash));
  tap('#112233');
  commit('Color', '#994488');
  app.unmount();
  render(<App />);
  expect(screen.getByText('#994488')).toBeInTheDocument();
  tap('#994488');
  tap('Contrast');
  await act(async () => {
    tap('Copy OKLCH');
  });
  expect(copy).toHaveBeenCalledWith(expect.stringMatching(/^oklch/));
});
it('backs up the document and restores an earlier workspace reversibly', async () => {
  const link = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  const studio = createDefaultStudioState();
  studio.name = 'Old set';
  const json = serializeProject({ studio, settings: createDefaultSettings(), customPresets: {} });
  render(<App />);
  tap('Save');
  tap('Open');
  tap('Download backup');
  expect(link).toHaveBeenCalled();
  tap('Restore workspace');
  fireEvent.change(await screen.findByLabelText('Workspace backup file'), {
    target: { files: [new File([json], 'old.json')] },
  });
  await screen.findByText('Old set');
  tap('Restore this workspace');
  expect(field('Name of this set')).toHaveValue('Old set');
  undo();
  tap('Open');
  expect(field('Open Untitled')).toBeInTheDocument();
});
it('retries a local write without losing the working palette', async () => {
  const mocked = vi.spyOn(window.localStorage, 'setItem');
  mocked.mockImplementationOnce(() => {
    throw Error('quota');
  });
  render(<App />);
  const retry = await screen.findByText(/Not saved/);
  fireEvent.click(retry);
  await waitFor(() => expect(screen.queryByText(/Not saved/)).toBeNull());
  expect(JSON.parse(localStorage.getItem(STUDIO_STORAGE_KEY)!).palette.colors).toHaveLength(3);
});
it('keeps both modes through navigation, repairs just the selected pair and restores named versions', () => {
  const app = render(<App />);
  tap('Options');
  tap('Theme colors');
  commit('Primary light', '#112233');
  commit('Primary dark', '#ABCDEF');
  commit('Background light', '#FFFFFF');
  commit('Text light', '#DDDDDD');
  fireEvent.click(screen.getAllByText('Repair Body text')[0]!);
  expect(
    getContrastRatio((field('Text light') as HTMLInputElement).value, '#FFFFFF'),
  ).toBeGreaterThanOrEqual(4.5);
  expect(field('Primary dark')).toHaveValue('#ABCDEF');
  escape();
  tap('Keep this version');
  tap('Theme colors');
  commit('Text light', '#223344');
  escape();
  change('Type', 'serif');
  fireEvent.click(screen.getByTitle('Version 1'));
  expect(field('Compare versions')).toBeInTheDocument();
  fireEvent.click(field('Manage versions'));
  change('Version name', 'Design');
  tap('Restore');
  tap('Options');
  expect(field('Type')).toHaveValue('sans');
  undo();
  expect(field('Type')).toHaveValue('serif');
  app.unmount();
  render(<App />);
  expect(screen.getByTitle('Design')).toBeInTheDocument();
  tap('Options');
  tap('Theme colors');
  expect(field('Primary light')).toHaveValue('#112233');
  expect(field('Text light')).toHaveValue('#223344');
  expect(field('Primary dark')).toHaveValue('#ABCDEF');
});
it('runs paused local source in the sandbox and exports the rendered draft', () => {
  render(<App />);
  tap('Options');
  change('Layout', 'custom');
  const frame = screen.getByTitle('light custom HTML');
  const before = frame.getAttribute('srcdoc');
  fireEvent.click(field('Pause live preview'));
  change('Custom HTML', '<h1>My own direction</h1>');
  expect(frame).toHaveAttribute('srcdoc', before);
  fireEvent.click(document.querySelector('.pg-source .studio-segmented button:nth-child(2)')!);
  change('Custom CSS', 'h1 { color: var(--color-primary); }');
  tap('Run');
  expect(frame.getAttribute('srcdoc')).toContain('<h1>My own direction</h1>');
  expect(frame).toHaveAttribute('sandbox', '');
  tap('Interface');
  fireEvent.click(screen.getAllByText('HTML').at(-1)!);
  fireEvent.click(document.querySelector('#app > footer > .ln')!);
  expect(document.querySelector('pre')?.textContent).toContain(
    'h1 { color: var(--color-primary); }',
  );
});
it('paints artwork by keyboard and returns to the original in a single undo', () => {
  render(<App />);
  tap('Poster');
  fireEvent.keyDown(field('Mask'), { key: 'Enter' });
  fireEvent.click(screen.getByLabelText(/^teal 700/));
  expect(field('Mask')).toHaveAttribute('fill', '#1D5C5C');
  undo();
  expect(field('Mask')).toHaveAttribute('fill', '#E0452C');
  tap('Scene');
  fireEvent.click(field('Sofa'));
  fireEvent.click(screen.getByLabelText(/^red 500/));
  expect(field('Sofa')).toHaveAttribute('fill', '#E0452C');
  tap('Charts');
  change('Series', '6');
  expect(field('Folk in dark')).toBeInTheDocument();
  tap('Automatic');
});
it('repairs simulated contrast and audits a page in separate reversible steps', () => {
  render(<App />);
  fireEvent.click(screen.getByLabelText(/^Green-blind/));
  tap('Fix');
  expect(screen.getByText(/3 colors moved, 11.3%/)).toBeInTheDocument();
  tap('Check a page');
  tap('Try an example');
  expect(screen.getByText('55')).toBeInTheDocument();
  expect(screen.getByText('21')).toBeInTheDocument();
  expect(screen.getByText(/13 texts/)).toBeInTheDocument();
  tap('My wall');
  expect(screen.getByText('#E0452C')).toBeInTheDocument();
  undo();
  expect(screen.getByText('#7A2C4D')).toBeInTheDocument();
  undo();
  expect(screen.getByText('Nothing to fix')).toBeInTheDocument();
  undo();
  expect(screen.getByText('Fix')).toBeInTheDocument();
});
