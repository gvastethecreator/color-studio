import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '@/App';
import * as clipboard from '@/lib/clipboard';
import { createDefaultStudioState, STUDIO_STORAGE_KEY } from '@/lib/studio-storage';
import { parseProject, serializeProject } from '@/lib/project-file';
import { createDefaultSettings } from '@/types/palette';
import { paletteShareHash } from '@/lib/palette-workflow';

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState(null, '', '/');
});
afterEach(() => {
  vi.restoreAllMocks();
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
  await user.click(await screen.findByRole('button', { name: 'Activity' }));
  await user.click(screen.getByRole('checkbox', { name: 'Gather inspiration' }));
  expect(screen.getByText('2 of 3 tasks complete')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Members' }));
  fireEvent.change(screen.getByLabelText('Search preview members'), { target: { value: 'zzzz' } });
  expect(screen.getByText('No teammates match that name.')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Editorial' }));
  expect(screen.getByLabelText('editorial color preview')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Poster' }));
  await user.selectOptions(screen.getByLabelText('Color vision'), 'deuteranopia');
  const primary = screen.getByLabelText('Primary', { exact: true });
  fireEvent.change(primary, { target: { value: '#112233' } });
  fireEvent.blur(primary);
  await user.click(screen.getByRole('button', { name: /Primary on canvas/ }));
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
