import { fitOklch, parseColorInput } from '@/lib/color-input';
import { formatLab, hexToOklch, oklchToLinearRgb } from '@/lib/color-formats';

it('parses authored color formats and rejects malformed or translucent colors', () => {
  expect(parseColorInput('rgb(100% 0% 0%)')?.hex).toBe('#FF0000');
  expect(parseColorInput('rgba(255, 0, 0, 1)')?.hex).toBe('#FF0000');
  expect(parseColorInput('hsl(.5turn 100% 50%)')?.hex).toBe('#00FFFF');
  expect(parseColorInput('oklab(0.5 0 0)')?.hex).toBe('#636363');
  expect(parseColorInput('oklch(50% 0 90)')?.hex).toBe('#636363');
  for (const value of [
    'rgb(1,,2)',
    'rgb(1,2 3)',
    'rgb(1 2 3 / .5)',
    'oklch(.5 .2 80%)',
    'oklch(.5,.2,80)',
    '#12345678',
    'transparent',
  ])
    expect(parseColorInput(value)).toBeNull();
});

it('fits out-of-gamut colors without changing OKLCH lightness or hue', () => {
  const fitted = fitOklch(0.7, 0.4, 140);
  expect(fitted).toMatchObject({ l: 0.7, h: 140, mapped: true });
  expect(fitted.c).toBeLessThan(0.4);
  expect(
    Object.values(oklchToLinearRgb(fitted.l, fitted.c, fitted.h)).every(
      (n) => n >= -0.000001 && n <= 1.000001,
    ),
  ).toBe(true);
  expect(parseColorInput('oklch(.7 .4 140)')?.hex).toBe(fitted.hex);
});

it('adapts sRGB red to the D50 white point required by CSS Lab', () => {
  const red = hexToOklch('#FF0000');
  const lab = formatLab(red.l, red.c, red.h)
    .match(/-?\d+(?:\.\d+)?/g)!
    .map(Number);
  expect(lab[0]).toBeCloseTo(54.29, 1);
  expect(lab[1]).toBeCloseTo(80.81, 1);
  expect(lab[2]).toBeCloseTo(69.89, 1);
});
