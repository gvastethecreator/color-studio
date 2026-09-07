import {
  createDefaultStudioState,
  readStoredStudioState,
  readStoredStudioStateWithStatus,
  STUDIO_STORAGE_KEY,
  writeStoredStudioState,
} from '@/lib/studio-storage';

describe('studio storage', () => {
  beforeEach(() => window.localStorage.clear());

  it('round-trips a versioned workbench state', () => {
    const state = createDefaultStudioState();
    state.activeTool = 'gradient';
    state.palette.count = 6;
    state.palette.colors = [...state.palette.colors, '#112233'];
    state.playground.themes.light.primary = '#AABBCC';
    state.playground.themes.dark.primary = '#DDCCBB';
    state.playground.source = {
      html: '<p>My theme</p>',
      css: 'p { color: var(--color-primary); }',
    };
    writeStoredStudioState(state);

    const restored = readStoredStudioState();
    expect(restored.activeTool).toBe('gradient');
    expect(restored.palette.count).toBe(6);
    expect(restored.palette.colors).toHaveLength(6);
    expect(restored.playground).toEqual(state.playground);
  });

  it('falls back from malformed storage', () => {
    window.localStorage.setItem(STUDIO_STORAGE_KEY, '{not-json');
    expect(readStoredStudioState()).toEqual(createDefaultStudioState());
  });

  it('reports discarded storage only when unreadable data existed', () => {
    expect(readStoredStudioStateWithStatus().discarded).toBe(false);

    window.localStorage.setItem(STUDIO_STORAGE_KEY, '{not-json');
    expect(readStoredStudioStateWithStatus().discarded).toBe(true);

    window.localStorage.setItem(STUDIO_STORAGE_KEY, '"just a string"');
    const status = readStoredStudioStateWithStatus();
    expect(status.discarded).toBe(true);
    expect(status.value).toEqual(createDefaultStudioState());
  });

  it('repairs invalid colors and underfilled gradients', () => {
    window.localStorage.setItem(
      STUDIO_STORAGE_KEY,
      JSON.stringify({
        activeTool: 'unknown',
        palette: { seed: 'bad', count: 6, colors: ['#fff'] },
        gradient: { stops: [{ id: 'only', color: '#fff', position: 200 }] },
        contrast: { foreground: '#abc', background: 'bad' },
      }),
    );

    const restored = readStoredStudioState();
    expect(restored.activeTool).toBe('palette');
    expect(restored.palette.colors).toHaveLength(6);
    expect(restored.gradient.stops).toHaveLength(3);
    expect(restored.contrast.foreground).toBe('#AABBCC');
  });

  it('repairs duplicate stop ids and keeps up to eight valid stops', () => {
    window.localStorage.setItem(
      STUDIO_STORAGE_KEY,
      JSON.stringify({
        gradient: {
          selectedStopId: 'duplicate',
          stops: [
            { id: 'invalid', color: 'bad', position: 0 },
            ...Array.from({ length: 9 }, (_, index) => ({
              id: 'duplicate',
              color: '#123456',
              position: index * 12,
            })),
          ],
        },
      }),
    );

    const restored = readStoredStudioState();
    expect(restored.gradient.stops).toHaveLength(8);
    expect(new Set(restored.gradient.stops.map((stop) => stop.id))).toHaveProperty('size', 8);
    expect(restored.gradient.selectedStopId).toBe('duplicate');
  });
});

it('upgrades the stored single theme and removes dangling comparison references', () => {
  const roles = {
    background: '#FAF0E6',
    surface: '#FFFFFE',
    text: '#202122',
    primary: '#234567',
    secondary: '#89ABCD',
    accent: '#ABCDEF',
  };
  window.localStorage.setItem(
    STUDIO_STORAGE_KEY,
    JSON.stringify({ playground: { roles, template: 'editorial', radius: 23, vision: 'normal' } }),
  );
  const restored = readStoredStudioState();
  expect(restored.playground.themes.light).toMatchObject(roles);
  expect(restored.playground).toMatchObject({ mode: 'light', template: 'editorial', radius: 23 });
  window.localStorage.setItem(
    STUDIO_STORAGE_KEY,
    JSON.stringify({
      ...restored,
      playground: { ...restored.playground, compare: 'snapshot', referenceId: 'removed' },
    }),
  );
  expect(readStoredStudioState().playground).toMatchObject({ compare: 'none', referenceId: null });
});
