import { useEffect, useMemo, useState } from 'react';
import { IconDeviceDesktop, IconLayoutGrid, IconRotate } from '@tabler/icons-react';
import ControlPanel from '@/components/ControlPanel';
import ExportMenu from '@/components/ExportMenu';
import PaletteGrid from '@/components/PaletteGrid';
import PreviewPanel from '@/components/PreviewPanel';
import { ColorFormatSelect } from '@/components/ColorFormatSelect';
import { ViewModeSelector } from '@/components/ViewModeSelector';
import type { PaletteViewMode } from '@/components/ViewModeSelector';
import { Button } from '@/components/ui/button';
import { generatePalettes, getSafeActiveFamily } from '@/lib/color';
import { createDefaultSettings } from '@/types/palette';
import type { GeneratorSettings, PresetRegistry } from '@/types/palette';
import type { StudioNotify } from '@/types/studio';

interface ScaleWorkspaceProps {
  settings: GeneratorSettings;
  setSettings: React.Dispatch<React.SetStateAction<GeneratorSettings>>;
  presetRegistry: PresetRegistry;
  customPresetIds: string[];
  onImportPreset: (file: File) => Promise<void> | void;
  onRemovePreset: (presetId: string) => void;
  onNotify: StudioNotify;
  onTestInContrast: (color: string) => void;
  onUsePalette: (colors: string[], name: string) => void;
}

export function ScaleWorkspace({
  settings,
  setSettings,
  presetRegistry,
  customPresetIds,
  onImportPreset,
  onRemovePreset,
  onNotify,
  onTestInContrast,
  onUsePalette,
}: ScaleWorkspaceProps) {
  const [activeView, setActiveView] = useState<'palette' | 'preview'>('palette');
  const [paletteView, setPaletteView] = useState<PaletteViewMode>('rows');
  const [selectedFamilyId, setSelectedFamilyId] = useState<string | null>(null);
  const [copiedSwatchId, setCopiedSwatchId] = useState<string | null>(null);
  const palettes = useMemo(
    () => generatePalettes(settings, presetRegistry),
    [presetRegistry, settings],
  );
  const activeFamily = useMemo(
    () => getSafeActiveFamily(palettes, selectedFamilyId),
    [palettes, selectedFamilyId],
  );

  useEffect(() => {
    if (!activeFamily) {
      setSelectedFamilyId(null);
    } else if (activeFamily.id !== selectedFamilyId) {
      setSelectedFamilyId(activeFamily.id);
    }
  }, [activeFamily, selectedFamilyId]);

  useEffect(() => {
    if (!copiedSwatchId) return undefined;
    const timer = window.setTimeout(() => setCopiedSwatchId(null), 1400);
    return () => window.clearTimeout(timer);
  }, [copiedSwatchId]);

  const resetScaleSettings = () => {
    const previous = settings;
    setSettings({
      ...createDefaultSettings(),
      theme: settings.theme,
      accentPalette: settings.accentPalette,
    });
    onNotify('Scale settings reset.', { undo: () => setSettings(previous) });
  };

  if (!activeFamily) {
    return (
      <div className="studio-empty-state">No scale families are available for this preset.</div>
    );
  }

  return (
    <section className="scale-studio" aria-labelledby="scale-title">
      <ControlPanel
        settings={settings}
        setSettings={setSettings}
        onReset={resetScaleSettings}
        activeFamilyId={activeFamily.id}
        activeFamilyDisplayName={activeFamily.name}
        presetOptions={presetRegistry}
        customPresetIds={customPresetIds}
        onImportPreset={onImportPreset}
        onRemovePreset={onRemovePreset}
      />

      <div className="scale-canvas">
        <header className="scale-toolbar">
          <div>
            <p className="studio-eyebrow">03 / A system of possibilities</p>
            <h2 id="scale-title">Scale Lab</h2>
          </div>
          <div className="scale-toolbar-actions">
            <button
              type="button"
              className="studio-button"
              onClick={() =>
                onUsePalette(
                  activeFamily.steps.map((step) => step.hex).slice(0, 12),
                  activeFamily.name,
                )
              }
            >
              Edit as palette
            </button>
            <div className="studio-segmented scale-view-switcher" aria-label="Scale content view">
              <button
                type="button"
                data-active={activeView === 'palette' || undefined}
                aria-pressed={activeView === 'palette'}
                onClick={() => setActiveView('palette')}
              >
                <IconLayoutGrid aria-hidden="true" />
                Grid
              </button>
              <button
                type="button"
                data-active={activeView === 'preview' || undefined}
                aria-pressed={activeView === 'preview'}
                onClick={() => setActiveView('preview')}
              >
                <IconDeviceDesktop aria-hidden="true" />
                Preview
              </button>
            </div>
            {activeView === 'palette' && (
              <ViewModeSelector value={paletteView} onChange={setPaletteView} />
            )}
            <ColorFormatSelect
              value={settings.colorFormat}
              onChange={(colorFormat) => setSettings((previous) => ({ ...previous, colorFormat }))}
            />
            <ExportMenu
              palettes={palettes}
              colorFormat={settings.colorFormat}
              presetId={settings.preset}
              onNotify={onNotify}
            />
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              aria-label="Reset scale settings"
              onClick={resetScaleSettings}
            >
              <IconRotate aria-hidden="true" />
            </Button>
          </div>
        </header>

        {activeView === 'palette' ? (
          <PaletteGrid
            palettes={palettes}
            colorFormat={settings.colorFormat}
            onSelectFamily={setSelectedFamilyId}
            selectedFamilyId={activeFamily.id}
            onNotify={onNotify}
            copiedSwatchId={copiedSwatchId}
            onCopySwatch={setCopiedSwatchId}
            viewMode={paletteView}
            onTestInContrast={onTestInContrast}
          />
        ) : (
          <div className="scale-preview-wrap">
            <PreviewPanel activeFamily={activeFamily} />
            <p className="studio-caption">
              Previewing <strong>{activeFamily.name}</strong>. Return to Grid to select another
              family.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
