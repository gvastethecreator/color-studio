import { simulateVision } from '@/lib/color-vision';
import { suggestContrastColor } from '@/lib/contrast-suggestions';
import { getContrastRatio } from '@/lib/accessibility';

it('simulates red-green vision in linear light and keeps neutral endpoints neutral', () => {
  expect(simulateVision('#FF0000', 'protanopia')).toBe('#6D5F00');
  expect(simulateVision('#FF0000', 'normal')).toBe('#FF0000');
  for (const mode of ['protanopia', 'deuteranopia', 'tritanopia', 'grayscale'] as const) {
    expect(simulateVision('#FFFFFF', mode)).toBe('#FFFFFF');
    expect(simulateVision('#000000', mode)).toBe('#000000');
  }
});

it('verifies a contrast repair using final HEX values and leaves passing pairs intact', () => {
  const suggestion = suggestContrastColor('#888888', '#FFFFFF');
  expect(suggestion).not.toBeNull();
  expect(getContrastRatio(suggestion!, '#FFFFFF')).toBeGreaterThanOrEqual(4.5);
  expect(suggestContrastColor('#000000', '#FFFFFF')).toBe('#000000');
  expect(suggestContrastColor('#888888', '#888888', 22)).toBeNull();
});
