import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '@/App';
import * as clipboard from '@/lib/clipboard';
import { createDefaultStudioState, STUDIO_STORAGE_KEY } from '@/lib/studio-storage';
import { parseProject, serializeProject } from '@/lib/project-file';
import { createDefaultSettings } from '@/types/palette';
import { getContrastRatio } from '@/lib/accessibility';
import { paletteShareHash } from '@/lib/palette-workflow';

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  window.localStorage.clear();
  window.history.replaceState(null, '', '/');
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  window.history.replaceState(null, '', '/');
});

it('edits a locked palette, cancels a color draft, and undoes content without changing the theme', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: 'Lock color 1' }));
  await user.click(screen.getByRole('button', { name: 'Shuffle' }));
  expect(screen.getByLabelText('Color 1', { exact: true })).toHaveValue('#6D5DFC');
  const color = screen.getByLabelText('Color 1', { exact: true });
  await user.click(color);
  fireEvent.change(color, { target: { value: '#FFFFFF' } });
  await user.keyboard('{Escape}');
  expect(color).toHaveValue('#6D5DFC');
  await user.click(screen.getByRole('button', { name: 'Move color right' }));
  expect(screen.getByLabelText('Color 2', { exact: true })).toHaveValue('#6D5DFC');
  expect(screen.getByRole('button', { name: 'Unlock color 2' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await user.click(screen.getByRole('button', { name: 'Switch to light theme' }));
  await user.click(screen.getByRole('button', { name: 'Undo edit' }));
  expect(screen.getByRole('button', { name: 'Unlock color 1' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  expect(document.documentElement).not.toHaveClass('dark');
});

it('imports, renames, favorites and reopens a palette from the library', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: /^Library/ }));
  await user.click(await screen.findByRole('button', { name: 'Import colors' }));
  fireEvent.change(screen.getByLabelText('Colors to import'), {
    target: { value: '#123456, #FAFAFA, #E06040' },
  });
  await user.click(screen.getByRole('button', { name: 'Import to library' }));
  const rename = await screen.findByLabelText('Rename Imported palette');
  await user.click(rename);
  fireEvent.change(rename, { target: { value: 'Harbor' } });
  await user.keyboard('{Enter}');
  await user.click(screen.getByRole('button', { name: 'Favorite Harbor' }));
  await user.click(screen.getByRole('button', { name: 'Favorites' }));
  fireEvent.change(screen.getByLabelText('Search palettes'), { target: { value: '#123456' } });
  await user.click(screen.getByRole('button', { name: 'Open Harbor' }));
  expect(screen.getByLabelText('Palette name')).toHaveValue('Harbor');
  expect(screen.getAllByRole('button', { name: /Select palette color/ })).toHaveLength(3);
});

it('connects semantic role editing to interactive previews and contrast checks', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: 'Open playground' }));
  await user.click(await screen.findByRole('button', { name: 'Activity' }, { timeout: 5_000 }));
  await user.click(screen.getByRole('checkbox', { name: 'Gather inspiration' }));
  expect(screen.getByText('2 of 3 tasks complete')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Members' }));
  fireEvent.change(screen.getByLabelText('Search preview members'), { target: { value: 'zzzz' } });
  expect(screen.getByText('No teammates match that name.')).toBeInTheDocument();
  await user.selectOptions(screen.getByLabelText('Preview template'), 'editorial');
  expect(screen.getByLabelText('editorial color preview')).toBeInTheDocument();
  await user.selectOptions(screen.getByLabelText('Preview template'), 'poster');
  await user.selectOptions(screen.getByLabelText('Preview color vision'), 'deuteranopia');
  const primary = screen.getByLabelText('Primary', { exact: true });
  fireEvent.change(primary, { target: { value: '#112233' } });
  fireEvent.blur(primary);
  await user.click(screen.getByRole('button', { name: /^Checks/ }));
  await user.click(screen.getByRole('button', { name: /^Primary text:/ }));
  await user.click(screen.getByRole('button', { name: 'Inspect in Contrast' }));
  expect(await screen.findByLabelText('Foreground', { exact: true })).toHaveValue('#112233');
});

