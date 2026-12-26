import { sync, migrate, original, replacePalette } from '@/lib/wall';
import { readLocalJson } from '@/lib/persist';
import { STUDIO_STORAGE_KEY } from '@/lib/studio-storage';
import { useCallback, useEffect, useMemo, useRef, useState, type SetStateAction } from 'react';
import { OFFICIAL_PRESETS } from '@/data/official-presets';
import { PRESETS } from '@/data/presets';
import { useDocumentHistory } from '@/hooks/use-document-history';
import { copyTextToClipboard } from '@/lib/clipboard';
import { parseCustomPresetText } from '@/lib/custom-presets';
import { notify, notifyAfterToastReady } from '@/lib/studio-notify';
import {
  ensureAvailablePreset,
  readStoredCustomPresetsWithStatus,
  readStoredSettingsWithStatus,
  writeStoredCustomPresets,
  writeStoredSettings,
} from '@/lib/storage';
import { readStoredStudioStateWithStatus, writeStoredStudioState } from '@/lib/studio-storage';
import {
  createColorScale,
  makeSavedPalette,
  MAX_SAVED_PALETTES,
  paletteShareHash,
  parsePaletteHash,
} from '@/lib/palette-workflow';
import type { GeneratorSettings, PresetRegistry, ThemeMode } from '@/types/palette';
import type { StudioDocument } from '@/lib/project-file';
import type { SavedPalette, StudioState } from '@/types/studio';

export type SaveStatus = 'saving' | 'saved' | 'error';
const resolve = <T>(value: SetStateAction<T>, previous: T): T =>
  typeof value === 'function' ? (value as (previous: T) => T)(previous) : value;
const mergePresetRegistries = (custom: PresetRegistry): PresetRegistry => ({
  ...PRESETS,
  ...OFFICIAL_PRESETS,
  ...custom,
});
const persistDocument = (document: StudioDocument): boolean =>
  [
    writeStoredStudioState(document.studio),
    writeStoredSettings(document.settings),
    writeStoredCustomPresets(document.customPresets),
  ].every(Boolean);

const applyTheme = (theme: ThemeMode) => {
  const root = document.documentElement;
  root.classList.add('theme-changing');
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;
  root.dataset.sur = theme;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', theme === 'dark' ? '#111111' : '#e6e6e6');
  const frame = requestAnimationFrame(() => root.classList.remove('theme-changing'));
  return () => {
    cancelAnimationFrame(frame);
    root.classList.remove('theme-changing');
  };
};

