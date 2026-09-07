import { rgbToHex } from '@/lib/color-formats';
import { colorDistance } from '@/lib/color-input';

export interface ExtractedColor {
  hex: string;
  weight: number;
}

/** Bounded histogram followed by weighted, perceptually separated representatives. */
export function extractPalettePixels(pixels: Uint8ClampedArray, count: number): ExtractedColor[] {
  const bins = new Map<number, { r: number; g: number; b: number; weight: number }>();
  for (let i = 0; i + 3 < pixels.length; i += 4) {
    const alpha = pixels[i + 3]! / 255;
    if (alpha < 0.5) continue;
    const r = pixels[i]!;
    const g = pixels[i + 1]!;
    const b = pixels[i + 2]!;
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    const bin = bins.get(key) ?? { r: 0, g: 0, b: 0, weight: 0 };
    bin.r += r * alpha;
    bin.g += g * alpha;
    bin.b += b * alpha;
    bin.weight += alpha;
    bins.set(key, bin);
  }
  const candidates = [...bins.values()]
    .sort((a, b) => b.weight - a.weight)
    .map((bin) => ({
      hex: rgbToHex(bin.r / bin.weight, bin.g / bin.weight, bin.b / bin.weight),
      weight: bin.weight,
    }));
  const selected: ExtractedColor[] = [];
  const limit = Math.max(2, Math.min(12, Math.round(count)));
  for (const candidate of candidates) {
    if (selected.every((color) => colorDistance(color.hex, candidate.hex) > 0.065))
      selected.push(candidate);
    if (selected.length === limit) break;
  }
  if (!selected.length) return [];
  const totals = selected.map(() => 0);
  for (const candidate of candidates) {
    let nearest = 0;
    let distance = Infinity;
    selected.forEach((color, index) => {
      const d = colorDistance(color.hex, candidate.hex);
      if (d < distance) {
        nearest = index;
        distance = d;
      }
    });
    totals[nearest]! += candidate.weight;
  }
  const total = totals.reduce((sum, n) => sum + n, 0);
  return selected
    .map((color, i) => ({ hex: color.hex, weight: totals[i]! / total }))
    .sort((a, b) => b.weight - a.weight);
}

export async function readImagePixels(
  file: File,
): Promise<{ pixels: Uint8ClampedArray; width: number; height: number }> {
  if (!['image/png', 'image/jpeg', 'image/webp', 'image/avif'].includes(file.type))
    throw new Error('Choose a PNG, JPEG, WebP, or AVIF image.');
  if (file.size > 20 * 1024 * 1024) throw new Error('Choose an image smaller than 20 MB.');
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('This image could not be opened. Try another file.');
  }
  try {
    const scale = Math.min(1, 160 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) throw new Error('Image processing is unavailable in this browser.');
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return {
      pixels: context.getImageData(0, 0, canvas.width, canvas.height).data,
      width: bitmap.width,
      height: bitmap.height,
    };
  } finally {
    bitmap.close();
  }
}
