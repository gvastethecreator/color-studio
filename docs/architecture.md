# How Color Studio works

The app runs in a single browser tab. React renders the wall and one preview at a time. Vite+ builds static assets for the site root or the GitHub Pages subpath. No service receives the palette, pictures or page analysis.

## From a color to a preview

- `src/App.tsx` composes the editor, handles paste and drop, and switches previews. The controls in `src/components/wall` share the current document and transient selection through `src/hooks/use-wall.ts`. The drag handler distinguishes painting a part from crossing a row to draw a gradient.
- `src/lib/wall.ts` builds eleven tones per row. It replaces the closest lightness with the exact brand color. A reference holds a row and a step. Reordering remaps those references. Removing a row frees its assignments. An imported theme can also hold an explicit color outside the wall.
- `looks.ts` evaluates foregrounds, status colors, brand rows and chart series in each viewing condition. `fix.ts` searches for nearby readable tones and records the changes as one undoable edit. `chart-colors.ts` selects contrasting series for each background.
- The app preview uses the designs, custom source editor and canvas in `src/components/studio`. Custom markup is rendered in a sandbox with a restrictive content policy. The standalone exporter removes editor bindings. The drawings in `art.ts` use SVG paths and the same assignments as the editor.
- The mix view loads `paint.ts` and spectral.js on demand. Picture extraction and indexed painting use local canvas pixels. `limited-palette.ts` restricts output to wall colors. `page-audit.ts` groups CSS colors, measures text pairs and emits a substitution table. The console reader returns aggregate colors and foreground/background pairs.

## Storage and exports

`use-studio-session.ts` loads the three storage keys, flushes changes and handles backup, restore and palette links. `use-document-history.ts` keeps recent changes in memory. The document stores the palette, gradient, scales, library, design and versions. Each version can also hold its own wall and palette. Transient data such as dropped images, CSS under review and reader output stays outside the document.

`studio-storage.ts` validates saved state and `wall-storage.ts` checks optional wall references. Documents without a wall acquire one from their original colors and custom theme values. `sync` resolves the wall into the existing theme and gradient fields before persistence. `project-file.ts` validates a complete workspace before replacement.

The footer delegates existing formats to the palette, theme and gradient serializers. `exports-extra.ts` adds wall shades, chart variables, shadcn/ui, per-mode DTCG color files and indexed palettes. The optional wide-gamut CSS follows the sRGB declarations.

## Local checks

See the [command list](../README.md#commands). Vitest runs the domain and editor tests in jsdom. Use a real browser for pointer gestures, layout, image sampling, file downloads and the sandbox. To refresh the social card, open [its source](assets/social.html) on the dev server and capture the card at 1200 × 630 after the fonts and drawing load.
