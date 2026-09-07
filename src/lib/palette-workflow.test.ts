import { createDefaultStudioState } from '@/lib/studio-storage';
import {
  createColorScale,
  makeSavedPalette,
  movePaletteColor,
  paletteFromColors,
  paletteShareHash,
  parsePaletteHash,
  parsePaletteImport,
  randomizePalette,
  regeneratePalette,
  resizePalette,
  serializePalette,
} from '@/lib/palette-workflow';
import { hexToOklch } from '@/lib/color-formats';

it('resizes and regenerates palettes while keeping locks attached during reordering', () => {
  const palette = createDefaultStudioState().palette;
  palette.locked[0] = true;
  const shuffled = randomizePalette(palette, () => 0.3);
  expect(shuffled.colors[0]).toBe(palette.colors[0]);
  expect(shuffled.colors.slice(1)).not.toEqual(palette.colors.slice(1));
  const moved = movePaletteColor(shuffled, 0, 3);
  expect(moved.colors[3]).toBe(palette.colors[0]);
  expect(moved.locked).toEqual([false, false, false, true, false]);
  expect(regeneratePalette(moved, { count: 12 }).colors).toHaveLength(12);
  expect(regeneratePalette(moved, { count: 2 }).locked).toHaveLength(2);
  const expanded = resizePalette(moved, 12);
  expect(expanded.colors.slice(0, moved.count)).toEqual(moved.colors);
  expect(expanded.locked.slice(0, moved.count)).toEqual(moved.locked);
  expect(resizePalette(expanded, 2).colors).toEqual(moved.colors.slice(0, 2));
  expect(resizePalette(expanded, 2).locked).toEqual(moved.locked.slice(0, 2));
  expect(paletteFromColors(palette, ['#000', '#fff']).colors).toEqual(['#000000', '#FFFFFF']);
  expect(() => paletteFromColors(palette, ['#fff'])).toThrow(/at least two/);
});

it('does not change a fully locked palette', () => {
  const palette = createDefaultStudioState().palette;
  palette.locked.fill(true);
  expect(randomizePalette(palette)).toBe(palette);
});

it('round-trips palette exports, preserves favorites, and rejects partial imports', () => {
  const colors = ['#112233', '#AABBCC'];
  for (const format of ['css', 'tailwind', 'json'] as const)
    expect(parsePaletteImport(serializePalette(colors, 'Ink', format))[0]?.colors).toEqual(colors);
  const saved = { ...makeSavedPalette('Ink', colors), favorite: true };
  expect(parsePaletteImport(JSON.stringify({ palettes: [saved] }))[0]).toMatchObject({
    name: 'Ink',
    colors,
    favorite: true,
  });
  expect(parsePaletteImport('hsl(0 100% 50%), rgb(0, 0, 255)')[0]?.colors).toEqual([
    '#FF0000',
    '#0000FF',
  ]);
  expect(() => parsePaletteImport('#112233, #AABBCC, #oops')).toThrow(/not a color/);
  expect(() => parsePaletteImport('{')).toThrow(/not valid/);
  expect(serializePalette(colors, '<script>&"', 'svg')).toContain('&lt;script&gt;&amp;&quot;');
});

it('opens shared palette URLs and rejects malformed links', () => {
  const colors = ['#112233', '#AABBCC'];
  expect(parsePaletteHash(paletteShareHash(colors, 'Ink & paper'))).toEqual({
    name: 'Ink & paper',
    colors,
  });
  expect(parsePaletteHash('#palette=112233-nope')).toBeNull();
});

it('creates eleven shades with strictly decreasing perceptual lightness', () => {
  const scale = createColorScale('#00FFFF');
  expect(scale.map((step) => step.step)).toEqual([
    50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950,
  ]);
  const levels = scale.map((step) => hexToOklch(step.hex).l);
  expect(levels.slice(1).every((l, i) => l < levels[i]!)).toBe(true);
});
