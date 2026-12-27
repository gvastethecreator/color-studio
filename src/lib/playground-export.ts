import { englishTemplate } from '@/Language';
import { hexToRgb } from '@/lib/color-formats';
import { FONT_FAMILIES, roleCssName, THEME_ROLES } from '@/lib/playground-theme';
import { simulateVision } from '@/lib/color-vision';
import type { PlaygroundDesign, PlaygroundSource, ThemeMode, VisionMode } from '@/types/studio';

export const CUSTOM_PREVIEW_POLICY =
  "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'";

export function serializeThemeCss(design: PlaygroundDesign): string {
  const colors = (mode: ThemeMode) =>
    THEME_ROLES.map(({ id }) => `  --color-${roleCssName(id)}: ${design.themes[mode][id]};`).join(
      '\n',
    );
  return `:root {\n${colors('light')}\n  --radius: ${design.radius}px;\n  --font-family: ${FONT_FAMILIES[design.font]};\n  --font-size: ${(16 * design.fontScale) / 100}px;\n  --space-unit: ${design.density === 'compact' ? 3.2 : 4}px;\n  color-scheme: light;\n}\n\n[data-theme="dark"] {\n${colors('dark')}\n  color-scheme: dark;\n}\n\n[data-theme="light"] {\n${colors('light')}\n  color-scheme: light;\n}`;
}

/** DTCG 2025.10 color values carry normalized components and the authored sRGB HEX. */
export function serializeThemeTokens(design: PlaygroundDesign): string {
  const theme = (mode: ThemeMode) => ({
    $type: 'color',
    ...Object.fromEntries(
      THEME_ROLES.map(({ id }) => {
        const hex = design.themes[mode][id];
        const { r, g, b } = hexToRgb(hex);
        return [
          roleCssName(id),
          {
            $value: {
              colorSpace: 'srgb',
              components: [r, g, b].map((value) => value / 255),
              alpha: 1,
              hex,
            },
          },
        ];
      }),
    ),
  });
  return JSON.stringify(
    {
      light: theme('light'),
      dark: theme('dark'),
      typeface: {
        $type: 'fontFamily',
        $value: FONT_FAMILIES[design.font].split(',').map((family) => family.trim()),
      },
      'base-font-size': {
        $type: 'dimension',
        $value: { value: (16 * design.fontScale) / 100, unit: 'px' },
      },
      'corner-radius': { $type: 'dimension', $value: { value: design.radius, unit: 'px' } },
      'space-unit': {
        $type: 'dimension',
        $value: { value: design.density === 'compact' ? 3.2 : 4, unit: 'px' },
      },
    },
    null,
    2,
  );
}

/** An inert template never attaches authored markup to the editor document. */
export function prepareCustomMarkup(html: string): { html: string; omitted: number } {
  const template = document.createElement('template');
  template.innerHTML = html;
  let omitted = 0;
  const blocked = new Set([
    'script',
    'iframe',
    'frame',
    'frameset',
    'object',
    'embed',
    'applet',
    'portal',
    'base',
    'meta',
    'link',
    'template',
    'animate',
    'animatemotion',
    'animatetransform',
    'set',
    'discard',
  ]);
  for (const element of template.content.querySelectorAll('*')) {
    if (blocked.has(element.localName.toLowerCase())) {
      element.remove();
      omitted++;
      continue;
    }
    for (const attribute of Array.from(element.attributes)) {
      const name = attribute.name.toLowerCase();
      const value = attribute.value.trim();
      const localSvgReference =
        element.namespaceURI === 'http://www.w3.org/2000/svg' && value.startsWith('#');
      const imageData =
        element.localName === 'img' &&
        /^data:image\/(?:png|jpeg|gif|webp|avif);base64,/i.test(value);
      if (
        name.startsWith('on') ||
        [
          'srcdoc',
          'srcset',
          'action',
          'formaction',
          'ping',
          'target',
          'nonce',
          'is',
          'autofocus',
        ].includes(name) ||
        ((name === 'href' || name === 'xlink:href') && !localSvgReference) ||
        (name === 'src' && !imageData)
      ) {
        element.removeAttribute(attribute.name);
        omitted++;
      }
    }
  }
  return { html: template.innerHTML, omitted };
}

export function buildCustomDocument(
  source: PlaygroundSource,
  design: PlaygroundDesign,
  mode: ThemeMode,
  vision: VisionMode = 'normal',
): string {
  const simulated: PlaygroundDesign = {
    ...design,
    themes: {
      light: Object.fromEntries(
        Object.entries(design.themes.light).map(([role, value]) => [
          role,
          simulateVision(value, vision),
        ]),
      ) as PlaygroundDesign['themes']['light'],
      dark: Object.fromEntries(
        Object.entries(design.themes.dark).map(([role, value]) => [
          role,
          simulateVision(value, vision),
        ]),
      ) as PlaygroundDesign['themes']['dark'],
    },
  };
  const markup = prepareCustomMarkup(source.html);
  const css = source.css.replace(/</g, '\\3C ');
  return `<!doctype html>\n<html lang="en" data-theme="${mode}"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${CUSTOM_PREVIEW_POLICY}"><meta name="referrer" content="no-referrer"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Color Studio · Custom playground</title><style>\n${serializeThemeCss(simulated)}\n* { box-sizing: border-box; }\nbody { margin: 0; color: var(--color-text); background: var(--color-background); font-family: var(--font-family); font-size: var(--font-size); }\n${css}\n</style></head><body>${markup.html}</body></html>`;
}

export function buildTemplateDocument(
  preview: HTMLElement,
  design: PlaygroundDesign,
  styles: string,
): string {
  const clone = preview.cloneNode(true) as HTMLElement;
  englishTemplate(clone);
  clone.removeAttribute('data-inspecting');
  for (const element of [clone, ...clone.querySelectorAll<HTMLElement>('*')]) {
    element.removeAttribute('data-color-role');
    element.removeAttribute('data-role-selected');
    element.removeAttribute('tabindex');
  }
  const mode = preview.dataset.mode === 'dark' ? 'dark' : 'light';
  for (const { id } of THEME_ROLES)
    clone.style.setProperty(`--preview-${roleCssName(id)}`, design.themes[mode][id]);
  const fields = preview.querySelectorAll('input, textarea, select');
  const copies = clone.querySelectorAll('input, textarea, select');
  fields.forEach((field, index) => {
    const copy = copies[index]!;
    if (field instanceof HTMLInputElement) {
      copy.setAttribute('value', field.value);
      if (field.checked) copy.setAttribute('checked', '');
      else copy.removeAttribute('checked');
    } else if (field instanceof HTMLTextAreaElement) copy.textContent = field.value;
    else if (field instanceof HTMLSelectElement)
      Array.from(copy.querySelectorAll('option')).forEach((option, optionIndex) => {
        if (field.options[optionIndex]?.selected) option.setAttribute('selected', '');
        else option.removeAttribute('selected');
      });
  });
  return `<!doctype html>\n<html lang="en" data-theme="${mode}"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${CUSTOM_PREVIEW_POLICY}"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Color Studio · Theme preview</title><style>\n${serializeThemeCss(design)}\n* { box-sizing: border-box; } body { margin: 0; font-family: var(--font-family); background: var(--color-background); } button, input { font: inherit; }\n${styles.replace(/</g, '\\3C ')}\n</style></head><body>${clone.outerHTML}</body></html>`;
}
