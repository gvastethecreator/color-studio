import { getContrastRatio } from '@/lib/accessibility';
import { hexToOklch } from '@/lib/color-formats';
import { colorDistance, fitOklch } from '@/lib/color-input';

/** Search both lightness directions and verify the final quantized HEX pair. */
export function suggestContrastColor(
  foreground: string,
  background: string,
  target = 4.5,
): string | null {
  if (getContrastRatio(foreground, background) >= target) return foreground;
  const original = hexToOklch(foreground);
  let closest: string | null = null;
  let distance = Infinity;
  for (let i = 0; i <= 400; i += 1) {
    const candidate = fitOklch(i / 400, original.c, original.h).hex;
    if (getContrastRatio(candidate, background) < target) continue;
    const nextDistance = colorDistance(foreground, candidate);
    if (nextDistance < distance) {
      closest = candidate;
      distance = nextDistance;
    }
  }
  return closest;
}
