# Code map: color-studio

Generated: 2026-12-03T21:51:10Z | Commit: `e4fdd2a28b6f` | Schema: 2
Generation: `0853b5a5c8dd8bdf358c833209cacaa4d90508b5ffcba76abf819027032b38c6`
Scope: . | Inventory: working-tree
Nodes: 137 | Edges: 677 | Flows: 0

## Coverage

- Analysis: **partial**; 114 analyzed of 120 included files.
- Configuration files: 1; omitted untracked files: 0.
- Unresolved references and analysis limits: 402.
- Static references and call paths do not prove runtime execution or test coverage.

## Modules

- `external:javascript:@base-ui/react` | external | External | callers: src/components/studio/StudioDialog.tsx, src/components/ui/badge.tsx, src/components/ui/badge.tsx, src/components/ui/button.tsx | callees: none | tests: 0 | entry: none
- `external:javascript:@tabler/icons-react` | external | External | callers: src/App.tsx, src/components/BrandLogo.tsx, src/components/ControlPanel.tsx, src/components/ExportMenu.tsx | callees: none | tests: 0 | entry: none
- `external:javascript:@tailwindcss/vite` | external | External | callers: vite.config.ts, vite.config.ts | callees: none | tests: 0 | entry: none
- `external:javascript:@testing-library/jest-dom` | external | External | callers: src/test/setup.ts | callees: none | tests: 1 | entry: none
- `external:javascript:@testing-library/react` | external | External | callers: src/App.test.tsx, src/App.test.tsx, src/Studio.workflows.test.tsx, src/Studio.workflows.test.tsx | callees: none | tests: 7 | entry: none
- `external:javascript:@testing-library/user-event` | external | External | callers: src/App.test.tsx, src/Studio.workflows.test.tsx, src/components/ControlPanel.test.tsx | callees: none | tests: 3 | entry: none
- `external:javascript:@vitejs/plugin-react` | external | External | callers: vite.config.ts, vite.config.ts, vitest.config.ts, vitest.config.ts | callees: none | tests: 0 | entry: none
- `external:javascript:class-variance-authority` | external | External | callers: src/components/ui/badge-variants.ts, src/components/ui/badge-variants.ts, src/components/ui/badge.tsx, src/components/ui/button-variants.ts | callees: none | tests: 0 | entry: none
- `external:javascript:clsx` | external | External | callers: src/lib/utils.ts, src/lib/utils.ts | callees: none | tests: 0 | entry: none
- `external:javascript:node:child_process` | external | External | callers: scripts/run-with-log.mjs, scripts/run-with-log.mjs | callees: none | tests: 0 | entry: none
- `external:javascript:node:fs` | external | External | callers: scripts/clean-generated.mjs, scripts/clean-generated.mjs, scripts/run-with-log.mjs, scripts/run-with-log.mjs | callees: none | tests: 0 | entry: none
- `external:javascript:node:path` | external | External | callers: scripts/clean-generated.mjs, scripts/run-with-log.mjs, scripts/run-with-log.mjs, vite.config.ts | callees: none | tests: 0 | entry: none
- `external:javascript:node:url` | external | External | callers: vite.config.ts, vite.config.ts, vitest.config.ts, vitest.config.ts | callees: none | tests: 0 | entry: none
- `external:javascript:react` | external | External | callers: src/App.tsx, src/App.tsx, src/components/BrandLogo.tsx, src/components/BrandLogo.tsx | callees: none | tests: 1 | entry: none
- `external:javascript:react-dom` | external | External | callers: src/main.tsx, src/main.tsx | callees: none | tests: 0 | entry: none
- `external:javascript:tailwind-merge` | external | External | callers: src/lib/utils.ts, src/lib/utils.ts | callees: none | tests: 0 | entry: none
- `external:javascript:vite-plus` | external | External | callers: src/lib/clipboard.test.ts, src/lib/clipboard.test.ts, src/lib/color-formats.test.ts, src/lib/color-formats.test.ts | callees: none | tests: 4 | entry: none
- `package.json` | module | Repository | callers: none | callees: none | tests: 0 | entry: none
- `scripts/clean-generated.mjs` | module | Repository | callers: none | callees: external:javascript:node:fs, external:javascript:node:fs, external:javascript:node:path | tests: 0 | entry: none
- `scripts/run-with-log.mjs` | module | Repository | callers: none | callees: external:javascript:node:child_process, external:javascript:node:child_process, external:javascript:node:fs, external:javascript:node:fs | tests: 0 | entry: none
- Showing 20 of 137 nodes. Query `impact --module <path>` or open the HTML hierarchy for the rest.

## Edges

