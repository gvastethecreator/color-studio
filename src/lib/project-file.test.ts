import { parseProject, serializeProject, type StudioDocument } from '@/lib/project-file';
import { createDefaultStudioState } from '@/lib/studio-storage';
import { createDefaultSettings } from '@/types/palette';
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
  doc.studio.playground.template = 'poster';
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
  expect(() => parseProject('{"kind":"color-studio-workspace","version":2}')).toThrow(/version 1/);
});