it('exports and restores an entire workspace with a reversible replacement', async () => {
  const user = userEvent.setup();
  const copy = vi.spyOn(clipboard, 'copyTextToClipboard').mockResolvedValue(true);
  render(<App />);
  await user.click(screen.getByRole('button', { name: 'Save palette' }));
  await user.click(screen.getByRole('button', { name: 'Export palette' }));
  await user.click(screen.getByRole('button', { name: 'Workspace backup' }));
  const exported = (screen.getByLabelText('Export code') as HTMLTextAreaElement).value;
  expect(parseProject(exported).studio.library).toHaveLength(1);
  await user.click(screen.getByRole('button', { name: 'Copy code' }));
  expect(copy).toHaveBeenCalledWith(exported);
  await user.click(screen.getByRole('button', { name: 'Close dialog' }));
  await user.click(screen.getByRole('button', { name: /^Library/ }));
  await user.click(await screen.findByRole('button', { name: 'Restore workspace' }));
  const restored = {
    studio: { ...createDefaultStudioState(), name: 'Restored project' },
    settings: createDefaultSettings(),
    customPresets: {},
  };
  const file = new File([serializeProject(restored)], 'backup.json', { type: 'application/json' });
  Object.defineProperty(file, 'text', { value: async () => serializeProject(restored) });
  await user.upload(screen.getByLabelText('Workspace backup file'), file);
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Restore this workspace' })).toBeEnabled(),
  );
  await user.click(screen.getByRole('button', { name: 'Restore this workspace' }));
  expect(screen.getByLabelText('Palette name')).toHaveValue('Restored project');
  await user.click(screen.getByRole('button', { name: 'Undo edit' }));
  expect(await screen.findByRole('button', { name: 'Open Untitled palette' })).toBeInTheDocument();
});

it('opens a palette link once and persists subsequent changes on reload', async () => {
  window.history.replaceState(null, '', paletteShareHash(['#000000', '#FFFFFF'], 'Shared'));
  const { unmount } = render(<App />);
  expect(screen.getByLabelText('Palette name')).toHaveValue('Shared');
  expect(window.location.hash).toBe('');
  fireEvent.change(screen.getByLabelText('Color 1', { exact: true }), {
    target: { value: '#112233' },
  });
  fireEvent.blur(screen.getByLabelText('Color 1', { exact: true }));
  unmount();
  render(<App />);
  expect(screen.getByLabelText('Color 1', { exact: true })).toHaveValue('#112233');
});

it('reports failed local writes and retries without losing the document', async () => {
  const write = vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => {
    throw new DOMException('Quota exceeded', 'QuotaExceededError');
  });
  render(<App />);
  expect(await screen.findByText('Not saved')).toBeInTheDocument();
  expect(screen.getByRole('alert')).toHaveTextContent(/workspace backup/);
  write.mockRestore();
  fireEvent.click(screen.getByRole('button', { name: 'Retry saving' }));
  expect(screen.getByText('Saved on this device')).toBeInTheDocument();
  expect(JSON.parse(window.localStorage.getItem(STUDIO_STORAGE_KEY)!).palette.colors).toHaveLength(
    5,
  );
});

