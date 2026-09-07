import {
  buildCustomDocument,
  buildTemplateDocument,
  prepareCustomMarkup,
  serializeThemeCss,
  serializeThemeTokens,
} from '@/lib/playground-export';
import { createDefaultPlayground } from '@/lib/playground-theme';

it('exports independent themes and typed design settings in CSS and DTCG', () => {
  const design = createDefaultPlayground();
  design.themes.light.primary = '#FF8000';
  design.themes.dark.primary = '#0011AA';
  design.font = 'serif';
  design.fontScale = 125;
  design.density = 'compact';
  const css = serializeThemeCss(design);
  expect(css).toContain('--color-primary: #FF8000');
  expect(css).toMatch(/\[data-theme="dark"\][\s\S]*--color-primary: #0011AA/);
  expect(css).toContain('--font-size: 20px');
  const tokens = JSON.parse(serializeThemeTokens(design));
  expect(tokens.light.primary.$value).toEqual({
    colorSpace: 'srgb',
    components: [1, 128 / 255, 0],
    alpha: 1,
    hex: '#FF8000',
  });
  expect(tokens.dark.primary.$value.hex).toBe('#0011AA');
  expect(tokens.typeface.$value).toContain('Georgia');
  expect(tokens['base-font-size'].$value).toEqual({ value: 20, unit: 'px' });
  expect(tokens['space-unit'].$value).toEqual({ value: 3.2, unit: 'px' });
});

it('keeps authored markup while removing active content and closing style escapes', () => {
  const source = {
    html: '<h1 onclick="alert(1)">Keep me</h1><script>alert(2)</script><iframe src="https://example.com"></iframe><a href="https://example.com" target="_top">Link</a><meta http-equiv="refresh" content="0;url=https://example.com"><svg><a href="#shape"><set attributeName="href" to="https://example.com" /></a></svg><img src="data:image/png;base64,aGVsbG8=" alt="Local"><img src="https://example.com/image.png">',
    css: 'h1 { color: red; } </style><script>alert(3)</script><style>',
  };
  const prepared = prepareCustomMarkup(source.html);
  expect(prepared.omitted).toBeGreaterThan(0);
  const result = new DOMParser().parseFromString(
    buildCustomDocument(source, createDefaultPlayground(), 'light'),
    'text/html',
  );
  expect(
    result.querySelectorAll('script, iframe, set, [onclick], [target], a[href^="http"]'),
  ).toHaveLength(0);
  expect(result.querySelector('meta[http-equiv="refresh"]')).toBeNull();
  expect(result.querySelector('h1')?.textContent).toBe('Keep me');
  expect(result.querySelector('img')?.getAttribute('src')).toBe('data:image/png;base64,aGVsbG8=');
  expect(
    result.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute('content'),
  ).toContain("script-src 'none'");
  expect(result.querySelector('style')?.textContent).toContain('\\3C /style>');
  expect(source.html).toContain('onclick=');
  expect(source.css).toContain('</style>');
});

it('exports authored colors and current form values without editor bindings', () => {
  const design = createDefaultPlayground();
  const preview = document.createElement('div');
  preview.dataset.mode = 'dark';
  preview.dataset.inspecting = 'true';
  preview.style.setProperty('--preview-primary', '#777777');
  preview.innerHTML =
    '<button data-color-role="primary" tabindex="0">Join</button><input value="old"><input type="checkbox">';
  preview.querySelector('input')!.value = 'new@example.com';
  preview.querySelector<HTMLInputElement>('[type="checkbox"]')!.checked = true;
  const result = new DOMParser().parseFromString(
    buildTemplateDocument(preview, design, '.preview { color: red; }'),
    'text/html',
  );
  expect(result.querySelector('body > div')?.getAttribute('style')).toContain(
    design.themes.dark.primary,
  );
  expect(result.querySelectorAll('[data-inspecting], [data-color-role], [tabindex]')).toHaveLength(
    0,
  );
  expect(result.querySelector('input')?.getAttribute('value')).toBe('new@example.com');
  expect(result.querySelector('[type="checkbox"]')?.hasAttribute('checked')).toBe(true);
  expect(preview.dataset.inspecting).toBe('true');
});
