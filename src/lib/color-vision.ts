import { hexToRgb, rgbToHex } from '@/lib/color-formats';
import type { VisionMode } from '@/types/studio';

export const VISION_OPTIONS: ReadonlyArray<{ id: VisionMode; label: string }> = [
  { id: 'normal', label: 'Normal vision' },
  { id: 'protanopia', label: 'Protanopia · red' },
  { id: 'deuteranopia', label: 'Deuteranopia · green' },
  { id: 'tritanopia', label: 'Tritanopia · blue' },
  { id: 'grayscale', label: 'Grayscale' },
];

// Machado, Oliveira & Fernandes (2009), severity 1.0, applied in linear sRGB.
// https://doi.org/10.1109/TVCG.2009.113
const MATRICES = {
  protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritanopia: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
  grayscale: Array.from({ length: 3 }, () => [0.2126, 0.7152, 0.0722]),
};

export function simulateVision(hex: string, mode: VisionMode): string {
  if (mode === 'normal') return hex;
  const rgb = hexToRgb(hex);
  const channels = [rgb.r, rgb.g, rgb.b].map((byte) => {
    const n = byte / 255;
    return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
  });
  const transformed = MATRICES[mode].map((row) => {
    const linear = Math.min(
      1,
      Math.max(
        0,
        row.reduce((sum, coefficient, index) => sum + coefficient * channels[index]!, 0),
      ),
    );
    return 255 * (linear <= 0.0031308 ? 12.92 * linear : 1.055 * linear ** (1 / 2.4) - 0.055);
  });
  return rgbToHex(transformed[0]!, transformed[1]!, transformed[2]!);
}
