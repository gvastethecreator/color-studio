import { parseProject, serializeProject, type StudioDocument } from '@/lib/project-file';
import { createDefaultStudioState } from '@/lib/studio-storage';
import { createDefaultSettings } from '@/types/palette';
import { makeThemeSnapshot } from '@/lib/playground-theme';
import { createColorScale, makeSavedPalette } from '@/lib/palette-workflow';

it('round-trips all workspace data including locks, favorites and generated scales', () => {
  const doc: StudioDocument = {
    studio: createDefaultStudioState(),
    settings: { ...createDefaultSettings(), preset: 'ocean' },
    customPresets: {
      ocean: {
        name: 'Ocean',
        description: 'Ocean scale',
        families: [{ id: 'blue', name: 'Blue', steps: createColorScale('#0066AA') }],
      },
    },
  };
  doc.studio.palette.locked[2] = true;
  doc.studio.library = [{ ...makeSavedPalette('Ocean', ['#0066AA', '#EEEEFF']), favorite: true }];
  doc.studio.playground.template = 'custom';
  doc.studio.playground.source = {
    html: '<h1>Keep this draft</h1>',
    css: 'h1 { color: var(--color-primary); }',
  };
  doc.studio.playground.themes.dark.primary = '#ABCD12';
  doc.studio.playground.snapshots = [makeThemeSnapshot(doc.studio.playground, 'Ocean')];
  expect(parseProject(serializeProject(doc))).toEqual(doc);
});

it('rejects incomplete, corrupt and unsupported backups without silently losing data', () => {
  const doc = {
    studio: createDefaultStudioState(),
    settings: createDefaultSettings(),
    customPresets: {},
  };
  const data = JSON.parse(serializeProject(doc));
  data.document.studio.palette.colors[0] = 'invalid';
  expect(() => parseProject(JSON.stringify(data))).toThrow(/missing or invalid/);
  expect(() => parseProject('{')).toThrow(/not valid JSON/);
  expect(() => parseProject('{"kind":"color-studio-workspace","version":3}')).toThrow(/version 1/);
});

it('migrates a valid version 1 backup without changing its six authored roles', () => {
  const roles = {
    background: '#101214',
    surface: '#24282C',
    text: '#F1F2F3',
    primary: '#00AACC',
    secondary: '#557799',
    accent: '#FF8833',
  };
  const old = {
    studio: {
      ...createDefaultStudioState(),
      playground: { roles, template: 'poster', radius: 7, vision: 'tritanopia' },
    },
    settings: createDefaultSettings(),
    customPresets: {},
  };
  const restored = parseProject(
    JSON.stringify({ kind: 'color-studio-workspace', version: 1, document: old }),
  );
  expect(restored.studio.playground.mode).toBe('dark');
  expect(restored.studio.playground.themes.dark).toMatchObject(roles);
  expect(restored.studio.playground).toMatchObject({
    template: 'poster',
    radius: 7,
    vision: 'tritanopia',
  });
  expect(parseProject(serializeProject(restored))).toEqual(restored);
});

it('rejects current backups with lost tokens or oversized custom source', () => {
  const doc = {
    studio: createDefaultStudioState(),
    settings: createDefaultSettings(),
    customPresets: {},
  };
  const missing = JSON.parse(serializeProject(doc));
  delete missing.document.studio.playground.themes.dark.onPrimary;
  expect(() => parseProject(JSON.stringify(missing))).toThrow(/missing or invalid/);
  const oversized = JSON.parse(serializeProject(doc));
  oversized.document.studio.playground.source.html = 'x'.repeat(50_001);
  expect(() => parseProject(JSON.stringify(oversized))).toThrow(/missing or invalid/);
});
