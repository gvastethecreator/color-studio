import { hexToRgb, formatColor, type ColorFormat } from './color-formats';
import { serializePalette } from './palette-workflow';
import { lch } from './looks';
import { wide } from './wide-gamut';
import { modes, type Wall, type Studio } from './wall';
import type { ThemeMode } from '@/types/studio';
import { serializeThemeCss, serializeThemeTokens } from './playground-export';
import { buildGradientCss } from './gradient';
import type { audit } from './page-audit';
import type { paintWith } from './limited-palette';
import type { Output } from '@/hooks/use-wall';
export const formats = {
  Colors: ['CSS', 'Tailwind 4', 'JSON', 'SVG'],
  'All tones': ['CSS', 'Tailwind 4', 'JSON'],
  Interface: ['CSS', 'shadcn/ui', 'Figma', 'Tokens', 'HTML'],
  Charts: ['CSS', 'JSON'],
  Gradient: ['CSS', 'HEX fallback'],
  Pixels: ['GPL for Aseprite', 'HEX list', 'PNG'],
  Page: ['Clean CSS', 'Old to new'],
};
export function figma(w: Wall, m: ThemeMode) {
  function token(hex: string) {
    const { r, g, b } = hexToRgb(hex);
    return {
      $type: 'color',
      $value: { colorSpace: 'srgb', components: [r / 255, g / 255, b / 255], alpha: 1, hex },
    };
  }
  return JSON.stringify(
    {
      color: Object.fromEntries(
        w.rows.map((r) => [r.tag, Object.fromEntries(r.cells.map((c) => [c.step, token(c.hex)]))]),
      ),
      role: Object.fromEntries(Object.entries(w.themes[m]).map(([k, h]) => [k, token(h)])),
      chart: Object.fromEntries(w.charts[m].map((c, i) => [i + 1, token(c.hex)])),
    },
    null,
    2,
  );
}
function roleCss(w: Wall, m: ThemeMode) {
  const t = w.themes[m],
    gray = (n: number) => w.get(['gray', n]).hex;
  const roles: Record<string, string> = {
    background: t.background,
    foreground: t.text,
    card: t.surface,
    'card-foreground': t.text,
    popover: t.surface,
    'popover-foreground': t.text,
    primary: t.primary,
    'primary-foreground': t.onPrimary,
    secondary: t.secondary,
    'secondary-foreground': t.onSecondary,
    muted: gray(m === 'light' ? 100 : 800),
    'muted-foreground': t.muted,
    accent: t.accent,
    'accent-foreground': t.onAccent,
    destructive: t.danger,
    border: gray(m === 'light' ? 200 : 800),
    input: t.border,
    ring: t.primary,
    sidebar: t.surface,
    'sidebar-foreground': t.text,
    'sidebar-primary': t.primary,
    'sidebar-primary-foreground': t.onPrimary,
    'sidebar-accent': t.accent,
    'sidebar-accent-foreground': t.onAccent,
    'sidebar-border': t.border,
    'sidebar-ring': t.primary,
  };
  const more = w.series(m, 5);
  for (let i = 0; i < 5; i++)
    roles['chart-' + (i + 1)] = (w.charts[m][i] ?? more[i] ?? w.cells[i]!).hex;
  return roles;
}
function gamut(css: string, enabled: boolean) {
  if (!enabled) return css;
  const blocks = Array.from(css.matchAll(/([^{}]+)\{([^{}]*)\}/g), ([, selector, text]) => {
    const inner = Array.from(text!.matchAll(/(--[\w-]+): (#[\da-fA-F]{6});/g), ([, k, h]) => {
      const c = wide(h!);
      return c.gain > 0.004 ? '    ' + k + ': ' + c.css + ';' : '';
    }).filter(Boolean);
    return inner.length
      ? '  ' + selector!.trim().replace('@theme', ':root') + ' {\n' + inner.join('\n') + '\n  }'
      : '';
  }).filter(Boolean);
  return (
    css + (blocks.length ? '\n\n@media (color-gamut: p3) {\n' + blocks.join('\n') + '\n}' : '')
  );
}
export function code(
  s: Studio,
  w: Wall,
  what: Output,
  f: string,
  notation: ColorFormat,
  pixels?: ReturnType<typeof paintWith>,
  page?: ReturnType<typeof audit>,
) {
  const json = (v: unknown) => JSON.stringify(v, null, 2);
  const val = (h: string, fmt = notation) => {
    const { l, c, h: u } = lch(h);
    return fmt === 'hex' ? h : formatColor(fmt, l, c, u);
  };
  const css = (raw: string) => gamut(raw, s.wall.p3);
  if (what === 'Colors') {
    const format =
      f === 'CSS' ? 'css' : f === 'Tailwind 4' ? 'tailwind' : f === 'JSON' ? 'json' : 'svg';
    const render = (fmt: ColorFormat) => serializePalette(s.palette.colors, s.name, format, fmt);
    return (
      render(notation) +
      (format === 'css' || format === 'tailwind'
        ? css(render('hex')).slice(render('hex').length)
        : '')
    );
  }
  if (what === 'All tones') {
    if (f === 'JSON')
      return json(
        Object.fromEntries(
          w.rows.map((r) => [r.tag, Object.fromEntries(r.cells.map((c) => [c.step, val(c.hex)]))]),
        ),
      );
    const tailwind = f === 'Tailwind 4';
    const render = (fmt: ColorFormat) =>
      (tailwind ? '@theme' : ':root') +
      ' {\n' +
      w.cells
        .map((c) => '  --' + (tailwind ? 'color-' : '') + c.name + ': ' + val(c.hex, fmt) + ';')
        .join('\n') +
      '\n}';
    return render(notation) + css(render('hex')).slice(render('hex').length);
  }
  if (what === 'Gradient')
    return s.gradient.stops.length > 1
      ? 'background: ' + buildGradientCss(s.gradient, f === 'CSS') + ';'
      : 'Drag across the wall to make a gradient.';
  if (what === 'Interface') {
    if (f === 'Tokens') return serializeThemeTokens(s.playground);
    if (f === 'Figma') return figma(w, 'light');
    if (f === 'shadcn/ui') {
      const blocks = modes.map(
        (m) =>
          (m === 'light' ? ':root' : '.dark') +
          ' {\n' +
          Object.entries(roleCss(w, m))
            .map(([k, h]) => '  --' + k + ': ' + val(h, 'oklch') + ';')
            .join('\n') +
          (m === 'light' ? '\n  --radius: ' + s.playground.radius / 16 + 'rem;' : '') +
          '\n}',
      );
      return (
        blocks.join('\n\n') +
        '\n\n@theme inline {\n' +
        Object.keys(roleCss(w, 'light'))
          .map((k) => '  --color-' + k + ': var(--' + k + ');')
          .join('\n') +
        '\n}'
      );
    }
    return css(serializeThemeCss(s.playground));
  }
  if (what === 'Charts')
    return f === 'JSON'
      ? json(Object.fromEntries(modes.map((m) => [m, w.charts[m].map((c) => c.hex)])))
      : css(
          modes
            .map(
              (m) =>
                (m === 'light' ? ':root' : '[data-theme="dark"]') +
                ' {\n' +
                w.charts[m].map((c, i) => '  --chart-' + (i + 1) + ': ' + c.hex + ';').join('\n') +
                '\n}',
            )
            .join('\n\n'),
        );
  if (what === 'Page') return (f === 'Clean CSS' ? page?.css : page?.json) ?? '';
  if (!pixels) return '';
  if (f === 'PNG')
    return (
      pixels.img.width +
      ' by ' +
      pixels.img.height +
      ' pixels, ' +
      pixels.used.length +
      ' colors. Downloads at 1x and at 8x.'
    );
  if (f === 'HEX list') return pixels.used.map((u) => u.hex.slice(1).toLowerCase()).join('\n');
  return [
    'GIMP Palette',
    'Name: ' + s.name,
    'Columns: 8',
    '#',
    ...pixels.used.map((c) => {
      const { r, g, b } = hexToRgb(c.hex);
      return [r, g, b, w.lookup.get(c.key)?.name].join(' ');
    }),
  ].join('\n');
}
