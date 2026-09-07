import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import * as clipboard from '@/lib/clipboard';
import { generatePalettes } from '@/lib/color';
import PaletteGrid from '@/components/PaletteGrid';
import { TooltipProvider } from '@/components/ui/tooltip';
import { createDefaultSettings } from '@/types/palette';

describe('PaletteGrid', () => {
  it('notifies and copies color when clicking a swatch', async () => {
    const palettes = generatePalettes(createDefaultSettings()).slice(0, 2);
    const onSelectFamily = vi.fn();
    const onNotify = vi.fn();
    const onCopySwatch = vi.fn();

    vi.spyOn(clipboard, 'copyTextToClipboard').mockResolvedValue(true);

    render(
      <TooltipProvider delay={60_000}>
        <PaletteGrid
          palettes={palettes}
          colorFormat="oklch"
          onSelectFamily={onSelectFamily}
          selectedFamilyId={palettes[0]!.id}
          onNotify={onNotify}
          copiedSwatchId={null}
          onCopySwatch={onCopySwatch}
          viewMode="rows"
        />
      </TooltipProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: /select flamingo family/i }));
    expect(onSelectFamily).toHaveBeenCalledWith(palettes[0]!.id);

    fireEvent.click(screen.getByRole('button', { name: /copy flamingo step 1/i }));

    await waitFor(() => {
      expect(clipboard.copyTextToClipboard).toHaveBeenCalled();
      expect(onCopySwatch).toHaveBeenCalled();
      expect(onNotify).toHaveBeenCalled();
    });
  });

  it.each(['rows', 'columns'] as const)(
    'moves focus in the visual direction in %s view',
    async (viewMode) => {
      const palettes = generatePalettes(createDefaultSettings()).slice(0, 2);
      const onSelectFamily = vi.fn();
      const onNotify = vi.fn();
      const onCopySwatch = vi.fn();

      render(
        <TooltipProvider delay={60_000}>
          <PaletteGrid
            palettes={palettes}
            colorFormat="oklch"
            onSelectFamily={onSelectFamily}
            selectedFamilyId={palettes[0]!.id}
            onNotify={onNotify}
            copiedSwatchId={null}
            onCopySwatch={onCopySwatch}
            viewMode={viewMode}
          />
        </TooltipProvider>,
      );

      const firstSwatch = screen.getByRole('button', {
        name: /copy flamingo step 1/i,
      });

      act(() => firstSwatch.focus());
      fireEvent.keyDown(firstSwatch, { key: viewMode === 'rows' ? 'ArrowRight' : 'ArrowDown' });

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /copy flamingo step 2/i })).toHaveFocus();
      });

      fireEvent.keyDown(screen.getByRole('button', { name: /copy flamingo step 2/i }), {
        key: viewMode === 'rows' ? 'ArrowDown' : 'ArrowRight',
      });

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /copy pink step 2/i })).toHaveFocus();
      });
    },
  );
});