it('explains invalid palette imports and image files without changing the library', async () => {
  const user = userEvent.setup({ applyAccept: false });
  render(<App />);
  await user.click(screen.getByRole('button', { name: /^Library/ }));
  await user.click(await screen.findByRole('button', { name: 'Import colors' }));
  fireEvent.change(screen.getByLabelText('Colors to import'), {
    target: { value: '#112233, #zzzzzz' },
  });
  await user.click(screen.getByRole('button', { name: 'Import to library' }));
  expect(within(screen.getByRole('dialog')).getByRole('alert')).toHaveTextContent(/not a color/);
  await user.click(screen.getByRole('button', { name: 'Close dialog' }));
  await user.click(screen.getByRole('button', { name: /^Image/ }));
  await user.upload(
    await screen.findByLabelText('Source image'),
    new File(['text'], 'bad.txt', { type: 'text/plain' }),
  );
  expect(await screen.findByRole('alert')).toHaveTextContent(/PNG/);
});

it('keeps light and dark edits through navigation, undo and reload', async () => {
  const user = userEvent.setup();
  const { unmount } = render(<App />);
  await user.click(screen.getByRole('button', { name: 'Open playground' }));
  const light = await screen.findByLabelText('Primary', { exact: true }, { timeout: 5_000 });
  fireEvent.change(light, { target: { value: '#112233' } });
  fireEvent.blur(light);
  await user.click(screen.getByRole('button', { name: 'Edit dark theme' }));
  const dark = screen.getByLabelText('Primary', { exact: true });
  const originalDark = (dark as HTMLInputElement).value;
  fireEvent.change(dark, { target: { value: '#ABCDEF' } });
  fireEvent.blur(dark);
  await user.click(screen.getByRole('button', { name: 'Edit light theme' }));
  await user.click(screen.getByRole('button', { name: /^PaletteCompose/ }));
  await user.click(screen.getByRole('button', { name: 'Open playground' }));
  expect(await screen.findByLabelText('Primary', { exact: true })).toHaveValue('#112233');
  await user.click(screen.getByRole('button', { name: 'Undo edit' }));
  expect(screen.getByRole('button', { name: 'Edit light theme' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  expect(screen.getByLabelText('Primary', { exact: true })).toHaveValue('#112233');
  await user.click(screen.getByRole('button', { name: 'Edit dark theme' }));
  expect(screen.getByLabelText('Primary', { exact: true })).toHaveValue(originalDark);
  await user.click(screen.getByRole('button', { name: 'Redo edit' }));
  expect(screen.getByLabelText('Primary', { exact: true })).toHaveValue('#ABCDEF');
  unmount();
  render(<App />);
  expect(await screen.findByLabelText('Primary', { exact: true })).toHaveValue('#ABCDEF');
  await user.click(screen.getByRole('button', { name: 'Edit light theme' }));
  expect(screen.getByLabelText('Primary', { exact: true })).toHaveValue('#112233');
});

it(
  'inspects a canvas token, compares a saved version, and reverses a restore',
  { timeout: 10_000 },
  async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Open playground' }));
    await user.click(
      await screen.findByRole('button', { name: 'Inspect colors' }, { timeout: 5000 }),
    );
    await user.click(screen.getByRole('heading', { name: /Good things take shape/ }));
    expect(screen.getByRole('button', { name: 'Edit Text color' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await user.click(screen.getByRole('button', { name: /^Assign swatch: #6D5DFC/ }));
    expect(screen.getByLabelText('Text', { exact: true })).toHaveValue('#6D5DFC');
    await user.click(screen.getByRole('button', { name: /^Versions/ }));
    fireEvent.change(screen.getByLabelText('Version name'), {
      target: { value: 'First direction' },
    });
    await user.click(screen.getByRole('button', { name: 'Save version' }));
    await user.click(screen.getByRole('button', { name: 'Theme' }));
    const color = screen.getByLabelText('Text', { exact: true });
    fireEvent.change(color, { target: { value: '#223344' } });
    fireEvent.blur(color);
    await user.selectOptions(screen.getByLabelText('Typeface'), 'serif');
    await user.click(screen.getByRole('button', { name: /^Versions/ }));
    await user.click(screen.getByRole('button', { name: 'Compare First direction' }));
    expect(screen.getByText(/1 color token differs/)).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'First direction · Reference' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Restore First direction' }));
    await user.click(screen.getByRole('button', { name: 'Theme' }));
    expect(screen.getByLabelText('Text', { exact: true })).toHaveValue('#6D5DFC');
    expect(screen.getByLabelText('Typeface')).toHaveValue('sans');
    await user.click(screen.getByRole('button', { name: 'Undo edit' }));
    expect(screen.getByLabelText('Text', { exact: true })).toHaveValue('#223344');
    expect(screen.getByLabelText('Typeface')).toHaveValue('serif');
    await user.click(screen.getByRole('button', { name: /^Versions/ }));
    const rename = screen.getByLabelText('Rename version First direction');
    fireEvent.change(rename, { target: { value: 'Reference A' } });
    fireEvent.blur(rename);
    expect(screen.getByRole('region', { name: 'Reference A · Reference' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Remove version Reference A' }));
    expect(
      screen.queryByRole('region', { name: 'Reference A · Reference' }),
    ).not.toBeInTheDocument();
  },
);

it('repairs a failing theme pair in place without altering the other theme', async () => {
  const user = userEvent.setup();
  const state = createDefaultStudioState();
  state.activeTool = 'playground';
  state.playground.themes.light.text = '#DDDDDD';
  state.playground.themes.light.background = '#FFFFFF';
  window.localStorage.setItem(STUDIO_STORAGE_KEY, JSON.stringify(state));
  render(<App />);
  await user.click(await screen.findByRole('button', { name: /^Checks/ }, { timeout: 5000 }));
  await user.click(screen.getByRole('button', { name: /^Fix Text/ }));
  await user.click(screen.getByRole('button', { name: 'Theme' }));
  const repaired = (screen.getByLabelText('Text', { exact: true }) as HTMLInputElement).value;
  expect(getContrastRatio(repaired, '#FFFFFF')).toBeGreaterThanOrEqual(4.5);
  await user.click(screen.getByRole('button', { name: 'Edit dark theme' }));
  expect(screen.getByLabelText('Text', { exact: true })).toHaveValue(
    state.playground.themes.dark.text,
  );
});

it('runs paused custom source and exports the actual rendered draft', async () => {
  const user = userEvent.setup();
  const copy = vi.spyOn(clipboard, 'copyTextToClipboard').mockResolvedValue(true);
  render(<App />);
  await user.click(screen.getByRole('button', { name: 'Open playground' }));
  await user.click(await screen.findByRole('button', { name: 'Custom code' }, { timeout: 5000 }));
  await user.click(screen.getByRole('button', { name: 'Pause live preview' }));
  const frame = screen.getByTitle('Light · Working theme custom HTML');
  const original = frame.getAttribute('srcdoc');
  fireEvent.change(screen.getByLabelText('Custom HTML'), {
    target: { value: '<h1>My own direction</h1>' },
  });
  expect(frame).toHaveAttribute('srcdoc', original);
  await user.click(screen.getByRole('button', { name: 'Run' }));
  expect(frame.getAttribute('srcdoc')).toContain('<h1>My own direction</h1>');
  expect(frame).toHaveAttribute('sandbox', '');
  await user.click(screen.getByRole('button', { name: 'CSS' }));
  fireEvent.change(screen.getByLabelText('Custom CSS'), {
    target: { value: 'h1 { color: var(--color-primary); }' },
  });
  await user.click(screen.getByRole('button', { name: 'Run' }));
  await user.click(screen.getByRole('button', { name: 'Export theme' }));
  await user.click(screen.getByRole('button', { name: 'HTML preview' }));
  const exported = (screen.getByLabelText('Theme export code') as HTMLTextAreaElement).value;
  expect(exported).toContain('<h1>My own direction</h1>');
  expect(exported).toContain('h1 { color: var(--color-primary); }');
  await user.click(screen.getByRole('button', { name: 'Copy code' }));
  expect(copy).toHaveBeenCalledWith(exported);
});
