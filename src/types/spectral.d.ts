declare module 'spectral.js' {
  export class Color {
    constructor(hex: string);
    sRGB: [number, number, number];
  }
  export function mix(...colors: [Color, number][]): Color;
}
