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

export type PaletteSize = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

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

export type ThemeMode = 'light' | 'dark';
export type PlaygroundRole =
  | ThemeRole
  | 'muted'
  | 'border'
  | 'onPrimary'
  | 'onSecondary'
  | 'onAccent'
  | 'success'
  | 'warning'
  | 'danger';
export type PlaygroundRoles = Record<PlaygroundRole, string>;
export type PlaygroundTemplate = 'interface' | 'components' | 'editorial' | 'poster' | 'custom';
export type PlaygroundFont = 'sans' | 'serif' | 'mono';
export type PlaygroundViewport = 'fit' | 'desktop' | 'tablet' | 'mobile';

export interface PlaygroundDesign {
  themes: Record<ThemeMode, PlaygroundRoles>;
  radius: number;
  font: PlaygroundFont;
  fontScale: number;
  density: 'comfortable' | 'compact';
}

export interface ThemeSnapshot {
  wall?: WallState;
  palette?: PaletteComposerState;
  id: string;
  name: string;
  createdAt: string;
  design: PlaygroundDesign;
}

export interface PlaygroundSource {
  html: string;
  css: string;
}

export interface PlaygroundState extends PlaygroundDesign {
  mode: ThemeMode;
  template: PlaygroundTemplate;
  vision: VisionMode;
  viewport: PlaygroundViewport;
  compare: 'none' | 'modes' | 'snapshot';
  referenceId: string | null;
  snapshots: ThemeSnapshot[];
  source: PlaygroundSource;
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

export type Ref = [number | 'gray', number];
export type Binding = Ref | { hex: string };
export interface WallState {
  names: string[];
  tint: boolean;
  tune: { h: number; c: number; l: number };
  map: Record<ThemeMode, Partial<Record<PlaygroundRole, Binding>>>;
  stops: (Ref | null)[];
  nudge: { at: Ref; from: string; hex: string }[];
  art: Record<string, Ref>;
  chart: { n: number; light: Record<number, Ref>; dark: Record<number, Ref> };
  mix: { corners: Ref[]; kind: 'paint' | 'light' };
  pix: { on: boolean; n: number; size: number; dither: boolean };
  sun: boolean;
  p3: boolean;
}
export interface StudioState {
  wall?: WallState;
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
