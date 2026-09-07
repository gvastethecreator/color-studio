import { PRESETS } from '@/data/presets';
import { generatePalettes, getSafeActiveFamily, normalizeHue } from '@/lib/color';
import { createDefaultSettings } from '@/types/palette';

describe('color utilities', () => {
  it('normalizes hue values into the 0-360 range', () => {
    expect(normalizeHue(-30)).toBe(330);
    expect(normalizeHue(380)).toBe(20);
  });

  it('generates families with stable ids and dynamic display names', () => {
    const palettes = generatePalettes(createDefaultSettings());

    expect(palettes[0]).toMatchObject({
      id: PRESETS.spectrum.families[0]?.id,
      name: 'Flamingo',
    });
    expect(palettes[0]?.steps).toHaveLength(9);
  });

  it('returns a safe active family even when the selection is missing', () => {
    const palettes = generatePalettes(createDefaultSettings());

    expect(getSafeActiveFamily(palettes, null)?.id).toBe(palettes[0]?.id);
    expect(getSafeActiveFamily(palettes, 'does-not-exist')?.id).toBe(palettes[0]?.id);
  });
});

it('keeps each hue in an imported fixed-stop scale after adjustment', () => {
  const colors = ['#FF0000', '#00FF00', '#0000FF'];
  const preset = {
    rainbow: {
      name: 'Rainbow',
      description: 'Three hues',
      families: [
        { id: 'colors', name: 'Colors', steps: colors.map((hex, i) => ({ step: i * 100, hex })) },
      ],
    },
  };
  const settings = { ...createDefaultSettings(), preset: 'rainbow' };
  expect(generatePalettes(settings, preset)[0]!.steps.map((step) => step.hex)).toEqual(colors);
  const adjusted = generatePalettes({ ...settings, hueShift: 30 }, preset)[0]!.steps;
  expect(new Set(adjusted.map((step) => Math.round(step.h))).size).toBe(3);
});
