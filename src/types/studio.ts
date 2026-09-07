export type StudioToolId =
  | 'palette'
  | 'gradient'
  | 'scale'
  | 'contrast'
  | 'playground'
  | 'image'
  | 'library';

export type HarmonyId =
  | 'analogous'
  | 'complementary'
  | 'split-complementary'
  | 'triadic'
  | 'monochromatic'
  | 'tetradic'
  | 'square';

export type PaletteSize = 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export interface PaletteComposerState {
  seed: string;
  harmony: HarmonyId;
  count: PaletteSize;
  chroma: number;
  lightness: number;
  colors: string[];
  locked: boolean[];
}

export type VisionMode = 'normal' | 'protanopia' | 'deuteranopia' | 'tritanopia' | 'grayscale';
export type ThemeRole = 'background' | 'surface' | 'text' | 'primary' | 'secondary' | 'accent';
export type ThemeRoles = Record<ThemeRole, string>;

export interface PlaygroundState {
  roles: ThemeRoles;
  template: 'interface' | 'editorial' | 'poster';
  radius: number;
  vision: VisionMode;
}

export interface SavedPalette {
  id: string;
  name: string;
  colors: string[];
  favorite: boolean;
  createdAt: string;
}

export type GradientType = 'linear' | 'radial' | 'conic';
export type GradientInterpolation = 'srgb' | 'oklab' | 'oklch';

export interface GradientStop {
  id: string;
  color: string;
  position: number;
}

export interface GradientStudioState {
  type: GradientType;
  angle: number;
  interpolation: GradientInterpolation;
  stops: GradientStop[];
  selectedStopId: string;
}

export interface ContrastStudioState {
  foreground: string;
  background: string;
}

export interface MixerStudioState {
  space: GradientInterpolation;
  start: string;
  end: string;
  amount: number;
}

export interface StudioState {
  version: 1;
  name: string;
  activeTool: StudioToolId;
  palette: PaletteComposerState;
  gradient: GradientStudioState;
  contrast: ContrastStudioState;
  mixer: MixerStudioState;
  playground: PlaygroundState;
  library: SavedPalette[];
}

export interface StudioNotifyOptions {
  type?: 'success' | 'error' | 'warning' | 'info';
  /** Restores the previous state when the toast action activates. */
  undo?: () => void;
}

export type StudioNotify = (message: string, options?: StudioNotifyOptions) => void;