- `scripts/clean-generated.mjs` -> `external:javascript:node:fs` | calls
- `scripts/clean-generated.mjs` -> `external:javascript:node:fs` | imports
- `scripts/clean-generated.mjs` -> `external:javascript:node:path` | imports
- `scripts/run-with-log.mjs` -> `external:javascript:node:child_process` | calls
- `scripts/run-with-log.mjs` -> `external:javascript:node:child_process` | imports
- `scripts/run-with-log.mjs` -> `external:javascript:node:fs` | calls
- `scripts/run-with-log.mjs` -> `external:javascript:node:fs` | imports
- `scripts/run-with-log.mjs` -> `external:javascript:node:path` | calls
- `scripts/run-with-log.mjs` -> `external:javascript:node:path` | imports
- `src/App.test.tsx` -> `external:javascript:@testing-library/react` | calls
- `src/App.test.tsx` -> `external:javascript:@testing-library/react` | imports
- `src/App.test.tsx` -> `external:javascript:@testing-library/user-event` | imports
- `src/App.test.tsx` -> `src/App.tsx` | imports
- `src/App.test.tsx` -> `src/components/ui/toast.tsx` | imports
- `src/App.test.tsx` -> `src/data/presets.ts` | imports
- `src/App.test.tsx` -> `src/lib/clipboard.ts` | imports
- `src/App.test.tsx` -> `src/lib/color.ts` | calls
- `src/App.test.tsx` -> `src/lib/color.ts` | imports
- `src/App.test.tsx` -> `src/lib/storage.ts` | imports
- `src/App.test.tsx` -> `src/lib/studio-storage.ts` | imports
- `src/App.test.tsx` -> `src/types/palette.ts` | calls
- `src/App.test.tsx` -> `src/types/palette.ts` | imports
- `src/App.tsx` -> `external:javascript:@tabler/icons-react` | imports
- `src/App.tsx` -> `external:javascript:react` | calls
- `src/App.tsx` -> `external:javascript:react` | imports
- `src/App.tsx` -> `src/components/BrandLogo.tsx` | imports
- `src/App.tsx` -> `src/components/ThemeToggle.tsx` | imports
- `src/App.tsx` -> `src/components/studio/ContrastTool.tsx` | imports
- `src/App.tsx` -> `src/components/studio/GradientEditor.tsx` | imports
- `src/App.tsx` -> `src/components/studio/ImageExtractor.tsx` | imports
- `src/App.tsx` -> `src/components/studio/PaletteComposer.tsx` | imports
- `src/App.tsx` -> `src/components/studio/PaletteExport.tsx` | imports
- `src/App.tsx` -> `src/components/studio/PaletteLibrary.tsx` | imports
- `src/App.tsx` -> `src/components/studio/Playground.tsx` | imports
- `src/App.tsx` -> `src/components/studio/ScaleWorkspace.tsx` | imports
- `src/App.tsx` -> `src/components/studio/StudioNavigation.tsx` | imports
- `src/App.tsx` -> `src/components/ui/tooltip.tsx` | imports
- `src/App.tsx` -> `src/hooks/use-studio-session.ts` | calls
- `src/App.tsx` -> `src/hooks/use-studio-session.ts` | imports
- `src/App.tsx` -> `src/types/studio.ts` | imports (type only)
- `src/Studio.workflows.test.tsx` -> `external:javascript:@testing-library/react` | calls
- `src/Studio.workflows.test.tsx` -> `external:javascript:@testing-library/react` | imports
- `src/Studio.workflows.test.tsx` -> `external:javascript:@testing-library/user-event` | imports
- `src/Studio.workflows.test.tsx` -> `src/App.tsx` | imports
- `src/Studio.workflows.test.tsx` -> `src/lib/accessibility.ts` | calls
- `src/Studio.workflows.test.tsx` -> `src/lib/accessibility.ts` | imports
- `src/Studio.workflows.test.tsx` -> `src/lib/clipboard.ts` | imports
- `src/Studio.workflows.test.tsx` -> `src/lib/palette-workflow.ts` | calls
- `src/Studio.workflows.test.tsx` -> `src/lib/palette-workflow.ts` | imports
- `src/Studio.workflows.test.tsx` -> `src/lib/project-file.ts` | calls
- Showing 50 of 677 edges; JSON contains every edge and its evidence.

## Unknown

- `scripts/clean-generated.mjs:8`: object-member-call-not-resolved (path)
- `src/App.test.tsx:20`: object-member-call-not-resolved (screen)
- `src/App.test.tsx:21`: object-member-call-not-resolved (screen)
- `src/App.test.tsx:22`: object-member-call-not-resolved (screen)
- `src/App.test.tsx:29`: object-member-call-not-resolved (userEvent)
- `src/App.test.tsx:32`: object-member-call-not-resolved (screen)
- `src/App.test.tsx:34`: object-member-call-not-resolved (screen)
- `src/App.test.tsx:36`: object-member-call-not-resolved (screen)
- `src/App.test.tsx:38`: object-member-call-not-resolved (screen)
- `src/App.test.tsx:39`: object-member-call-not-resolved (screen)
- `src/App.test.tsx:43`: object-member-call-not-resolved (userEvent)
- `src/App.test.tsx:46`: object-member-call-not-resolved (screen)

## Flows

- no source-backed call path from a recognized trigger

## Architecture changes

- Nodes: +0 / -1; edges: +17 / -9.
- Boundary changes: 0; new cycles: 0.

## Read next

- Use `status` before relying on this generation.
- Use `impact --changed` for possible impact and related test evidence.
- Use `diff --before <model> --after <model>` for architecture changes.
