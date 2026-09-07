import { extractPalettePixels, readImagePixels } from '@/lib/image-palette';

it('extracts weighted colors without counting transparent pixels or duplicate shades', () => {
  const pixels = new Uint8ClampedArray([
    255, 0, 0, 255, 255, 0, 0, 255, 0, 0, 255, 255, 0, 255, 0, 0,
  ]);
  expect(extractPalettePixels(pixels, 5)).toEqual([
    { hex: '#FF0000', weight: 2 / 3 },
    { hex: '#0000FF', weight: 1 / 3 },
  ]);
  expect(extractPalettePixels(new Uint8ClampedArray([0, 0, 0, 0]), 5)).toEqual([]);
});

it('rejects unsupported image files before decoding them', async () => {
  await expect(
    readImagePixels(new File(['text'], 'colors.svg', { type: 'image/svg+xml' })),
  ).rejects.toThrow(/PNG/);
});