function initialStudio(s: StudioState) {
  if (s.wall || readLocalJson(STUDIO_STORAGE_KEY).value !== null) return sync(migrate(s));
  const next = replacePalette(s, original, 'Untitled');
  next.playground.radius = 6;
  next.gradient = { ...next.gradient, angle: 120, stops: [], selectedStopId: '' };
  return sync(next);
}
export function useStudioSession() {
  const initialStorage = useMemo(
    () => ({
      studio: readStoredStudioStateWithStatus(),
      settings: readStoredSettingsWithStatus(),
      customPresets: readStoredCustomPresetsWithStatus(),
    }),
    [],
  );
  const initialDocument = useMemo(
    () => ({
      studio: initialStudio(initialStorage.studio.value),
      settings: ensureAvailablePreset(
        initialStorage.settings.value,
        mergePresetRegistries(initialStorage.customPresets.value),
      ),
      customPresets: initialStorage.customPresets.value,
    }),
    [initialStorage],
  );
  const {
    document: current,
    update,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useDocumentHistory(initialDocument);
  const { studio, settings, customPresets } = current;
  const documentRef = useRef(current);
  documentRef.current = current;
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saving');
  const corruptionReported = useRef(false);
  const storageFailureReported = useRef(false);
  const loadedHash = useRef<string | null>(null);
  const presetRegistry = useMemo(() => mergePresetRegistries(customPresets), [customPresets]);

  const flush = useCallback(() => {
    const saved = persistDocument(documentRef.current);
    setSaveStatus(saved ? 'saved' : 'error');
    if (!saved && !storageFailureReported.current)
      notifyAfterToastReady(
        'Local saving is unavailable. Your work is still open; export a copy before closing.',
        { type: 'warning' },
      );
    storageFailureReported.current = !saved;
  }, []);

  useEffect(() => {
    if (corruptionReported.current) return;
    if (
      initialStorage.studio.discarded ||
      initialStorage.settings.discarded ||
      initialStorage.customPresets.discarded
    ) {
      corruptionReported.current = true;
      notifyAfterToastReady(
        'Some saved data could not be read. Valid data was kept and missing values restored.',
        { type: 'warning' },
      );
    }
  }, [initialStorage]);

  useEffect(() => {
    setSaveStatus('saving');
    const timer = window.setTimeout(flush, 280);
    return () => window.clearTimeout(timer);
  }, [current, flush]);
  useEffect(() => {
    const onHidden = () => {
      if (document.visibilityState === 'hidden') flush();
    };
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', onHidden);
    return () => {
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', onHidden);
      persistDocument(documentRef.current);
    };
  }, [flush]);
  useEffect(() => applyTheme(settings.theme), [settings.theme]);

  const setStudio = useCallback(
    (action: SetStateAction<StudioState>, options?: { group?: string | false }) => {
      update((doc) => ({ ...doc, studio: sync(migrate(resolve(action, doc.studio))) }), {
        group: options?.group || undefined,
      });
    },
    [update],
  );
  const setSettings = useCallback(
    (action: SetStateAction<GeneratorSettings>) => {
      update((doc) => ({ ...doc, settings: resolve(action, doc.settings) }), {
        group: 'scale-controls',
      });
    },
    [update],
  );
  const handleCopy = useCallback(async (text: string, label: string) => {
    const copied = await copyTextToClipboard(text);
    notify(
      copied
        ? `${label} copied`
        : 'Clipboard is unavailable. Select the visible value and copy it manually.',
      { type: copied ? 'success' : 'error' },
    );
  }, []);
  const handleThemeToggle = useCallback(() => {
    const theme = documentRef.current.settings.theme === 'dark' ? 'light' : 'dark';
    update((doc) => ({ ...doc, settings: { ...doc.settings, theme } }), { record: false });
  }, [update]);
  const handleUsePalette = useCallback(
    (colors: string[], name: string) => {
      setStudio((previous) => replacePalette(previous, colors, name));
    },
    [setStudio],
  );
  const handlePaletteScale = useCallback(() => {
    update((doc) => {
      const id = 'working-palette';
      const custom = {
        ...doc.customPresets,
        [id]: {
          name: doc.studio.name,
          description: 'Scales built from the working palette.',
          families: doc.studio.palette.colors.map((color, i) => ({
            id: `palette-${i + 1}`,
            name: `Color ${i + 1}`,
            steps: createColorScale(color),
          })),
        },
      };
      return {
        ...doc,
        customPresets: custom,
        studio: { ...doc.studio, activeTool: 'scale' },
        settings: {
          ...doc.settings,
          preset: id,
          hueShift: 0,
          chromaScale: 1,
          lightnessScale: 1,
          overrides: {},
        },
      };
    });
  }, [update]);
  const handleSavePalette = useCallback(() => {
    const currentStudio = documentRef.current.studio;
    if (currentStudio.library.length >= MAX_SAVED_PALETTES) {
      notify('Your library has 200 palettes. Export it and remove a palette to make room.', {
        type: 'warning',
      });
      return;
    }
    const saved = makeSavedPalette(currentStudio.name, currentStudio.palette.colors);
    setStudio((previous) => ({ ...previous, library: [saved, ...previous.library] }));
    notify(`${saved.name} saved on this device`);
  }, [setStudio]);
  const handleUpdateSaved = useCallback(
    (id: string, patch: Partial<Pick<SavedPalette, 'name' | 'favorite'>>) => {
      setStudio((previous) => ({
        ...previous,
        library: previous.library.map((item) => (item.id === id ? { ...item, ...patch } : item)),
      }));
    },
    [setStudio],
  );
  const handleRemoveSaved = useCallback(
    (id: string) => {
      const saved = documentRef.current.studio.library.find((item) => item.id === id);
      if (!saved) return;
      setStudio((previous) => ({
        ...previous,
        library: previous.library.filter((item) => item.id !== id),
      }));
      notify(`Removed “${saved.name}”.`, {
        undo: () =>
          setStudio((previous) => ({
            ...previous,
            library: previous.library.some((item) => item.id === saved.id)
              ? previous.library
              : [saved, ...previous.library],
          })),
      });
    },
    [setStudio],
  );
  const handleImportPalettes = useCallback(
    (palettes: Array<{ name: string; colors: string[]; favorite?: boolean }>) => {
      if (documentRef.current.studio.library.length + palettes.length > MAX_SAVED_PALETTES)
        throw new Error(
          'This import would exceed the 200-palette limit. Export your library and make room first.',
        );
      const saved = palettes.map((palette) => ({
        ...makeSavedPalette(palette.name, palette.colors),
        favorite: palette.favorite === true,
      }));
      setStudio((previous) => ({ ...previous, library: [...saved, ...previous.library] }));
      notify(`Imported ${saved.length} ${saved.length === 1 ? 'palette' : 'palettes'}.`);
    },
    [setStudio],
  );
  const handleShare = useCallback(() => {
    const { palette, name } = documentRef.current.studio;
    void handleCopy(
      `${window.location.origin}${window.location.pathname}${paletteShareHash(palette.colors, name)}`,
      'Link',
    );
  }, [handleCopy]);

  useEffect(() => {
    const load = () => {
      const hash = window.location.hash;
      if (hash === loadedHash.current) return;
      loadedHash.current = hash;
      // The wall can contain a single brand color. Legacy palettes start at two.
      const params = new URLSearchParams(hash.slice(1));
      const single = params.get('palette');
      const shared =
        single && hash.length <= 2000 && /^[a-f\d]{6}$/i.test(single)
          ? {
              colors: ['#' + single.toUpperCase()],
              name: params.get('name')?.trim().slice(0, 80) || 'Shared palette',
            }
          : parsePaletteHash(hash);
      if (shared) {
        handleUsePalette(shared.colors, shared.name);
        window.history.replaceState(
          window.history.state,
          '',
          `${window.location.pathname}${window.location.search}`,
        );
        loadedHash.current = '';
        notifyAfterToastReady('Shared palette opened. Your library is unchanged.');
      } else if (hash.includes('palette='))
        notifyAfterToastReady('This palette link is invalid. Your current work was kept.', {
          type: 'warning',
        });
    };
    load();
    window.addEventListener('hashchange', load);
    return () => window.removeEventListener('hashchange', load);
  }, [handleUsePalette]);

  const handleImportPreset = async (file: File) => {
    try {
      if (file.size > 250_000) throw new Error('Choose a preset file smaller than 250 KB.');
      const imported = parseCustomPresetText(await file.text(), [
        ...Object.keys(PRESETS),
        ...Object.keys(OFFICIAL_PRESETS),
      ]);
      const ids = Object.keys(imported);
      update((doc) => ({
        ...doc,
        customPresets: { ...doc.customPresets, ...imported },
        studio: { ...doc.studio, activeTool: 'scale' },
        settings: { ...doc.settings, preset: ids[0]!, overrides: {} },
      }));
      notify(`Imported ${ids.length} custom ${ids.length === 1 ? 'preset' : 'presets'}.`);
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Unable to import custom preset JSON.', {
        type: 'error',
      });
    }
  };
  const handleRemovePreset = (presetId: string) => {
    if (!customPresets[presetId]) return;
    update((doc) => {
      const next = { ...doc.customPresets };
      delete next[presetId];
      return {
        ...doc,
        customPresets: next,
        settings: ensureAvailablePreset(doc.settings, mergePresetRegistries(next)),
      };
    });
    notify(`Removed custom preset “${presetId}”.`);
  };

  const handleRestoreProject = useCallback(
    (restored: StudioDocument) => {
      update(() => ({ ...restored, studio: sync(migrate(restored.studio)) }));
      notify('Workspace restored. Undo is available if you want to return to your previous work.');
    },
    [update],
  );

  return {
    currentDocument: current,
    update,
    handleRestoreProject,
    studio,
    setStudio,
    settings,
    setSettings,
    customPresets,
    presetRegistry,
    notify,
    handleThemeToggle,
    handleCopy,
    handleImportPreset,
    handleRemovePreset,
    undo,
    redo,
    canUndo,
    canRedo,
    saveStatus,
    retrySave: flush,
    handleUsePalette,
    handlePaletteScale,
    handleSavePalette,
    handleUpdateSaved,
    handleRemoveSaved,
    handleImportPalettes,
    handleShare,
  };
}
